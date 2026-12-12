import Dexie from "https://cdn.jsdelivr.net/npm/dexie@4/dist/dexie.mjs";

const db = new Dexie("VocabularyUserDB");

// 建立資料庫
db.version(1).stores({
    profile: "id",
    wordProgress: "wordId",
    decks: "++deckId, name",
    studyHistory: "++id, wordId, timestamp"
});

// 儲存個人資料
await db.profile.put({
    id: 1,
    username: "Player01",
    level: 1,
    exp: 0,
    totalLearned: 0,
    createdAt: new Date().toISOString()
});

// 讀取個人資料
const profile = await db.profile.get(1);

console.log(profile.username);
console.log(profile.level);
console.log(profile.exp);

// 更新玩家經驗值
await db.profile.update(1, {
    exp: 1500,
    level: 6
});

// 儲存單字記憶程度
await db.wordProgress.put({
    wordId: 15,
    familiarity: 3,
    correctCount: 5,
    wrongCount: 2,
    lastReviewed: new Date().toISOString()
});

// 取得指定單字的學習狀態
const progress = await db.wordProgress.get(15);
 
console.log(progress);

// 建立自訂牌組
const deckId = await db.decks.add({
    name: "我的多益單字",
    description: "準備 TOEIC 考試",
    wordIds: [1, 5, 12],
    createdAt: new Date().toISOString()
});

// 讀取所有牌組
const decks = await db.decks.toArray();
 
console.log(decks);