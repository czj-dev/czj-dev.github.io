import { int, define, bindTheme, themeVars } from './lib/core.js';

/* 上下文窗口网格：N 格代表整个窗口，第一格是这篇文章（属性：total / post / squares） */
define('context-grid', class extends HTMLElement {
  connectedCallback() {
    bindTheme(this);
    const total = int.format(Number(this.getAttribute('total') || 0));
    const post = this.getAttribute('post') || '';
    const n = Number(this.getAttribute('squares') || 130);
    const style = document.createElement('style');
    style.textContent = `${themeVars}
      :host{display:grid;gap:10px;font:15px/1.5 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:var(--ink)}
      .grid{display:grid;grid-template-columns:repeat(13,1fr);gap:3px;max-width:520px}
      .cell{aspect-ratio:1;border-radius:2px;background:var(--soft);box-shadow:inset 0 0 0 1px var(--line)}
      .cell.on{background:var(--accent)}
      .cap{font-size:14px;color:var(--muted)}
      .cap b{font-family:var(--mono);font-weight:600;color:var(--ink)}`;
    const grid = document.createElement('div'); grid.className = 'grid'; grid.setAttribute('role', 'img');
    grid.setAttribute('aria-label', `Grid of ${n} squares. The whole grid is GLM 5.3's context window, ${total} tokens. One filled square is this post, about ${post} tokens. This post fits about ${n} times.`);
    for (let i = 0; i < n; i++) { const c = document.createElement('div'); c.className = 'cell' + (i === 0 ? ' on' : ''); grid.append(c); }
    const cap = document.createElement('div'); cap.className = 'cap';
    cap.append(`GLM 5.3's context window `);
    const b1 = document.createElement('b'); b1.textContent = total; cap.append(b1, ' tokens · 这篇文章 ≈ ');
    const b2 = document.createElement('b'); b2.textContent = post; cap.append(b2, ` tokens，一格一篇，约 ${n} 篇填满`);
    this.replaceChildren(style, grid, cap);
  }
});
