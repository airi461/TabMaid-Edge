const WS_URL = 'ws://localhost:8765/';

const $ = (s) => document.querySelector(s);
const statusBar = $('#status-bar');
const organizeBtn = $('#organize-btn');
const resultBox = $('#result-box');
const errorBox = $('#error-box');

let domainTabMap = {};

chrome.tabs.query({ currentWindow: true }).then((tabs) => {
  const valid = tabs.filter(
    (t) => t.url && !t.url.startsWith('chrome://') && !t.url.startsWith('edge://') && !t.url.startsWith('about:')
  );
  domainTabMap = buildDomainMap(valid);
  const domainCount = Object.keys(domainTabMap).length;
  $('#tab-count').textContent = `${valid.length} tab${valid.length !== 1 ? 's' : ''} (${domainCount} domain${domainCount !== 1 ? 's' : ''})`;
  organizeBtn.disabled = false;
});

organizeBtn.addEventListener('click', () => {
  organize().catch((e) => showError('Error: ' + (e.message || e)));
});

function buildDomainMap(tabs) {
  const map = {};
  for (const tab of tabs) {
    try {
      const hostname = new URL(tab.url).hostname.replace(/^www\./, '');
      if (!map[hostname]) map[hostname] = { tabIds: [], titles: [] };
      map[hostname].tabIds.push(tab.id);
      if (map[hostname].titles.length < 3) {
        map[hostname].titles.push((tab.title || '').slice(0, 60));
      }
    } catch (_) { /* skip invalid URLs */ }
  }
  return map;
}

async function organize() {
  const tabs = await chrome.tabs.query({ currentWindow: true });
  const valid = tabs.filter(
    (t) => t.url && !t.url.startsWith('chrome://') && !t.url.startsWith('edge://') && !t.url.startsWith('about:')
  );
  domainTabMap = buildDomainMap(valid);

  const totalTabs = valid.length;
  organizeBtn.disabled = true;
  hideBoxes();

  // Phase 1: Local categorization
  setStatus('Categorizing tabs locally...', 'loading');

  let resp;
  try {
    resp = await Promise.race([
      chrome.runtime.sendMessage({ action: "categorize", tabs: valid }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 10000)),
    ]);
  } catch (e) {
    showError('Background not responding. Reload the extension (edge://extensions → refresh) and try again.');
    organizeBtn.disabled = false;
    return;
  }
  if (!resp || !resp.success) {
    showError('Local categorizer failed. Try again?');
    organizeBtn.disabled = false;
    return;
  }

  const localGroups = Object.entries(resp.groups)
    .filter(([, ids]) => ids.length >= 2)
    .map(([name, ids]) => ({ name, tabIds: ids }));

  if (localGroups.length === 0) {
    showError('No groups created — all tabs are from different categories.');
    organizeBtn.disabled = false;
    return;
  }

  // Phase 2: Try AIRI for group refinement
  // Build a small prompt from the local groups instead of individual domains
  const groupLines = localGroups.map((g, i) => `${i + 1} | ${g.name} | ${g.tabIds.length}`);
  const localPrompt = [
    'Refine these browser tab groups into better topic groups.',
    '',
    'group_id | current_category | tab_count',
    ...groupLines,
    '',
    'Rules:',
    "- Merge related groups if they belong together",
    "- Rename groups to be short (1-3 words), descriptive of the topic",
    "- Keep group_id numbers — they map back to my pre-grouped tabs",
    "- Leave out any group_ids that don't fit anywhere (they'll stay ungrouped)",
    '',
    'Respond with ONLY this format, no extra text:',
    '',
    'GROUP: Better Name',
    'group_id',
    'group_id',
    '',
    'GROUP: Another Name',
    'group_id',
  ].join('\n');

  setStatus('Connecting to AIRI...', 'loading');

  let ws;
  try {
    ws = new WebSocket(WS_URL);
  } catch (_) {
    // AIRI not available — apply local groups directly
    setStatus('Local mode — applying groups...', 'loading');
    applyLocalGroups(localGroups);
    return;
  }

  const msgId = 'tabmaid-' + Date.now();
  let buffer = '';
  let timedOut = false;

  const timeout = setTimeout(() => {
    timedOut = true;
    ws.close();
    setStatus('AIRI unavailable — applying local groups...', 'loading');
    applyLocalGroups(localGroups);
  }, 30000);

  ws.onopen = () => {
    setStatus('AIRI is thinking...', 'loading');
    ws.send(JSON.stringify({ type: 'message', id: msgId, content: localPrompt }));
  };

  ws.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);
      if (msg.type === 'token') {
        buffer += msg.content;
      } else if (msg.type === 'done') {
        clearTimeout(timeout);
        setStatus('Applying AIRI groups...', 'loading');
        applyAIRIGroups(buffer, localGroups);
      } else if (msg.type === 'tool_progress') {
        setStatus(msg.content || 'AIRI is working...', 'loading');
      } else if (msg.type === 'tool_pending_approval') {
        ws.send(JSON.stringify({ type: 'deny', id: msgId + '-deny', call_id: msg.call_id }));
      } else if (msg.type === 'error') {
        clearTimeout(timeout);
        setStatus('AIRI error — applying local groups...', 'loading');
        applyLocalGroups(localGroups);
      }
    } catch (_) { /* skip unparseable frames */ }
  };

  ws.onerror = () => {
    clearTimeout(timeout);
    if (!timedOut) {
      setStatus('Can\'t reach AIRI — applying local groups...', 'loading');
      applyLocalGroups(localGroups);
    }
  };

  ws.onclose = () => {
    clearTimeout(timeout);
    if (!timedOut) {
      setStatus('Connection lost — applying local groups...', 'loading');
      applyLocalGroups(localGroups);
    }
  };
}

