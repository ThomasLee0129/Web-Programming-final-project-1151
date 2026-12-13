import { getProfile, getDeck } from "../util/userDatabase.js";
import { getWordById } from "../util/database.js";

const filterKeys = ["star_rating", "toeic_score_range", "category", "parts_of_speech"];
const deckTitle = document.getElementById("deckTitle");
const deckDescription = document.getElementById("deckDescription");
const wordList = document.getElementById("deckWordList");
const wordSearch = document.getElementById("deckWordSearch");
const filterPanel = document.getElementById("filterPanel");
const wordCount = document.getElementById("wordCount");
const pagination = document.getElementById("pagination");
const pageSize = 100;
let currentPage = 1;
let deckWords = [];

async function loadProfile() {
    const profile = await getProfile();
    document.getElementById("userName").textContent = profile.username;
    document.getElementById("avatar").textContent = profile.username[0];
}

function valueList(word, key) {
    const value = word[key];
    return (Array.isArray(value) ? value : [value]).filter(item => item !== null && item !== undefined && item !== "");
}

function createFilterOptions() {
    filterKeys.forEach(key => {
        const group = document.querySelector(`[data-filter="${key}"]`);
        const values = [...new Set(deckWords.flatMap(word => valueList(word, key)))];
        values.sort((a, b) => String(a).localeCompare(String(b), "zh-TW", { numeric: true }));

        values.forEach(value => {
            const label = document.createElement("label");
            const input = document.createElement("input");
            input.type = "checkbox";
            input.value = String(value);
            input.addEventListener("change", renderWords);
            label.append(input, document.createTextNode(key === "star_rating" ? `${value} 星` : String(value)));
            group.appendChild(label);
        });
    });
}

function matchesFilters(word) {
    return filterKeys.every(key => {
        const selected = [...document.querySelectorAll(`[data-filter="${key}"] input:checked`)].map(input => input.value);
        return selected.length === 0 || valueList(word, key).some(value => selected.includes(String(value)));
    });
}

function renderPagination(totalPages) {
    pagination.innerHTML = "";
    if (totalPages <= 1) return;

    const pageNumbers = new Set([1, totalPages]);
    for (let page = Math.max(1, currentPage - 2); page <= Math.min(totalPages, currentPage + 2); page += 1) {
        pageNumbers.add(page);
    }

    let previousPage = 0;
    [...pageNumbers].sort((a, b) => a - b).forEach(page => {
        if (previousPage && page - previousPage > 1) {
            const ellipsis = document.createElement("span");
            ellipsis.className = "pagination-ellipsis";
            ellipsis.textContent = "…";
            pagination.appendChild(ellipsis);
        }

        const button = document.createElement("button");
        button.type = "button";
        button.className = "page-button";
        button.textContent = page;
        button.setAttribute("aria-label", `第 ${page} 頁`);
        button.setAttribute("aria-current", page === currentPage ? "page" : "false");
        if (page === currentPage) button.classList.add("current");
        button.addEventListener("click", () => {
            currentPage = page;
            renderWords();
            document.querySelector(".deck-words-toolbar")?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
        pagination.appendChild(button);
        previousPage = page;
    });
}

function renderWords(resetPage = false) {
    if (resetPage) currentPage = 1;
    const keyword = wordSearch.value.trim().toLocaleLowerCase();
    const visibleWords = deckWords.filter(word => {
        const matchesSearch = String(word.english_word).toLocaleLowerCase().includes(keyword)
            || String(word.chinese_definition).toLocaleLowerCase().includes(keyword);
        return matchesSearch && matchesFilters(word);
    });

    wordCount.textContent = `顯示 ${visibleWords.length} 個單字`;
    wordList.innerHTML = "";
    const totalPages = Math.ceil(visibleWords.length / pageSize);
    if (currentPage > totalPages && totalPages > 0) currentPage = totalPages;
    renderPagination(totalPages);

    if (!visibleWords.length) {
        wordList.innerHTML = '<p class="empty-message">沒有符合條件的單字</p>';
        return;
    }

    const pageWords = visibleWords.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    pageWords.forEach(word => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "deck-word-card";
        if (String(word.english_word).length > 14) card.classList.add("is-long-word");
        card.innerHTML = `<strong>${word.english_word}</strong><span>${word.chinese_definition}</span><small>${valueList(word, "parts_of_speech").join("、") || "未分類"}</small>`;
        card.addEventListener("click", () => openWordDetail(word));
        wordList.appendChild(card);
    });
}

function detailSection(title, content) {
    const section = document.createElement("section");
    section.className = "detail-section";
    const heading = document.createElement("h3");
    heading.textContent = title;
    const body = document.createElement("div");
    body.className = "detail-section-content";
    body.textContent = content || "無資料";
    section.append(heading, body);
    return section;
}

function openWordDetail(word) {
    const content = document.getElementById("wordDetailContent");
    content.innerHTML = "";
    const title = document.createElement("h2");
    title.id = "detailEnglish";
    title.textContent = word.english_word;
    content.append(title, detailSection("中文解釋", word.chinese_definition), detailSection("星等", word.star_rating), detailSection("TOEIC 分數區間", word.toeic_score_range), detailSection("分類", word.category), detailSection("詞性", valueList(word, "parts_of_speech").join("、")));

    const forms = (word.word_forms || []).map(item => `${item.part_of_speech}: ${item.forms.join("、")}`).join("\n");
    const examples = (word.examples || []).map(item => `${item.english}\n${item.chinese}`).join("\n\n");
    content.append(detailSection("單字變化", forms), detailSection("例句", examples), detailSection("考試提示", (word.exam_tips || []).join("\n")));
    document.getElementById("wordDetailOverlay").classList.remove("hidden");
}

function closeWordDetail() {
    document.getElementById("wordDetailOverlay").classList.add("hidden");
}

async function initialize() {
    await loadProfile();
    const deckId = Number(new URLSearchParams(window.location.search).get("deckId"));
    const deck = Number.isInteger(deckId) ? await getDeck(deckId) : null;
    if (!deck) {
        deckTitle.textContent = "找不到此牌組";
        return;
    }
    deckTitle.textContent = deck.name;
    deckDescription.textContent = deck.description || "";
    deckWords = (await Promise.all((deck.wordIds || []).map(id => getWordById(id)))).filter(Boolean);
    createFilterOptions();
    renderWords();
}

document.getElementById("wordSearchForm").addEventListener("submit", event => { event.preventDefault(); renderWords(true); });
wordSearch.addEventListener("input", () => renderWords(true));
document.getElementById("filterToggleBtn").addEventListener("click", event => {
    filterPanel.classList.toggle("hidden");
    event.currentTarget.setAttribute("aria-expanded", String(!filterPanel.classList.contains("hidden")));
});
document.getElementById("clearFiltersBtn").addEventListener("click", () => {
    filterPanel.querySelectorAll("input").forEach(input => { input.checked = false; });
    renderWords(true);
});
document.getElementById("closeDetailBtn").addEventListener("click", closeWordDetail);
document.getElementById("wordDetailOverlay").addEventListener("click", event => { if (event.target.id === "wordDetailOverlay") closeWordDetail(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeWordDetail(); });

initialize().catch(error => {
    console.error(error);
    wordList.innerHTML = '<p class="empty-message">單字資料載入失敗，請稍後再試。</p>';
});
