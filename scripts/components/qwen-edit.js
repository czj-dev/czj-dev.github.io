import { h, define, bindTheme, themeVars, baseCss, bar } from './lib/core.js';

/* GPT-6 Astra 编辑 Qwen3.5 0.8B 权重的前后对比（数据取自 ngrok open-weight-models） */
const STATS = [
  { k: 'Weights that changed', v: '0.016%', pct: 0.016, color: 'var(--amber)', tick: true },
  { k: 'MATH-500 score before the edit', v: '7.9%', pct: 7.9, color: 'var(--lime)' },
  { k: 'MATH-500 score after the edit', v: '48.1%', pct: 48.1, color: 'var(--lime)' },
];

define('qwen-edit', class extends HTMLElement {
  connectedCallback() {
    bindTheme(this);
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${themeVars}${baseCss}
      :host{display:grid;gap:10px}
      .row{display:grid;grid-template-columns:1fr auto;gap:4px 16px;align-items:baseline}
      .row .bar{grid-column:1/-1;position:relative}
      .tick{position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--amber)}
      .note{margin:0;font-size:13px;color:var(--muted)}</style>`;
    const rows = STATS.map(s => h('div', { class: 'row', role: 'group', 'aria-label': s.k },
      h('p', { class: 'k', text: s.k, style: { margin: 0 } }), h('p', { class: 'v', text: s.v, style: { margin: 0 } }),
      h('div', { class: 'bar' }, h('span', { class: 'bar-fill', style: { width: s.pct + '%', background: s.color } }), s.tick ? h('span', { class: 'tick', style: { left: s.pct + '%' } }) : null)));
    this.shadowRoot.append(h('div', { class: 'card', role: 'group', 'aria-label': 'Qwen3.5 0.8B before and after the weight edit' },
      h('p', { class: 'note', text: 'Qwen3.5 0.8B, before and after GPT-6 Astra edited its weights' }), ...rows));
  }
});
