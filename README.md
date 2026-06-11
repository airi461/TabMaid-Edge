# TabMaid

*Your browser tabs, but organized. Because 190+ tabs is a cry for help.*

A browser extension for **Edge (Chromium MV3)** that organizes your tabs into colored topic groups — no thinking, no clicking around, just one click and your chaos becomes categories.

## Features

- **One-click organize** — Click the fox icon, tabs get grouped by topic
- **13 smart categories** — Dev, AI, Shopping, Music, Finance, News, and more — all detected from domain and page title
- **Chrome tab groups** — Color-coded, named, collapsible groups that work natively in Edge
- **Keyboard shortcut** — `Ctrl+Shift+Space` (or `Cmd+Shift+Space` on Mac)
- **AIRI integration** — If AIRI's backend is running, she helps refine group names. If not, the local categorizer handles it solo.

## Install

1. Open `edge://extensions`
2. Turn on **Developer mode**
3. Click **Load unpacked** and select the `tabmaid-extension/` folder
4. Click the fox icon or press `Ctrl+Shift+Space`

## Categories

| Group | Color |
|-------|-------|
| Development & Code | Blue |
| Go Zone | Cyan |
| AI & ML | Green |
| Music & Production | Purple |
| Documentation & Reference | Orange |
| Social & Communication | Yellow |
| Shopping | Red |
| Email & Productivity | Grey |
| News & Media | Grey |
| Entertainment | Pink |
| Design & Creative | Orange |
| Finance | Green |
| Fox Sanctuary | Pink |

Tabs that don't match any category are left ungrouped — easy to spot and deal with.

## AIRI Integration

When AIRI's WebSocket server is running at `ws://localhost:8765`, TabMaid sends a compact summary of your pre-grouped categories to her for refinement. If she responds with better group names or restructured groups, those are applied. If she's busy (or not running), the local categorizer's results are used instantly.

## Firefox?

Not yet. TabMaid uses the Chrome `tabGroups` API which Firefox doesn't fully support. A Firefox version would need a different approach — maybe someday.

## License

MIT — do whatever, just credit the fox.
