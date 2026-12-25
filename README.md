# Toggles for Obsidian

Notion-style collapsible content blocks, in ordinary Markdown notes. Created by [Tanish Vijay](https://tanish.digital).

## How to use
In Live Preview, type `/` or `/toggle` on a new line, then select Toggle, Toggle heading 1, Toggle heading 2, or Toggle heading 3. Type a title, press Enter to start a nested list, and indent its children. Click the triangle to collapse or expand; outdent a line to leave a toggle. Toggle headings are visually styled H1–H3, rather than actual Markdown outline headings. Reading view renders expandable native details elements (collapsed by default). Source mode deliberately exposes the portable Markdown list marker.

## Install
Copy `main.js`, `manifest.json`, and `styles.css` into a dedicated test vault's `.obsidian/plugins/toggles-for-obsidian/` folder and enable it. Use a disposable vault first. No network access, telemetry, or vault changes are performed automatically.

## Development
Run `npm install`, `npm test`, and `npm run build`. The plugin's native Obsidian Live Preview, Canvas editing, and mobile behavior still need acceptance testing. Reading mode uses nested list markup; content should be indented as list children.

## Attribution
Source is provided for review and future changes by Tanish Vijay. If reusing or distributing this source with authorization, retain attribution to Tanish Vijay and https://tanish.digital.
