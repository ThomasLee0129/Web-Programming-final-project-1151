import {
    initUserDatabase,
    getProfile,
    getAllDecks,
    createDeck,
    getDeck
} from "../userDatabase/userDatabase.js";

import { getWords,getAllWords } from "./database.js";
 


// 以下程式由AI生成後修改


// ================================
// 1. DOM 元素
// ================================

const overlay = document.getElementById("createDeckOverlay");
const wordList = document.getElementById("wordList");

const selectedCount = document.getElementById("selectedCount");
const visibleCount = document.getElementById("visibleCount");

const selectAllCheckbox = document.getElementById("selectAllCheckbox");
const wordSearch = document.getElementById("wordSearch");

const filterPanel = document.getElementById("filterPanel");
const formMessage = document.getElementById("formMessage");


// ================================
// 2. 狀態管理
// ================================
const databaseWords = await getAllWords();

const allWords = databaseWords.map(word => ({
    id: word.id,
    english: word.english_word,
    chinese: word.chinese_definition,
    star_rating: word.star_rating,
    toeic_score_range: word.toeic_score_range,
    category: word.category,
    parts_of_speech: word.parts_of_speech
}));

console.log(allWords);

// 儲存已選取的單字 ID
const selectedWordIds = new Set();

// 儲存目前搜尋與篩選後的單字
let filteredWords = [...allWords];

const filterKeys = [
    "star_rating",
    "toeic_score_range",
    "category",
    "parts_of_speech"
];


// ================================
// 3. 開啟與關閉 Modal
// ================================

function openModal() {
    overlay.classList.remove("hidden");
    formMessage.textContent = "";
    document.getElementById("deckName").focus();
}

function closeModal() {
    overlay.classList.add("hidden");
}

document.getElementById("openModalBtn").addEventListener("click", openModal);
document.getElementById("closeModalBtn").addEventListener("click", closeModal);
document.getElementById("cancelModalBtn").addEventListener("click", closeModal);


// ================================
// 4. 建立篩選器選項
// ================================

function initializeFilters() {

    filterKeys.forEach(key => {

        const container = document.querySelector(
            `[data-filter="${key}"]`
        );

        container.innerHTML = "";

        // 取得此欄位所有不重複的值
        const values = [
            ...new Set(
                allWords.flatMap(word => {
                    const value = word[key];
                    return Array.isArray(value) ? value : [value];
                }).filter(value => value !== null && value !== undefined)
            )
        ];

        values.sort((a, b) =>
            String(a).localeCompare(String(b), "zh-TW", {
                numeric: true
            })
        );

        values.forEach(value => {

            const label = document.createElement("label");
            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.value = String(value);
            checkbox.dataset.key = key;

            checkbox.addEventListener("change", applyFilters);

            label.appendChild(checkbox);

            const text = key === "star_rating"
                ? `${value} 星`
                : String(value);

            label.appendChild(document.createTextNode(text));

            container.appendChild(label);
        });
    });
}


// ================================
// 5. 搜尋與篩選
// ================================

function applyFilters() {

    const keyword = wordSearch.value.trim().toLowerCase();

    filteredWords = allWords.filter(word => {

        // 中文或英文搜尋
        const matchSearch =
            String(word.english).toLowerCase().includes(keyword) ||
            String(word.chinese).toLowerCase().includes(keyword);

        // 四個欄位的篩選條件
        const matchFilters = filterKeys.every(key => {

            const checkedValues = [
                ...document.querySelectorAll(
                    `[data-filter="${key}"] input:checked`
                )
            ].map(input => input.value);

            // 此欄位沒有勾選，代表不限制
            if (checkedValues.length === 0) {
                return true;
            }

            const wordValues = Array.isArray(word[key])
                ? word[key]
                : [word[key]];

            return wordValues.some(value =>
                checkedValues.includes(String(value))
            );
        });

        return matchSearch && matchFilters;
    });

    renderWordList();
}

wordSearch.addEventListener("input", applyFilters);


// ================================
// 6. 顯示或隱藏篩選器
// ================================

document.getElementById("filterToggleBtn")
    .addEventListener("click", () => {

        filterPanel.classList.toggle("hidden");

        const isOpen = !filterPanel.classList.contains("hidden");

        document.getElementById("filterToggleBtn")
            .setAttribute("aria-expanded", String(isOpen));
    });

