import {
    initUserDatabase,
    getProfile,
    getAllDecks,
    createDeck,
    getDeck,
    deleteDeck
} from "../util/userDatabase.js";

import { 
    getWords,
    getWordCount
 } from "../util/database.js";

// ==============================hearder初始化

const userName = document.getElementById("userName");
const userIcon = document.getElementById("avatar");
const allVocabularyDeck = document.getElementById("allVocabularyDeck");

async function profileName(){
    const profile = await getProfile();
    userName.innerText = profile.username;
    userIcon.innerText = profile.username[0];

    console.log("username : " + profile.username);
}


//===========顯示所有單字牌組(AI生成段落)==============
async function loadAllVocabularyDeck(){
    // 取得所有單字牌組
    const decks = await getAllDecks();

    // 清空原本的內容，避免重複顯示
    allVocabularyDeck.innerHTML = "";

    // 逐一建立牌組
    decks.forEach(deck => {

        // 建立牌組容器
        const deckElement = document.createElement("div");
        deckElement.className = "vocabulary-deck";
        deckElement.dataset.deckId = deck.deckId;
        deckElement.dataset.searchText = `${deck.deckId} ${deck.name} ${deck.description || ""}`.toLocaleLowerCase();

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-deck-button";
        deleteButton.setAttribute("aria-label", `刪除牌組 ${deck.name}`);
        deleteButton.textContent = "×";

        // 建立牌組 ID
        const deckId = document.createElement("p");
        deckId.className = "vocabulary-deck-id";
        deckId.textContent = String(deck.deckId);
        // ID 只顯示純數字
        deckId.textContent = String(deck.deckId);
        deckId.textContent = `牌組 ID：${deck.deckId}`;

        deckId.textContent = String(deck.deckId);

        const deckName = document.createElement("p");
        deckName.className = "vocabulary-deck-name";
        deckName.textContent = deck.name;

        // 建立牌組描述
        const description = document.createElement("p");
        description.className = "vocabulary-deck-description"
        description.textContent = deck.description;

        const wordCount = document.createElement("p");
        wordCount.className = "vocabulary-deck-word-count";
        wordCount.textContent = `${Array.isArray(deck.wordIds) ? deck.wordIds.length : 0} 個單字`;



        // 將內容加入牌組容器
        deckElement.appendChild(deleteButton);
        deckElement.appendChild(deckId);
        deckElement.appendChild(deckName);
        deckElement.appendChild(description);
        deckElement.appendChild(wordCount);

        // 將牌組加入 HTML
        allVocabularyDeck.appendChild(deckElement);
    });

    filterVocabularyDecks();
}
//===================================


profileName();

loadAllVocabularyDeck();

// ==============================

// 牌組搜尋與牌組內容頁導向
const deckSearchForm = document.querySelector(".vocabularyDeck_bar form");
const deckSearchInput = document.getElementById("site-search");

function filterVocabularyDecks() {
    const keyword = deckSearchInput.value.trim().toLocaleLowerCase();
    const deckElements = document.querySelectorAll(".vocabulary-deck");

    deckElements.forEach(deckElement => {
        const searchableText = deckElement.dataset.searchText || "";
        deckElement.hidden = Boolean(keyword) && !searchableText.includes(keyword);
    });
}

deckSearchForm?.addEventListener("submit", event => {
    event.preventDefault();
    filterVocabularyDecks();
});

deckSearchInput?.addEventListener("input", filterVocabularyDecks);

allVocabularyDeck?.addEventListener("click", event => {
    const deleteButton = event.target.closest(".delete-deck-button");
    if (deleteButton) {
        event.stopPropagation();
        deleteVocabularyDeck(deleteButton.closest(".vocabulary-deck"));
        return;
    }

    const deckElement = event.target.closest(".vocabulary-deck");
    if (!deckElement) return;

    const deckId = deckElement.dataset.deckId;
    window.location.href = `vocabularyDeckWords.html?deckId=${encodeURIComponent(deckId)}`;
});

async function deleteVocabularyDeck(deckElement) {
    if (!deckElement) return;

    const deckId = Number(deckElement.dataset.deckId);
    const deckName = deckElement.querySelector(".vocabulary-deck-name")?.textContent || "此牌組";
    if (!window.confirm(`確定要刪除「${deckName}」嗎？此操作無法復原。`)) return;

    try {
        await deleteDeck(deckId);
        deckElement.remove();
        filterVocabularyDecks();
    } catch (error) {
        console.error("刪除牌組失敗", error);
        window.alert("刪除牌組失敗，請稍後再試。");
    }
}
