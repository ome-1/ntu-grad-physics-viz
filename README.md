# 台大研究所物理考題視覺化

台大研究所入學考試物理題目的互動模擬與圖表，以純 HTML 架設在 GitHub Pages 上，不需要任何建置步驟。網站是輔助理解的視覺化；完整的手寫詳解在蝦皮賣場販售，不放上網站（`manuscripts/` 只留在本機）。

網站：<https://ome-1.github.io/ntu-grad-physics-viz/>

- **互動頁面**：單一 HTML 檔，可調參數的動畫與模擬。
- **Notebook 圖表**：用 Jupyter notebook 畫圖，轉成 HTML 後放上網站。

## 資料夾結構

資料夾結構就是網址結構，分成「科目 → 學年度 → 題目」三層，各層數量沒有限制。資料夾名稱用英文小寫與 `-`，頁面上顯示的中文名稱寫在 `assets/catalog.js`。

```
.
├── index.html                    首頁：完整的巢狀目錄
├── assets/
│   ├── catalog.js                網站目錄（新增題目只改這裡）
│   ├── nav.js                    依 catalog.js 產生目錄與導覽路徑
│   ├── notice.js                 首頁的購買詳解訊息與賣場連結
│   └── site.css                  目錄頁共用樣式
├── modern-physics/               科目：近代物理
│   ├── index.html                這一層的目錄頁
│   └── 108/                      學年度
│       ├── index.html
│       └── q1-square-track/      第 1 題
│           ├── index.html        互動模擬與時空圖
│           ├── plots.ipynb       畫圖用 notebook
│           └── plots.html        由 plots.ipynb 轉出
├── general-physics/              科目：普通物理（同樣的結構）
├── tools/convert_notebooks.sh    把 notebook 轉成 HTML
└── requirements.txt              notebook 用的 Python 套件
```

命名方式：

| 層級 | 資料夾名稱 | 例子 |
|---|---|---|
| 科目 | 英文名稱 | `modern-physics`（近代物理）、`general-physics`（普通物理） |
| 學年度 | 民國年 | `108`、`113` |
| 題目 | `q` + 題號 + 簡短英文 | `q1-square-track`、`q3-compton-scattering` |

## 新增一題

1. 建立資料夾，例如 `modern-physics/109/q2-hydrogen-atom/`。
2. 放入頁面：
   - 互動頁面寫成該資料夾的 `index.html`。開頭的導覽路徑可以照 `108/q1-square-track/index.html` 修改。
   - 題目頁只放模擬、動畫與圖表，不放完整推導。頁尾的蝦皮連結卡片（`<section class="shop">`）也照第 1 題複製。
   - Notebook 放在同一個資料夾，例如 `plots.ipynb`。第一格 Markdown 放回上層的連結，轉出的網頁才有路可以回去。網頁標題取自 notebook metadata 的 `title`（VS Code 或 JupyterLab 的 notebook metadata 編輯器可以設定），沒設定時會顯示檔名。
3. 有 notebook 的話，轉成 HTML：
   ```bash
   tools/convert_notebooks.sh --execute modern-physics/109/q2-hydrogen-atom/plots.ipynb
   ```
4. 在 `assets/catalog.js` 加上這一題。第一次出現的學年度或科目，也要加一個節點，並把任一個現有的目錄頁 `index.html` 複製到新資料夾，改掉其中的 `data-root`、`data-path` 和 `<title>`。
5. Commit 並 push，GitHub Pages 約一分鐘後更新。

## 蝦皮賣場連結

首頁和各層目錄頁在目錄上方顯示購買詳解的訊息與蝦皮賣場連結，訊息文字、連結寫在 `assets/notice.js`。每個題目頁的頁尾也有一張同樣連到賣場的卡片。

- `showCatalog: true`（目前）：目錄公開，顯示在訊息下方。
- `showCatalog: false`：線上版只顯示訊息、不列出題目連結；本機預覽（`localhost`）時仍會顯示目錄。
- 新增目錄頁時，記得保留 `notice.js` 那一行 `<script>`。
- 換賣場網址時，`assets/notice.js` 和各題目頁都要改。可以先列出所有用到的地方：

  ```bash
  grep -rl --exclude-dir=.venv --exclude-dir=manuscripts 'shopee.tw' .
  ```

## Notebook 環境

```bash
python3 -m venv .venv
```

```bash
.venv/bin/pip install -r requirements.txt
```

`tools/convert_notebooks.sh` 會自動使用 `.venv` 裡的 Jupyter。不加參數會轉換所有 notebook（使用已存的執行結果），加 `--execute` 會先重新執行再轉換。

## 本機預覽

```bash
python3 -m http.server 8000
```

然後開啟 <http://localhost:8000>。

## 發布到 GitHub Pages

Repo 的 Settings → Pages → Build and deployment：Source 選 **Deploy from a branch**，Branch 選 `main`、資料夾選 `/ (root)`。免費帳號的 Pages 需要公開 repo。

根目錄的 `.nojekyll` 讓 GitHub 直接提供檔案，不經過 Jekyll 處理。
