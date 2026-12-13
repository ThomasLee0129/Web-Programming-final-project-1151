/**
 * 使用者本機資料管理（IndexedDB + Dexie.js）
 * ES Module，適用 GitHub Pages。資料只存於目前瀏覽器。
 * 單字 wordId 對應 SQLite words.id，更新單字庫時須維持 ID 穩定。
 */
import Dexie from 'https://cdn.jsdelivr.net/npm/dexie@4/dist/dexie.mjs';

// 透過 Dexie 建立本機 IndexedDB 資料庫。
export const userDB = new Dexie('VocabularyUserDB');
// 定義應用程式使用的資料表、主鍵與索引欄位。
userDB.version(1).stores({
  profile: 'id',
  wordProgress: 'wordId, familiarity, lastReviewed',
  decks: '++deckId, name, createdAt',
  studyHistory: '++id, wordId, timestamp'
});
// v2: 記錄預設牌組是否已建立，保留既有資料。
userDB.version(2).stores({settings: 'key'});

// 以固定的 ISO-8601 字串格式取得目前時間。
const now = () => new Date().toISOString();

// 檢查數值是否為指定範圍內的安全整數。
const isInt = (value, min = 0, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(value) && value >= min && value <= max;

// 驗證整數；若數值無效則拋出具有說明性的錯誤。
const requireInt = (value, name, min = 0, max = Number.MAX_SAFE_INTEGER) => {
  if (!isInt(value, min, max)) throw new RangeError(`${name} 必須是 ${min} 到 ${max} 的整數`);
};

// 驗證文字輸入、拒絕空白或過長內容，並移除前後空白。
const requireText = (value, name, max = 200) => {
  if (typeof value !== 'string' || !value.trim() || value.length > max) throw new TypeError(`${name} 必須是 1 到 ${max} 字的非空字串`);
  return value.trim();
};

// 驗證單字 ID，移除重複項目並保留第一次出現的順序。
const validateWordIds = ids => {
  if (!Array.isArray(ids)) throw new TypeError('wordIds 必須是陣列');
  ids.forEach(id => requireInt(id, 'wordId', 1));
  return [...new Set(ids)];
};

// 驗證內容是否能被解析為日期字串。
const validateDate = value => {
  if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) throw new TypeError('日期格式不正確');
  return value;
};

// 開啟資料庫，並在第一次使用時建立預設個人資料。
export async function initUserDatabase() {
  await userDB.open();
  if (!(await userDB.profile.get(1))) {
    await userDB.profile.put({id: 1, username: 'Player01', avatar: 'P', level: 1, exp: 0, totalLearned: 0, createdAt: now()});
  } else {
    const profile = await userDB.profile.get(1);
    if (!profile.avatar) await userDB.profile.update(1, {avatar: profile.username?.trim()?.[0] || 'P'});
  }
  return userDB;
}

// 取得 ID 為 1 的唯一使用者個人資料。
export async function getProfile() {
  await initUserDatabase();
  return userDB.profile.get(1);
}

/** 僅允許修改個人基本資料；totalLearned 由進度自動計算。 */
export async function updateProfile(changes) {
  if (!changes || typeof changes !== 'object' || Array.isArray(changes)) throw new TypeError('changes 必須是物件');
  const allowed = ['username', 'avatar', 'level', 'exp'];
  if (Object.keys(changes).some(key => !allowed.includes(key))) throw new Error('包含不允許修改的個人資料欄位');
  const patch = {};
  if ('username' in changes) patch.username = requireText(changes.username, 'username', 50);
  if ('avatar' in changes) patch.avatar = requireText(changes.avatar, 'avatar', 500);
  if ('level' in changes) { requireInt(changes.level, 'level', 1); patch.level = changes.level; }
  if ('exp' in changes) { requireInt(changes.exp, 'exp'); patch.exp = changes.exp; }
  await initUserDatabase();
  await userDB.profile.update(1, patch);
  return getProfile();
}

// 以原子方式增加經驗值，避免同時更新時互相覆寫資料。
export async function addExperience(amount) {
  requireInt(amount, 'amount');
  await initUserDatabase();
  await userDB.transaction('rw', userDB.profile, async () => {
    const profile = await userDB.profile.get(1);
    const exp = profile.exp + amount;
    if (!Number.isSafeInteger(exp)) throw new RangeError('經驗值超出安全範圍');
    await userDB.profile.update(1, {exp});
  });
  return getProfile();
}

// 取得指定單字的學習進度；尚未記錄時回傳 null。
export async function getWordProgress(wordId) {
  requireInt(wordId, 'wordId', 1);
  await initUserDatabase();
  return (await userDB.wordProgress.get(wordId)) ?? null;
}

