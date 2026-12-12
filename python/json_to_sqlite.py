"""將單字 JSON 陣列匯入 SQLite。用法: python json_to_sqlite.py words.json [words.db]"""
import json
import sqlite3
import sys
from pathlib import Path


def import_words(json_path: Path, db_path: Path) -> int:
    with json_path.open('r', encoding='utf-8-sig') as file:
        words = json.load(file)
    if not isinstance(words, list):
        raise ValueError('JSON 最外層必須是單字物件的陣列。')

    with sqlite3.connect(db_path) as conn:
        conn.execute('PRAGMA foreign_keys = ON')
        conn.executescript('''
        CREATE TABLE IF NOT EXISTS words (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            english_word TEXT NOT NULL UNIQUE,
            chinese_definition TEXT NOT NULL,
            star_rating INTEGER CHECK (star_rating BETWEEN 0 AND 5),
            toeic_score_range TEXT,
            category TEXT
        );
        CREATE TABLE IF NOT EXISTS parts_of_speech (
            word_id INTEGER NOT NULL,
            position INTEGER NOT NULL,
            part_of_speech TEXT NOT NULL,
            PRIMARY KEY (word_id, position),
            FOREIGN KEY (word_id) REFERENCES words(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS word_forms (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            word_id INTEGER NOT NULL,
            part_of_speech TEXT NOT NULL,
            position INTEGER NOT NULL,
            FOREIGN KEY (word_id) REFERENCES words(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS word_form_items (
            word_form_id INTEGER NOT NULL,
            position INTEGER NOT NULL,
            form TEXT NOT NULL,
            PRIMARY KEY (word_form_id, position),
            FOREIGN KEY (word_form_id) REFERENCES word_forms(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS examples (
            word_id INTEGER NOT NULL,
            position INTEGER NOT NULL,
            english TEXT NOT NULL,
            chinese TEXT NOT NULL,
            PRIMARY KEY (word_id, position),
            FOREIGN KEY (word_id) REFERENCES words(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS exam_tips (
            word_id INTEGER NOT NULL,
            position INTEGER NOT NULL,
            tip TEXT NOT NULL,
            PRIMARY KEY (word_id, position),
            FOREIGN KEY (word_id) REFERENCES words(id) ON DELETE CASCADE
        );
        ''')
        for index, word in enumerate(words, start=1):
            if not isinstance(word, dict):
                raise ValueError(f'第 {index} 筆資料不是 JSON 物件')
            english = word['english_word']
            if not isinstance(english, str) or not english.strip():
                raise ValueError(f'第 {index} 筆 english_word 不可為空')
            rating = word.get('star_rating')
            if rating is not None and (type(rating) is not int or not 0 <= rating <= 5):
                raise ValueError(f'第 {index} 筆 star_rating 必須是 0 至 5 的整數')
            conn.execute('''
                INSERT INTO words (english_word, chinese_definition, star_rating, toeic_score_range, category)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT(english_word) DO UPDATE SET
                    chinese_definition=excluded.chinese_definition,
                    star_rating=excluded.star_rating,
                    toeic_score_range=excluded.toeic_score_range,
                    category=excluded.category
            ''', (english, word['chinese_definition'], rating,
                  word.get('toeic_score_range'), word.get('category')))
            word_id = conn.execute('SELECT id FROM words WHERE english_word = ?', (english,)).fetchone()[0]
            # 重新匯入同一單字時，先清除舊的附屬資料，避免重複。
            conn.execute('DELETE FROM parts_of_speech WHERE word_id = ?', (word_id,))
            conn.execute('DELETE FROM word_forms WHERE word_id = ?', (word_id,))
            conn.execute('DELETE FROM examples WHERE word_id = ?', (word_id,))
            conn.execute('DELETE FROM exam_tips WHERE word_id = ?', (word_id,))
            for pos, part in enumerate(word.get('parts_of_speech', [])):
                conn.execute('INSERT INTO parts_of_speech VALUES (?, ?, ?)', (word_id, pos, part))
            for pos, group in enumerate(word.get('word_forms', [])):
                cursor = conn.execute('INSERT INTO word_forms (word_id, part_of_speech, position) VALUES (?, ?, ?)',
                                      (word_id, group['part_of_speech'], pos))
                for form_pos, form in enumerate(group.get('forms', [])):
                    conn.execute('INSERT INTO word_form_items VALUES (?, ?, ?)', (cursor.lastrowid, form_pos, form))
            for pos, example in enumerate(word.get('examples', [])):
                conn.execute('INSERT INTO examples VALUES (?, ?, ?, ?)',
                             (word_id, pos, example['english'], example['chinese']))
            for pos, tip in enumerate(word.get('exam_tips', [])):
                conn.execute('INSERT INTO exam_tips VALUES (?, ?, ?)', (word_id, pos, tip))
    return len(words)


if __name__ == '__main__':
    if len(sys.argv) not in (2, 3):
        print('用法: python json_to_sqlite.py words.json [words.db]')
        sys.exit(1)
    source = Path(sys.argv[1])
    target = Path(sys.argv[2]) if len(sys.argv) == 3 else Path('words.db')
    try:
        count = import_words(source, target)
        print(f'成功匯入 {count} 筆單字，資料庫：{target}')
    except (OSError, ValueError, KeyError, TypeError, sqlite3.Error, json.JSONDecodeError) as error:
        print(f'匯入失敗：{error}', file=sys.stderr)
        sys.exit(1)
