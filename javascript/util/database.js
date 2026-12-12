/**
 * SQLite 單字資料庫管理模組（瀏覽器、GitHub Pages 可用）
 * 依賴 sql.js 1.10.3，使用 ES Module 動態載入。
 * 注意：寫入僅在記憶體中生效，不會回寫 GitHub Pages 的 .db 檔案。
 */
const SQL_JS_VERSION = '1.10.3';
const SQL_JS_BASE = `https://cdnjs.cloudflare.com/ajax/libs/sql.js/${SQL_JS_VERSION}/`;
let sqlPromise;
let dbPromise;

async function loadSqlJs() {
  if (!sqlPromise) {
    sqlPromise = (async () => {
      if (typeof globalThis.initSqlJs !== 'function') {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = `${SQL_JS_BASE}sql-wasm.js`;
          script.onload = resolve;
          script.onerror = () => reject(new Error('無法載入 sql.js，請確認網路連線'));
          document.head.appendChild(script);
        });
      }
      return globalThis.initSqlJs({ locateFile: file => `${SQL_JS_BASE}${file}` });
    })().catch(error => { sqlPromise = null; throw error; });
  }
  return sqlPromise;
}

/** 初始化資料庫；預設 database/words.db。 */
export async function initDatabase(url = '../../database/words.db') {
  if (!dbPromise) {
    dbPromise = (async () => {
      const [SQL, response] = await Promise.all([loadSqlJs(), fetch(url)]);
      if (!response.ok) throw new Error(`資料庫下載失敗：HTTP ${response.status} (${url})`);
      const bytes = new Uint8Array(await response.arrayBuffer());
      const db = new SQL.Database(bytes);
      const table = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name='words'");
      if (!table.length) { db.close(); throw new Error('資料庫缺少 words 資料表'); }
      return db;
    })().catch(error => { dbPromise = null; throw error; });
  }
  return dbPromise;
}

function queryRows(db, sql, params = []) {
  const statement = db.prepare(sql);
  try {
    statement.bind(params);
    const rows = [];
    while (statement.step()) rows.push(statement.getAsObject());
    return rows;
  } finally {
    statement.free();
  }
}

const BASE_COLUMNS = 'id, english_word, chinese_definition, star_rating, toeic_score_range, category';

/** 所有單字基本資料；可依 category、minRating、toeicRange 篩選。 */
export async function getWords({ category, minRating, toeicRange, limit = 100, offset = 0 } = {}) {
  const db = await initDatabase();
  const conditions = [];
  const params = [];
  if (category != null && category !== '') { conditions.push('category = ?'); params.push(category); }
  if (minRating != null) {
    if (!Number.isInteger(minRating) || minRating < 0 || minRating > 5) throw new RangeError('minRating 必須是 0 至 5 的整數');
    conditions.push('star_rating >= ?'); params.push(minRating);
  }
  if (toeicRange != null && toeicRange !== '') { conditions.push('toeic_score_range = ?'); params.push(toeicRange); }


  if (!Number.isInteger(limit) || limit < 1 || limit > 20000) throw new RangeError('limit 必須是 1 至 10000 的整數');
  if (!Number.isInteger(offset) || offset < 0) throw new RangeError('offset 必須是非負整數');
  const where = conditions.length ? ` WHERE ${conditions.join(' AND ')}` : '';
  return queryRows(db, `SELECT ${BASE_COLUMNS} FROM words${where} ORDER BY id LIMIT ? OFFSET ?`, [...params, limit, offset]);
}

