# 問題、技術解決紀錄

## 技術解決：牌組瀏覽系統，導入Json單字庫，並顯示所有單字。
- Google搜尋「網頁 依據陣列逐一顯示」(AI模式的教學)
```html
<ul id="list"></ul>

    <script>
        const items = ["蘋果", "香蕉", "橘子"];
        const listEl = document.getElementById("list");

        listEl.innerHTML = items.map(item => `<li>${item}</li>`).join("");
    </script>
```


## 技術解決：響應式設計，單字清單欄數
- Google搜尋「css grid 響應式」
- 學習網站：[Day 16 CSS與RWD響應式網頁的排版](https://ithelp.ithome.com.tw/articles/10298793)


## 技術解決：浮出視窗
- Google搜尋「html 浮出視窗」
```html
<button popovertarget="my-pop">開啟浮出視窗</button>

<div id="my-pop" popover>
  <p>原生彈出式視窗內容</p>
  <button popovertarget="my-pop" popovertargetaction="hide">關閉</button>
</div>
```

## 錯誤、問題解決：createDeckModal.js 篩選系統詞性無法取得：待解決


## 技術： offset 分批取得getWords()
- AI提示詞：要如何透過透過 offset 分批取得getWords()
- 新增 `getAllWords()`(database.js)

## 技術：單字詳細內容視窗：滾動條-隱藏
- Google搜尋「css 滾動條 隱藏」
- `scrollbar-width: none;`

## 功能使用：動畫(轉場效果)
- 轉場過渡時間：`transition-duration: 0.2s;`
- 最後變化：`transform: translateY(6px);`

## 錯誤、問題解決：牌組清單搜尋功能：待解決

## 錯誤、問題解決：

記憶卡學習功能：易錯單字、錯題單字篩選功能，無法正確篩選

當前狀況：只看錯題單字，只增不減，只要有錯過，就會一直留著。

目標：
- 改成熟悉度10分，6分以下就會在易錯單字區。
- 選擇進度
