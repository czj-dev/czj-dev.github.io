import { h, define, bindTheme, themeVars, baseCss, segmented, svgEl, fmt } from './lib/core.js';

/* 余弦相似度：两词向量的夹角 = acos(score)。数据取自 ngrok open-weight-models */
const PAIRS = [
  { first: 'Python', second: 'Java', score: 0.408 },
  { first: 'Python', second: 'snake', score: 0.11 },
  { first: 'mouse', second: 'keyboard', score: 0.2545 },
  { first: 'mouse', second: 'monkey', score: 0.248 },
];
const deg = s => Math.acos(s) * 180 / Math.PI;

define('cosine-pairs', class extends HTMLElement {
  constructor() {
    super();
    this.pair = PAIRS[0];
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${themeVars}${baseCss}
      :host{display:grid;gap:14px}
      svg{width:100%;max-width:360px;margin:0 auto;display:block}
      .vec{transition:transform .4s ease, transform-origin 0 0}
      .lbl{font:600 13px var(--sans);fill:var(--ink)}
      .num{font:600 13px var(--mono);fill:var(--muted)}
      .cap{text-align:center;margin:0;font-size:14px}</style>`;
  }
  connectedCallback() {
    bindTheme(this);
    this.body = h('div', { class: 'card', role: 'group', 'aria-label': 'How cosine similarity compares two words' });
    this.shadowRoot.append(this.body);
    this.render();
  }
  render() {
    const p = this.pair, a = deg(p.score), R = 120, O = { x: 170, y: 150 };
    const pt = ang => ({ x: O.x + R * Math.cos(ang * Math.PI / 180), y: O.y - R * Math.sin(ang * Math.PI / 180) });
    const A = pt(90 - a / 2), B = pt(90 + a / 2); // 对称摆在竖直方向两侧
    const arrow = (to, color) => [svgEl('line', { x1: O.x, y1: O.y, x2: to.x, y2: to.y, style: { stroke: color, 'stroke-width': 2.5 }, 'stroke-linecap': 'round' }),
      svgEl('circle', { cx: to.x, cy: to.y, r: 3.5, style: { fill: color } })];
    const svg = svgEl('svg', { viewBox: '0 0 340 190', 'aria-hidden': 'true' },
      svgEl('circle', { cx: O.x, cy: O.y, r: 3, style: { fill: 'var(--node)' } }),
      ...arrow(A, 'var(--accent)'), ...arrow(B, 'var(--pink)'),
      svgEl('path', { d: `M ${O.x + 36 * Math.cos((90 - a / 2) * Math.PI / 180)} ${O.y - 36 * Math.sin((90 - a / 2) * Math.PI / 180)} A 36 36 0 0 1 ${O.x + 36 * Math.cos((90 + a / 2) * Math.PI / 180)} ${O.y - 36 * Math.sin((90 + a / 2) * Math.PI / 180)}`, fill: 'none', style: { stroke: 'var(--node)' }, 'stroke-dasharray': '3 3' }),
      svgEl('text', { x: O.x, y: O.y - 44, 'text-anchor': 'middle', class: 'num', style: { fill: 'var(--ink)' } }, `${fmt.format(a)}°`),
      svgEl('text', { x: A.x + (A.x < O.x ? -8 : 8), y: A.y - 8, 'text-anchor': A.x < O.x ? 'end' : 'start', class: 'lbl' }, p.first),
      svgEl('text', { x: B.x + (B.x < O.x ? -8 : 8), y: B.y - 8, 'text-anchor': B.x < O.x ? 'end' : 'start', class: 'lbl' }, p.second));
    this.body.replaceChildren(
      svg,
      h('p', { class: 'cap', 'aria-live': 'polite', text: `${p.first} and ${p.second} point ${fmt.format(a)}° apart (cosine ${p.score}).` }),
      h('div', { class: 'row' }, segmented(PAIRS.map(x => `${x.first} / ${x.second}`), `${p.first} / ${p.second}`, v => { this.pair = PAIRS.find(x => `${x.first} / ${x.second}` === v); this.render(); }, 'Pick a pair')));
  }
});
