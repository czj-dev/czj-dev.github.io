import { h, fmt3, int, define, bindTheme, themeVars, baseCss, segmented, svgEl, pythonRow } from './lib/core.js';

/* 量化：把 "Python" 这一行的 6,144 个 BF16 按块(32)absmax 量化到更少位数；环=原值，点=取整后（数据与算法取自 ngrok open-weight-models） */
const BITS = [16, 8, 6, 4, 3, 2];
const TOTAL16 = 0x15ecbede800, PARAMS = 0xaf65f6a800;
const memBytes = b => b >= 16 ? TOTAL16 : PARAMS * (b + 0.5) / 8;
const memLabel = b => { const t = memBytes(b); return t >= 1e12 ? `${(t / 1e12).toFixed(1)}TB` : `${Math.round(t / 1e9)}GB`; };
const levels = b => 2 ** (b - 1) - 1;

const quantize = (vals, bits) => {
  if (bits >= 16) return { values: Float32Array.from(vals), scale: null };
  const q = new Float32Array(vals.length), maxLevel = levels(bits);
  let scale0 = null;
  for (let i = 0; i < vals.length; i += 32) {
    let absmax = 0;
    for (let j = i; j < i + 32; j++) absmax = Math.max(absmax, Math.abs(vals[j] || 0));
    const scale = absmax / maxLevel || 1;
    if (i === 0) scale0 = scale;
    for (let j = i; j < i + 32; j++) q[j] = Math.round((vals[j] || 0) / scale) * scale;
  }
  return { values: q, scale: scale0 };
};
const cosine = (a, b) => { let n = 0, r = 0, i = 0; for (let k = 0; k < a.length; k++) { n += a[k] * b[k]; r += a[k] * a[k]; i += b[k] * b[k]; } return n / Math.sqrt(r * i); };
const stat = (k, v, d) => h('div', { class: 'stat' }, h('span', { class: 'k', text: k }), h('span', { class: 'v', text: v }), d ? h('span', { class: 'd', text: d }) : null);

define('quant-playground', class extends HTMLElement {
  constructor() {
    super();
    this.bits = 4;
    this.row = pythonRow();
    this.first = Array.from(this.row.subarray(0, 32));
    this.max = Math.max(...this.first.map(Math.abs)) * 1.12;
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${themeVars}${baseCss}
      :host{display:grid;gap:14px}
      svg{width:100%;display:block}
      .ring{fill:none;stroke:var(--accent);stroke-width:1.6}
      .dot{fill:var(--pink)}
      .lvl{stroke:var(--node);stroke-opacity:.18;stroke-dasharray:2 3}
      .zero{stroke:var(--node);stroke-opacity:.5}
      .stats{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
      .cap{margin:0;font-size:14px}
      .mem{margin-top:8px}</style>`;
  }
  connectedCallback() {
    bindTheme(this);
    this.body = h('div', { class: 'card', role: 'figure', 'aria-label': 'What happens when you store weights with fewer bits?' });
    this.shadowRoot.append(this.body);
    this.render();
  }
  render() {
    const b = this.bits;
    const q = quantize(this.row, b);
    const firstQ = Array.from(q.values.subarray(0, 32));
    const zeros = q.values.filter(v => v === 0).length;
    const self = cosine(this.row, q.values);
    const pct = zeros / q.values.length * 100;

    const W = 640, H = 180, pad = 10;
    const y = v => H / 2 - v / this.max * (H / 2 - pad);
    const x = i => 10 + i * (W - 20) / 31;
    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' });
    svg.append(svgEl('line', { x1: 0, x2: W, y1: H / 2, y2: H / 2, class: 'zero', 'stroke-width': 1 }));
    if (q.scale) {
      for (let k = -levels(b); k <= levels(b); k++) svg.append(svgEl('line', { x1: 0, x2: W, y1: y(k * q.scale), y2: y(k * q.scale), class: 'lvl', 'stroke-width': 1 }));
    }
    this.first.forEach((v, i) => {
      svg.append(svgEl('line', { x1: x(i), x2: x(i), y1: y(v), y2: y(firstQ[i]), style: { stroke: 'var(--node)', 'stroke-opacity': 0.35 }, 'stroke-width': 1 }));
      svg.append(svgEl('circle', { cx: x(i), cy: y(v), r: 4.5, class: 'ring' }));
      svg.append(svgEl('circle', { cx: x(i), cy: y(firstQ[i]), r: 2.4, class: 'dot' }));
    });

    const intro = h('p', { class: 'muted', text: `The first 32 of the ${int.format(this.row.length)} numbers in the row for "Python" · rings = original, dots = rounded to ${b} bits` });
    const s1 = stat('Still points the same way', fmt3.format(self), 'cosine similarity with the original row');
    const s2 = stat('Rounded to exactly 0', `${pct.toFixed(1)}%`, `${int.format(zeros)} of ${int.format(q.values.length)} numbers`);
    const s3 = stat('Weights in memory', memLabel(b), `16-bit is ${memLabel(16)}; a DGX B200 has 1,440GB`);
    const memBar = h('div', { class: 'bar mem' }, h('span', { class: 'bar-fill', style: { width: (memBytes(b) / memBytes(16) * 100) + '%', background: 'var(--amber)' } }));
    const s4 = h('div', { class: 'stat' }, h('span', { class: 'k', text: 'Bar vs 16-bit' }), memBar);
    const stats = h('div', { class: 'stats' }, s1, s2, s3, s4);
    const capText = b >= 16
      ? '16 bits: the original numbers, nothing rounded.'
      : `${b} bits: each block of 32 numbers keeps a scale, every number snaps to one of ${2 * levels(b) + 1} levels, and ${pct.toFixed(1)}% land on 0.`;
    const cap = h('p', { class: 'cap', 'aria-live': 'polite', text: capText });
    const lbl = h('span', { class: 'muted', text: 'Bits per weight' });
    const seg = segmented(BITS.map(String), String(b), v => { this.bits = Number(v); this.render(); }, 'Bits per weight');
    const row = h('div', { class: 'row' }, lbl, seg);
    this.body.replaceChildren(intro, svg, stats, cap, row);
  }
});
