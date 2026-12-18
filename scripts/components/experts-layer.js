import { h, int, define, bindTheme, themeVars, baseCss } from './lib/core.js';

/* 一层 256 个专家：每个 token 路由到 8 个。第一个 token 的 8 个专家是真实数据，之后每按一次 Next 随机再选 8 个（原页面同款） */
const FIRST = [9, 38, 71, 120, 147, 182, 203, 236];
const COMPOSITION = [['experts', 97.5], ['attention', 1.8], ['words', 0.3], ['other', 0.5]];
const COLOR = { experts: 'var(--lime)', attention: 'var(--node)', words: 'var(--accent)', other: 'var(--muted)' };

define('experts-layer', class extends HTMLElement {
  constructor() {
    super();
    this.tokens = [FIRST];
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${themeVars}${baseCss}
      :host{display:grid;gap:14px;outline:none}
      .wrap{display:grid;gap:16px;grid-template-columns:minmax(0,1fr)}
      .wrap>*{min-width:0}
      .controls{display:grid;gap:12px}
      @media (min-width:700px){.wrap{grid-template-columns:minmax(0,20rem) minmax(0,1fr);align-items:start}}
      .grid{display:grid;grid-template-columns:repeat(16,minmax(0,1fr));gap:3px}
      .sq{aspect-ratio:1;border-radius:3px;background:var(--soft);box-shadow:inset 0 0 0 1px var(--line);transition:background .25s,transform .25s}
      .sq.earlier{background:color-mix(in srgb,var(--node) 55%,transparent)}
      .sq.current{background:var(--lime);transform:scale(1.08)}
      .legend{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:var(--muted)}
      .legend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:-1px}
      .comp{display:flex;height:10px;border-radius:999px;overflow:hidden}
      .comp i{display:block;height:100%;transition:width .4s}
      .compLbl{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--muted)}
      .compLbl i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px}
      .status{margin:0;font-size:14px}
      .keys{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
      kbd{font:600 11px var(--mono);border:1px solid var(--line);border-bottom-width:2px;border-radius:4px;padding:2px 6px;background:var(--soft);color:var(--muted)}</style>`;
  }
  connectedCallback() {
    bindTheme(this);
    this.body = h('div', { class: 'card', role: 'group', tabindex: '-1', 'aria-label': 'Inside GLM 5.3' });
    this.body.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.target.closest('button, a, input')) { e.preventDefault(); this.next(); } });
    this.shadowRoot.append(this.body);
    this.render();
  }
  next() {
    const s = new Set();
    while (s.size < 8) s.add(Math.floor(Math.random() * 256));
    this.tokens.push([...s]);
    this.render();
  }
  render() {
    const cur = this.tokens[this.tokens.length - 1], used = new Set(this.tokens.flat());
    const grid = h('div', { class: 'grid', role: 'img', 'aria-label': `One layer of 256 routed experts. This token uses 8. Earlier tokens used ${used.size - 8} more. ${256 - used.size} are not used yet.` });
    for (let i = 0; i < 256; i++) grid.append(h('span', { class: 'sq' + (cur.includes(i) ? ' current' : used.has(i) ? ' earlier' : '') }));
    const comp = h('div', { class: 'comp' }, ...COMPOSITION.map(([k, v]) => h('i', { style: { width: v + '%', background: COLOR[k] }, title: `${k} ${v}%` })));
    this.body.replaceChildren(
      h('div', { class: 'wrap' },
        h('div', { class: 'controls' },
          h('p', { class: 'status', 'aria-live': 'polite', text: `This token uses 8. Earlier tokens used ${used.size - 8} more. ${256 - used.size} are not used yet.` }),
          h('div', { class: 'legend' }, h('span', {}, h('i', { style: { background: 'var(--lime)' } }), 'current'), h('span', {}, h('i', { style: { background: 'var(--node)' } }), 'earlier'), h('span', {}, h('i', { style: { background: 'var(--soft)' } }), 'unused')),
          h('div', { class: 'keys' }, h('button', { class: 'btn primary', type: 'button', onclick: () => this.next(), text: 'Next token' }), h('kbd', { text: 'Enter' }),
            h('button', { class: 'btn', type: 'button', onclick: () => { this.tokens = [FIRST]; this.render(); }, text: 'Start over', disabled: this.tokens.length === 1 ? '' : null })),
          h('div', { style: { display: 'grid', gap: 6 } }, h('div', { class: 'muted', text: 'What the weights are, by share' }), comp,
            h('div', { class: 'compLbl' }, ...COMPOSITION.map(([k, v]) => h('span', {}, h('i', { style: { background: COLOR[k] } }), `${k} ${v}%`)))),
          h('p', { class: 'muted', text: `${int.format(used.size)} of 256 experts have had at least one token so far.` })),
        grid));
  }
});
