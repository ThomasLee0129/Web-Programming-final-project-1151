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

