/* 共享工具：格式化、DOM/SVG 构造、组件注册守卫、主题暗色跟随、通用样式与小部件
   Archer 主题运行时插拔 css/dark.css 的 link（无 body class）→ 组件把 link 的有无镜像到 host 的 data-theme-dark */
import { PYTHON_ROW_B64 } from './python-row-data.js';

export const fmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
export const int = new Intl.NumberFormat('en-US');
export const fmt3 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
export const fmt4 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 });
export const define = (name, cls) => { if (!customElements.get(name)) customElements.define(name, cls); };
export const SVG_NS = 'http://www.w3.org/2000/svg';

export const svgEl = (tag, attrs = {}, ...children) => {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else el.setAttribute(k, v);
  }
  for (const c of children.flat(9)) {
    if (c == null || c === false) continue;
    if (typeof c === 'string' || typeof c === 'number') el.textContent = c;
    else el.append(c);
  }
  return el;
};

/** 轻量 h()：attrs.class / style 对象 / on* 事件 / text，子节点可嵌套数组 */
export const h = (tag, attrs = {}, ...children) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'text') el.textContent = v;
    else el.setAttribute(k, v);
  }
  for (const c of children.flat(9)) if (c != null && c !== false) el.append(c);
  return el;
};

const isDark = () => !!document.querySelector('head link#stylesheet-theme-dark[rel="stylesheet"]');
const subs = new Set();
let started = false;
function startThemeWatch() {
  if (started) return;
  started = true;
  const fire = () => { const d = isDark(); subs.forEach(fn => fn(d)); };
  new MutationObserver(fire).observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ['rel', 'href'] });
}

/** 把主题亮/暗状态镜像到 host 的 data-theme-dark 属性，shadow 样式据此切换变量 */
export function bindTheme(host) {
  startThemeWatch();
  const apply = d => host.toggleAttribute('data-theme-dark', d);
  apply(isDark());
  subs.add(apply);
}

/** 组件通用变量：亮色默认 + 暗色覆盖，值对齐 Archer 的 light/dark.css */
export const themeVars = `
  :host{--ink:#2b2b2b;--muted:#8a8a8a;--line:#e6e6e6;--card:#fff;--soft:#f0f0f0;--node:#737373;
    --accent:#0f766e;--accent-soft:#ccfbf1;--accent-soft2:#f0fdfa;--amber:#d97706;--amber-soft:#fef3c7;
    --pink:#db2777;--pink-soft:#fce7f3;--lime:#65a30d;--lime-soft:#ecfccb;--purple:#7c3aed;
    --mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;--sans:system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}
  :host([data-theme-dark]){--ink:rgba(255,255,255,.87);--muted:rgba(255,255,255,.45);--line:rgba(255,255,255,.12);--card:#1e1e1e;--soft:#262626;--node:rgba(255,255,255,.6);
    --accent:#2dd4bf;--accent-soft:rgba(45,212,191,.12);--accent-soft2:rgba(45,212,191,.07);--amber:#fbbf24;--amber-soft:rgba(251,191,36,.12);
    --pink:#f472b6;--pink-soft:rgba(244,114,182,.14);--lime:#a3e635;--lime-soft:rgba(163,230,53,.14);--purple:#a78bfa}`;

/** 通用部件样式：分段控件 / 进度条 / 统计卡 / 说明文字 */
export const baseCss = `
  :host{font:15px/1.5 var(--sans);color:var(--ink)}
  .card{display:grid;gap:16px;padding:20px 22px;border:1px solid var(--line);border-radius:14px;background:var(--card)}
  .seg{display:inline-flex;flex-wrap:wrap;gap:4px;background:var(--soft);padding:3px;border-radius:8px;max-width:100%}
  .seg button{border:0;background:transparent;padding:5px 10px;border-radius:6px;font:500 13px var(--sans);color:var(--muted);cursor:pointer}
  .seg button[aria-pressed=true]{background:var(--card);color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.15)}
  .bar{height:8px;border-radius:999px;background:var(--soft);overflow:hidden}
  .bar-fill{display:block;height:100%;background:var(--accent);border-radius:inherit;transition:width .4s ease}
  .stat{display:grid;gap:4px}
  .stat .k{font-size:12px;color:var(--muted)}
  .stat .v{font:600 22px/1.1 var(--mono);font-variant-numeric:tabular-nums}
  .stat .d{font-size:12px;color:var(--muted)}
  .muted{font-size:12px;color:var(--muted)}
  .hide{display:none!important}
  .row{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
  .btn{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:8px;padding:6px 12px;font:500 13px var(--sans);cursor:pointer}
  .btn:disabled{opacity:.45;cursor:default}
  .btn.primary{background:var(--accent);border-color:var(--accent);color:#fff}
  .chip{display:inline-flex;align-items:center;border-radius:6px;padding:4px 8px;font:600 13px var(--mono);white-space:pre;border:1px solid var(--accent);background:var(--accent-soft)}
  .chip.pink{border-color:var(--pink);background:var(--pink-soft)}
  .chip.ghost{border-style:dashed;color:var(--muted);background:transparent}
  .grid2{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(180px,1fr))}
  table{border-collapse:collapse;width:100%;font-size:13px}
  th,td{padding:6px 8px;border-bottom:1px solid var(--line);text-align:left;vertical-align:middle}
  th{font-weight:600;color:var(--muted);font-size:12px}
  td.mono{font-family:var(--mono);font-variant-numeric:tabular-nums;text-align:right}`;

export const segmented = (items, value, onChange, label = 'Pick one') => {
  const seg = h('div', { class: 'seg', role: 'group', 'aria-label': label });
  const paint = v => [...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
  for (const it of items) {
    const b = h('button', { type: 'button', 'data-v': it, text: it });
    b.addEventListener('click', () => { paint(it); onChange(it); });
    seg.append(b);
  }
  paint(value);
  return seg;
};

export const bar = (value, max = 100, color) => h('div', { class: 'bar' }, h('span', { class: 'bar-fill', style: { width: Math.max(0, Math.min(100, value / max * 100)) + '%', ...(color ? { background: color } : {}) } }));

/** BF16 little-endian base64 → Float32Array（与原页面 Ki 解码器等价） */
export const decodeBf16 = b64 => {
  const t = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const n = new Float32Array(t.length / 2), dv = new DataView(new ArrayBuffer(4));
  for (let i = 0; i < n.length; i++) { dv.setUint8(2, t[2 * i]); dv.setUint8(3, t[2 * i + 1]); n[i] = dv.getFloat32(0, true); }
  return n;
};
export const pythonRow = () => decodeBf16(PYTHON_ROW_B64);
