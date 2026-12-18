import { h, define, bindTheme, themeVars, baseCss } from './lib/core.js';

/* 一次一个 token 写回复：第 1 遍 6 个 prompt token 全进层，之后每遍只进新 token，旧的留在 KV cache（数据取自 ngrok open-weight-models） */
const PROMPT = [{ text: 'Will', id: 9940 }, { text: ' AI', id: 15223 }, { text: ' take', id: 1896 }, { text: ' my', id: 847 }, { text: ' job', id: 2618 }, { text: '?', id: 30 }];
const REPLY = [{ text: 'Not', id: 2623 }, { text: ' before', id: 1573 }, { text: ' Robert', id: 8396 }, { text: ' Patt', id: 44046 }, { text: 'inson', id: 28770 }, { text: ' does', id: 1558 }, { text: '.', id: 13 }];
const ALL = [...PROMPT.map(t => ({ ...t, src: 'prompt' })), ...REPLY.map(t => ({ ...t, src: 'reply' }))];

define('reply-stepper', class extends HTMLElement {
  constructor() {
    super();
    this.pass = 1;
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${themeVars}${baseCss}
      :host{display:grid;gap:14px}
      .tokens{display:flex;flex-wrap:wrap;gap:6px;min-height:60px;align-content:flex-start}
      .chip{animation:pop .25s ease both}
      .vis{display:grid;gap:10px}
      .area{display:grid;gap:6px}
      .area .muted{text-transform:uppercase;letter-spacing:.04em}
      .status{margin:0;font-size:14px}
      .btns{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
      @keyframes pop{from{opacity:0;transform:translateY(4px) scale(.98)}to{opacity:1;transform:none}}</style>`;
  }
  connectedCallback() {
    bindTheme(this);
    this.body = h('div', { class: 'card', role: 'group', 'aria-label': 'How a model writes a reply one token at a time' });
    this.shadowRoot.append(this.body);
    this.render();
  }
  frame(p) {
    const start = PROMPT.length + p - 1, n = p === 1 ? 0 : start - 1;
    return { kept: ALL.slice(0, n), going: ALL.slice(n, start), out: ALL.slice(start, start + 1) };
  }
  render() {
    const z = REPLY.length, p = this.pass, f = this.frame(p);
    const chip = (t, cls) => h('span', { class: 'chip ' + cls, text: t.text, title: `ID ${t.id}` });
    const kept = h('div', { class: 'tokens' }, ...f.kept.map(t => chip(t, 'ghost')));
    const going = h('div', { class: 'tokens' }, ...f.going.map(t => chip(t, t.src === 'reply' ? 'pink' : '')));
    const out = f.out.length ? h('div', { class: 'tokens' }, ...f.out.map(t => chip(t, 'pink'))) : h('div', { class: 'tokens' }, h('span', { class: 'muted', text: '—' }));
    const goingN = f.going.length, single = goingN === 1;
    const replySoFar = REPLY.slice(0, p).map(t => t.text).join('').trimStart();
    const status = p === z ? `The reply is done: ${replySoFar}` : `Pass ${p} of ${z}. ${single ? '1 token goes' : goingN + ' tokens go'} through the layers. ${f.kept.length} kept in memory. The reply so far: ${replySoFar}`;
    this.body.replaceChildren(
      h('div', { class: 'vis' },
        h('div', { class: 'area' }, h('div', { class: 'muted', text: 'Kept in memory (KV cache)' }), kept),
        h('div', { class: 'area' }, h('div', { class: 'muted', text: 'Going through the layers this pass' }), going),
        h('div', { class: 'area' }, h('div', { class: 'muted', text: 'New token out' }), out)),
      h('p', { class: 'status', 'aria-live': 'polite', text: status }),
      h('div', { class: 'btns' },
        h('button', { class: 'btn primary', type: 'button', onclick: () => { this.pass = Math.min(z, p + 1); this.render(); }, disabled: p === z ? '' : null, text: 'Next' }),
        h('button', { class: 'btn', type: 'button', onclick: () => { this.pass = Math.max(1, p - 1); this.render(); }, disabled: p === 1 ? '' : null, text: 'Back' }),
        h('button', { class: 'btn', type: 'button', onclick: () => { this.pass = 1; this.render(); }, text: 'Start over' })));
  }
});
