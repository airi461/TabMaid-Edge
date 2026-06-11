const DEFAULT_CATEGORIES = {
  "Development & Code": {
    color: "blue",
    priority: 1,
    patterns: [
      { type: "domain", match: ["github.com", "gitlab.com", "bitbucket.org", "codeberg.org"] },
      { type: "domain", match: ["stackoverflow.com", "stackexchange.com", "codereview.stackexchange.com"] },
      { type: "domain", match: ["npmjs.com", "pypi.org", "crates.io", "pkg.go.dev", "rubygems.org"] },
      { type: "domain", match: ["developer.mozilla.org", "devdocs.io", "docs.rs", "godoc.org"] },
      { type: "domain", match: ["codesandbox.io", "replit.com", "codepen.io", "jsfiddle.net"] },
      { type: "domain", match: ["leetcode.com", "exercism.org", "hackerrank.com"] },
      { type: "title", match: ["/src/", "*.go", "*.rs", "*.py", "*.js", "*.ts", "*.rb", "*.java"] },
    ],
  },
  "Go Zone": {
    color: "cyan",
    priority: 0,
    patterns: [
      { type: "domain", match: ["go.dev", "golang.org", "pkg.go.dev", "godoc.org", "gotipplay.golang.org"] },
      { type: "domain", match: ["github.com/golang", "github.com/go-*"] },
      { type: "title", match: ["golang", "go language", " go ", "goroutine", "gopher"] },
    ],
  },
  "Music & Production": {
    color: "purple",
    priority: 1,
    patterns: [
      { type: "domain", match: ["soundcloud.com", "bandcamp.com", "spotify.com", "music.youtube.com"] },
      { type: "domain", match: ["splice.com", "ableton.com", "flstudio.com", "ableton", "fl studio"] },
      { type: "domain", match: ["musicradar.com", "reverbmachine.com", "kvraudio.com"] },
      { type: "title", match: ["beat", "melody", "production", "synth", "vst", "plugin", "daw", "mix", "mastering"] },
    ],
  },
  "AI & ML": {
    color: "green",
    priority: 1,
    patterns: [
      { type: "domain", match: ["huggingface.co", "openai.com", "anthropic.com", "perplexity.ai"] },
      { type: "domain", match: ["arxiv.org", "paperswithcode.com", "semanticscholar.org"] },
      { type: "domain", match: ["ollama.ai", "lmstudio.ai", "localai.com"] },
      { type: "title", match: ["machine learning", "deep learning", "neural", "transformer", "llm", "gpt", "ai "] },
    ],
  },
  "Documentation & Reference": {
    color: "orange",
    priority: 2,
    patterns: [
      { type: "domain", match: ["wikipedia.org", "wiktionary.org", "wikimedia.org"] },
      { type: "domain", match: ["duckduckgo.com", "google.com", "bing.com", "search."] },
      { type: "domain", match: ["docs.", "learn.", "tutorial", "guide"] },
      { type: "domain", match: ["linux.die.net", "man.", "linuxmanpages.com"] },
      { type: "title", match: ["documentation", "docs", "manual", "reference", "api", "sdk"] },
    ],
  },
  "Social & Communication": {
    color: "yellow",
    priority: 2,
    patterns: [
      { type: "domain", match: ["reddit.com", "news.ycombinator.com", "lobste.rs"] },
      { type: "domain", match: ["facebook.com", "instagram.com", "linkedin.com"] },
      { type: "domain", match: ["twitter.com", "x.com", "discord.com", "chat.", "slack.com"] },
      { type: "domain", match: ["twitch.tv", "youtube.com", "youtu.be"] },
      { type: "domain", match: ["mastodon.social", "bsky.app", "threads.net"] },
    ],
  },
  "Shopping": {
    color: "red",
    priority: 3,
    patterns: [
      { type: "domain", match: ["amazon.", "ebay.", "etsy.com", "aliexpress.", "walmart."] },
      { type: "domain", match: ["bestbuy.com", "newegg.com", "microcenter.com"] },
      { type: "title", match: ["buy", "shop", "price", "cart", "checkout", "deal"] },
    ],
  },
  "Email & Productivity": {
    color: "grey",
    priority: 2,
    patterns: [
      { type: "domain", match: ["mail.", "gmail.com", "outlook.", "protonmail.", "fastmail."] },
      { type: "domain", match: ["calendar.", "todoist", "notion", "trello", "asana", "linear.app"] },
      { type: "domain", match: ["drive.google.com", "docs.google.com", "sheets.google.com"] },
    ],
  },
  "News & Media": {
    color: "grey",
    priority: 3,
    patterns: [
      { type: "domain", match: ["cnn.com", "bbc.com", "bbc.co.uk", "reuters.com", "apnews.com", "nytimes.com", "wsj.com", "washingtonpost.com", "theguardian.com", "bloomberg.com", "forbes.com", "npr.org"] },
      { type: "domain", match: ["msn.com"] },
      { type: "domain", match: ["news.", "news.google.com", "feedly.com", "inoreader.com"] },
      { type: "domain", match: ["medium.com", "substack.com", "ghost.org"] },
      { type: "title", match: ["news", "breaking", "headline", "report"] },
    ],
  },
  "Entertainment": {
    color: "pink",
    priority: 2,
    patterns: [
      { type: "domain", match: ["netflix.com", "hulu.com", "disneyplus.com", "hbomax.com", "max.com", "primevideo.com", "crunchyroll.com", "funimation.com", "jutsu.tv"] },
      { type: "domain", match: ["imdb.com", "rottentomatoes.com", "myanimelist.net", "anilist.co"] },
      { type: "domain", match: ["steamcommunity.com", "steampowered.com", "epicgames.com", "gog.com", "twitch.tv"] },
      { type: "domain", match: ["reddit.com"] },
      { type: "title", match: ["game", "gaming", "anime", "manga", "stream", "watch", "movie", "film", "trailer"] },
    ],
  },
  "Design & Creative": {
    color: "orange",
    priority: 2,
    patterns: [
      { type: "domain", match: ["figma.com", "sketch.com", "canva.com", "dribbble.com", "behance.net"] },
      { type: "domain", match: ["adobe.com", "photoshop", "illustrator", "aftereffects"] },
      { type: "domain", match: ["unsplash.com", "pexels.com", "pixabay.com", "flaticon.com"] },
      { type: "title", match: ["design", "ui ", "ux ", "wireframe", "mockup", "prototype", "typography", "color palette"] },
    ],
  },
  "Finance": {
    color: "green",
    priority: 3,
    patterns: [
      { type: "domain", match: ["bank", "paypal.com", "venmo.com", "stripe.com", "square.com"] },
      { type: "domain", match: ["coinbase.com", "binance.com", "coingecko.com", "coinmarketcap.com"] },
      { type: "domain", match: ["robinhood.com", "fidelity.com", "vanguard.com", "schwab.com"] },
      { type: "domain", match: ["mint.com", "ynab.com", "privacy.com"] },
      { type: "title", match: ["finance", "invest", "stock", "crypto", "budget", "tax", "401k"] },
    ],
  },
  "Fox Sanctuary": {
    color: "pink",
    priority: 0,
    patterns: [
      { type: "domain", match: ["moltbook.com", "narukoshin.me", "airi"] },
      { type: "title", match: ["fox", "kitsune", "furry", "airi", "master", "naru"] },
    ],
  },
};

