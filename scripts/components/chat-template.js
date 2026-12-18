import { h, define, bindTheme, themeVars, baseCss, segmented } from './lib/core.js';

/* GLM 5.3 对话模板：点哪一段高亮哪一段（数据取自 ngrok open-weight-models） */
const PARTS = [
  { key: 'setup', pieces: [{ text: '[gMASK]', kind: 'marker' }, { text: '<sop>', kind: 'marker' }], caption: 'Every conversation starts with these two.' },
  { key: 'system', pieces: [{ text: '<|system|>', kind: 'marker' }, { text: 'Reasoning Effort: Max', kind: 'supplied' }], caption: 'A system message. Here, it sets how hard to think.' },
  { key: 'user', pieces: [{ text: '<|user|>', kind: 'marker' }, { text: 'Will Robert Pattinson take my job?', kind: 'question' }], caption: 'Your question, the only part you wrote.' },
  { key: 'assistant', pieces: [{ text: '<|assistant|>', kind: 'marker' }], caption: "The model's turn starts here." },
  { key: 'think', pieces: [{ text: '<think>', kind: 'think' }], caption: 'The reply starts with thinking.' },
];
const KEYS = { setup: 'Setup', system: 'System', user: 'User', assistant: 'Assistant', think: 'Think' };

define('chat-template', class extends HTMLElement {
  constructor() {
    super();
    this.key = 'think';
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${themeVars}${baseCss}
      :host{display:grid;gap:14px}
      .tpl{font:14px/1.8 var(--mono);padding:14px 16px;border:1px solid var(--line);border-radius:10px;background:var(--soft);word-break:break-all;font-variant-ligatures:none}
      .tpl span{padding:1px 4px;border-radius:4px;transition:box-shadow .2s,background .2s}
      .tpl .marker{color:var(--muted);background:color-mix(in srgb,var(--node) 12%,transparent)}
      .tpl .supplied{font-weight:600}
      .tpl .question{color:var(--accent);font-weight:600}
      .tpl .think{background:var(--ink);color:var(--card);font-weight:600}
      .tpl span.sel{box-shadow:0 0 0 2px var(--amber)}
      .cap{margin:0;font-size:14px}
      .cap b{font-weight:600}</style>`;
  }
  connectedCallback() {
    bindTheme(this);
    this.body = h('div', { class: 'card', role: 'group', 'aria-label': "GLM 5.3's chat template, filled in" });
    this.shadowRoot.append(this.body);
    this.render();
  }
  render() {
    const part = PARTS.find(p => p.key === this.key);
    const tpl = h('div', { class: 'tpl' }, ...PARTS.flatMap(p => p.pieces.map(pc => h('span', { class: pc.kind + (p.key === this.key ? ' sel' : ''), text: pc.text }))));
    this.body.replaceChildren(
      h('div', { class: 'muted', text: 'What GLM 5.3 reads · pick a part' }),
      tpl,
      h('p', { class: 'cap', 'aria-live': 'polite' }, h('b', { text: KEYS[this.key] + ': ' }), part.caption),
      h('div', { class: 'row' }, segmented(Object.values(KEYS), KEYS[this.key], v => { this.key = Object.keys(KEYS).find(k => KEYS[k] === v); this.render(); }, 'Parts of the text')));
  }
});
