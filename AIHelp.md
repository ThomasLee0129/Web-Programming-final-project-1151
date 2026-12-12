## SQLite將JSON 匯入資料庫

提示詞：我想要使用SQLite將JSON 匯入資料庫，未來想用在網頁中，並使用github page託管網頁。教我如何開始

使用程式(AI生成)：/python/json_to_sqlite.py

## database.js

提示詞：幫我實作一個JavaScript 資料庫管理模組 database.js，能夠呼叫各種單字的資料

使用程式(AI生成)：javascript\util\database.js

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

## 個人化資料庫 IndexedDB

提示詞：我想要針對個人檔案的資料儲存，儲存在本地端的瀏覽器上，而我可以怎麼做，這些檔案包括：個人檔案(名稱、等級、學習單字數量等個人化學習資料)、個別單字記憶程度、單字牌組等資料。

使用程式(AI生成)：javascript\util\Dexie.js

