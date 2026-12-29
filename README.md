# Toggles for Obsidian

Notion-style collapsible content blocks, in ordinary Markdown notes. Created by [Tanish Vijay](https://tanish.digital).

## How to use
In Live Preview, type `/` or `/toggle` on a new line, then select Toggle, H1 Toggle, H2 Toggle, H3 Toggle, H4 Toggle, H5 Toggle, or H6 Toggle. Type a title, press Enter to start a nested list, and indent its children. Click the triangle to collapse or expand; outdent a line to leave a toggle. Toggle headings are visually styled H1–H6, rather than actual Markdown outline headings. Reading view renders accessible nested disclosure controls (collapsed by default), including loose lists, embedded diagrams and H1–H6. Existing 0.1.0 markers work unchanged. Source mode deliberately exposes the portable Markdown list marker.

If you use TypeBetter’s custom slash menu, update TypeBetter to 2.5.7 or newer as well. It lists these seven dedicated Toggles commands when the plugin is enabled, without changing your menu preference.

## Install
**Latest stable release: [0.1.1](https://github.com/tanishdt/toggles-for-obsidian/releases/tag/0.1.1).** Requires Obsidian 1.5.0 or later.

- With [BRAT](https://github.com/TfTHacker/obsidian42-brat), run **BRAT: Add a beta plugin for testing**, paste `https://github.com/tanishdt/toggles-for-obsidian`, and enable **Toggles for Obsidian** under Community plugins.
- Or download `main.js`, `manifest.json`, and `styles.css` from the [latest release](https://github.com/tanishdt/toggles-for-obsidian/releases/latest), place them directly in a test vault's `.obsidian/plugins/toggles-for-obsidian/` folder, reload Obsidian, and enable it.

Use a disposable vault first. Automated tests and synthetic slash-menu and insertion checks passed. Native Obsidian testing remains pending. No network access, telemetry, or vault changes are performed automatically.

## Development
Run `npm install`, `npm test`, and `npm run build`. The plugin's native Obsidian Live Preview, Canvas editing, and mobile behavior still need acceptance testing. Reading mode uses nested list markup; content should be indented as list children.

## Attribution
Source is provided for review and future changes by Tanish Vijay. If reusing or distributing this source with authorization, retain attribution to Tanish Vijay and https://tanish.digital.
