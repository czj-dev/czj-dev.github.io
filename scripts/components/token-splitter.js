import { int, define, bindTheme, themeVars } from './lib/core.js';

/* GLM 5.3 分词演示：7 个词 × 有/无前导空格，token 与 ID 取自 ngrok open-weight-models 原页面 */
const WORDS = [
  { word: 'unbelievable', space: [[' unbelievable', 50793]], start: [['un', 359], ['belie', 31665], ['vable', 23694]],
    spaceNote: 'With a space in front, the whole word is one token.', startNote: 'Without the space, it splits into un, belie, and vable.' },
  { word: 'strawberry', space: [[' strawberry', 72043]], start: [['str', 495], ['aw', 672], ['berry', 15345]],
    spaceNote: 'With a space in front, strawberry is one token. The model gets no letters to count.', startNote: 'Without the space, it splits into str, aw, and berry.' },
  { word: 'GLM', space: [[' GL', 5588], ['M', 44]], start: [['GL', 3825], ['M', 44]],
    spaceNote: "With a space in front, the model's own name splits into GL and M.", startNote: 'Without the space, it still splits into GL and M, but GL gets a different ID.' },
  { word: 'Pikachu', space: [[' Pikachu', 96108]], start: [['P', 47], ['ik', 1579], ['achu', 64444]],
    spaceNote: 'With a space in front, Pikachu has its own token.', startNote: 'Without the space, it splits into P, ik, and achu.' },
  { word: 'useEffect', space: [[' useEffect', 14223]], start: [['use', 810], ['Effect', 7738]],
    spaceNote: 'With a space in front, this React function has its own token.', startNote: 'Without the space, it splits into use and Effect.' },
  { word: '2026', space: [[' ', 220], ['202', 115937], ['6', 21]], start: [['202', 115937], ['6', 21]],
    spaceNote: 'The space gets its own token, and the digits split into 202 and 6.', startNote: 'Without the space, the digits still split into 202 and 6.' },
  { word: '你好', space: [[' 你', 101726], ['好', 98384]], start: [['你好', 109377]],
    spaceNote: 'With a space in front, the two characters are two tokens.', startNote: 'Without a space in front, both characters share one token.' },
];

define('token-splitter', class extends HTMLElement {
  constructor() {
    super();
    this.word = 'unbelievable'; this.hasSpace = true;
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${themeVars}
      :host{display:flex;flex-direction:column;gap:14px;font:15px/1.5 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:var(--ink)}
      .seg{display:flex;flex-wrap:wrap;gap:4px;background:var(--soft);padding:3px;border-radius:8px;width:max-content;max-width:100%}
      .seg button{border:0;background:transparent;padding:5px 10px;border-radius:6px;font:500 13px system-ui,sans-serif;color:var(--muted);cursor:pointer}
      .seg button[aria-pressed=true]{background:var(--card);color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.15)}
      .bar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
      .count{font:500 13px var(--mono);color:var(--muted)}
      .switch{display:inline-flex;align-items:center;gap:8px;font-size:14px;cursor:pointer;user-select:none}
      .switch input{appearance:none;width:34px;height:20px;border-radius:999px;background:var(--line);position:relative;transition:background .15s;cursor:pointer;margin:0}
      .switch input::after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:var(--card);transition:left .15s}
      .switch input:checked{background:var(--accent)}
      .switch input:checked::after{left:16px}
      ol{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px;min-height:64px;align-content:flex-start}
      li{display:grid;gap:3px;border:1px solid var(--accent);background:var(--accent-soft);border-radius:6px;padding:8px 10px;animation:pop .25s ease both}
      li:nth-child(even){border-color:color-mix(in srgb,var(--accent) 60%,transparent);background:var(--accent-soft2)}
      .t{font:600 17px var(--mono);white-space:pre;line-height:1.2}
      .t .sp{color:var(--muted)}
      .id{font:12px var(--mono);color:var(--muted);font-variant-numeric:tabular-nums}
      .desc{font-size:14px;margin:0}
      .explain{font-size:14px;color:var(--muted);margin:0;min-height:2.6em}
      @keyframes pop{from{opacity:0;transform:translateY(4px) scale(.98)}to{opacity:1;transform:none}}
    </style>
    <div class="bar"><div class="seg" role="group" aria-label="Word"></div><span class="count" aria-hidden="true"></span></div>
    <ol aria-hidden="true"></ol>
    <p class="desc" aria-live="polite"></p>
    <p class="explain" aria-hidden="true"></p>
    <label class="switch"><input type="checkbox" checked> space in front</label>`;
  }
  connectedCallback() {
    bindTheme(this);
    this.seg = this.shadowRoot.querySelector('.seg');
    this.count = this.shadowRoot.querySelector('.count');
    this.list = this.shadowRoot.querySelector('ol');
    this.desc = this.shadowRoot.querySelector('.desc');
    this.explain = this.shadowRoot.querySelector('.explain');
    this.sw = this.shadowRoot.querySelector('input');
    WORDS.forEach(w => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = w.word;
      b.addEventListener('click', () => { this.word = w.word; this.render(); });
      this.seg.append(b);
    });
    this.sw.addEventListener('change', () => { this.hasSpace = this.sw.checked; this.render(); });
    this.render();
  }
  render() {
    const w = WORDS.find(x => x.word === this.word);
    const toks = (this.hasSpace ? w.space : w.start).map(([letters, id]) => ({ letters, id, hasSpace: letters.startsWith(' ') && letters.trim() !== '' }));
    const n = toks.length;
    [...this.seg.children].forEach(b => b.setAttribute('aria-pressed', String(b.textContent === this.word)));
    this.count.textContent = n === 1 ? '1 token' : `${n} tokens`;
    this.list.replaceChildren(...toks.map((t, i) => {
      const li = document.createElement('li'); li.style.animationDelay = `${i * 40}ms`;
      const span = document.createElement('span'); span.className = 't';
      if (t.hasSpace) { const sp = document.createElement('span'); sp.className = 'sp'; sp.textContent = '␣'; span.append(sp, t.letters.trimStart()); }
      else span.textContent = t.letters;
      const id = document.createElement('span'); id.className = 'id'; id.textContent = `ID ${int.format(t.id)}`;
      li.append(span, id); return li;
    }));
    const describe = t => t.letters === ' ' ? `a space, ID ${int.format(t.id)}` : t.hasSpace ? `space, then ${t.letters.trimStart()}, ID ${int.format(t.id)}` : `${t.letters}, ID ${int.format(t.id)}`;
    this.desc.textContent = `${this.word}, ${this.hasSpace ? 'with a space in front' : 'with no space in front'}: ${n === 1 ? '1 token' : n + ' tokens'}. ${toks.map(describe).join(', ')}.`;
    this.explain.textContent = this.hasSpace ? w.spaceNote : w.startNote;
    this.setAttribute('data-tokens', String(n));
  }
});
