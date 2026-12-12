// javascript/util/database.js
// 延伸版：照 jsfunction.md 說明的函式名稱實作。
// 原本規劃用 SQLite 匯入 JSON 單字庫；這一版先用內建範例單字 + 外部匯入（JSON/CSV），
// 之後要接 SQLite / database.js 原版時，頁面呼叫的函式名稱不用改。
// 匯入的單字會存在 localStorage，重新整理後還在。

const STORAGE_KEY = "wordly_imported_words_v1";

const DEFAULT_WORDS = [
  {
    "category": "辦公日常",
    "chinese": "情報;資料;消息",
    "english": "information",
    "example": "Please send me the information by email.",
    "exampleChinese": "請用電子郵件把資料寄給我。",
    "forms": "inform (v.) 通知",
    "id": 1,
    "kk": "[͵ɪnfɚˋmeʃən]",
    "rating": 5,
    "tips": "不可數名詞，不加 s。",
    "toeicRange": "600-780"
  },
  {
    "category": "辦公日常",
    "chinese": "會議",
    "english": "meeting",
    "example": "The meeting starts at ten o'clock.",
    "exampleChinese": "會議十點開始。",
    "forms": "meet (v.) 見面",
    "id": 2,
    "kk": "[ˋmitɪŋ]",
    "rating": 5,
    "tips": "have a meeting 開會。",
    "toeicRange": "600-780"
  },
  {
    "category": "辦公日常",
    "chinese": "行程;排定",
    "english": "schedule",
    "example": "Check your schedule before you leave.",
    "exampleChinese": "離開前先看一下你的行程。",
    "forms": "scheduled (adj.) 排定的",
    "id": 3,
    "kk": "[ˋskɛdʒul]",
    "rating": 5,
    "tips": "on schedule 準時。",
    "toeicRange": "600-780"
  },
  {
    "category": "商業",
    "chinese": "顧客",
    "english": "customer",
    "example": "The customer asked for a refund.",
    "exampleChinese": "顧客要求退款。",
    "forms": "custom (n.) 習慣",
    "id": 4,
    "kk": "[ˋkʌstəmɚ]",
    "rating": 5,
    "tips": "customer service 客服。",
    "toeicRange": "600-780"
  },
  {
    "category": "辦公日常",
    "chinese": "可取得的;有空的",
    "english": "available",
    "example": "Are you available tomorrow afternoon?",
    "exampleChinese": "你明天下午有空嗎？",
    "forms": "availability (n.) 可用性",
    "id": 5,
    "kk": "[əˋveləb!]",
    "rating": 4,
    "tips": "be available for 有空參加。",
    "toeicRange": "600-780"
  },
  {
    "category": "商業",
    "chinese": "需要;要求",
    "english": "require",
    "example": "This job requires good English skills.",
    "exampleChinese": "這份工作需要良好的英文能力。",
    "forms": "requirement (n.) 要求",
    "id": 6,
    "kk": "[rɪˋkwaɪr]",
    "rating": 4,
    "tips": "requirement 要求、條件。",
    "toeicRange": "780-900"
  },
  {
    "category": "辦公日常",
    "chinese": "確認",
    "english": "confirm",
    "example": "Please confirm your reservation today.",
    "exampleChinese": "請今天確認你的預約。",
    "forms": "confirmation (n.) 確認",
    "id": 7,
    "kk": "[kənˋfɝm]",
    "rating": 4,
    "tips": "confirm that... 確認某事。",
    "toeicRange": "600-780"
  },
  {
    "category": "商業",
    "chinese": "遞送;交貨",
    "english": "delivery",
    "example": "Delivery usually takes three days.",
    "exampleChinese": "遞送通常需要三天。",
    "forms": "deliver (v.) 遞送",
    "id": 8,
    "kk": "[dɪˋlɪvərɪ]",
    "rating": 4,
    "tips": "deliver (v.) 遞送。",
    "toeicRange": "600-780"
  },
  {
    "category": "商業",
    "chinese": "折扣",
    "english": "discount",
    "example": "Members get a ten percent discount.",
    "exampleChinese": "會員可享九折優惠。",
    "forms": "discounted (adj.) 打折的",
    "id": 9,
    "kk": "[ˋdɪskaʊnt]",
    "rating": 4,
    "tips": "at a discount 打折。",
    "toeicRange": "600-780"
  },
  {
    "category": "辦公日常",
    "chinese": "員工",
    "english": "employee",
    "example": "Every employee must wear a name tag.",
    "exampleChinese": "每位員工都必須配戴名牌。",
    "forms": "employ (v.) 雇用; employer (n.) 雇主",
    "id": 10,
    "kk": "[ɪmˋplɔɪi]",
    "rating": 5,
    "tips": "employer 雇主，employee 員工。",
    "toeicRange": "600-780"
  },
  {
    "category": "辦公日常",
    "chinese": "部門",
    "english": "department",
    "example": "She works in the marketing department.",
    "exampleChinese": "她在行銷部門工作。",
    "forms": "-",
    "id": 11,
    "kk": "[dɪˋpɑrtmənt]",
    "rating": 4,
    "tips": "department store 百貨公司。",
    "toeicRange": "600-780"
  },
  {
    "category": "辦公日常",
    "chinese": "宣布",
    "english": "announce",
    "example": "The company will announce the results tomorrow.",
    "exampleChinese": "公司明天將宣布結果。",
    "forms": "announcement (n.) 公告",
    "id": 12,
    "kk": "[əˋnaʊns]",
    "rating": 4,
    "tips": "announcement 公告。",
    "toeicRange": "780-900"
  },
  {
    "category": "辦公日常",
    "chinese": "申請;應用程式",
    "english": "application",
    "example": "Please fill out the application form.",
    "exampleChinese": "請填寫申請表。",
    "forms": "apply (v.) 申請; applicant (n.) 申請人",
    "id": 13,
    "kk": "[͵æpləˋkeʃən]",
    "rating": 4,
    "tips": "apply for 申請。",
    "toeicRange": "780-900"
  },
  {
    "category": "商業",
    "chinese": "預算",
    "english": "budget",
    "example": "We need to stay within the budget.",
    "exampleChinese": "我們需要控制在預算內。",
    "forms": "-",
    "id": 14,
    "kk": "[ˋbʌdʒɪt]",
    "rating": 4,
    "tips": "within budget 在預算內。",
    "toeicRange": "780-900"
  },
  {
    "category": "商業",
    "chinese": "合約",
    "english": "contract",
    "example": "Both sides signed the contract.",
    "exampleChinese": "雙方都簽了合約。",
    "forms": "-",
    "id": 15,
    "kk": "[ˋkɑntrækt]",
    "rating": 4,
    "tips": "sign a contract 簽約。",
    "toeicRange": "780-900"
  },
  {
    "category": "辦公日常",
    "chinese": "有效率的",
    "english": "efficient",
    "example": "This is a more efficient way to work.",
    "exampleChinese": "這是更有效率的工作方式。",
    "forms": "efficiency (n.) 效率; efficiently (adv.) 有效率地",
    "id": 16,
    "kk": "[ɪˋfɪʃənt]",
    "rating": 3,
    "tips": "efficiency 效率。",
    "toeicRange": "780-900"
  },
  {
    "category": "學測",
    "chinese": "環境",
    "english": "environment",
    "example": "We should protect the environment.",
    "exampleChinese": "我們應該保護環境。",
    "forms": "environmental (adj.) 環境的",
    "id": 17,
    "kk": "[ɪnˋvaɪrənmənt]",
    "rating": 4,
    "tips": "environmental 環境的。",
    "toeicRange": "600-780"
  },
  {
    "category": "學測",
    "chinese": "經驗;經歷",
    "english": "experience",
    "example": "He has five years of work experience.",
    "exampleChinese": "他有五年的工作經驗。",
    "forms": "experienced (adj.) 有經驗的",
    "id": 18,
    "kk": "[ɪkˋspɪrɪəns]",
    "rating": 5,
    "tips": "experience 經驗通常不可數。",
    "toeicRange": "600-780"
  },
  {
    "category": "學測",
    "chinese": "改善;進步",
    "english": "improve",
    "example": "Reading every day will improve your English.",
    "exampleChinese": "每天閱讀會讓你的英文進步。",
    "forms": "improvement (n.) 改善",
    "id": 19,
    "kk": "[ɪmˋpruv]",
    "rating": 5,
    "tips": "improvement 改善。",
    "toeicRange": "600-780"
  },
  {
    "category": "學測",
    "chinese": "知識",
    "english": "knowledge",
    "example": "Knowledge grows when you share it.",
    "exampleChinese": "知識在分享時會增長。",
    "forms": "know (v.) 知道",
    "id": 20,
    "kk": "[ˋnɑlɪdʒ]",
    "rating": 4,
    "tips": "know (v.) 知道。",
    "toeicRange": "600-780"
  },
  {
    "category": "學測",
    "chinese": "機會",
    "english": "opportunity",
    "example": "This is a great opportunity to learn.",
    "exampleChinese": "這是學習的好機會。",
    "forms": "-",
    "id": 21,
    "kk": "[͵ɑpɚˋtjunətɪ]",
    "rating": 4,
    "tips": "take the opportunity 把握機會。",
    "toeicRange": "780-900"
  },
  {
    "category": "學測",
    "chinese": "準備",
    "english": "prepare",
    "example": "Prepare for the exam early.",
    "exampleChinese": "提早準備考試。",
    "forms": "preparation (n.) 準備; prepared (adj.) 準備好的",
    "id": 22,
    "kk": "[prɪˋpɛr]",
    "rating": 5,
    "tips": "prepare for 為...準備。",
    "toeicRange": "600-780"
  },
  {
    "category": "辦公日常",
    "chinese": "收到",
    "english": "receive",
    "example": "Did you receive my message?",
    "exampleChinese": "你收到我的訊息了嗎？",
    "forms": "receipt (n.) 收據",
    "id": 23,
    "kk": "[rɪˋsiv]",
    "rating": 5,
    "tips": "receipt 收據。",
    "toeicRange": "600-780"
  },
  {
    "category": "商業",
    "chinese": "服務",
    "english": "service",
    "example": "The hotel offers excellent service.",
    "exampleChinese": "這家飯店提供優質的服務。",
    "forms": "serve (v.) 服務",
    "id": 24,
    "kk": "[ˋsɝvɪs]",
    "rating": 5,
    "tips": "customer service 客服。",
    "toeicRange": "600-780"
  },
  {
    "category": "生活",
    "chinese": "旅行",
    "english": "travel",
    "example": "I want to travel around Taiwan.",
    "exampleChinese": "我想環島旅行。",
    "forms": "traveler (n.) 旅客",
    "id": 25,
    "kk": "[ˋtræv!]",
    "rating": 5,
    "tips": "traveler 旅客。",
    "toeicRange": "600-780"
  },
  {
    "category": "生活",
    "chinese": "健康的",
    "english": "healthy",
    "example": "Eating vegetables keeps you healthy.",
    "exampleChinese": "吃蔬菜讓你保持健康。",
    "forms": "health (n.) 健康",
    "id": 26,
    "kk": "[ˋhɛlθɪ]",
    "rating": 4,
    "tips": "health 健康。",
    "toeicRange": "600-780"
  },
  {
    "category": "學測",
    "chinese": "語言",
    "english": "language",
    "example": "English is a global language.",
    "exampleChinese": "英文是全球性的語言。",
    "forms": "-",
    "id": 27,
    "kk": "[ˋlæŋgwɪdʒ]",
    "rating": 5,
    "tips": "foreign language 外語。",
    "toeicRange": "600-780"
  },
  {
    "category": "學測",
    "chinese": "記憶",
    "english": "memory",
    "example": "Flashcards help improve your memory.",
    "exampleChinese": "記憶卡有助於改善記憶。",
    "forms": "memorize (v.) 背誦",
    "id": 28,
    "kk": "[ˋmɛmərɪ]",
    "rating": 4,
    "tips": "memorize 背誦。",
    "toeicRange": "600-780"
  },
  {
    "category": "學測",
    "chinese": "練習",
    "english": "practice",
    "example": "Practice makes perfect.",
    "exampleChinese": "熟能生巧。",
    "forms": "-",
    "id": 29,
    "kk": "[ˋpræktɪs]",
    "rating": 5,
    "tips": "practice doing 練習做某事。",
    "toeicRange": "600-780"
  },
  {
    "category": "學測",
    "chinese": "成功",
    "english": "success",
    "example": "Hard work leads to success.",
    "exampleChinese": "努力會帶來成功。",
    "forms": "succeed (v.) 成功; successful (adj.) 成功的",
    "id": 30,
    "kk": "[səkˋsɛs]",
    "rating": 4,
    "tips": "successful 成功的。",
    "toeicRange": "780-900"
  }
];

