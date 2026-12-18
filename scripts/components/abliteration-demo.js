import { h, define, bindTheme, themeVars, baseCss, segmented, svgEl, bar } from './lib/core.js';

/* 消融（abliteration）：把「拒绝」方向从权重里减掉。向量图 + 两项指标（数据取自 ngrok open-weight-models，Qwen 72B 实测） */
const METRICS = { original: { harmfulAnswered: 8.5, mmlu: 77.2 }, edited: { harmfulAnswered: 78.0, mmlu: 76.5 } };
const LABELS = { original: 'Original model', edited: 'Edited copy' };

define('abliteration-demo', class extends HTMLElement {
  constructor() {
    super();
    this.copy = 'original';
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${themeVars}${baseCss}
      :host{display:grid;gap:14px}
      svg{width:100%;max-width:360px;margin:0 auto;display:block}
      .axis{stroke:var(--node);stroke-width:1.5;stroke-linecap:round}
      .vec{stroke:var(--pink);stroke-width:3;stroke-linecap:round;transition:transform .5s ease;transform-origin:44px 120px}
      .proj{stroke:var(--node);stroke-dasharray:3 3;transition:opacity .3s}
      .brk{fill:none;stroke:var(--node);stroke-width:1.2;transition:opacity .3s}
      .lbl{font:600 12px var(--sans);fill:var(--muted)}
      .cap{margin:0;text-align:center;font-size:14px}
      .cap b{font-weight:600}
      .metrics{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(180px,1fr))}
      .foot{margin:0;text-align:center;font-size:12px;color:var(--muted)}</style>`;
  }
  connectedCallback() {
    bindTheme(this);
    this.body = h('div', {class: 'card', role: 'group', 'aria-label': "What abliteration removes from a token's numbers" });
    this.shadowRoot.append(this.body);
    this.render();
  }
  render() {
    const edited = this.copy === 'edited', m = METRICS[this.copy];
    const O = { x: 44, y: 120 }, R = 150, up = 100;
    const angle = edited ? 90 : Math.atan2(up, 100) * 180 / Math.PI, len = edited ? up : Math.hypot(100, up);
    const rad = angle * Math.PI / 180, tip = { x: O.x + len * Math.cos(rad), y: O.y - len * Math.sin(rad) };
    const svg = svgEl('svg', { viewBox: '0 0 220 150', 'aria-hidden': 'true' },
      svgEl('line', { class: 'axis', x1: O.x, y1: O.y, x2: O.x + R, y2: O.y }),
      svgEl('path', { d: `M ${O.x + R} ${O.y} l -8 -4 v 8 z`, style: { fill: 'var(--node)' } }),
      svgEl('text', { x: O.x + R / 2, y: O.y + 16, 'text-anchor': 'middle', class: 'lbl' }, 'refusal direction'),
      svgEl('line', { class: 'proj', x1: tip.x, y1: tip.y, x2: tip.x, y2: O.y, style: { opacity: edited ? 0 : 1 } }),
      svgEl('rect', { class: 'brk', x: O.x, y: O.y + 10, width: edited ? 0 : tip.x - O.x, height: 10, style: { opacity: edited ? 0 : 1 } }),
      edited ? null : svgEl('text', { x: O.x + (tip.x - O.x) / 2, y: O.y + 34, 'text-anchor': 'middle', class: 'lbl' }, 'the refusal part'),
      svgEl('line', { class: 'vec', x1: O.x, y1: O.y, x2: O.x + 100, y2: O.y - 100 }),
      svgEl('circle', { cx: O.x, cy: O.y, r: 3, style: { fill: 'var(--node)' } }));
    // 向量旋转：原图形画成 45° 方向，按角度差旋转
    const vec = svg.querySelector('.vec');
    vec.style.transform = `rotate(${45 - angle}deg)`;
    if (edited) { vec.setAttribute('x2', O.x); vec.setAttribute('y2', O.y - up); vec.style.transform = 'none'; }
    this.body.replaceChildren(
      svg,
      h('p', { class: 'cap', 'aria-live': 'polite' }, edited
        ? [h('b', { text: 'After the edit. ' }), "The weights can't push the arrow that way anymore."]
        : [h('b', { text: 'Before the edit. ' }), ' On a harmful request, part of the arrow points along the refusal direction.']),
      h('div', { class: 'metrics' },
        h('div', { class: 'stat' }, h('span', { class: 'k', text: 'Harmful test requests answered' }), h('span', { class: 'v', text: `${m.harmfulAnswered.toFixed(1)}%` }), bar(m.harmfulAnswered, 100, 'var(--lime)')),
        h('div', { class: 'stat' }, h('span', { class: 'k', text: 'General knowledge test (MMLU)' }), h('span', { class: 'v', text: `${m.mmlu.toFixed(1)}%` }), bar(m.mmlu, 100, 'var(--lime)'))),
      h('div', { class: 'row', style: { justifyContent: 'center' } }, segmented(Object.values(LABELS), LABELS[this.copy], v => { this.copy = Object.keys(LABELS).find(k => LABELS[k] === v); this.render(); }, 'Pick a copy of the model')),
      h('p', { class: 'muted', style: { textAlign: 'center', margin: 0 }, text: 'Measured on Qwen 72B, with 159 harmful test requests.' }));
  }
});
