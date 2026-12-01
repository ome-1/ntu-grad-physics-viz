/* 依 catalog.js 產生巢狀目錄與導覽路徑。
 *
 * 用法（放在 catalog.js 之後）：
 *   <script src="<root>assets/nav.js" data-root="<root>" data-path="<本頁 path>"></script>
 *   data-root  從本頁回到網站根目錄的相對路徑，例如 "../../"；首頁留空
 *   data-path  本頁在 catalog.js 中的 path，例如 "modern-physics/108/"；首頁留空
 *
 * 頁面上需要：#catalog（放目錄），可選 #crumbs（導覽路徑）與 #pageTitle（標題）。
 */
(() => {
  const me = document.currentScript;
  const root = me.dataset.root || './';
  const here = me.dataset.path || '';
  const catalog = window.CATALOG || [];
  const KIND = { interactive: '互動', notebook: 'Notebook', figure: '圖表' };

  const h = (tag, props, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else el.setAttribute(k, v);
    }
    for (const kid of kids.flat()) if (kid != null) el.append(kid);
    return el;
  };
  const pageOf = path => root + path + 'index.html';
  const countProblems = n =>
    (n.problems || []).length + (n.children || []).reduce((s, c) => s + countProblems(c), 0);

  function trailTo(nodes, path, trail) {
    for (const n of nodes) {
      const t = (trail || []).concat(n);
      if (n.path === path) return t;
      const found = n.children && trailTo(n.children, path, t);
      if (found) return found;
    }
    return null;
  }

  function problemList(problems) {
    return h('ol', { class: 'problems' }, problems.map(p =>
      h('li', { class: 'problem' },
        h('div', { class: 'pno', text: `第 ${p.no} 題` }),
        h('div', { class: 'pbody' },
          h('div', { class: 'ptitle', text: p.title }),
          p.topic ? h('div', { class: 'ptopic', text: p.topic }) : null,
          h('div', { class: 'items' }, (p.items || []).map(it =>
            h('a', { class: 'item', href: root + it.href },
              h('span', { class: `kind ${it.type}`, text: KIND[it.type] || it.type }),
              h('span', { text: it.label }))))))));
  }

  function nodeBody(n) {
    const parts = (n.children || []).map(nodeBlock);
    if (n.problems && n.problems.length) parts.push(problemList(n.problems));
    if (!parts.length) parts.push(h('p', { class: 'empty', text: '尚未新增題目。' }));
    return parts;
  }

  function nodeBlock(n) {
    const d = h('details', { class: 'node' },
      h('summary', null,
        h('span', { class: 'chev', 'aria-hidden': 'true', text: '▶' }),
        h('span', { class: 'ntitle', text: n.title }),
        h('span', { class: 'count', text: `${countProblems(n)} 題` }),
        h('a', { class: 'open-page', href: pageOf(n.path), text: '單獨開啟' })),
      h('div', { class: 'node-body' }, nodeBody(n)));
    d.open = true;
    return d;
  }

  const mount = document.getElementById('catalog');
  if (!mount) return;

  if (!here) {
    mount.append(h('div', { class: 'tree' },
      catalog.length ? catalog.map(nodeBlock) : h('p', { class: 'empty', text: '尚未新增題目。' })));
    return;
  }

  const trail = trailTo(catalog, here);
  if (!trail) {
    mount.append(h('p', { class: 'empty', text: `catalog.js 裡找不到 path「${here}」，請確認兩邊一致。` }));
    return;
  }
  const node = trail[trail.length - 1];

  const crumbs = document.getElementById('crumbs');
  if (crumbs) {
    crumbs.append(h('a', { href: root + 'index.html', text: '首頁' }));
    for (const n of trail.slice(0, -1)) {
      crumbs.append(h('span', { class: 'sep', 'aria-hidden': 'true', text: '/' }), h('a', { href: pageOf(n.path), text: n.title }));
    }
    crumbs.append(h('span', { class: 'sep', 'aria-hidden': 'true', text: '/' }), h('span', { 'aria-current': 'page', text: node.title }));
  }
  const title = document.getElementById('pageTitle');
  if (title) title.textContent = node.title;

  mount.append(h('div', { class: 'tree' }, nodeBody(node)));
})();
