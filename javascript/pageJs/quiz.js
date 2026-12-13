import { getWordById, getWords } from "../util/database.js";
import { addExperience, getAllDecks, getAllWordProgress, initUserDatabase, recordStudyResult } from "../util/userDatabase.js";

let currentMode = "fill";
let selectedDeck = null;
let allWords = [];
let fillWord = null;
let sentenceWord = null;
let fillAnswered = false;
let sentenceAnswered = false;
let roundCorrect = 0;
let roundTotal = 0;

const $ = (id) => document.getElementById(id);
const escapeHTML = (text) => String(text ?? "").replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[c]));
const normalize = (word) => ({ ...word, english: word.english ?? word.english_word, chinese: word.chinese ?? word.chinese_definition });
const shuffle = (items) => [...items].sort(() => Math.random() - 0.5);

function renderScore() {
  $("roundScore").textContent = roundTotal ? `本輪答對 ${roundCorrect} / ${roundTotal} 題` : "";
}

async function renderWrongList() {
  const progress = (await getAllWordProgress()).filter((item) => item.wrongCount > 0);
  if (!progress.length) {
    $("wrongList").innerHTML = '<p class="muted">目前沒有錯題，繼續保持！</p>';
    return;
  }
  const rows = await Promise.all(progress.sort((a, b) => b.wrongCount - a.wrongCount).map(async (item) => {
    const word = await getWordById(item.wordId);
    return `<p class="wrong-item"><strong>${escapeHTML(word?.english_word ?? `單字 #${item.wordId}`)}</strong> <span class="muted">答錯 ${item.wrongCount} 次｜熟悉度 ${item.familiarity ?? 0}/10</span></p>`;
  }));
  $("wrongList").innerHTML = rows.join("");
}

async function wordsForQuiz() {
  if (selectedDeck?.wordIds?.length) return (await Promise.all(selectedDeck.wordIds.map(getWordById))).filter(Boolean).map(normalize);
  return allWords;
}

async function record(word, correct, mode, xp) {
  await recordStudyResult(word.id, correct, mode);
  if (correct) await addExperience(xp);
  roundTotal += 1;
  if (correct) roundCorrect += 1;
  renderScore();
  $("roundScore").classList.toggle("score-pop", correct);
  setTimeout(() => $("roundScore").classList.remove("score-pop"), 450);
  await renderWrongList();
}

async function nextFillQuestion() {
  const words = await wordsForQuiz();
  fillWord = words[Math.floor(Math.random() * words.length)];
  fillAnswered = false;
  $("fillQuestion").textContent = fillWord?.chinese ?? "目前牌組沒有單字";
  $("fillInput").value = "";
  $("fillInput").disabled = false;
  $("fillSubmit").disabled = false;
  $("fillFeedback").textContent = "";
  $("fillInput").focus();
}

async function submitFill() {
  if (!fillWord || fillAnswered) return;
  const answer = $("fillInput").value.trim().toLowerCase();
  if (!answer) return;
  fillAnswered = true;
  const correct = answer === fillWord.english.toLowerCase();
  await record(fillWord, correct, "fill-blank", 10);
  $("fillInput").disabled = true;
  $("fillSubmit").disabled = true;
  $("fillFeedback").innerHTML = correct
    ? '<span class="correct feedback-result">答對了！+10 XP</span>'
    : `<span class="wrong feedback-result">再想一下：答案是 ${escapeHTML(fillWord.english)}</span>`;
}

function escapedRegExp(text) { return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function blankSentence(sentence, target) { return sentence.replace(new RegExp(`\\b${escapedRegExp(target)}\\b`, "i"), "_____ ").trim(); }

async function nextSentenceQuestion() {
  const words = await wordsForQuiz();
  const detailed = (await Promise.all(words.map((word) => getWordById(word.id)))).filter(Boolean);
  const candidates = detailed.filter((word) => word.examples?.length);
  const source = candidates[Math.floor(Math.random() * candidates.length)];
  if (!source) {
    $("sentenceQuestion").textContent = "目前牌組沒有可用例句";
    $("sentenceOptions").innerHTML = "";
    return;
  }
  sentenceWord = normalize(source);
  const example = source.examples[Math.floor(Math.random() * source.examples.length)].english;
  const forms = [sentenceWord.english, ...(source.word_forms ?? []).flatMap((group) => group.forms ?? [])].filter(Boolean).sort((a, b) => b.length - a.length);
  const matched = forms.find((form) => new RegExp(`\\b${escapedRegExp(form)}\\b`, "i").test(example));
  $("sentenceQuestion").textContent = matched ? blankSentence(example, matched) : example;
  $("sentenceFeedback").textContent = "";
  const options = shuffle([source, ...shuffle(candidates.filter((word) => word.id !== source.id)).slice(0, 3)]);
  $("sentenceOptions").innerHTML = options.map((word) => `<button class="option" type="button" data-id="${word.id}">${escapeHTML(word.english_word)}</button>`).join("");
  sentenceAnswered = false;
  $("sentenceOptions").querySelectorAll(".option").forEach((button) => button.addEventListener("click", async () => {
    if (sentenceAnswered) return;
    sentenceAnswered = true;
    const correct = Number(button.dataset.id) === sentenceWord.id;
    await record(sentenceWord, correct, "sentence-choice", 15);
    $("sentenceOptions").querySelectorAll(".option").forEach((item) => {
      item.disabled = true;
      if (Number(item.dataset.id) === sentenceWord.id) item.classList.add("correct-option");
      else if (item === button) item.classList.add("wrong-option");
    });
    $("sentenceFeedback").innerHTML = correct
      ? '<span class="correct feedback-result">選對了！+15 XP</span>'
      : `<span class="wrong feedback-result">答案是 ${escapeHTML(sentenceWord.english)}</span>`;
  }));
}

function switchTab(mode) {
  currentMode = mode;
  $("fillPanel").hidden = mode !== "fill";
  $("sentencePanel").hidden = mode !== "sentence";
  $("imagePanel").hidden = true;
  $("fillTab").className = mode === "fill" ? "primary" : "secondary";
  $("sentenceTab").className = mode === "sentence" ? "primary" : "secondary";
}

async function loadDecks() {
  const decks = await getAllDecks();
  $("deckSelect").innerHTML = '<option value="">全部單字</option>' + decks.map((deck) => `<option value="${deck.deckId}">${escapeHTML(deck.name)}（${deck.wordIds.length} 字）</option>`).join("");
  $("deckSelect").addEventListener("change", async (event) => {
    selectedDeck = decks.find((deck) => String(deck.deckId) === event.target.value) ?? null;
    if (currentMode === "fill") await nextFillQuestion(); else await nextSentenceQuestion();
  });
}

async function init() {
  await initUserDatabase();
  allWords = (await getWords({ limit: 500 })).map(normalize);
  await loadDecks();
  $("fillTab").addEventListener("click", () => switchTab("fill"));
  $("sentenceTab").addEventListener("click", () => switchTab("sentence"));
  $("fillSubmit").addEventListener("click", submitFill);
  $("fillNext").addEventListener("click", nextFillQuestion);
  $("fillInput").addEventListener("keydown", (event) => { if (event.key === "Enter") submitFill(); });
  $("sentenceNext").addEventListener("click", nextSentenceQuestion);
  await nextFillQuestion();
  await nextSentenceQuestion();
  await renderWrongList();
}

init().catch((error) => {
  console.error(error);
  $("fillQuestion").textContent = "題目載入失敗，請確認資料庫與網路連線。";
});
