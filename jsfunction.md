## 檔案：javascript\util\database.js

一、提供的功能
函式	功能
initDatabase()	初始化 SQLite 資料庫
getWords()	取得單字列表，支援篩選、分頁
getWordById(id)	依 ID 取得完整單字資料
getWordByEnglish(word)	依英文取得完整單字資料
searchWords(keyword)	搜尋英文或中文
getCategories()	取得所有單字分類
getRandomWords(count)	隨機抽取指定數量單字
getWordCount()	取得單字總數
getExamples(id)	取得單字例句
getExamTips(id)	取得考試技巧
getWordForms(id)	取得單字變化

getWordPartsOfSpeech(id) 取得單字詞性

二、範例

1. 取得所有單字：預設一次最多取得 100 筆，可透過 limit 和 offset 分頁。
```js
import { getWords } from "./database.js";
 
const words = await getWords({
    limit: 100,
    offset: 0
});
 
console.log(words);
```
2. 取得指定單字的完整資料
```js
import { getWordByEnglish } from "./database.js";
 
const word = await getWordByEnglish("A be followed by B");
 
console.log(word);
```

3. 依照分類與星級篩選
```js
const words = await getWords({
    category: "辦公日常",
    minRating: 4,
    toeicRange: "600-780"
});
```

4. 搜尋單字
```js
import { searchWords } from "./database.js";
 
const results = await searchWords("meeting");
 
console.log(results);
```

5. 隨機取得五個單字
```js
import { getRandomWords } from "./database.js";
 
const words = await getRandomWords(5);
 
console.log(words);
```


## 個人化資料儲存

提示詞：我想要針對個人檔案的資料儲存，儲存在本地端的瀏覽器上，而我可以怎麼做，這些檔案包括：個人檔案(名稱、等級、學習單字數量等個人化學習資料)、個別單字記憶程度、單字牌組等資料。

一、提供的功能
分類	函式	功能
初始化	initUserDatabase()	建立資料庫與預設玩家
個人資料	getProfile()	讀取玩家資料
個人資料	updateProfile()	修改名稱、等級、經驗值
個人資料	addExperience()	增加經驗值
單字進度	getWordProgress()	取得指定單字的記憶程度
單字進度	setWordFamiliarity()	設定記憶程度（0～5）
單字進度	recordStudyResult()	記錄答題結果
單字進度	getAllWordProgress()	取得所有單字進度
學習紀錄	getStudyHistory()	查詢答題歷史
牌組	createDeck()	建立牌組
牌組	getDeck()	取得指定牌組
牌組	getAllDecks()	取得所有牌組
牌組	updateDeck()	修改牌組
牌組	addWordToDeck()	將單字加入牌組
牌組	removeWordFromDeck()	從牌組移除單字
牌組	deleteDeck()	刪除牌組
備份	exportUserData()	匯出 JSON 字串
備份	downloadUserBackup()	下載備份檔
還原	importUserData()	匯入 JSON 備份

1. 初始化資料庫
```js
import {
    initUserDatabase
} from "./userDatabase.js";
 
await initUserDatabase();
```
第一次使用時會自動建立預設個人檔案。

2. 取得個人資料
```js
import {
    getProfile
} from "./userDatabase.js";
 
const profile = await getProfile();
 
console.log(profile);
```

資料結構：
```json
{
    id: 1,
    username: "Player01",
    level: 1,
    exp: 0,
    totalLearned: 0,
    createdAt: "..."
}
```

3. 修改玩家名稱
```js
import {
    updateProfile
} from "./userDatabase.js";
 
await updateProfile({
    username: "Thomas"
});
```

4. 增加經驗值
```js
import {
    addExperience
} from "./userDatabase.js";
 
await addExperience(100);
```

目前經驗值會累加，但不會自動升級，因為尚未設定等級所需經驗值公式。

5. 記錄單字測驗結果
```js
import {
    recordStudyResult
} from "./userDatabase.js";
 
// 單字 ID 15，答對
await recordStudyResult(15, true, "quiz");
 
// 單字 ID 20，答錯
await recordStudyResult(20, false, "quiz");
```

目前採用簡單的記憶程度規則：

答對：熟悉度 +1
答錯：熟悉度 -1
最低 0，最高 5

同時自動更新答對次數、答錯次數與最後複習時間。

6. 建立單字牌組

```js
import {
    createDeck
} from "./userDatabase.js";
 
const deck = await createDeck({
    name: "我的 TOEIC 單字",
    description: "準備多益考試",
    wordIds: [1, 5, 12]
});
 
console.log(deck);
```

7. 將單字加入牌組
```js
import {
    addWordToDeck
} from "./userDatabase.js";
 
await addWordToDeck(1, 25);
```
代表將單字 ID 25 加入牌組 ID 1。


8. 備份使用者資料
```js
import {
    downloadUserBackup
} from "./userDatabase.js";
 
await downloadUserBackup();
```

瀏覽器會下載：

vocabulary-user-backup.json

備份包含個人檔案、單字進度、牌組及學習紀錄。


9. 匯入備份
```js
import {
    importUserData
} from "./userDatabase.js";
 
const file = document.querySelector("#backupFile").files[0];
 
if (file) {
    const text = await file.text();
 
    await importUserData(text);
 
    console.log("資料還原完成");
}
```

匯入會覆蓋目前的使用者資料，因此建議先讓使用者確認並備份。