/* 共享工具：格式化、SVG 构造、组件注册守卫、主题暗色跟随（Archer 运行时插拔 css/dark.css 的 link，无 body class） */
export const fmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
export const int = new Intl.NumberFormat('en-US');
export const define = (name, cls) => { if (!customElements.get(name)) customElements.define(name, cls); };
export const SVG_NS = 'http://www.w3.org/2000/svg';

export const svgEl = (tag, attrs = {}, text) => {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else el.setAttribute(k, v);
  }
  if (text != null) el.textContent = text;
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
    --pink:#db2777;--pink-soft:#fce7f3;--mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
  :host([data-theme-dark]){--ink:rgba(255,255,255,.87);--muted:rgba(255,255,255,.45);--line:rgba(255,255,255,.12);--card:#1e1e1e;--soft:#262626;--node:rgba(255,255,255,.6);
    --accent:#2dd4bf;--accent-soft:rgba(45,212,191,.12);--accent-soft2:rgba(45,212,191,.07);--amber:#fbbf24;--amber-soft:rgba(251,191,36,.12);
    --pink:#f472b6;--pink-soft:rgba(244,114,182,.14)}`;
