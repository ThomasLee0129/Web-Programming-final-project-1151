# 英文單字記憶網站

此為「AI程式設計- Web Programming（一）」課程之期末專題

組員：
- 1152007 李廷恩
- 1152033 梁秉憲
- 1152006 陳奕瑋

## 專案概述
大致內容：
1. 記憶單字卡功能，可建立自訂牌組(參考：quizlet)。
2. 註：記憶卡具備翻牌功能，一面英文，一面中文。
3. 單字填空玩法，給中文打出英文。
4. 單字例句選擇題，給例句挖空，選擇正確單字。
5. 單字記憶分析功能：紀錄使用者單字記憶狀況，包含易錯單字、記憶程度、遇過幾次等功能。
6. 遊戲式學習：使用者等級、經驗、紀錄等
7. 個人化資料儲存系統，採本地儲存。
8. 額外：預設單字卡組-多益
9. 額外：單字例句搭配。

網站目的：讓大家更容易背單字，透過小遊戲來背單字

## 資料相關內容
- Development_Content.md ： 有關網站架構與規劃內容。
- gitCommand.md ： 有關Git與GitHub提交、推送等指令。
- gitUploadRule.md ： 有關Git提交訊息的參考內容。
- AIHelp.md ： 使用AI輔助生成網頁功能，內有生成目的與提示詞。
- issus_1152007.md ： 製作網頁時，遇到的技術與問題，以及解決方法。
- jsfunction.md ： 有關部分JS檔案內的功能介紹與範例。

## 組員開發指南
- 請先閱讀[Git指令](/gitCommand.md) 及 [Git分支與推送規則](/gitUploadRule.md)
- 若有使用AI代寫段落，請在[AIHelp.md](/AIHelp.md)
- 若有特殊功能，且為網路教學資源，將學習資源的網站放在[/學習資源.md](/學習資源.md)。
- 若要檢視網站，請使用 Go live 套件開啟，否則 CSS、JS 有可能讀不到。
- 有任何技術問題、除錯等，需額外建立一個issus_<學號>.md，記錄你的除錯過程(包含網站、AI問答提示詞與回答)，例如：問題是甚麼、怎麼解決的、解決結果。
- 克隆後請先建立一個issus_<學號>.md，並且新增一個自己的分支推送到Github中，命名規則參考[Git分支與推送規則](/gitUploadRule.md)。

## 使用技術與資料
- 多益單字庫 toeic-vocab-tw：
    - Project：https://huggingface.co/datasets/kknono668/toeic-vocab-tw
    - 原作者：kknono668 (YANG SHIH WEI)
    - 授權方式：Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)
    - 授權網址：https://creativecommons.org/licenses/by-sa/4.0/
    - 資料使用方式：本專案使用該資料集提供英文單字學習、 單字卡、測驗與學習進度分析功能。
- SQLite (sqlite.org)
- Dexie.js
    - Project: https://github.com/dexie/Dexie.js
    - License: Apache License 2.0
    - License File: LICENSES/dexie-LICENSE.txt
    - Dexie.js is used to manage browser-based IndexedDB storage.

## 市面產品調查
- Anki ： [https://apps.ankiweb.net/](https://apps.ankiweb.net/)
- toeic-cards ： [https://github.com/kevin930326/toeic-cards](https://github.com/kevin930326/toeic-cards)
- quizlet ： [https://quizlet.com/latest](https://quizlet.com/latest)

## 手動合併紀錄：
- feature/ThomasLee0129 與 feature/1152033 手動合併(部分合併內容) - 26/12/13