function applyAIRIGroups(text, localGroups) {
  const lines = text.split('\n');
  let currentGroup = null;
  let currentIds = [];
  const groups = [];

  for (const line of lines) {
    const m = line.match(/^GROUP:\s*(.+)/i);
    if (m) {
      if (currentGroup && currentIds.length > 0) {
        groups.push({ name: currentGroup, tabIds: [...new Set(currentIds.flat())] });
      }
      currentGroup = m[1].trim();
      currentIds = [];
    } else {
      const num = parseInt(line.trim(), 10);
      if (!isNaN(num) && localGroups[num - 1]) {
        currentIds.push(localGroups[num - 1].tabIds);
      }
    }
  }
  if (currentGroup && currentIds.length > 0) {
    groups.push({ name: currentGroup, tabIds: [...new Set(currentIds.flat())] });
  }

  if (groups.length === 0) {
    applyLocalGroups(localGroups);
    return;
  }

  let applied = 0;
  let remaining = groups.length;

  for (const g of groups) {
    if (g.tabIds.length < 2) {
      remaining--;
      continue;
    }
    chrome.tabs.group({ tabIds: g.tabIds }, (groupId) => {
      if (chrome.runtime.lastError) {
        remaining--;
        if (remaining === 0) finishGrouping(groups, applied);
        return;
      }
      chrome.tabGroups.update(groupId, { title: g.name }, () => {
        applied++;
        remaining--;
        if (remaining === 0) finishGrouping(groups, applied);
      });
    });
  }

  if (remaining === 0) finishGrouping(groups, applied);
}

function finishGrouping(groups, applied) {
  const allGrouped = new Set(groups.flatMap((g) => g.tabIds));
  const allTabs = Object.values(domainTabMap).flatMap((d) => d.tabIds);
  const ungrouped = allTabs.filter((id) => !allGrouped.has(id)).length;

  const summary = groups
    .filter((g) => g.tabIds.length >= 2)
    .map((g) => `${g.name} (${g.tabIds.length})`)
    .join('\n');

  setStatus(`Done! ${applied} group${applied !== 1 ? 's' : ''} created`, 'success');
  if (summary) {
    showBox(resultBox, summary + (ungrouped > 0 ? `\n\n${ungrouped} tab${ungrouped !== 1 ? 's' : ''} left ungrouped` : ''));
  } else {
    showBox(resultBox, 'No groups created.');
  }
  organizeBtn.disabled = false;
}

function setStatus(msg, cls) {
  statusBar.textContent = msg;
  statusBar.className = cls || '';
}

function applyLocalGroups(groups) {
  let applied = 0;
  let remaining = groups.length;
  for (const g of groups) {
    chrome.tabs.group({ tabIds: g.tabIds }, (groupId) => {
      if (chrome.runtime.lastError) { remaining--; if (remaining === 0) finishLocal(groups, applied); return; }
      chrome.tabGroups.update(groupId, { title: g.name }, () => {
        applied++; remaining--;
        if (remaining === 0) finishLocal(groups, applied);
      });
    });
  }
  if (remaining === 0) finishLocal(groups, applied);
}

function finishLocal(groups, applied) {
  const allGrouped = new Set(groups.flatMap((g) => g.tabIds));
  const allTabs = Object.values(domainTabMap).flatMap((d) => d.tabIds);
  const ungrouped = allTabs.filter((id) => !allGrouped.has(id)).length;
  const summary = groups.map((g) => `${g.name} (${g.tabIds.length})`).join('\n');
  setStatus(`Done! ${applied} group${applied !== 1 ? 's' : ''} created (local)`, 'success');
  showBox(resultBox, summary + (ungrouped > 0 ? `\n\n${ungrouped} tab${ungrouped !== 1 ? 's' : ''} left ungrouped` : ''));
  organizeBtn.disabled = false;
}

function showBox(el, content) {
  el.textContent = typeof content === 'string' ? content : '';
  el.classList.remove('hidden');
}

function hideBoxes() {
  resultBox.classList.add('hidden');
  errorBox.classList.add('hidden');
}

function showError(msg) {
  setStatus('', '');
  showBox(errorBox, msg);
}
