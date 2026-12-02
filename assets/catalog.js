// 網站目錄。新增題目時只需要改這個檔案，首頁和各層目錄頁會自動更新。
//
// 每個節點（科目、學年度）：
//   title     顯示名稱
//   path      這一層資料夾相對於網站根目錄的路徑，結尾要有 /
//   children  下一層節點（可省略）
//   problems  這一層的題目（可省略）
//
// 每個題目：
//   no     題號（數字或字串，例如 "2(b)"）
//   title  題目名稱
//   topic  主題（可省略）
//   items  頁面清單；type 可用 interactive（互動）、notebook（Notebook 圖表）、figure（圖表）
//          href 是相對於網站根目錄的路徑

window.CATALOG = [
  {
    title: '近代物理',
    path: 'modern-physics/',
    children: [
      {
        title: '108 學年度',
        path: 'modern-physics/108/',
        problems: [
          {
            no: 1,
            title: '方形軌道上的粒子計數',
            topic: '狹義相對論 · 長度收縮與同時性的相對性',
            items: [
              { type: 'interactive', label: '互動模擬與時空圖', href: 'modern-physics/108/q1-square-track/index.html' },
              { type: 'notebook', label: '各邊粒子數隨 β 的變化', href: 'modern-physics/108/q1-square-track/plots.html' }
            ]
          }
        ]
      }
    ]
  }
];
