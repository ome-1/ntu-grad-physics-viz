/* 依 catalog.js 產生巢狀目錄與導覽路徑。
 *
 * 用法（放在 catalog.js 之後）：
 *   <script src="<root>assets/nav.js" data-root="<root>" data-path="<本頁 path>"></script>
 *   data-root  從本頁回到網站根目錄的相對路徑，例如 "../../"；首頁留空
 *   data-path  本頁在 catalog.js 中的 path，例如 "modern-physics/108/"；首頁留空
 *
 * 頁面上需要：#catalog（放目錄），可選 #crumbs（導覽路徑）與 #pageTitle（標題）。
 *
 * 購買詳解訊息：若頁面先載入了 notice.js（window.NOTICE），目錄位置會先顯示訊息與賣場連結；
 * NOTICE.showCatalog 為 false 時，線上版不列出題目連結（本機預覽仍會列出）。
 * 這只是不顯示連結：題目頁本身沒有上鎖，知道網址就能直接開啟。
 */
(() => {
  const me = document.currentScript;
  const root = me.dataset.root || './';
  const here = me.dataset.path || '';
  const catalog = window.CATALOG || [];
  const NOTICE = window.NOTICE;
  const isLocal = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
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

  function noticeCard() {
    if (!NOTICE) return null;
    return h('section', { class: 'notice', 'aria-label': '購買詳解' },
      h('p', { text: NOTICE.message }),
      NOTICE.linkHref
        ? h('a', { class: 'notice-btn', href: NOTICE.linkHref, target: '_blank', rel: 'noopener', text: NOTICE.linkLabel || '前往賣場' })
        : null);
  }

  function render() {
    let body;
    if (!here) {
      body = catalog.length ? catalog.map(nodeBlock) : h('p', { class: 'empty', text: '尚未新增題目。' });
    } else {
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
      body = nodeBody(node);
    }

    const notice = noticeCard();
    if (notice) mount.append(notice);
    if (!NOTICE || NOTICE.showCatalog) {
      mount.append(h('div', { class: 'tree' }, body));
    } else if (isLocal) {
      mount.append(
        h('p', { class: 'local-note', text: '本機預覽才會顯示以下目錄；線上版只顯示上面的訊息（見 assets/notice.js）。' }),
        h('div', { class: 'tree' }, body));
    }
  }

  render();
})();
