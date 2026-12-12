import sqlite3
import json

# 讀取 JSON
with open("words.json", "r", encoding="utf-8") as f:
    words = json.load(f)

# 連接 SQLite
conn = sqlite3.connect("words.db")

# 建立 Cursor
cursor = conn.cursor()

# 建立資料表
cursor.execute("""
CREATE TABLE IF NOT EXISTS words (
    id INTEGER PRIMARY KEY,
    english TEXT NOT NULL,
    chinese TEXT NOT NULL,
    level TEXT
)
""")

# 將 JSON 匯入資料庫
for word in words:
    cursor.execute("""
        INSERT OR REPLACE INTO words
        (id, english, chinese, level)
        VALUES (?, ?, ?, ?)
    """, (
        word["id"],
        word["english"],
        word["chinese"],
        word["level"]
    ))

# 儲存變更
conn.commit()

# 關閉資料庫
conn.close()

print("JSON 匯入 SQLite 完成！")