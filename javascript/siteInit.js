/** 網站啟動時執行一次，建立包含 SQLite 所有單字的預設牌組。 */
import { initDatabase, getWords } from './util/database.js';
import { initUserDatabase, userDB } from './userDatabase/userDatabase.js';

const SETTING_KEY = 'defaultAllWordsDeck';
const DEFAULT_NAME = '全部單字';
let initPromise = null;

export async function initializeWebsite() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    await Promise.all([initDatabase(), initUserDatabase()]);
    // 快速檢查：已建立的預設牌組不重新覆寫，保留使用者修改。
    const existing = await userDB.settings.get(SETTING_KEY);
    if (existing && await userDB.decks.get(existing.deckId)) {
      return {created: false, deck: await userDB.decks.get(existing.deckId)};
    }

    // 每次讀取 1000 筆，避免單字數量超過 getWords 預設上限。
    const wordIds = [];
    const pageSize = 1000;
    for (let offset = 0; ; offset += pageSize) {
      const page = await getWords({limit: pageSize, offset});
      wordIds.push(...page.map(word => word.id));
      if (page.length < pageSize) break;
    }
    if (wordIds.length === 0) throw new Error('SQLite 單字庫為空，無法建立預設牌組');

    // 原子性建立牌組及標記，避免兩個分頁同時建立重複牌組。
    return userDB.transaction('rw', userDB.settings, userDB.decks, async () => {
      const saved = await userDB.settings.get(SETTING_KEY);
      if (saved) {
        const deck = await userDB.decks.get(saved.deckId);
        if (deck) return {created: false, deck};
      }
      const timestamp = new Date().toISOString();
      const deckId = await userDB.decks.add({
        name: DEFAULT_NAME,
        description: '初次進入網站時自動建立的完整單字庫',
        wordIds,
        createdAt: timestamp,
        updatedAt: timestamp
      });
      await userDB.settings.put({key: SETTING_KEY, deckId});
      return {created: true, deck: await userDB.decks.get(deckId)};
    });
  })().catch(error => { initPromise = null; throw error; });
  return initPromise;
}
