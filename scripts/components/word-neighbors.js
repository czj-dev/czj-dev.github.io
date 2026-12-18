import { h, int, fmt3, define, bindTheme, themeVars, baseCss, bar } from './lib/core.js';
import { WORDS, NEIGHBORS } from './lib/neighbors-data.js';

/* 嵌入表近邻：GLM 5.3 把哪些词放得最近（124 个词、top 5 ≥ 0.22，数据取自 ngrok open-weight-models） */
const SUGGESTED = ['Toyota', 'Messi', 'pizza', 'Batman', 'Netflix', 'mouse'];

define('word-neighbors', class extends HTMLElement {
  constructor() {
    super();
    this.word = 'Toyota';
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${themeVars}${baseCss}
      :host{display:grid;gap:14px}
      .picker{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
      input{font:15px var(--sans);padding:7px 10px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink);min-width:200px;max-width:220px}
      .sugg{display:flex;gap:6px;flex-wrap:wrap}
      .sugg button{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:4px 10px;font-size:13px;cursor:pointer}
      .sugg button[aria-pressed=true]{border-color:var(--accent);background:var(--accent-soft)}
      .list{display:grid;gap:10px}
      .item{display:grid;grid-template-columns:5.5em 1fr 3.5em;gap:10px;align-items:center;font-size:14px}
      .item b{font-family:var(--mono);font-weight:600}
      .item .s{font-family:var(--mono);color:var(--muted);text-align:right;font-variant-numeric:tabular-nums}
      .cap{margin:0;font-size:14px}
      .empty{margin:0;font-size:14px;color:var(--muted)}</style>`;
  }
  connectedCallback() {
    bindTheme(this);
    this.body = h('div', { class: 'card', role: 'group', 'aria-label': 'Which words GLM 5.3 keeps close together' });
    this.shadowRoot.append(this.body);
    this.render();
  }
  setWord(w) {
    const hit = WORDS.find(x => x.word === w) || WORDS.find(x => x.word.toLowerCase() === String(w).toLowerCase());
    if (hit) { this.word = hit.word; this.render(); }
  }
  render() {
    const w = this.word;
    const entry = WORDS.find(x => x.word === w);
    const near = NEIGHBORS[w] || [];
    const items = near.map(([word, score]) => {
      const name = h('b', { text: word });
      const s = h('span', { class: 's', text: fmt3.format(score) });
      return h('div', { class: 'item' }, name, bar(score, 0.5, 'var(--accent)'), s);
    });
    const list = h('div', { class: 'list' }, ...items);
    const input = h('input', { type: 'text', list: 'wn-words', placeholder: 'Type a word…', value: w, 'aria-label': 'Word' });
    input.addEventListener('change', () => this.setWord(input.value.trim()));
    input.addEventListener('keydown', e => { if (e.key === 'Enter') this.setWord(input.value.trim()); });
    const dl = h('datalist', { id: 'wn-words' }, ...WORDS.map(x => h('option', { value: x.word })));
    const sugg = h('div', { class: 'sugg', role: 'group', 'aria-label': 'Try' });
    for (const s of SUGGESTED) {
      const b = h('button', { type: 'button', text: s, 'aria-pressed': String(s === w) });
      b.addEventListener('click', () => this.setWord(s));
      sugg.append(b);
    }
    const capLead = h('span', { class: 'muted', text: 'Words GLM 5.3 stores closest to ' });
    const capWord = h('b', { text: w });
    const capTok = entry ? h('span', { class: 'muted', text: `  (token ${entry.token.replace('Ġ', '␣')} · ID ${int.format(entry.id)})` }) : null;
    const cap = h('p', { class: 'cap', 'aria-live': 'polite' }, capLead, capWord, capTok);
    const body = near.length ? list : h('p', { class: 'empty', text: 'No saved neighbors for this word.' });
    const picker = h('div', { class: 'picker' }, input, dl, sugg);
    const note = h('p', { class: 'muted', style: { margin: 0 }, text: 'Cosine similarity between embedding rows. Only the words listed here are compared, top 5 at 0.22 or more.' });
    this.body.replaceChildren(cap, body, picker, note);
  }
});
