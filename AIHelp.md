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

更新：加入預設牌組初始化狀態的儲存功能

使用程式(AI生成)：
- javascript\userDatabase\userDatabase.js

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

## 網站初始化及預設牌組建立

提示詞：我想要在進入網站的第一次時，建立一個預設的單字庫，是整個資料庫中的所有單字

使用程式(AI生成)：
- javascript\userDatabase\userDatabase.js


## 顯示所有牌組在牌組清單中

提示詞：
英文單字網站：使用JS編輯

getAllDecks()回傳以下內容：
自訂單字牌組 decks :
[{
	createdAt: "2026-12-12T12:41:47.157Z"
	deckId: 1
	description: "初次進入網站時自動建立的完整單字庫"
	name: "全部單字"
	updatedAt: "2026-12-12T12:41:47.157Z"
	wordIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
},....]

幫我根據以上陣列，會有數個牌組，建立一個loadAllVocabularyDeck()函式，而HTML的元素維以下：const allVocabularyDeck = document.getElementById("allVocabularyDeck");，將每一個牌組放入id:allVocabularyDeck中，每一個牌組內容可以讓我自行選擇，可以先只有deckId和description

AI生成程式：javascript\pageJs\vocabularyDeck.js (此為部分生成：function loadAllVocabularyDeck())

## 牌組建立漂浮畫面

提示詞：在英文單字網站中，我需要一個可以建立牌組的畫面，這個畫面是飄浮在「牌組列表」上的畫面，小於整個畫面，並且非畫面區域看的到後方畫面。這個畫面中，第一項為名稱(可填入文字)，第二項為牌組解釋(可填入文字)，在剩餘下方的畫面中，有一個條列式大清單，他填入了所有的單字列表，可以往下滑。另外這個清單最上方有一個搜尋列(可以搜尋中文或英文)、篩選器(篩選)，篩選器可以篩選以下內容："star_rating","toeic_score_range","category","parts_of_speech"，並且可以複選。

使用程式(AI生成)：
- javascript\util\createDeckModal.js，(此為部分生成，且有修改)
- html\vocabularyDeck.html，(僅建立牌組畫面由AI生成)
- style\object\createDeckModal.css，(已修改大部分內容)
