// javascript/main.js — 首頁：隨機單字、學習進度、夜間模式
import { getRandomWords, getWordCount } from "./util/database.js";
import { getStats } from "./util/storage.js";

async function showRandomWord() {
  const [word] = await getRandomWords(1);
  if (!word) return;
  document.getElementById("randomWord").textContent = word.english;
  document.getElementById("randomWordKK").textContent = word.kk || "";
  document.getElementById("randomWordCN").textContent = word.chinese;
}

async function showStats() {
  const stats = getStats();
  document.getElementById("statXP").textContent = `${stats.profile.xp || 0} XP`;
  document.getElementById("statLevel").textContent = `Lv.${stats.level} ${stats.title}`;
  document.getElementById("statReviews").textContent = stats.totalReviews;
  document.getElementById("statRate").textContent = `${stats.correctRate}%`;
  document.getElementById("statWords").textContent = await getWordCount();
}

function initThemeToggle() {
  const button = document.getElementById("themeToggle");
  if (!button) return;
  const saved = localStorage.getItem("wordly_theme");
  if (saved === "night") {
    document.body.classList.replace("day_mode", "night_mode");
    button.textContent = "日間模式";
  }
  button.addEventListener("click", () => {
    const isNight = document.body.classList.contains("night_mode");
    document.body.classList.toggle("night_mode", !isNight);
    document.body.classList.toggle("day_mode", isNight);
    button.textContent = isNight ? "夜間模式" : "日間模式";
    localStorage.setItem("wordly_theme", isNight ? "day" : "night");
  });
}

document.getElementById("randomWordBlock")?.addEventListener("click", showRandomWord);
initThemeToggle();
showRandomWord();
showStats();
