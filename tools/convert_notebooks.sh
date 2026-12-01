#!/usr/bin/env bash
# 把 notebook 轉成同資料夾、同檔名的 .html，讓 GitHub Pages 可以直接顯示。
#
# 用法（在 repo 根目錄或任何地方執行皆可）：
#   tools/convert_notebooks.sh                     轉換所有 notebook（使用已存的執行結果）
#   tools/convert_notebooks.sh --execute           先重新執行每個 notebook，再轉換
#   tools/convert_notebooks.sh a.ipynb b.ipynb     只轉換指定檔案（也可加 --execute）
set -euo pipefail
cd "$(dirname "$0")/.."

JUPYTER="jupyter"
if [ -x .venv/bin/jupyter ]; then JUPYTER=".venv/bin/jupyter"; fi

EXECUTE=""
if [ "${1:-}" = "--execute" ]; then EXECUTE="--execute"; shift; fi

convert() {
  echo "→ $1"
  if [ -n "$EXECUTE" ]; then
    "$JUPYTER" nbconvert --to notebook --execute --inplace "$1"
  fi
  "$JUPYTER" nbconvert --to html "$1"
}

if [ $# -gt 0 ]; then
  for nb in "$@"; do convert "$nb"; done
else
  find . -name '*.ipynb' -not -path './.venv/*' -not -path '*/.ipynb_checkpoints/*' -print0 |
    while IFS= read -r -d '' nb; do convert "$nb"; done
fi
