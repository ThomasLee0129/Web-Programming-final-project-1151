// javascript/util/storage.js
// 延伸版：個人化資料先存在瀏覽器 localStorage。
// 之後要換成文件裡規劃的 IndexedDB（Dexie）時，頁面呼叫的函式名稱可以保留。

//棄用

const PROGRESS_KEY = "wordly_progress_v1";
const DECKS_KEY = "wordly_decks_v1";
const PROFILE_KEY = "wordly_profile_v1";

function readJSON(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getProfile() {
  return readJSON(PROFILE_KEY, { name: "王小明", xp: 0 });
}

export function saveProfile(profile) {
  writeJSON(PROFILE_KEY, profile);
}

export function getProgress() {
  return readJSON(PROGRESS_KEY, {});
}

export function getWordProgress(english) {
  const progress = getProgress();
  return progress[english] || {
    english, reviewCount: 0, correctCount: 0, wrongCount: 0, knownCount: 0, lastReview: "",
  };
}

function saveWordProgress(record) {
  const progress = getProgress();
  progress[record.english] = record;
  writeJSON(PROGRESS_KEY, progress);
}

export function addXP(amount) {
  const profile = getProfile();
  profile.xp = Math.max(0, (profile.xp || 0) + amount);
  saveProfile(profile);
  return profile;
}

// 測驗答題紀錄：填空 +10 XP、例句選擇 +15 XP（照 Development_Content.md 的遊戲化設計）
export function recordAnswer(english, isCorrect, xpGain = 10) {
  const record = getWordProgress(english);
  record.reviewCount += 1;
  if (isCorrect) record.correctCount += 1;
  else record.wrongCount += 1;
  record.lastReview = new Date().toISOString();
  saveWordProgress(record);
  if (isCorrect) addXP(xpGain);
  return record;
}

// 記憶卡：標記記住 +2 XP
export function recordFlashcard(english, known) {
  const record = getWordProgress(english);
  record.reviewCount += 1;
  if (known) {
    record.knownCount += 1;
    record.correctCount += 1;
    addXP(2);
  } else {
    record.wrongCount += 1;
  }
  record.lastReview = new Date().toISOString();
  saveWordProgress(record);
  return record;
}

export function memoryScore(record) {
  if (!record || record.reviewCount === 0) return 0;
  return Math.round((record.correctCount / record.reviewCount) * 100);
}

export function getStats() {
  const records = Object.values(getProgress());
  const totalReviews = records.reduce((sum, r) => sum + r.reviewCount, 0);
  const totalCorrect = records.reduce((sum, r) => sum + r.correctCount, 0);
  const totalWrong = records.reduce((sum, r) => sum + r.wrongCount, 0);
  const profile = getProfile();
  const level = Math.floor(Math.sqrt((profile.xp || 0) / 100)) + 1;
  return {
    profile,
    level,
    title: titleForLevel(level),
    totalReviews,
    totalCorrect,
    totalWrong,
    correctRate: totalReviews ? Math.round((totalCorrect / totalReviews) * 100) : 0,
    learnedWords: records.filter((r) => r.reviewCount > 0).length,
    records: records
      .map((r) => ({ ...r, memoryScore: memoryScore(r) }))
      .sort((a, b) => b.wrongCount - a.wrongCount || a.memoryScore - b.memoryScore),
  };
}

export function titleForLevel(level) {
  if (level >= 30) return "英文大師";
  if (level >= 20) return "字神";
  if (level >= 10) return "記憶達人";
  if (level >= 5) return "單字冒險者";
  return "菜鳥學習者";
}

export function getWrongWords() {
  return getStats().records.filter((r) => r.wrongCount > 0);
}

export function resetProgress() {
  localStorage.removeItem(PROGRESS_KEY);
  saveProfile({ name: getProfile().name || "王小明", xp: 0 });
}

// ===== 自訂牌組 =====
export function getDecks() {
  return readJSON(DECKS_KEY, []);
}

export function createDeck(name, wordList = [], categories = []) {
  const decks = getDecks();
  const deck = { deckId: String(Date.now()), deckName: name, createTime: new Date().toISOString(), wordList, categories };
  decks.push(deck);
  writeJSON(DECKS_KEY, decks);
  return deck;
}

export function addWordToDeck(deckId, word) {
  const decks = getDecks();
  const deck = decks.find((d) => d.deckId === deckId);
  if (!deck) return null;
  if (!deck.wordList.some((w) => w.english === word.english)) deck.wordList.push(word);
  writeJSON(DECKS_KEY, decks);
  return deck;
}

export function deleteDeck(deckId) {
  writeJSON(DECKS_KEY, getDecks().filter((d) => d.deckId !== deckId));
}
