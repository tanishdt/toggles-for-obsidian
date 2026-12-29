var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};

// core.js
var require_core = __commonJS({
  "core.js"(exports2, module2) {
    "use strict";
    var pattern = /^([\t ]*)[-*+]\s+\[!toggle(?:-h([1-6]))?\]\s*/i;
    var readingPattern = /^\s*\[!toggle(?:-h([1-6]))?\]\s*/i;
    var commands2 = [{ key: "toggle", name: "Toggle", level: 0 }, ...[1, 2, 3, 4, 5, 6].map((level) => ({ key: "toggle h" + level, name: "H" + level + " Toggle", level }))];
    function indent2(s) {
      let n = 0;
      for (const c of s.match(/^[\t ]*/)[0]) n = c === "	" ? n + 4 - n % 4 : n + 1;
      return n;
    }
    function parse2(s) {
      const m = pattern.exec(s);
      return m ? { indent: indent2(m[1]), prefix: m[0], level: Number(m[2] || 0), title: s.slice(m[0].length) } : null;
    }
    function marker2(level) {
      return "[!toggle" + (level ? "-h" + level : "") + "] ";
    }
    function toggleRange(lines, i) {
      const p = parse2(lines[i] || "");
      if (!p) return null;
      let last = i;
      for (let j = i + 1; j < lines.length; j++) {
        if (!lines[j].trim()) continue;
        if (indent2(lines[j]) <= p.indent) break;
        last = j;
      }
      return last > i ? { start: i, end: last } : null;
    }
    function normalize(s) {
      return s.toLowerCase().replace(/[-\s]+/g, "");
    }
    function aliases(c) {
      return c.level ? [c.key, c.name, "toggle heading " + c.level, "heading " + c.level + " toggle", "h" + c.level + "toggle", "toggle" + c.level] : [c.key];
    }
    function suggestions2(query) {
      const q = normalize(query);
      return commands2.filter((c) => aliases(c).some((a) => normalize(a).startsWith(q)));
    }
    function commandMatch2(line, ch) {
      const before = line.slice(0, ch);
      const m = /^([\t ]*)(?:([-*+]\s+))?\/([a-z0-9 -]*)$/i.exec(before);
      if (!m || line.slice(ch).trim() || !suggestions2(m[3]).length) return null;
      return { start: m[1].length, end: ch, query: m[3].toLowerCase(), indent: m[1] };
    }
    module2.exports = { parse: parse2, indent: indent2, marker: marker2, toggleRange, commands: commands2, commandMatch: commandMatch2, suggestions: suggestions2, readingPattern };
  }
});

// reading.js
var require_reading = __commonJS({
  "reading.js"(exports2, module2) {
    "use strict";
    var { readingPattern } = require_core();
    var blocks = /* @__PURE__ */ new Set(["UL", "OL", "P", "BLOCKQUOTE", "PRE", "DIV", "TABLE", "HR", "H1", "H2", "H3", "H4", "H5", "H6", "SECTION", "FIGURE", "DETAILS"]);
    function isControl(n) {
      return n.nodeType === 1 && (n.classList.contains("list-bullet") || n.classList.contains("list-collapse-indicator") || n.classList.contains("collapse-indicator"));
    }
    function isBlock(n) {
      return n.nodeType === 1 && blocks.has(n.tagName);
    }
    function titleNodes(li) {
      const nodes = Array.from(li.childNodes);
      const first = nodes.find((n) => !isControl(n) && (n.nodeType !== 3 || n.textContent.trim()));
      if (first?.nodeType === 1 && first.tagName === "P") {
        return { lead: first, nodes: Array.from(first.childNodes).filter((n) => !isControl(n)) };
      }
      const inline = [];
      for (const n of nodes) {
        if (isControl(n)) continue;
        if (isBlock(n)) break;
        inline.push(n);
      }
      return { lead: li, nodes: inline };
    }
    function textNodes(nodes) {
      const out = [];
      function visit(n) {
        if (n.nodeType === 3) out.push(n);
        else if (n.nodeType === 1 && !isControl(n)) for (const child of n.childNodes) visit(child);
      }
      nodes.forEach(visit);
      return out;
    }
    function renderOne(li) {
      if (li.dataset.tfoProcessed || li.closest("pre,code")) return;
      const { lead, nodes } = titleNodes(li);
      const texts = textNodes(nodes);
      const match = readingPattern.exec(texts.map((n) => n.textContent).join(""));
      if (!match) return;
      let remaining = match[0].length;
      for (const n of texts) {
        if (!remaining) break;
        const count = Math.min(remaining, n.textContent.length);
        n.textContent = n.textContent.slice(count);
        remaining -= count;
      }
      const doc = li.ownerDocument;
      const details = doc.createElement("details");
      details.className = "tfo-details";
      const summary = doc.createElement("summary");
      summary.className = "tfo-reading-title tfo-level-" + Number(match[1] || 0);
      const title = doc.createElement("span");
      title.className = "tfo-title-text";
      if (match[1]) {
        title.setAttribute("role", "heading");
        title.setAttribute("aria-level", match[1]);
      }
      const body = doc.createElement("div");
      body.className = "tfo-content";
      for (const n of nodes) title.appendChild(n);
      if (lead !== li) lead.remove();
      for (const n of Array.from(li.childNodes)) {
        if (isControl(n)) n.remove();
        else body.appendChild(n);
      }
      summary.appendChild(title);
      details.append(summary, body);
      li.classList.remove("is-collapsed");
      li.classList.add("tfo-reading");
      li.dataset.tfoProcessed = "1";
      li.appendChild(details);
    }
    function renderReading2(el) {
      const lis = [...el.matches?.("li") ? [el] : [], ...el.querySelectorAll("li")];
      for (const li of lis) renderOne(li);
    }
    module2.exports = { renderReading: renderReading2 };
  }
});

