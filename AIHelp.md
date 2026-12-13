## SQLite將JSON 匯入資料庫

**提示詞**：我想要使用SQLite將JSON 匯入資料庫，未來想用在網頁中，並使用github page託管網頁。教我如何開始

使用程式(AI生成)：/python/json_to_sqlite.py

應用效果：SQLite將JSON匯入資料庫，生成words.db

## database.js

**提示詞**：幫我實作一個JavaScript 資料庫管理模組 database.js，能夠呼叫各種單字的資料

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

應用效果：使用以上函式取得各種單字的資料

## 個人化資料庫 IndexedDB

**提示詞**：我想要針對個人檔案的資料儲存，儲存在本地端的瀏覽器上，而我可以怎麼做，這些檔案包括：個人檔案(名稱、等級、學習單字數量等個人化學習資料)、個別單字記憶程度、單字牌組等資料。

更新：加入預設牌組初始化狀態的儲存功能

使用程式(AI生成)：
- javascript\util\userDatabase.js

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

應用效果：個人化資料儲存在瀏覽器當中

## 網站初始化及預設牌組建立

**提示詞**：我想要在進入網站的第一次時，建立一個預設的單字庫，是整個資料庫中的所有單字

使用程式(AI生成)：
- javascript\util\userDatabase.js

應用效果：第一次進入網站，會自動生成預設牌組。

## 顯示所有牌組在牌組清單中

**提示詞**：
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

應用效果：在單字牌組頁面中，會顯示使用者已經建立過的牌組。

## 牌組建立漂浮畫面

**提示詞**：在英文單字網站中，我需要一個可以建立牌組的畫面，這個畫面是飄浮在「牌組列表」上的畫面，小於整個畫面，並且非畫面區域看的到後方畫面。這個畫面中，第一項為名稱(可填入文字)，第二項為牌組解釋(可填入文字)，在剩餘下方的畫面中，有一個條列式大清單，他填入了所有的單字列表，可以往下滑。另外這個清單最上方有一個搜尋列(可以搜尋中文或英文)、篩選器(篩選)，篩選器可以篩選以下內容："star_rating","toeic_score_range","category","parts_of_speech"，並且可以複選。

使用程式(AI生成)：
- javascript\util\createDeckModal.js，(此為部分生成，且有修改)
- html\vocabularyDeck.html，(僅建立牌組畫面由AI生成)
- style\object\createDeckModal.css，(已修改大部分內容)

應用效果：增加建立牌組功能，並能夠複選、篩選、搜尋單字。

## Wordly 延伸版頁面與功能(1152033)

**提示詞**：正式首頁是 index.html，缺的 CSS、JS 和頁面還沒做，請照原本排版延伸、不改組員想法、文字檔不要動，盡可能把單字卡組、記憶卡翻牌、填空測驗、例句選擇題、錯題紀錄、學習分析和單字庫匯入做出來。

使用程式(AI生成)：
- index.html（保留原結構，補連結與隨機單字）
- html/vocabularyDeck.html、html/study.html、html/quiz.html、html/dashboard.html
- style/webColor.css、style/style.css、style/pages.css（style/homePage.css 為組員原檔）
- javascript/main.js、javascript/deck.js、javascript/study.js、javascript/quiz.js、javascript/dashboard.js
- javascript/util/database.js（照 jsfunction.md 函式名稱，內建範例單字 + 匯入 JSON/CSV）
- javascript/util/storage.js（localStorage 學習紀錄、XP、牌組）
- data/words.json（範例單字庫）
註：部分程式已修改為本地資料庫。

**提示詞**：study.js檔案，使用了"./util/storage.js"，幫我修改為使用userDatabase.js的本地資料庫。若有需要，可以另外參考study.html

應用效果：增加遊戲區各項功能，並改為瀏覽器本地資料。

## 新增檢視單字清單頁面，查看所有牌組內單字內容

提示詞：

