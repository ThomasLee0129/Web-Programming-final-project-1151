import {
    initUserDatabase,
    getProfile,
    getAllDecks,
    createDeck,
    getDeck
} from "../userDatabase/userDatabase.js";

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

        // 建立牌組 ID
        const deckId = document.createElement("p");
        deckId.className = "vocabulary-deck-id";
        deckId.textContent = `牌組 ID：${deck.deckId}`;

        const deckName = document.createElement("p");
        deckName.className = "vocabulary-deck-name";
        deckName.textContent = deck.name;

        // 建立牌組描述
        const description = document.createElement("p");
        description.className = "vocabulary-deck-description"
        description.textContent = deck.description;



        // 將內容加入牌組容器
        deckElement.appendChild(deckId);
        deckElement.appendChild(deckName);
        deckElement.appendChild(description);

        // 將牌組加入 HTML
        allVocabularyDeck.appendChild(deckElement);
    });
}
//===================================


profileName();

loadAllVocabularyDeck();

// ==============================