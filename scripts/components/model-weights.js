import { fmt, int, h, define, bindTheme, themeVars, baseCss, segmented } from './lib/core.js';

/* 四个模型的总权重 vs 单 token 激活权重（数据取自 ngrok open-weight-models） */
const MODELS = [
  { name: 'GLM 5.3', maker: 'zai', total: 0xaf65f6a800, active: 42e9, activeSource: 'estimate' },
  { name: 'Kimi K3.1 Pro', maker: 'moonshot', total: 0x2874b7d9b00, active: 104e9, activeSource: 'model card' },
  { name: 'gpt-oss-120b', maker: 'openai', total: 0x1b338f7540, active: 51e8, activeSource: 'model card' },
  { name: 'Qwen3.5 9B', maker: 'qwen', total: 9653104368, active: 9653104368, activeSource: 'no experts' },
];
const N = 400;
const size = n => n >= 1e12 ? `${(n / 1e12).toFixed(1)}T` : `${fmt.format(n / 1e9)}B`;

define('model-weights', class extends HTMLElement {
  constructor() {
    super();
    this.model = MODELS[0];
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${themeVars}${baseCss}
      :host{display:grid;gap:14px}
      .grid{display:grid;grid-template-columns:repeat(25,1fr);gap:2px}
      @media (min-width:640px){.grid{grid-template-columns:repeat(40,1fr);gap:3px}}
      .sq{aspect-ratio:1;border-radius:2px;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--amber) 50%,transparent);position:relative;overflow:hidden}
      .sq i{position:absolute;inset:0;border-radius:inherit;background:var(--amber);transition:transform .3s ease,opacity .3s ease}
      .sq:not(.on) i{transform:scale(.5);opacity:0}
      .sq.on i{transition-delay:var(--d,0ms)}
      .note{font-size:14px}</style>`;
  }
  connectedCallback() {
    bindTheme(this);
    this.body = h('div', { class: 'card' });
    this.shadowRoot.append(this.body);
    this.render();
  }
  render() {
    const m = this.model, est = m.activeSource === 'estimate', none = m.activeSource === 'no experts';
    const filled = none ? N : Math.round(m.active / m.total * N);
    const body = this.body; body.replaceChildren();
    body.append(
      h('div', { class: 'grid2' },
        h('div', { class: 'stat' }, h('span', { class: 'k', text: 'Total weights' }), h('span', { class: 'v', text: size(m.total) }), h('span', { class: 'd', text: 'All in memory' })),
        h('div', { class: 'stat' }, h('span', { class: 'k', text: 'Active weights' }), h('span', { class: 'v', text: (est ? 'about ' : '') + size(m.active) }), h('span', { class: 'd', text: 'Used by one token' }))),
      (() => { const g = h('div', { class: 'grid', role: 'img', 'aria-label': `All of ${m.name}'s weights as a grid of ${N} squares. ${filled} are filled, for the weights one token uses.` });
        for (let i = 0; i < N; i++) { const sq = h('span', { class: 'sq' + (i < filled ? ' on' : '') }); const f = sq.appendChild(document.createElement('i')); f.style.setProperty('--d', `${Math.round(i / N * 400)}ms`); g.append(sq); } return g; })(),
      h('p', { class: 'note', 'aria-live': 'polite', text: none
        ? `${m.name}: ${size(m.total)} total weights, all in memory. ${size(m.active)} active weights, used by one token. No experts, so one token uses every weight.`
        : `${m.name}: ${size(m.total)} total weights, all in memory. ${est ? 'About ' : ''}${size(m.active)} active weights, used by one token. One token uses about 1 weight in ${int.format(Math.round(m.total / m.active))}.` }),
      h('div', { class: 'row' }, segmented(MODELS.map(x => x.name), m.name, v => { this.model = MODELS.find(x => x.name === v); this.render(); }, 'Pick a model')));
  }
});
