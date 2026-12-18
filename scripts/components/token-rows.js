import { h, int, fmt4, define, bindTheme, themeVars, baseCss } from './lib/core.js';

/* 「Will Robert Pattinson take my job?」→ token → ID → 嵌入表那一行的前 4 个数（数据取自 ngrok open-weight-models） */
const TEXT = 'Will Robert Pattinson take my job?';
const ROWS = 6144;
const TOKENS = [
  { text: 'Will', id: 9940, row: [-0.01953125, -0.00099945068359375, -0.014892578125, 0.0145263671875] },
  { text: ' Robert', id: 8396, row: [0.0113525390625, -0.0184326171875, 0.006805419921875, 0.00067901611328125] },
  { text: ' Patt', id: 44046, row: [-0.0003814697265625, 0.01068115234375, -0.00194549560546875, 0.001983642578125] },
  { text: 'inson', id: 28770, row: [0.0029449462890625, -0.0208740234375, -0.0042724609375, -0.00131988525390625] },
  { text: ' take', id: 1896, row: [-0.00408935546875, 0.005340576171875, 0.005035400390625, 0.0096435546875] },
  { text: ' my', id: 847, row: [0.0186767578125, 0.000812530517578125, -0.01239013671875, -0.0033111572265625] },
  { text: ' job', id: 2618, row: [0.00927734375, 0.0023651123046875, 0.00909423828125, -0.00946044921875] },
  { text: '?', id: 30, row: [0.006744384765625, -0.002166748046875, -0.002227783203125, 0.00090789794921875] },
];

define('token-rows', class extends HTMLElement {
  connectedCallback() {
    bindTheme(this);
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${themeVars}${baseCss}
      :host{display:grid;gap:10px}
      .q{margin:0;font:600 22px/1.25 var(--sans)}
      .chip{display:inline-block}
      td.num{font-family:var(--mono);font-variant-numeric:tabular-nums;text-align:right;color:var(--accent);font-weight:600}
      .muted{text-align:center;margin:0}</style>`;
    const table = h('table', {}, h('thead', {}, h('tr', {}, h('th', { text: 'Token' }), h('th', { text: 'Its ID' }), h('th', { colspan: '4', text: 'Its row of numbers (first 4)' }))),
      h('tbody', {}, ...TOKENS.map(t => h('tr', {}, h('td', {}, h('span', { class: 'chip', text: t.text })), h('td', { class: 'mono', text: int.format(t.id) }), ...t.row.map(v => h('td', { class: 'num', text: fmt4.format(v) }))))));
    this.shadowRoot.append(h('div', { class: 'card', role: 'group', 'aria-label': `How GLM 5.3 turns "${TEXT}" into numbers` },
      h('p', { class: 'q', text: TEXT }), table, h('p', { class: 'muted', text: `Every row is ${int.format(ROWS)} numbers long. These are the first four of each.` })));
  }
});
