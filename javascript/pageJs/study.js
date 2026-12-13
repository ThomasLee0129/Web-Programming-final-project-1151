import { getWordById, getWords } from "../util/database.js";
import { addExperience, getAllDecks, getAllWordProgress, getDeck, initUserDatabase, recordStudyResult } from "../util/userDatabase.js";

let words = [];
let index = 0;
let selectedDeck = null;
const flashcard = document.getElementById("flashcard");
const message = document.getElementById("studyMessage");
const sourceSelect = document.getElementById("sourceSelect");
const deckSelect = document.getElementById("deckSelect");
const progressText = document.getElementById("progressText");
document.getElementById("prevButton")?.remove();
document.getElementById("nextButton")?.remove();

function toCardWord(word) {
  const firstExample = Array.isArray(word.examples) ? word.examples[0] : null;
  return { ...word, id: Number(word.id), english: word.english ?? word.english_word ?? "", chinese: word.chinese ?? word.chinese_definition ?? "", kk: word.kk ?? "", example: word.example ?? firstExample?.english ?? "", exampleChinese: word.exampleChinese ?? firstExample?.chinese ?? "" };
}

async function getWordsByIds(ids) {
  const uniqueIds = [...new Set(ids.map(Number).filter(Number.isSafeInteger))];
  const result = await Promise.all(uniqueIds.map(id => getWordById(id)));
  return result.filter(Boolean).map(toCardWord);
}

async function loadDeckOptions() {
  const decks = await getAllDecks();
  const queryDeckId = Number(new URLSearchParams(location.search).get("deck"));
  deckSelect.innerHTML = '<option value="all">全部牌組</option>';
  decks.forEach(deck => {
    const option = document.createElement("option");
    option.value = String(deck.deckId);
    option.textContent = deck.name;
    deckSelect.appendChild(option);
  });
  if (Number.isSafeInteger(queryDeckId) && decks.some(deck => deck.deckId === queryDeckId)) deckSelect.value = String(queryDeckId);
}

async function loadWords() {
  const deckId = Number(deckSelect.value);
  selectedDeck = deckSelect.value !== "all" && Number.isSafeInteger(deckId) ? await getDeck(deckId) : null;
  const source = sourceSelect.value;
  const deckIds = selectedDeck ? [...new Set(selectedDeck.wordIds.map(Number))] : null;

  if (deckIds) {
    if (source === "wrong") {
      const progress = await getAllWordProgress();
      const wrongIds = new Set(progress.filter(row => row.wrongCount > 0).map(row => Number(row.wordId)));
      words = await getWordsByIds(deckIds.filter(id => wrongIds.has(id)));
    } else words = await getWordsByIds(deckIds);
  } else if (source === "wrong") {
    const progress = await getAllWordProgress();
    words = await getWordsByIds(progress.filter(row => row.wrongCount > 0).map(row => row.wordId));
  } else {
    const baseWords = await getWords({ limit: 1500 });
    words = await getWordsByIds(baseWords.map(word => word.id));
  }

  index = 0;
  render();
  const deckName = selectedDeck ? `「${selectedDeck.name}」` : "全部牌組";
  message.textContent = words.length ? `${deckName}共有 ${words.length} 張記憶卡` : `${deckName}目前沒有符合條件的單字`;
}

function render() {
  const word = words[index];
  progressText.textContent = words.length ? `第 ${index + 1} / ${words.length} 張` : "沒有可學習的單字";
  flashcard.classList.remove("flipped");
  document.getElementById("cardEnglish").textContent = word?.english ?? "沒有單字";
  document.getElementById("cardKK").textContent = word?.kk ?? "";
  document.getElementById("cardChinese").textContent = word?.chinese ?? "請先選擇其他學習內容";
  document.getElementById("cardExample").textContent = word?.example ?? "目前沒有例句";
  document.getElementById("cardExampleChinese").textContent = word?.exampleChinese ?? "";
}

function showFeedback(type) {
  document.body.classList.remove("study-feedback-known", "study-feedback-unknown");
  void document.body.offsetWidth;
  document.body.classList.add(`study-feedback-${type}`);
  window.setTimeout(() => document.body.classList.remove(`study-feedback-${type}`), 550);
}

flashcard.addEventListener("click", () => flashcard.classList.toggle("flipped"));
document.getElementById("shuffleButton").addEventListener("click", () => { words.sort(() => Math.random() - 0.5); index = 0; render(); });
document.getElementById("confirmButton").addEventListener("click", loadWords);
document.getElementById("knownButton").addEventListener("click", async () => {
  const word = words[index];
  if (!word) return;
  await recordStudyResult(word.id, true, "flashcard");
  await addExperience(2);
  showFeedback("known");
  message.textContent = `${word.english} 已經記住！+2 XP`;
  index = (index + 1) % words.length;
  render();
});
document.getElementById("unknownButton").addEventListener("click", async () => {
  const word = words[index];
  if (!word) return;
  await recordStudyResult(word.id, false, "flashcard");
  showFeedback("unknown");
  message.textContent = `${word.english} 已加入錯題，之後可用「錯題單字」複習。`;
  index = (index + 1) % words.length;
  render();
});

initUserDatabase().then(loadDeckOptions).then(loadWords).catch(error => {
  console.error("載入學習資料失敗", error);
  message.textContent = "學習資料載入失敗，請重新整理頁面。";
});