const CATEGORY_COLORS = {
  grey:    { r: 120, g: 120, b: 120 },
  blue:    { r: 66,  g: 133, b: 244 },
  red:     { r: 234, g: 67,  b: 53 },
  yellow:  { r: 251, g: 188, b: 4 },
  green:   { r: 52,  g: 168, b: 83 },
  pink:    { r: 234, g: 122, b: 186 },
  purple:  { r: 147, g: 112, b: 219 },
  cyan:    { r: 0,   g: 188, b: 212 },
  orange:  { r: 255, g: 152, b: 0 },
};

class TabCategorizer {
  constructor(customCategories) {
    this.categories = customCategories || DEFAULT_CATEGORIES;
  }

  categorize(url, title) {
    const urlLower = (url || "").toLowerCase();
    const titleLower = (title || "").toLowerCase();

    let bestCategory = null;
    let bestPriority = Infinity;

    for (const [catName, catDef] of Object.entries(this.categories)) {
      for (const pattern of catDef.patterns) {
        let matched = false;
        if (pattern.type === "domain") {
          for (const domain of pattern.match) {
            const d = domain.toLowerCase();
            if (d.includes("*")) {
              const regex = new RegExp("^" + d.replace(/\*/g, ".*").replace(/\./g, "\\.") + "$");
              const hostname = new URL(urlLower).hostname.replace(/^www\./, "");
              if (regex.test(hostname)) { matched = true; break; }
            } else {
              if (urlLower.includes(d)) { matched = true; break; }
            }
          }
        } else if (pattern.type === "title") {
          for (const keyword of pattern.match) {
            if (titleLower.includes(keyword.toLowerCase())) { matched = true; break; }
          }
        }
        if (matched) {
          if (catDef.priority < bestPriority) {
            bestPriority = catDef.priority;
            bestCategory = catName;
          }
          break;
        }
      }
    }

    return bestCategory || "Unorganized";
  }

  getCategoryConfig(catName) {
    return this.categories[catName] || { color: "grey", priority: 99 };
  }

  getColorForCategory(catName) {
    const cfg = this.getCategoryConfig(catName);
    return CATEGORY_COLORS[cfg.color] || CATEGORY_COLORS.grey;
  }

  getChromeColor(catName) {
    const c = this.getColorForCategory(catName);
    return [c.r, c.g, c.b, 255];
  }

  getAllCategoryNames() {
    return Object.keys(this.categories).concat("Unorganized");
  }
}

export { TabCategorizer, DEFAULT_CATEGORIES, CATEGORY_COLORS };
// @ts-ignore - CommonJS fallback for Node.js test runners
if (typeof module !== "undefined") module.exports = { TabCategorizer, DEFAULT_CATEGORIES, CATEGORY_COLORS };