依據vocabularyDeck.html、vocabularyDeck.js，還有相關的CSS檔案。依據以下要求修改：
1. 當中已經有搜尋牌組的按鈕與搜尋列，幫我讓搜尋框與搜尋按鈕具有搜尋功能，並將程式寫入vocabularyDeck.js，並且寫在最下方，不要更改其風格裝飾。
2. 我需要一個可以檢視牌組內的單字畫面，當我點擊其中一個牌組時，會跳轉到另一個顯示牌組單字的頁面中。這個畫面中，清單最上方有一個搜尋列(可以搜尋中文或英文)、篩選器(篩選)，篩選器可以篩選以下內容："star_rating","toeic_score_range","category","parts_of_speech"，而這個搜尋列的裝飾，幫我模仿網頁中vocabularyDeck_bar的裝飾。並且可以複選。搜尋列下方畫面則是單字表，顯示所有有在此牌組的單字。
3. 每個單字格都是正方形，依序排入頁面中。每個單字方塊內容如下：英文、中文、詞性。英文字體最大(較粗)，中文與詞性次大。
4. 當點擊單字時，會彈出一個漂浮在頁面上的視窗，他略小於原頁面，他會顯示每個單字的所有內容，並分類顯示。並在右上角有一個叉叉，可以退出該浮出視窗。
5. 以上CSS風格需要模仿原風格，並且將新CSS內容新增到vocabularyDeckStyle.css，若為新頁面，幫我新增另一個CSS檔案。
6. 這些檔案有可能會使用到額外的style.css、webColor.css等，但盡量不要改動這兩個檔案，若有其他顏色則使用#16進位顏色

使用程式(AI生成或修改)：
- vocabularyDeckWords.html
- vocabularyDeckWordsStyle.css
- vocabularyDeckStyle.css (修改部分)
- vocabularyDeckWords.js
- vocabularyDeck.js

**問題：**單字方塊大小不一、單字分頁

提示詞：

依據以下要求修改：
1. 單字清單幫我分頁，約每100個一頁，選頁數的放在最下方，頁數為 1 ....4 5 6 .....<最後一頁>，每一個數字用正方形圓角框起來，當前的頁面則使用mark-color顏色標記。
2. 單字固定方塊大小，必須為正方形，因此如果英文單字超出一行，字體可以略為縮小。依據頁面大小做響應式設計。
3. 在牌組清單中，每個牌組的方塊排版，ID(純數字)寫在右上角小字、淺灰色。靠左大字則是牌組名稱，下方則是牌組說明，並在方塊右下方，顯示牌組單字數量。

**問題：**牌組無法刪除、牌組清單搜尋功能

提示詞：

依據以下要求修改：
1. 牌組清單頁面，將既有的搜尋框與按鈕，建立搜尋功能
2. 牌組新增刪除功能，位置在每一個牌組方塊的左上角，會有一個X圖案

## 最佳化「建立牌組」的排版

提示詞：

依據以下要求修改：
1. 在新增牌組的漂浮頁面中，幫我整理排版，符合響應式設計，並參考網站的風格修改。

**問題1**：畫面中的按鈕超出視窗、單字清單高度過小(不能一次看到多個單字)、排版修正

提示詞：

接續「建立牌組」畫面，依據以下要求修改：
1. 畫面中的按鈕超出視窗，請修改成正確位置
2. 單字清單高度過小，需要能一次看到更多個單字

## study.js 單字記憶，新增牌組選擇

提示詞：

study.js的單字記憶卡，依據以下要求製作：
1. 將最上面的選單列，新增「記憶張數」，可以自己填入數字。新增選單「牌組」選擇，並與「全部單字、錯題單字」排列。在選單列的最後增加一個「確認」的按鈕，當按下後套用設定，並隨之更新。排版也幫我修正，避免超出框，另外如果選單列超出時，就變成兩列。
2. 「全部單字、錯題單字」的全部單字是指牌組的全部單字，而非整個單字庫，錯題單字也僅限該牌組中的。
3. 當按下不熟、或是熟悉，在main的邊緣兩側產生對應顏色的淡陰影，隨後消失。
4. 刪除選單列的顯示目前是第幾張牌，將他移到不熟、熟悉按鈕的下方。
5. 修正單字ID與陣列位置的問題，目前狀況：「abs 已經記住！+2 XP」與 absent 識別在一起。
6. 取消下一題與上一題的按鈕，當按下確認後才會重置。
7. 單字牌的中文請縮小，且不要粗體，並在該面增加單字例句(取第一個單字例句即可)，必須包含中英文
8. 單字牌的中文解釋放在卡面的偏下方位置，而例句在上。