// plugin.js
var { Plugin, EditorSuggest, editorLivePreviewField } = require("obsidian");
var { RangeSetBuilder, Prec } = require("@codemirror/state");
var { Decoration, EditorView, ViewPlugin, WidgetType, keymap } = require("@codemirror/view");
var { foldEffect, unfoldEffect, foldedRanges, foldService, codeFolding } = require("@codemirror/language");
var { parse, marker, commands, commandMatch, suggestions, indent } = require_core();
var { renderReading } = require_reading();
function live(state) {
  return state.field(editorLivePreviewField, false) === true;
}
function range(doc, line) {
  const t = parse(line.text);
  if (!t) return null;
  let last = line.number;
  for (let n = line.number + 1; n <= doc.lines; n++) {
    const l = doc.line(n);
    if (!l.text.trim()) continue;
    if (indent(l.text) <= t.indent) break;
    last = n;
  }
  return last === line.number ? null : { from: line.to, to: doc.line(last).to };
}
function isFolded(state, r) {
  if (!r) return false;
  let found = false;
  foldedRanges(state).between(r.from, r.to, (from, to) => {
    if (from === r.from && to === r.to) found = true;
  });
  return found;
}
var Arrow = class extends WidgetType {
  constructor(pos, level, closed, hasChildren) {
    super();
    this.pos = pos;
    this.level = level;
    this.closed = closed;
    this.hasChildren = hasChildren;
  }
  eq(o) {
    return this.pos === o.pos && this.level === o.level && this.closed === o.closed && this.hasChildren === o.hasChildren;
  }
  toDOM(view) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "tfo-arrow";
    b.textContent = this.closed ? "\u25B8" : "\u25BE";
    b.setAttribute("aria-label", this.closed ? "Expand toggle" : "Collapse toggle");
    b.setAttribute("aria-expanded", String(!this.closed));
    b.title = this.closed ? "Expand toggle" : "Collapse toggle";
    b.addEventListener("mousedown", (e) => e.preventDefault());
    b.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const line = view.state.doc.lineAt(Math.min(this.pos, view.state.doc.length));
      const r = range(view.state.doc, line);
      if (r) view.dispatch({ effects: isFolded(view.state, r) ? unfoldEffect.of(r) : foldEffect.of(r) });
      else {
        view.dispatch({ selection: { anchor: line.to } });
        view.focus();
      }
    });
    return b;
  }
  ignoreEvent() {
    return true;
  }
};
function decorations(view) {
  if (!live(view.state)) return Decoration.none;
  const ranges = [], seen = /* @__PURE__ */ new Set();
  for (const v of view.visibleRanges) {
    let n = view.state.doc.lineAt(v.from).number;
    for (; n <= view.state.doc.lines; n++) {
      const l = view.state.doc.line(n);
      if (l.from > v.to) break;
      if (seen.has(l.number)) continue;
      seen.add(l.number);
      const p = parse(l.text);
      if (!p) continue;
      const r = range(view.state.doc, l);
      ranges.push(Decoration.line({ attributes: { class: "tfo-line tfo-level-" + p.level } }).range(l.from));
      const match = /^[\t ]*/.exec(l.text)[0];
      ranges.push(Decoration.replace({ widget: new Arrow(l.from, p.level, isFolded(view.state, r), !!r) }).range(l.from + match.length, l.from + p.prefix.length));
    }
  }
  return Decoration.set(ranges, true);
}
var editorView = ViewPlugin.fromClass(class {
  constructor(v) {
    this.decorations = decorations(v);
  }
  update(u) {
    if (u.docChanged || u.viewportChanged || u.transactions.length) this.decorations = decorations(u.view);
  }
}, { decorations: (v) => v.decorations, provide: (p) => EditorView.atomicRanges.of((v) => v.plugin(p)?.decorations || Decoration.none) });
function enter(view) {
  if (!live(view.state) || view.state.selection.ranges.length !== 1) return false;
  const s = view.state.selection.main;
  if (!s.empty) return false;
  const l = view.state.doc.lineAt(s.head);
  const p = parse(l.text);
  if (!p || s.head !== l.to) return false;
  const r = range(view.state.doc, l);
  if (isFolded(view.state, r)) {
    view.dispatch({ effects: unfoldEffect.of(r) });
  }
  const prefix = l.text.match(/^[\t ]*/)[0] + "  - ";
  view.dispatch({ changes: { from: l.to, insert: "\n" + prefix }, selection: { anchor: l.to + 1 + prefix.length }, scrollIntoView: true });
  return true;
}
var Slash = class extends EditorSuggest {
  constructor(app) {
    super(app);
    this.limit = 20;
  }
  onTrigger(cursor, editor) {
    const line = editor.getLine(cursor.line);
    const m = commandMatch(line, cursor.ch);
    if (m && /^\s*\/[^\s]*$/.test(line.slice(0, cursor.ch))) {
      try {
        const host = this.app.plugins?.getPlugin?.("typebetter") ?? this.app.plugins?.plugins?.typebetter;
        if (host?.handlesTogglesSlash?.() === true) return null;
      } catch {
      }
    }
    return m ? { start: { line: cursor.line, ch: m.start }, end: cursor, query: m.query } : null;
  }
  getSuggestions(ctx) {
    return suggestions(ctx.query);
  }
  renderSuggestion(c, el) {
    el.createEl("div", { text: c.name, cls: "tfo-suggestion" });
  }
  selectSuggestion(c) {
    if (!this.context) return;
    const { editor, start, end } = this.context;
    const typed = editor.getLine(start.line);
    const m = commandMatch(typed, end.ch);
    if (!m || m.start !== start.ch || !suggestions(m.query).some((s) => s.level === c.level)) return;
    const text = "- " + marker(c.level);
    editor.replaceRange(text, start, end);
    editor.setCursor({ line: start.line, ch: start.ch + text.length });
  }
};
module.exports = class TogglesPlugin extends Plugin {
  getToggleSlashEntries() {
    return commands.map((c) => ({ name: c.name, level: c.level, insert: "- " + marker(c.level) }));
  }
  onload() {
    this.registerEditorSuggest(new Slash(this.app));
    this.registerEditorExtension([codeFolding(), editorView, foldService.of((state, from) => {
      if (!live(state)) return null;
      return range(state.doc, state.doc.lineAt(from));
    }), Prec.high(keymap.of([{ key: "Enter", run: enter }]))]);
    this.registerMarkdownPostProcessor(renderReading);
    for (const c of commands) this.addCommand({ id: "insert-" + c.key.replaceAll(" ", "-"), name: "Insert " + c.name, editorCallback: (editor) => {
      const cursor = editor.getCursor();
      const l = editor.getLine(cursor.line);
      const pre = l.match(/^[\t ]*/)[0];
      if (l.trim()) {
        editor.replaceRange("\n" + pre + "- " + marker(c.level), { line: cursor.line, ch: l.length });
        editor.setCursor({ line: cursor.line + 1, ch: pre.length + 2 + marker(c.level).length });
      } else {
        const text = pre + "- " + marker(c.level);
        editor.replaceRange(text, { line: cursor.line, ch: 0 }, { line: cursor.line, ch: l.length });
        editor.setCursor({ line: cursor.line, ch: text.length });
      }
    } });
  }
};
