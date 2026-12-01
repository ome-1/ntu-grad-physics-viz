#!/usr/bin/env python3
"""設定首頁與目錄頁的密碼。

repo 只存密碼的 PBKDF2-SHA256 雜湊值（assets/gate.js），不存密碼本身。
這是初步阻擋：題目頁沒有上鎖，知道網址就能開啟；repo 公開時，檔案也看得到。

用法：
    python3 tools/set_password.py          互動輸入（輸入時不顯示）
    echo 'xxx' | python3 tools/set_password.py   從標準輸入讀取（測試用）
"""
import getpass
import hashlib
import os
import pathlib
import sys

ITERATIONS = 200_000
GATE_FILE = pathlib.Path(__file__).resolve().parent.parent / "assets" / "gate.js"


def read_password() -> str:
    if not sys.stdin.isatty():
        return sys.stdin.readline().rstrip("\n")
    first = getpass.getpass("新密碼：")
    if first != getpass.getpass("再輸入一次："):
        sys.exit("兩次輸入不一致，沒有變更。")
    return first


def main() -> None:
    password = read_password()
    if not password:
        sys.exit("密碼不能是空的，沒有變更。")
    salt = os.urandom(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, ITERATIONS)
    GATE_FILE.write_text(
        "// 由 tools/set_password.py 產生：首頁與目錄頁的密碼雜湊值（PBKDF2-SHA256）。\n"
        "// 要改密碼請重新執行 python3 tools/set_password.py，不要手動修改。\n"
        f"window.GATE = {{ salt: '{salt.hex()}', iterations: {ITERATIONS}, hash: '{digest.hex()}' }};\n",
        encoding="utf-8",
    )
    print(f"已更新 {GATE_FILE.relative_to(GATE_FILE.parent.parent)}。commit 並 push 後生效；"
          "已解鎖過的裝置需要重新輸入密碼。")


if __name__ == "__main__":
    main()
