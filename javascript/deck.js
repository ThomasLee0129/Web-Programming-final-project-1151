// javascript/deck.js — 單字卡組頁：勾選分類區塊建立卡組、匯入單字庫
// Lan 2026-12-12 修改想法：底下不要列出全部單字清單，改成勾選區塊組成卡組。
import {
  getWords, getCategories, importWordsFromFile,
  resetImportedWords, isUsingImportedWords,
} from "./util/database.js";
import { getDecks, createDeck, deleteDeck } from "./util/storage.js";

const importMessage = document.getElementById("importMessage");
let allWords = [];

function escapeHTML(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function selectedCategories() {
  return [...document.querySelectorAll(".category-check input:checked")]
    .map((input) => input.value);
}

function selectedWords() {
  const categories = new Set(selectedCategories());
  return allWords.filter((word) => categories.has(word.category));
}

function renderSelectedInfo() {
  const categories = selectedCategories();
  const count = selectedWords().length;
  document.getElementById("selectedInfo").textContent = categories.length
    ? `已勾選 ${categories.join("、")}，共 ${count} 個單字`
    : "還沒勾選區塊";
}

async function renderCategoryChecks() {
  const categories = await getCategories();
  const counts = {};
  allWords.forEach((word) => { counts[word.category] = (counts[word.category] || 0) + 1; });
  document.getElementById("categoryChecks").innerHTML = categories.map((category) => `
    <label class="category-check">
      <input type="checkbox" value="${escapeHTML(category)}">
      <span><strong>${escapeHTML(category)}</strong><br><span class="muted">${counts[category] || 0} 個單字</span></span>
    </label>`).join("");
  document.querySelectorAll(".category-check input").forEach((input) => {
    input.addEventListener("change", renderSelectedInfo);
  });
  renderSelectedInfo();

  document.getElementById("presetDecks").innerHTML = categories.map((category) => `
    <article class="card">
      <h3 style="margin-top:0;color:var(--navy)">${escapeHTML(category)}</h3>
      <p class="muted">預設牌組 · ${counts[category] || 0} 個單字</p>
      <a class="button primary" href="./study.html?category=${encodeURIComponent(category)}">開始學習</a>
    </article>`).join("");
}

function renderCustomDecks() {
  const decks = getDecks();
  document.getElementById("customDecks").innerHTML = decks.length ? decks.map((deck) => `
    <article class="card">
      <h3 style="margin-top:0;color:var(--navy)">${escapeHTML(deck.deckName)}</h3>
      <p class="muted">${deck.wordList.length} 個單字${deck.categories?.length ? ` · ${deck.categories.map(escapeHTML).join("、")}` : ""}</p>
      <div class="toolbar">
        <a class="button primary" href="./study.html?deck=${deck.deckId}">開始學習</a>
        <button class="secondary" type="button" data-delete-deck="${deck.deckId}">刪除牌組</button>
      </div>
    </article>`).join("") : '<p class="muted">還沒有卡組，先在上方勾選區塊建立一個。</p>';

  document.querySelectorAll("[data-delete-deck]").forEach((button) => {
    button.addEventListener("click", () => {
      deleteDeck(button.dataset.deleteDeck);
      renderCustomDecks();
    });
  });
}

async function refresh() {
  allWords = await getWords({ limit: 100000 });
  document.getElementById("wordBankInfo").textContent =
    `單字庫目前有 ${allWords.length} 個單字`;
  await renderCategoryChecks();
  renderCustomDecks();
  importMessage.textContent = isUsingImportedWords()
    ? "目前使用你匯入的單字庫。"
    : "目前使用內建範例單字（多益/學測方向），可以匯入自己的單字庫。";
}

document.getElementById("createDeck").addEventListener("click", () => {
  const input = document.getElementById("newDeckName");
  const name = input.value.trim();
  const categories = selectedCategories();
  const words = selectedWords();
  if (!categories.length) {
    importMessage.textContent = "先勾選至少一個單字區塊。";
    return;
  }
  if (!name) {
    importMessage.textContent = "先輸入卡組名稱。";
    input.focus();
    return;
  }
  createDeck(name, words, categories);
  input.value = "";
  document.querySelectorAll(".category-check input:checked")
    .forEach((checkbox) => { checkbox.checked = false; });
  renderSelectedInfo();
  renderCustomDecks();
  importMessage.textContent = `卡組「${name}」建立好了，共 ${words.length} 個單字。`;
});

document.getElementById("importFile").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const imported = await importWordsFromFile(file);
    importMessage.textContent = `匯入成功，共 ${imported.length} 個單字。`;
    await refresh();
  } catch (error) {
    importMessage.textContent = `匯入失敗：${error.message}。JSON 格式範例看 data/words.json，CSV 第一列要是 english,chinese。`;
  }
  event.target.value = "";
});

document.getElementById("resetImport").addEventListener("click", async () => {
  resetImportedWords();
  await refresh();
});

refresh();