/** 保存單字記憶程度，0 代表未學習；答題次數由 recordStudyResult 累加。 */
export async function setWordFamiliarity(wordId, familiarity) {
  requireInt(wordId, 'wordId', 1);
  requireInt(familiarity, 'familiarity', 0, 10);
  await initUserDatabase();
  await userDB.transaction('rw', userDB.wordProgress, userDB.profile, async () => {
    const existing = await userDB.wordProgress.get(wordId);
    await userDB.wordProgress.put({
      wordId, familiarity,
      correctCount: existing?.correctCount ?? 0,
      wrongCount: existing?.wrongCount ?? 0,
      lastReviewed: now()
    });
    await refreshLearnedCount();
  });
  return getWordProgress(wordId);
}

// 重新計算熟悉度大於 0 的單字數量。
async function refreshLearnedCount() {
  const totalLearned = await userDB.wordProgress.where('familiarity').above(0).count();
  await userDB.profile.update(1, {totalLearned});
}

/** 記錄答題並調整熟悉度：答對 +1，答錯 -1，範圍 0～5。 */
export async function recordStudyResult(wordId, correct, mode = 'quiz') {
  requireInt(wordId, 'wordId', 1);
  if (typeof correct !== 'boolean') throw new TypeError('correct 必須是 boolean');
  mode = requireText(mode, 'mode', 40);
  await initUserDatabase();
  await userDB.transaction('rw', userDB.wordProgress, userDB.studyHistory, userDB.profile, async () => {
    const old = await userDB.wordProgress.get(wordId);
    const familiarity = Math.max(0, Math.min(10, (old?.familiarity ?? 0) + (correct ? 1 : -1)));
    const timestamp = now();
    await userDB.wordProgress.put({
      wordId, familiarity,
      correctCount: (old?.correctCount ?? 0) + Number(correct),
      wrongCount: (old?.wrongCount ?? 0) + Number(!correct),
      lastReviewed: timestamp
    });
    await userDB.studyHistory.add({wordId, correct, mode, timestamp});
    await refreshLearnedCount();
  });
  return getWordProgress(wordId);
}

// 取得所有單字的學習進度紀錄。
export async function getAllWordProgress() {
  await initUserDatabase();
  return userDB.wordProgress.toArray();
}

// 取得最近的學習紀錄，也可以指定只查詢某一個單字。
export async function getStudyHistory({wordId, limit = 100} = {}) {
  if (wordId !== undefined) requireInt(wordId, 'wordId', 1);
  requireInt(limit, 'limit', 1, 10000);
  await initUserDatabase();
  const rows = wordId === undefined
    ? await userDB.studyHistory.orderBy('timestamp').reverse().limit(limit).toArray()
    : await userDB.studyHistory.where('wordId').equals(wordId).toArray();
  return wordId === undefined ? rows : rows.sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, limit);
}

// 建立牌組，並驗證名稱、描述與去除重複後的單字 ID。
export async function createDeck({name, description = '', wordIds = []}) {
  name = requireText(name, 'name', 100);
  if (typeof description !== 'string' || description.length > 1000) throw new TypeError('description 必須是 1000 字以內的字串');
  wordIds = validateWordIds(wordIds);
  await initUserDatabase();
  const deckId = await userDB.decks.add({name, description, wordIds, createdAt: now(), updatedAt: now()});
  return userDB.decks.get(deckId);
}

// 取得指定牌組；牌組不存在時回傳 null。
export async function getDeck(deckId) {
  requireInt(deckId, 'deckId', 1);
  await initUserDatabase();
  return (await userDB.decks.get(deckId)) ?? null;
}

// 取得所有已儲存的牌組。
export async function getAllDecks() {
  await initUserDatabase();
  return userDB.decks.toArray();
}

// 只更新允許修改的牌組欄位，並更新最後修改時間。
export async function updateDeck(deckId, changes) {
  requireInt(deckId, 'deckId', 1);
  if (!changes || typeof changes !== 'object' || Array.isArray(changes)) throw new TypeError('changes 必須是物件');
  if (Object.keys(changes).some(key => !['name', 'description', 'wordIds'].includes(key))) throw new Error('包含不允許修改的牌組欄位');
  const patch = {updatedAt: now()};
  if ('name' in changes) patch.name = requireText(changes.name, 'name', 100);
  if ('description' in changes) {
    if (typeof changes.description !== 'string' || changes.description.length > 1000) throw new TypeError('description 格式不正確');
    patch.description = changes.description;
  }
  if ('wordIds' in changes) patch.wordIds = validateWordIds(changes.wordIds);
  await initUserDatabase();
  if (!(await userDB.decks.update(deckId, patch))) return null;
  return getDeck(deckId);
}

// 將單字加入牌組，且不建立重複的單字項目。
export async function addWordToDeck(deckId, wordId) {
  requireInt(deckId, 'deckId', 1); requireInt(wordId, 'wordId', 1);
  await initUserDatabase();
  await userDB.transaction('rw', userDB.decks, async () => {
    const deck = await userDB.decks.get(deckId);
    if (!deck) throw new Error('找不到牌組');
    await userDB.decks.update(deckId, {wordIds: [...new Set([...deck.wordIds, wordId])], updatedAt: now()});
  });
  return getDeck(deckId);
}

