// javascript/quiz.js — 遊戲區：填空練習、例句選擇題、圖片配對、錯題紀錄
import { getRandomWords, getWords } from "./util/database.js";
import { recordAnswer, getWrongWords } from "./util/storage.js";

let fillWord = null;
let sentenceWord = null;
let imageWord = null;
let imageTimerId = null;
let roundCorrect = 0;
let roundTotal = 0;

function escapeHTML(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function renderScore() {
  document.getElementById("roundScore").textContent =
    roundTotal ? `這一輪：答對 ${roundCorrect} / ${roundTotal} 題` : "";
}

function renderWrongList() {
  const wrong = getWrongWords();
  document.getElementById("wrongList").innerHTML = wrong.length
    ? wrong.map((r) => `<p><strong>${escapeHTML(r.english)}</strong> <span class="muted">答錯 ${r.wrongCount} 次、遇過 ${r.reviewCount} 次、記憶程度 ${r.memoryScore}%</span></p>`).join("")
    : '<p class="muted">還沒有錯題。</p>';
}

async function nextFillQuestion() {
  [fillWord] = await getRandomWords(1);
  document.getElementById("fillQuestion").textContent = fillWord ? fillWord.chinese : "沒有單字";
  document.getElementById("fillInput").value = "";
  document.getElementById("fillFeedback").textContent = "";
  document.getElementById("fillInput").focus();
}

function submitFill() {
  if (!fillWord) return;
  const answer = document.getElementById("fillInput").value.trim().toLowerCase();
  if (!answer) return;
  const isCorrect = answer === fillWord.english.toLowerCase();
  recordAnswer(fillWord.english, isCorrect, 10);
  roundTotal += 1;
  if (isCorrect) roundCorrect += 1;
  document.getElementById("fillFeedback").innerHTML = isCorrect
    ? '<span class="correct">✅ Correct，+10 XP</span>'
    : `<span class="wrong">❌ Wrong，答案是 ${escapeHTML(fillWord.english)}</span>`;
  renderScore();
  renderWrongList();
}

async function nextSentenceQuestion() {
  const all = await getWords({ limit: 500 });
  const withExample = all.filter((w) => w.example && w.example.toLowerCase().includes(w.english.toLowerCase()));
  if (withExample.length < 4) {
    document.getElementById("sentenceQuestion").textContent = "單字庫裡有例句的單字太少，先匯入有 example 欄位的單字庫。";
    document.getElementById("sentenceOptions").innerHTML = "";
    return;
  }
  sentenceWord = withExample[Math.floor(Math.random() * withExample.length)];
  const blanked = sentenceWord.example.replace(new RegExp(sentenceWord.english, "i"), "_____");
  document.getElementById("sentenceQuestion").textContent = blanked;
  document.getElementById("sentenceFeedback").textContent = "";

  const others = withExample.filter((w) => w.english !== sentenceWord.english)
    .sort(() => Math.random() - 0.5).slice(0, 3);
  const options = [...others, sentenceWord].sort(() => Math.random() - 0.5);
  const box = document.getElementById("sentenceOptions");
  box.innerHTML = options.map((w) =>
    `<button class="option" type="button" data-english="${escapeHTML(w.english)}">${escapeHTML(w.english)}</button>`).join("");

  box.querySelectorAll(".option").forEach((button) => {
    button.addEventListener("click", () => {
      const isCorrect = button.dataset.english === sentenceWord.english;
      recordAnswer(sentenceWord.english, isCorrect, 15);
      roundTotal += 1;
      if (isCorrect) roundCorrect += 1;
      box.querySelectorAll(".option").forEach((b) => {
        b.disabled = true;
        if (b.dataset.english === sentenceWord.english) b.classList.add("correct-option");
        else if (b === button) b.classList.add("wrong-option");
      });
      document.getElementById("sentenceFeedback").innerHTML = isCorrect
        ? '<span class="correct">✅ Correct，+15 XP</span>'
        : `<span class="wrong">❌ Wrong，答案是 ${escapeHTML(sentenceWord.english)}（${escapeHTML(sentenceWord.chinese)}）</span>`;
      renderScore();
      renderWrongList();
    });
  });
}

// ===== 圖片配對 =====
// 先用 emoji 當圖片，之後單字庫有 image 欄位時可以換成真圖片。
const WORD_PICTURES = {
  information: "ℹ️", meeting: "👥", schedule: "📅", customer: "🛒",
  available: "✅", require: "❗", confirm: "✔️", delivery: "🚚",
  discount: "🏷️", employee: "💼", department: "🏢", announce: "📢",
  application: "📝", budget: "💰", contract: "✍️", efficient: "⚡",
  environment: "🌍", experience: "⭐", improve: "📈", knowledge: "📚",
  opportunity: "🌟", prepare: "🎒", receive: "📥", service: "🛎️",
  travel: "✈️", healthy: "🥗", language: "🗣️", memory: "🧠",
  practice: "🔁", success: "🏆",
};

function pictureFor(word) {
  return word.image || WORD_PICTURES[word.english.toLowerCase()] || null;
}

function stopImageTimer() {
  if (imageTimerId) clearInterval(imageTimerId);
  imageTimerId = null;
}

async function nextImageQuestion() {
  stopImageTimer();
  const all = await getWords({ limit: 500 });
  const withPicture = all.filter((w) => pictureFor(w));
  const box = document.getElementById("imageOptions");
  if (withPicture.length < 4) {
    document.getElementById("imageQuestion").textContent = "有圖片的單字太少，先用內建範例單字，或匯入有 image 欄位的單字庫。";
    box.innerHTML = "";
    document.getElementById("imageTimer").textContent = "";
    return;
  }
  imageWord = withPicture[Math.floor(Math.random() * withPicture.length)];
  document.getElementById("imageQuestion").textContent = imageWord.english;
  document.getElementById("imageFeedback").textContent = "";

  const others = withPicture
    .filter((w) => w.english !== imageWord.english && pictureFor(w) !== pictureFor(imageWord))
    .sort(() => Math.random() - 0.5).slice(0, 3);
  const options = [...others, imageWord].sort(() => Math.random() - 0.5);
  box.innerHTML = options.map((w) => {
    const picture = pictureFor(w);
    const content = picture.startsWith("http") || picture.includes(".")
      ? `<img src="${escapeHTML(picture)}" alt="" style="max-width:100px;max-height:100px">`
      : picture;
    return `<button class="option" type="button" data-english="${escapeHTML(w.english)}" aria-label="圖片選項">${content}</button>`;
  }).join("");

  let answered = false;
  function answerImage(button) {
    if (answered) return;
    answered = true;
    stopImageTimer();
    const isCorrect = button && button.dataset.english === imageWord.english;
    recordAnswer(imageWord.english, isCorrect, 15);
    roundTotal += 1;
    if (isCorrect) roundCorrect += 1;
    box.querySelectorAll(".option").forEach((b) => {
      b.disabled = true;
      if (b.dataset.english === imageWord.english) b.classList.add("correct-option");
      else if (b === button) b.classList.add("wrong-option");
    });
    document.getElementById("imageFeedback").innerHTML = isCorrect
      ? '<span class="correct">✅ Correct，+15 XP</span>'
      : `<span class="wrong">${button ? "❌ Wrong" : "⏰ 時間到"}，${escapeHTML(imageWord.english)} 是「${escapeHTML(imageWord.chinese)}」</span>`;
    renderScore();
    renderWrongList();
  }

  box.querySelectorAll(".option").forEach((button) => {
    button.addEventListener("click", () => answerImage(button));
  });

  // 計時 15 秒，時間到算答錯並記到錯題
  let secondsLeft = 15;
  const timer = document.getElementById("imageTimer");
  timer.textContent = `剩餘 ${secondsLeft} 秒`;
  imageTimerId = setInterval(() => {
    secondsLeft -= 1;
    timer.textContent = `剩餘 ${Math.max(secondsLeft, 0)} 秒`;
    if (secondsLeft <= 0) answerImage(null);
  }, 1000);
}

function switchTab(mode) {
  document.getElementById("fillPanel").hidden = mode !== "fill";
  document.getElementById("sentencePanel").hidden = mode !== "sentence";
  document.getElementById("imagePanel").hidden = mode !== "image";
  document.getElementById("fillTab").className = mode === "fill" ? "primary" : "secondary";
  document.getElementById("sentenceTab").className = mode === "sentence" ? "primary" : "secondary";
  document.getElementById("imageTab").className = mode === "image" ? "primary" : "secondary";
  if (mode !== "image") stopImageTimer();
}

document.getElementById("fillTab").addEventListener("click", () => switchTab("fill"));
document.getElementById("sentenceTab").addEventListener("click", () => switchTab("sentence"));
document.getElementById("fillSubmit").addEventListener("click", submitFill);
document.getElementById("fillNext").addEventListener("click", nextFillQuestion);
document.getElementById("fillInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") submitFill();
});
document.getElementById("sentenceNext").addEventListener("click", nextSentenceQuestion);
document.getElementById("imageTab").addEventListener("click", () => { switchTab("image"); nextImageQuestion(); });
document.getElementById("imageNext").addEventListener("click", nextImageQuestion);

nextFillQuestion();
nextSentenceQuestion();
renderWrongList();