**問題1**：單字牌過小，需製作響應式設計、移除單字卡張數選擇、顏色左右邊錯誤

提示詞：

study.js的單字記憶卡，依據以下要求製作：
1. 單字牌過小，需製作響應式設計
2. 移除單字卡張數選擇
3. 顏色左右邊錯誤

## quiz.html 修正與排版，連接單字牌組

提示詞：

根據quiz.html、quiz.js、userDatabase.js內容，依據以下要求修改：
1. 填空練習、例句選擇題、圖片配對這幾個按鈕，額外作成一個列，該功能列套用與其他頁一樣的外框，並新增一個選擇牌組的下拉選單。
2. 取消圖片配對這一個小遊戲，程式可以保留，且斷開可能會運行的區塊，以避免錯誤。幫我鎖住此按鈕，並加入鎖住的裝飾。
3. 修復填空練習、例句選擇題這兩個遊戲，並排版。
4. 例句選擇題的例句使用單字資料庫中的例句，並透過程式挖空，如該單字有變化，則使用變化詞去尋找。
5. 保留錯題練習功能，但錯題功能需連結個人化資料庫，小遊戲需要紀錄熟悉度。
6. 修改userDatabase.js中的recordStudyResult()設定記憶程度（0～10）。
7. 以上CSS風格需要模仿網頁的風格，CSS檔案可以再新增一個，將一些新的內容加入進去。
8. 這些檔案有可能會使用到額外的style.css、webColor.css等，但盡量不要改動這兩個檔案，若有其他顏色則使用#16進位顏色
9. 若答對或答錯可以增加一些反應內容、動畫、顏色等

## header 響應式設計最佳化 與 深色/淺色模式切換

提示詞：
根據所有頁面的網頁橫幅，依據以下要求修改：
1. 橫幅能夠修改個人名稱、頭像，使名稱、頭像能夠與個人資料相同、連通。
2. 個人名稱、頭像在視窗逐漸窄時，文字不要被壓縮。
3. 當點擊個人名稱、頭像區塊時，會跳出一個如通橫幅中間一樣的索引連結，能夠連結到各地方。
4. 跳出的索引連結一小塊，固定在頭像區塊下方，漂浮在網頁上。
5. 此區塊分成數列，每一列都有一個連結，如：首頁、單字卡組、記憶卡學習...等。
6. 在此區塊最下方多一列，是可以切換網頁深色/淺色模式。

## dashboard.html 個人儀表板，修正與重新排版

提示詞：
根據dashboard.html dashboard.js內容，依據以下要求修改：
1. 修復個人儀表板，並排版。
2. 增加等級經驗升等的經驗進度條。
3. 新增一個直方圖，顯示最近N天的單字複習、學習量，顯示複習一種顏色、學習新的一種顏色，如果現在的js沒有這樣追蹤長時間的複習紀錄，則不實作此功能。
4. 新增個人化資料的匯出與匯入功能按鈕。
5. 以上CSS風格需要模仿網頁的風格，CSS檔案可以再新增一個，將一些新的內容加入進去。
6. 這些檔案有可能會使用到額外的webColor.css等，但盡量不要改動這個檔案，若有其他顏色則使用#16進位顏色

**問題1**：記憶分析中的進度條無顯示作用、等級進度條漸層須修正、依記憶分數排序功能。

提示詞：
根據dashboard.html dashboard.js內容，依據以下要求修改：
1. 將所有進度條的漸層顏色改成單色
2. 記憶分析中的進度條，改成顯示熟悉度familiarity。
3. 最近 14 天學習活動，使用紀錄資料studyHistory寫今日複習、學習了多少單字，並顯示在直方圖上