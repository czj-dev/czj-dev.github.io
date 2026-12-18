import { h, define, bindTheme, themeVars, baseCss, segmented, svgEl } from './lib/core.js';

/* "Python" 这一行从 GLM 5.2 到 5.3 怎么变：前 24 个数柱状对比 + 整行方向只转了 9°（数据取自 ngrok open-weight-models） */
const ROWS = {
  'GLM 5.2': [0.0069580078125, 0.00689697265625, 0.004547119140625, -0.004119873046875, -0.01513671875, -0.0157470703125, -0.00823974609375, -0.00970458984375, 0.0067138671875, -0.007598876953125, -0.003147125244140625, 0.001007080078125, 0.00180816650390625, 0.0010833740234375, -0.0198974609375, -0.0067138671875, 0.00372314453125, -0.010498046875, 0.00048828125, -0.0006103515625, -0.0032196044921875, 0.00946044921875, -0.0090122222290039062e-5, -0.01141357421875],
  'GLM 5.3': [0.004913330078125, 0.0059814453125, 0.00579833984375, -0.00567626953125, -0.01507568359375, -0.01507568359375, -0.00738525390625, -0.01123046875, 0.007232666015625, -0.007171630859375, -0.0012664794921875, 0.003692626953125, 0.0006866455078125, -0.000499725341796875, -0.017578125, -0.005767822265625, 0.002838134765625, -0.01348876953125, -0.00128173828125, -0.00067901611328125, -0.0027008056640625, 0.01007080078125, 0.00020313262939453125, -0.01080322265625],
};
const VERSIONS = Object.keys(ROWS);
const SCALE = 0.02, OTHER = v => v === 'GLM 5.2' ? 'GLM 5.3' : 'GLM 5.2', ANGLE = { 'GLM 5.2': -9, 'GLM 5.3': 0 };

define('python-row-diff', class extends HTMLElement {
  constructor() {
    super();
    this.version = 'GLM 5.2';
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${themeVars}${baseCss}
      :host{display:grid;gap:14px}
      .wrap{display:grid;gap:20px}
      @media (min-width:640px){.wrap{grid-template-columns:minmax(0,1fr) 13rem;gap:24px}}
      .bars{display:grid;grid-template-columns:repeat(24,1fr);gap:3px;height:150px;position:relative}
      .bars .base{position:absolute;left:0;right:0;top:50%;border-top:1px solid var(--node)}
      .bars .col{position:relative}
      .bars .fill{position:absolute;left:0;right:0;top:50%;background:var(--amber);transform-origin:top;transition:transform .5s ease}
      .bars .fill.neg{transform-origin:bottom;top:auto;bottom:50%}
      .bars .ghost{position:absolute;left:2px;right:2px;border:1px dashed var(--amber);opacity:.6}
      svg{width:100%;display:block}
      .arrow{stroke:var(--amber);stroke-width:2.5;stroke-linecap:round;transition:transform .4s ease;transform-origin:16px 112px}
      .cap{margin:0;font-size:14px;text-align:center}
      .legend{display:flex;gap:16px;font-size:12px;color:var(--muted)}
      .legend i{display:inline-block;width:10px;height:10px;margin-right:5px;vertical-align:-1px;background:var(--amber)}
      .legend i.ghost{background:transparent;border:1px dashed var(--amber)}
      .lbl{font:600 12px var(--sans);fill:var(--muted)}</style>`;
  }
  connectedCallback() {
    bindTheme(this);
    this.body = h('div', { class: 'card', role: 'group', 'aria-label': 'How the "Python" row changed from GLM 5.2 to GLM 5.3' });
    this.shadowRoot.append(this.body);
    this.render();
  }
  render() {
    const v = this.version, o = OTHER(v), cur = ROWS[v], other = ROWS[o], half = 75;
    const cols = cur.map((val, i) => {
      const fill = h('span', { class: 'fill' + (val < 0 ? ' neg' : ''), style: { height: `${Math.abs(val) / SCALE * half}px`, transitionDelay: `${i * 8}ms` } });
      const r = (other[i] || 0) / SCALE;
      const ghost = h('span', { class: 'ghost', style: { height: `${Math.abs(r) * half}px`, top: r >= 0 ? `${half - Math.abs(r) * half}px` : '50%' } });
      return h('span', { class: 'col' }, fill, ghost);
    });
    const a = ANGLE[v] * Math.PI / 180, L = 150;
    const dir = svgEl('svg', { viewBox: '0 0 180 130', 'aria-hidden': 'true' },
      svgEl('line', { x1: 16, y1: 112, x2: 16 + L, y2: 112, style: { stroke: 'var(--node)', 'stroke-dasharray': '3 3' } }),
      svgEl('line', { class: 'arrow', x1: 16, y1: 112, x2: 16 + L, y2: 112, style: { transform: `rotate(${ANGLE[v]}deg)` } }),
      svgEl('text', { x: 16, y: 126, class: 'lbl' }, `${v} · ${ANGLE[v]}°`));
    this.body.replaceChildren(
      h('div', { class: 'wrap' },
        h('div', { style: { display: 'grid', gap: 8 } },
          h('p', { class: 'muted', text: 'First 24 of 6,144 numbers' }),
          h('div', { class: 'bars', 'aria-hidden': 'true' }, h('span', { class: 'base' }), ...cols),
          h('div', { class: 'legend' }, h('span', {}, h('i'), v), h('span', {}, h('i', { class: 'ghost' }), o))),
        h('div', { style: { display: 'grid', gap: 8 } }, h('p', { class: 'muted', text: 'Direction of the whole row' }), dir)),
      h('p', { class: 'cap', 'aria-live': 'polite', text: v === 'GLM 5.3'
        ? 'GLM 5.3: all 24 numbers moved, 13 up and 11 down. The whole row turned about 9°.'
        : 'GLM 5.2: the first 24 numbers of the "Python" row. Across the whole row, 6,067 of the 6,144 numbers changed in 5.3 (98.7%); cosine similarity 0.989, so about 9° apart. For scale, "Python" and "Java" in 5.3 point 66° apart.' }),
      h('div', { class: 'row' }, segmented(VERSIONS, v, x => { this.version = x; this.render(); }, 'Pick a version')));
  }
});
