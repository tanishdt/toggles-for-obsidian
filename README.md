# Toggles for Obsidian

Notion-style collapsible content blocks, in ordinary Markdown notes. Created by [Tanish Vijay](https://tanish.digital).

## How to use
In Live Preview, type `/` or `/toggle` on a new line, then select Toggle, Toggle heading 1, Toggle heading 2, or Toggle heading 3. Type a title, press Enter to start a nested list, and indent its children. Click the triangle to collapse or expand; outdent a line to leave a toggle. Toggle headings are visually styled H1–H3, rather than actual Markdown outline headings. Reading view renders expandable native details elements (collapsed by default). Source mode deliberately exposes the portable Markdown list marker.

## Install
**Latest stable release: [0.1.0](https://github.com/tanishdt/toggles-for-obsidian/releases/tag/0.1.0).** Requires Obsidian 1.5.0 or later.

- With [BRAT](https://github.com/TfTHacker/obsidian42-brat), run **BRAT: Add a beta plugin for testing**, paste `https://github.com/tanishdt/toggles-for-obsidian`, and enable **Toggles for Obsidian** under Community plugins.
- Or download `main.js`, `manifest.json`, and `styles.css` from the [latest release](https://github.com/tanishdt/toggles-for-obsidian/releases/latest), place them directly in a test vault's `.obsidian/plugins/toggles-for-obsidian/` folder, reload Obsidian, and enable it.

Use a disposable vault first. Automated tests and synthetic slash-menu and insertion checks passed. Native Obsidian testing remains pending. No network access, telemetry, or vault changes are performed automatically.

## Development
Run `npm install`, `npm test`, and `npm run build`. The plugin's native Obsidian Live Preview, Canvas editing, and mobile behavior still need acceptance testing. Reading mode uses nested list markup; content should be indented as list children.

## Attribution
Source is provided for review and future changes by Tanish Vijay. If reusing or distributing this source with authorization, retain attribution to Tanish Vijay and https://tanish.digital.
