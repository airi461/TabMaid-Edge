import { TabCategorizer } from "./utils/categorizer.js";

let categorizer = null;

async function loadCategorizer() {
  const storage = await chrome.storage.sync.get("categories");
  const custom = storage.categories ? JSON.parse(storage.categories) : null;
  categorizer = new TabCategorizer(custom);
}

chrome.runtime.onInstalled.addListener(() => {
  loadCategorizer();
});

async function organizeTabs() {
  await loadCategorizer();
  const tabs = await chrome.tabs.query({ currentWindow: true });
  const grouped = {};

  for (const tab of tabs) {
    if (!tab.url || tab.url.startsWith("chrome://") || tab.url.startsWith("edge://") || tab.url.startsWith("about:")) continue;
    const cat = categorizer.categorize(tab.url, tab.title);
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(tab.id);
  }

  const groups = await chrome.tabGroups.query({ currentWindow: true });
  const existingGroupIds = new Set(groups.map(g => g.id));

  for (const [catName, tabIds] of Object.entries(grouped)) {
    if (tabIds.length < 2) continue;
    const color = categorizer.getChromeColor(catName);
    try {
      const groupId = await chrome.tabs.group({ tabIds });
      await chrome.tabGroups.update(groupId, {
        title: catName + " (" + tabIds.length + ")",
        color: colorToChromeColor(color),
      });
    } catch (e) {
      console.log("TabMaid: Couldn't group [" + catName + "]: " + e.message);
    }
  }

  return grouped;
}

function colorToChromeColor(rgb) {
  const map = {
    "120,120,120": "grey",
    "66,133,244": "blue",
    "234,67,53": "red",
    "251,188,4": "yellow",
    "52,168,83": "green",
    "234,122,186": "pink",
    "147,112,219": "purple",
    "0,188,212": "cyan",
    "255,152,0": "orange",
  };
  return map[rgb.slice(0, 3).join(",")] || "grey";
}

chrome.commands.onCommand.addListener((command) => {
  if (command === "organize-tabs") organizeTabs();
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "organize") {
    organizeTabs().then(result => sendResponse({ success: true, groups: result }));
    return true;
  }
  if (msg.action === "getStats") {
    chrome.tabs.query({ currentWindow: true }).then(tabs => {
      sendResponse({ total: tabs.length });
    });
    return true;
  }
  if (msg.action === "categorize") {
    loadCategorizer().then(() => {
      const grouped = {};
      for (const tab of (msg.tabs || [])) {
        if (!tab.url || tab.url.startsWith("chrome://") || tab.url.startsWith("edge://") || tab.url.startsWith("about:")) continue;
        try {
          const cat = categorizer.categorize(tab.url, tab.title);
          if (!grouped[cat]) grouped[cat] = [];
          grouped[cat].push(tab.id);
        } catch (e) {
          console.error("TabMaid: categorize error for", tab.url, e);
        }
      }
      sendResponse({ success: true, groups: grouped });
    }).catch((e) => {
      console.error("TabMaid: loadCategorizer failed", e);
      sendResponse({ success: false, error: e.message });
    });
    return true;
  }
});
