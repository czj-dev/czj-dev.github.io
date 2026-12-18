import { fmt, define, svgEl, bindTheme, themeVars } from './lib/core.js';

/* 三行「输入 × 权重 → 求和 → 输出」，第一行权重归滑块（复刻 ngrok open-weight-models） */
define('weight-playground', class extends HTMLElement {
  constructor() {
    super();
    this.rows = [{ input: 2, weight: 0.5 }, { input: 1, weight: -1 }, { input: 3, weight: 0.5 }];
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${themeVars}
      :host{display:flex;flex-direction:column;gap:14px;font:15px/1.5 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:var(--ink)}
      svg{width:100%;max-width:460px;margin:0 auto;display:block}
      .lbl{font-size:11px;fill:var(--muted);font-family:system-ui,sans-serif}
      .num{font:600 15px var(--mono);fill:var(--ink)}
      .row{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
      input[type=range]{flex:0 0 200px;accent-color:var(--ink)}
      .wv{font:600 14px var(--mono);min-width:4ch;text-align:right;font-variant-numeric:tabular-nums}
      .flow{transition:stroke-width .15s ease}
    </style>
    <svg viewBox="0 0 340 172" aria-hidden="true"></svg>
    <div class="row">
      <input type="range" aria-label="First weight" min="-2" max="2" step="0.1" value="0.5">
      <span class="wv" aria-hidden="true">0.5</span>
      <span class="out" aria-live="polite"></span>
    </div>`;
  }
  connectedCallback() {
    bindTheme(this);
    this.svg = this.shadowRoot.querySelector('svg');
    this.slider = this.shadowRoot.querySelector('input');
    this.wv = this.shadowRoot.querySelector('.wv');
    this.out = this.shadowRoot.querySelector('.out');
    this.slider.addEventListener('input', () => this.render(Number(this.slider.value)));
    this.render(Number(this.slider.value));
  }
  render(w1) {
    const rows = this.rows.map((r, i) => ({ ...r, weight: i === 0 ? w1 : r.weight }));
    const results = rows.map(r => r.input * r.weight);
    const out = results.reduce((a, b) => a + b, 0);
    const sw = v => 1.5 + Math.min(Math.abs(v), 3) * 1.5;
    const s = this.svg; s.replaceChildren();
    const text = (x, y, cls, str, anchor) => {
      const t = svgEl('text', { x, y, class: cls }, str);
      if (anchor) t.setAttribute('text-anchor', anchor);
      t.setAttribute('dominant-baseline', 'central'); s.append(t);
    };
    text(0, 12, 'lbl', 'Numbers in'); text(98, 12, 'lbl', 'Weights', 'middle'); text(162, 12, 'lbl', 'Results', 'middle');
    const Q = { x: 250, y: 100 };
    rows.forEach((r, i) => {
      const y = [48, 100, 152][i], res = results[i];
      s.append(svgEl('path', { d: `M 46 ${y} H 66`, class: 'flow', fill: 'none', 'stroke-linecap': 'round', 'stroke-width': sw(r.input), style: { stroke: 'var(--accent)' } }));
      s.append(svgEl('path', { d: `M 190 ${y} C 220 ${y} 220 ${Q.y} ${Q.x} ${Q.y}`, class: 'flow', fill: 'none', 'stroke-linecap': 'round', 'stroke-width': sw(res), style: { stroke: 'var(--pink)' } }));
      s.append(svgEl('rect', { x: 0.5, y: y - 17, width: 45.5, height: 34, rx: 6, style: { fill: 'var(--accent-soft)', stroke: 'var(--accent)' } }));
      text(23, y, 'num', fmt.format(r.input), 'middle');
      s.append(svgEl('rect', { x: 66, y: y - 17, width: 64, height: 34, rx: 6, 'stroke-width': i === 0 ? 2.5 : 1, style: { fill: 'var(--amber-soft)', stroke: 'var(--amber)' } }));
      text(98, y, 'num', `× ${fmt.format(r.weight)}`, 'middle');
      text(140, y, 'num', fmt.format(res));
    });
    s.append(svgEl('circle', { cx: Q.x, cy: Q.y, r: 13, 'stroke-width': 1.5, style: { fill: 'var(--card)', stroke: 'var(--node)' } }));
    text(Q.x, Q.y, 'num', '+', 'middle');
    s.append(svgEl('path', { d: `M ${Q.x + 13} ${Q.y} H 277`, class: 'flow', fill: 'none', 'stroke-linecap': 'round', 'stroke-width': sw(out), style: { stroke: 'var(--pink)' } }));
    s.append(svgEl('path', { d: `M 287 ${Q.y} L 276 ${Q.y - 6.5} L 276 ${Q.y + 6.5} Z`, style: { fill: 'var(--pink)' } }));
    s.append(svgEl('rect', { x: 289, y: Q.y - 22, width: 50, height: 44, rx: 8, 'stroke-width': 2, style: { fill: 'var(--pink-soft)', stroke: 'var(--pink)' } }));
    text(314, Q.y, 'num', fmt.format(out), 'middle');
    this.wv.textContent = fmt.format(w1);
    this.out.textContent = `The number out is ${fmt.format(out)}.`;
    this.setAttribute('data-output', fmt.format(out));
  }
});