// 從牌組移除單字，同時保持其他單字的原有順序。
export async function removeWordFromDeck(deckId, wordId) {
  requireInt(deckId, 'deckId', 1); requireInt(wordId, 'wordId', 1);
  await initUserDatabase();
  await userDB.transaction('rw', userDB.decks, async () => {
    const deck = await userDB.decks.get(deckId);
    if (!deck) throw new Error('找不到牌組');
    await userDB.decks.update(deckId, {wordIds: deck.wordIds.filter(id => id !== wordId), updatedAt: now()});
  });
  return getDeck(deckId);
}

// 依照主鍵刪除指定牌組。
export async function deleteDeck(deckId) {
  requireInt(deckId, 'deckId', 1);
  await initUserDatabase();
  await userDB.decks.delete(deckId);
}

/** 匯出可攜式 JSON 字串，呼叫端可自行下載。 */
export async function exportUserData() {
  await initUserDatabase();
  const [profile, wordProgress, decks, studyHistory] = await Promise.all([
    getProfile(), getAllWordProgress(), getAllDecks(), userDB.studyHistory.toArray()
  ]);
  return JSON.stringify({schemaVersion: 1, exportedAt: now(), profile, wordProgress, decks, studyHistory}, null, 2);
}

/** 匯入前完整驗證，成功後原子性取代現有使用者資料。請先備份！ */
export async function importUserData(jsonText) {
  const data = typeof jsonText === 'string' ? JSON.parse(jsonText) : jsonText;
  if (!data || typeof data !== 'object' || Array.isArray(data) || data.schemaVersion !== 1) throw new Error('不支援的備份版本');
  if (!data.profile || !Array.isArray(data.wordProgress) || !Array.isArray(data.decks) || !Array.isArray(data.studyHistory)) throw new Error('備份缺少必要欄位');
  const p = data.profile;
  if (p.id !== 1) throw new Error('個人資料 ID 必須是 1');
  const profile = {
    id: 1,
    username: requireText(p.username, 'username', 50),
    avatar: typeof p.avatar === 'string' && p.avatar.trim() ? p.avatar.trim() : p.username.trim()[0],
    level: p.level, exp: p.exp, totalLearned: 0,
    createdAt: validateDate(p.createdAt)
  };
  requireInt(profile.level, 'level', 1); requireInt(profile.exp, 'exp');
  const progress = data.wordProgress.map(row => {
    requireInt(row.wordId, 'wordId', 1); requireInt(row.familiarity, 'familiarity', 0, 10);
    requireInt(row.correctCount, 'correctCount'); requireInt(row.wrongCount, 'wrongCount');
    return {wordId: row.wordId, familiarity: row.familiarity, correctCount: row.correctCount,
      wrongCount: row.wrongCount, lastReviewed: validateDate(row.lastReviewed)};
  });
  const decks = data.decks.map(row => {
    requireInt(row.deckId, 'deckId', 1);
    if (typeof row.description !== 'string' || row.description.length > 1000) throw new Error('牌組描述格式不正確');
    return {deckId: row.deckId, name: requireText(row.name, 'name', 100), description: row.description,
      wordIds: validateWordIds(row.wordIds), createdAt: validateDate(row.createdAt), updatedAt: validateDate(row.updatedAt)};
  });
  const history = data.studyHistory.map(row => {
    requireInt(row.id, 'history.id', 1); requireInt(row.wordId, 'wordId', 1);
    if (typeof row.correct !== 'boolean') throw new Error('答題紀錄 correct 格式不正確');
    return {id: row.id, wordId: row.wordId, correct: row.correct,
      mode: requireText(row.mode, 'mode', 40), timestamp: validateDate(row.timestamp)};
  });
  for (const [name, rows, key] of [['wordProgress', progress, 'wordId'], ['decks', decks, 'deckId'], ['studyHistory', history, 'id']]) {
    if (new Set(rows.map(row => row[key])).size !== rows.length) throw new Error(`${name} 存在重複主鍵`);
  }
  profile.totalLearned = progress.filter(row => row.familiarity > 0).length;
  await initUserDatabase();
  await userDB.transaction('rw', userDB.profile, userDB.wordProgress, userDB.decks, userDB.studyHistory, async () => {
    await Promise.all([userDB.profile.clear(), userDB.wordProgress.clear(), userDB.decks.clear(), userDB.studyHistory.clear()]);
    await userDB.profile.put(profile);
    if (progress.length) await userDB.wordProgress.bulkAdd(progress);
    if (decks.length) await userDB.decks.bulkAdd(decks);
    if (history.length) await userDB.studyHistory.bulkAdd(history);
  });
  return getProfile();
}

/** 將備份 JSON 下載至本機。 */
export async function downloadUserBackup(filename = 'vocabulary-user-backup.json') {
  // 將匯出的 JSON 建立成瀏覽器下載連結，完成後釋放物件 URL。
  const text = await exportUserData();
  const url = URL.createObjectURL(new Blob([text], {type: 'application/json;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
