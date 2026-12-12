// javascript/study.js — 記憶卡學習：雙向翻牌、上一張/下一張、標記記住/不熟
import { getWords } from "./util/database.js";
import { getDecks, getWrongWords, recordFlashcard } from "./util/storage.js";

let words = [];
let index = 0;
const flashcard = document.getElementById("flashcard");
const message = document.getElementById("studyMessage");

function render() {
  const word = words[index];
  document.getElementById("progressText").textContent =
    words.length ? `第 ${index + 1} / ${words.length} 張` : "沒有單字";
  flashcard.classList.remove("flipped");
  if (!word) {
    document.getElementById("cardEnglish").textContent = "沒有單字";
    document.getElementById("cardKK").textContent = "";
    document.getElementById("cardChinese").textContent = "先去做測驗，或匯入單字庫";
    document.getElementById("cardExample").textContent = "";
    document.getElementById("cardExampleChinese").textContent = "";
    return;
  }
  document.getElementById("cardEnglish").textContent = word.english;
  document.getElementById("cardKK").textContent = word.kk || "";
  document.getElementById("cardChinese").textContent = word.chinese;
  document.getElementById("cardExample").textContent = word.example || "";
  document.getElementById("cardExampleChinese").textContent = word.exampleChinese || "";
}

async function loadWords() {
  const params = new URLSearchParams(location.search);
  const category = params.get("category");
  const deckId = params.get("deck");
  const source = document.getElementById("sourceSelect").value;

  if (deckId) {
    const deck = getDecks().find((d) => d.deckId === deckId);
    words = deck ? [...deck.wordList] : [];
    message.textContent = deck ? `正在學習自訂牌組「${deck.deckName}」` : "找不到這個牌組。";
  } else if (source === "wrong") {
    const wrong = new Set(getWrongWords().map((r) => r.english));
    words = (await getWords({ limit: 500 })).filter((w) => wrong.has(w.english));
    message.textContent = words.length ? "只複習答錯過的單字。" : "還沒有錯題單字，先去遊戲區做測驗。";
  } else {
    words = await getWords({ limit: 500, category: category || undefined });
    message.textContent = category ? `正在學習「${category}」牌組。` : "";
  }
  index = 0;
  render();
}

flashcard.addEventListener("click", () => flashcard.classList.toggle("flipped"));
document.getElementById("prevButton").addEventListener("click", () => {
  if (words.length) { index = (index - 1 + words.length) % words.length; render(); }
});
document.getElementById("nextButton").addEventListener("click", () => {
  if (words.length) { index = (index + 1) % words.length; render(); }
});
document.getElementById("shuffleButton").addEventListener("click", () => {
  words.sort(() => Math.random() - 0.5);
  index = 0;
  render();
});
document.getElementById("knownButton").addEventListener("click", () => {
  const word = words[index];
  if (!word) return;
  recordFlashcard(word.english, true);
  message.textContent = `${word.english} 已標記記住，+2 XP`;
  index = (index + 1) % words.length;
  render();
});
document.getElementById("unknownButton").addEventListener("click", () => {
  const word = words[index];
  if (!word) return;
  recordFlashcard(word.english, false);
  message.textContent = `${word.english} 已記到錯題，之後可以在「只看錯題單字」複習。`;
  index = (index + 1) % words.length;
  render();
});
document.getElementById("sourceSelect").addEventListener("change", loadWords);

loadWords();
