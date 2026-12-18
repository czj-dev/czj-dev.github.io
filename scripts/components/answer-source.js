import { h, define, bindTheme, themeVars, baseCss, segmented, svgEl } from './lib/core.js';

/* 「答案从哪来」：Training only / With a web search。问题 → 权重 → 答案，搜索模式下多了一叠 Pages 且权重标注 Not changed */
const MODES = ['Training only', 'With a web search'];

define('answer-source', class extends HTMLElement {
  constructor() {
    super();
    this.mode = MODES[0];
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${themeVars}${baseCss}
      :host{display:grid;gap:14px}
      .flow{display:grid;grid-template-columns:minmax(0,1.1fr) auto minmax(0,1.3fr) auto minmax(0,1.1fr);gap:10px;align-items:center;max-width:640px;margin:0 auto;width:100%}
      .box{border:1px solid var(--accent);background:var(--accent-soft);border-radius:10px;padding:10px;min-height:56px;display:grid;place-items:center;text-align:center;font-weight:600;font-size:14px}
      .weights{border:2px solid var(--amber);background:var(--amber-soft);min-height:140px;align-content:center;gap:10px}
      .out{border-color:var(--pink);background:var(--pink-soft)}
      .cells{display:grid;grid-template-columns:repeat(6,1fr);gap:3px}
      .cells span{width:9px;height:9px;border-radius:2px;border:1px solid var(--amber)}
      .lbl{font-size:12px;color:var(--muted);display:flex;align-items:center;gap:4px;justify-content:center}
      .lbl b{color:var(--ink);font-weight:600}
      .pages{display:grid;justify-items:center;gap:4px;font-size:12px;color:var(--muted);transition:opacity .3s,transform .3s}
      .pages.off{opacity:0;transform:translateY(4px)}
      .pages i{display:inline-block;width:16px;height:20px;border:1.5px solid var(--accent);border-radius:2px;background:var(--card)}
      .pages .stack{display:flex;gap:2px}
      .arrow{color:var(--node)}
      .cap{text-align:center;font-size:14px;margin:0}
      .cap b{font-weight:600}
      @media (max-width:560px){.flow{grid-template-columns:1fr}.arrow{transform:rotate(90deg)}}</style>`;
  }
  connectedCallback() {
    bindTheme(this);
    this.body = h('div', { class: 'card', role: 'group', 'aria-label': "Where a model's answer comes from" });
    this.shadowRoot.append(this.body);
    this.render();
  }
  render() {
    const search = this.mode === 'With a web search';
    const left = h('div', { class: 'box' }, 'Who is Robert Pattinson?');
    const pages = h('div', { class: 'pages' + (search ? '' : ' off'), 'aria-hidden': 'true' },
      h('span', { class: 'stack' }, h('i'), h('i'), h('i')), h('span', { text: 'Pages' }));
    const learned = h('span', { class: search ? 'hide' : '' }, h('b', { text: 'Learned in training' }));
    const unchanged = h('span', { class: search ? '' : 'hide', text: 'Not changed' });
    const weights = h('div', { class: 'box weights' },
      h('span', { style: { fontWeight: 600 }, text: 'Weights' }),
      h('div', { class: 'cells', 'aria-hidden': 'true' }, ...Array.from({ length: 18 }, () => h('span'))),
      h('div', { class: 'lbl' }, learned, unchanged));
    const out = h('div', { class: 'box out' }, 'The Twilight actor who will replace you.');
    const arrow = () => svgEl('svg', { viewBox: '0 0 24 12', width: 24, height: 12, class: 'arrow', 'aria-hidden': 'true' },
      svgEl('path', { d: 'M0 6 H18 M14 1 L20 6 L14 11', fill: 'none', style: { stroke: 'currentColor' }, 'stroke-width': 1.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    const lead = search ? 'The weights still write the answer. ' : 'The weights write the answer. ';
    const tail = search ? 'The pages come in with the question; the weights are not changed.' : 'Pages about him were in the training text.';
    const col = h('div', { style: { display: 'grid', gap: '8px', alignContent: 'end' } }, pages, left);
    const flow = h('div', { class: 'flow', 'aria-hidden': 'true' }, col, arrow(), weights, arrow(), out);
    const cap = h('p', { class: 'cap', 'aria-live': 'polite' }, h('b', { text: lead }), tail);
    const seg = segmented(MODES, this.mode, v => { this.mode = v; this.render(); });
    this.body.replaceChildren(flow, cap, h('div', { class: 'row' }, seg));
  }
});