document.getElementById("clearFiltersBtn")
    .addEventListener("click", () => {

        filterPanel.querySelectorAll("input")
            .forEach(input => {
                input.checked = false;
            });

        applyFilters();
    });


// ================================
// 7. 顯示單字清單
// ================================

function renderWordList() {

    wordList.innerHTML = "";

    visibleCount.textContent =
        `顯示 ${filteredWords.length} 個單字`;

    if (filteredWords.length === 0) {

        const empty = document.createElement("p");
        empty.className = "empty-message";
        empty.textContent = "沒有符合條件的單字";

        wordList.appendChild(empty);
        updateSelectedCount();
        return;
    }

    filteredWords.forEach(word => {

        const label = document.createElement("label");
        label.className = "word-item";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "word-checkbox";
        checkbox.value = word.id;

        // 保留之前的勾選狀態
        checkbox.checked = selectedWordIds.has(word.id);

        if (checkbox.checked) {
            label.classList.add("selected");
        }

        checkbox.addEventListener("change", () => {

            if (checkbox.checked) {
                selectedWordIds.add(word.id);
                label.classList.add("selected");
            } else {
                selectedWordIds.delete(word.id);
                label.classList.remove("selected");
            }

            updateSelectedCount();
        });

        const info = document.createElement("div");
        info.className = "word-info";

        const english = document.createElement("div");
        english.className = "word-english";
        english.textContent = word.english;

        const chinese = document.createElement("div");
        chinese.className = "word-chinese";
        chinese.textContent = word.chinese;

        info.append(english, chinese);

        const meta = document.createElement("div");
        meta.className = "word-meta";

        meta.textContent =
            `★ ${word.star_rating} · ${word.parts_of_speech}`;

        label.append(checkbox, info, meta);

        wordList.appendChild(label);
    });

    updateSelectedCount();
}


// ================================
// 8. 更新勾選數量
// ================================

function updateSelectedCount() {

    // 顯示已勾選的總數
    selectedCount.textContent =
        `已選擇 ${selectedWordIds.size} 個單字`;

    // 判斷目前顯示的單字是否全部勾選
    const allSelected =
        filteredWords.length > 0 &&
        filteredWords.every(word =>
            selectedWordIds.has(word.id)
        );

    // 判斷是否有部分勾選
    const someSelected =
        filteredWords.some(word =>
            selectedWordIds.has(word.id)
        );

    selectAllCheckbox.checked = allSelected;

    // 部分勾選時顯示中間橫線
    selectAllCheckbox.indeterminate =
        someSelected && !allSelected;
}


// ================================
// 9. 全選目前搜尋結果
// ================================

selectAllCheckbox.addEventListener("change", function () {

    if (this.checked) {

        filteredWords.forEach(word => {
            selectedWordIds.add(word.id);
        });

    } else {

        filteredWords.forEach(word => {
            selectedWordIds.delete(word.id);
        });
    }

    renderWordList();
});


// ================================
// 10. 建立新牌組(已修正)
// ================================

document.getElementById("createDeckBtn").addEventListener("click", _createDeck);

async function _createDeck() {

    const name = document.getElementById("deckName")
        .value.trim();

    const description = document.getElementById("deckDescription")
        .value.trim();

    if (!name) {
        formMessage.textContent = "請輸入牌組名稱";
        return;
    }

    if (selectedWordIds.size === 0) {
        formMessage.textContent = "請至少選擇一個單字";
        return;
    }

    const now = new Date().toISOString();

    const newDeck = {
        name: name,
        description: description,
        wordIds: [...selectedWordIds],
    };

    const deck = await createDeck(newDeck);
    console.log("牌組建立成功：");
    console.log(getAllDecks());

    resetModal();
    closeModal();
}


// ================================
// 11. 重設 Modal
// ================================

function resetModal() {

    document.getElementById("deckName").value = "";
    document.getElementById("deckDescription").value = "";

    wordSearch.value = "";
    formMessage.textContent = "";

    selectedWordIds.clear();

    filterPanel.querySelectorAll("input")
        .forEach(input => {
            input.checked = false;
        });

    applyFilters();
}


// ================================
// 12. 初始化
// ================================

initializeFilters();
renderWordList();