let words = [...DEFAULT_WORDS];

function normalizeWord(raw, index) {
  const english = String(raw.english || raw.word || "").trim();
  const chinese = String(raw.chinese || raw.translation || raw.meaning || "").trim();
  if (!english || !chinese) return null;
  return {
    id: Number(raw.id) || index + 1,
    english,
    chinese,
    kk: raw.kk || raw.phonetic || "",
    category: raw.category || "自訂匯入",
    rating: Number(raw.rating) || 3,
    toeicRange: raw.toeicRange || "",
    example: raw.example || raw.sentence || "",
    exampleChinese: raw.exampleChinese || "",
    tips: raw.tips || raw.examTips || "",
    forms: raw.forms || raw.wordForms || "-",
  };
}

function loadImportedWords() {
  try {
    if (typeof localStorage === "undefined") return null;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    const normalized = parsed.map(normalizeWord).filter(Boolean);
    return normalized.length ? normalized : null;
  } catch {
    return null;
  }
}

export async function initDatabase() {
  const imported = loadImportedWords();
  words = imported || [...DEFAULT_WORDS];
  return words;
}

export async function getWords({ limit = 100, offset = 0, category, minRating, toeicRange } = {}) {
  await initDatabase();
  let result = [...words];
  if (category) result = result.filter((w) => w.category === category);
  if (minRating) result = result.filter((w) => w.rating >= minRating);
  if (toeicRange) result = result.filter((w) => w.toeicRange === toeicRange);
  return result.slice(offset, offset + limit);
}