/** 依主鍵取得單字完整資訊；找不到回傳 null。 */
export async function getWordById(id) {
  if (!Number.isInteger(id) || id < 1) throw new TypeError('id 必須是正整數');
  const db = await initDatabase();
  const word = queryRows(db, `SELECT ${BASE_COLUMNS} FROM words WHERE id = ?`, [id])[0];
  if (!word) return null;
  const parts = queryRows(db, 'SELECT part_of_speech FROM parts_of_speech WHERE word_id = ? ORDER BY position', [id]);
  const forms = queryRows(db, 'SELECT id, part_of_speech FROM word_forms WHERE word_id = ? ORDER BY position', [id]);
  const examples = queryRows(db, 'SELECT english, chinese FROM examples WHERE word_id = ? ORDER BY position', [id]);
  const tips = queryRows(db, 'SELECT tip FROM exam_tips WHERE word_id = ? ORDER BY position', [id]);
  return {
    ...word,
    parts_of_speech: parts.map(row => row.part_of_speech),
    word_forms: forms.map(group => ({
      part_of_speech: group.part_of_speech,
      forms: queryRows(db, 'SELECT form FROM word_form_items WHERE word_form_id = ? ORDER BY position', [group.id]).map(row => row.form)
    })),
    examples,
    exam_tips: tips.map(row => row.tip)
  };
}

/** 依英文精確查詢（不分大小寫）；找不到回傳 null。 */
export async function getWordByEnglish(english) {
  if (typeof english !== 'string' || !english.trim()) throw new TypeError('english 必須是非空字串');
  const db = await initDatabase();
  const rows = queryRows(db, 'SELECT id FROM words WHERE english_word = ? COLLATE NOCASE LIMIT 1', [english.trim()]);
  return rows.length ? getWordById(rows[0].id) : null;
}

/** 依英文或中文關鍵字模糊搜尋；% 和 _ 視為一般字元。 */
export async function searchWords(keyword, { limit = 50 } = {}) {
  if (typeof keyword !== 'string') throw new TypeError('keyword 必須是字串');
  if (!Number.isInteger(limit) || limit < 1 || limit > 10000) throw new RangeError('limit 必須是 1 至 10000 的整數');
  const db = await initDatabase();
  const escaped = keyword.trim().replace(/[\\%_]/g, '\\$&');
  const pattern = `%${escaped}%`;
  return queryRows(db, `SELECT ${BASE_COLUMNS} FROM words WHERE english_word LIKE ? ESCAPE '\\' OR chinese_definition LIKE ? ESCAPE '\\' ORDER BY id LIMIT ?`, [pattern, pattern, limit]);
}

/** 取得所有分類。 */
export async function getCategories() {
  const db = await initDatabase();
  return queryRows(db, "SELECT DISTINCT category FROM words WHERE category IS NOT NULL AND category <> '' ORDER BY category").map(row => row.category);
}

/** 隨機取得 count 筆單字基本資料。 */
export async function getRandomWords(count = 1) {
  if (!Number.isInteger(count) || count < 1 || count > 1000) throw new RangeError('count 必須是 1 至 1000 的整數');
  const db = await initDatabase();
  return queryRows(db, `SELECT ${BASE_COLUMNS} FROM words ORDER BY RANDOM() LIMIT ?`, [count]);
}

/** 單字總數。 */
export async function getWordCount() {
  const db = await initDatabase();
  return queryRows(db, 'SELECT COUNT(*) AS count FROM words')[0].count;
}

/** 取得單字例句。 */
export async function getExamples(id) {
  const word = await getWordById(id);
  return word?.examples ?? [];
}

/** 取得單字考試技巧。 */
export async function getExamTips(id) {
  const word = await getWordById(id);
  return word?.exam_tips ?? [];
}

/** 取得單字變化。 */
export async function getWordForms(id) {
  const word = await getWordById(id);
  return word?.word_forms ?? [];
}

/** 取得單字詞性。 */
export async function getWordPartsOfSpeech(id) {
  const word = await getWordById(id);
  return word?.parts_of_speech ?? [];
}

// 取得全部單字
export async function getAllWords() {

    const allWords = [];

    const limit = 1000;
    let offset = 0;

    while (true) {

        // 每次取得 1000 筆單字
        const words = await getWords({
            limit: limit,
            offset: offset
        });

        // 加入所有單字陣列
        allWords.push(...words);

        // 如果這次取得的資料不足 1000 筆
        // 代表已經讀取完畢
        if (words.length < limit) {
            break;
        }

        // 更新 offset
        offset += limit;
    }

    return allWords;
}