export async function getWordById(id) {
  await initDatabase();
  return words.find((w) => w.id === Number(id)) || null;
}

export async function getWordByEnglish(word) {
  await initDatabase();
  const target = String(word).trim().toLowerCase();
  return words.find((w) => w.english.toLowerCase() === target) || null;
}

export async function searchWords(keyword) {
  await initDatabase();
  const target = String(keyword).trim().toLowerCase();
  if (!target) return [...words];
  return words.filter(
    (w) => w.english.toLowerCase().includes(target) || w.chinese.includes(keyword)
  );
}

export async function getCategories() {
  await initDatabase();
  return [...new Set(words.map((w) => w.category))];
}

export async function getRandomWords(count = 5) {
  await initDatabase();
  const shuffled = [...words].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export async function getWordCount() {
  await initDatabase();
  return words.length;
}

export async function getExamples(id) {
  const word = await getWordById(id);
  return word ? [{ example: word.example, exampleChinese: word.exampleChinese }] : [];
}

export async function getExamTips(id) {
  const word = await getWordById(id);
  return word ? word.tips : "";
}

export async function getWordForms(id) {
  const word = await getWordById(id);
  return word ? word.forms : "";
}

// ===== 延伸：從外面匯入單字庫 =====
// 支援 JSON 陣列，或 CSV（第一列標題：english,chinese,kk,category,example）
export function parseImportedWords(text, fileName = "") {
  const trimmed = text.trim();
  if (!trimmed) throw new Error("檔案是空的");
  if (trimmed.startsWith("[") || fileName.toLowerCase().endsWith(".json")) {
    const parsed = JSON.parse(trimmed);
    const list = Array.isArray(parsed) ? parsed : parsed.words;
    if (!Array.isArray(list)) throw new Error("JSON 需要是單字陣列");
    const normalized = list.map(normalizeWord).filter(Boolean);
    if (!normalized.length) throw new Error("JSON 裡沒有可用的單字（需要 english 和 chinese）");
    return normalized;
  }
  const lines = trimmed.split(/\r?\n/).filter(Boolean);
  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const rows = lines.slice(1).map((line, index) => {
    const cells = line.split(",").map((c) => c.trim());
    const raw = {};
    headers.forEach((header, i) => { raw[header] = cells[i] || ""; });
    return normalizeWord(raw, index);
  }).filter(Boolean);
  if (!rows.length) throw new Error("CSV 裡沒有可用的單字（需要 english 和 chinese 欄位）");
  return rows;
}

export async function importWordsFromFile(file) {
  const text = await file.text();
  const imported = parseImportedWords(text, file.name);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(imported));
  words = imported;
  return imported;
}

export function resetImportedWords() {
  if (typeof localStorage !== "undefined") localStorage.removeItem(STORAGE_KEY);
  words = [...DEFAULT_WORDS];
  return words;
}

export function isUsingImportedWords() {
  return loadImportedWords() !== null;
}
