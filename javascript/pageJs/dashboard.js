// javascript/dashboard.js — 個人儀表板：學習統計、記憶分析、等級稱號
import { getWords } from "../util/database.js";
import { downloadUserBackup, getAllWordProgress, getProfile, getStudyHistory, importUserData, initUserDatabase, userDB } from "../util/userDatabase.js";

function escapeHTML(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function statusText(score) {
  if (score >= 80) return "已熟悉";
  if (score >= 50) return "需複習";
  return "高風險忘記";
}

function render() {
  const stats = getStats();
  document.getElementById("dashXP").textContent = `${stats.profile.xp || 0} XP`;
  document.getElementById("dashLevel").textContent = `Lv.${stats.level} ${stats.title}`;
  document.getElementById("dashReviews").textContent = stats.totalReviews;
  document.getElementById("dashRate").textContent = `${stats.correctRate}%`;
  document.getElementById("dashLearned").textContent = stats.learnedWords;

  document.getElementById("analysisList").innerHTML = stats.records.length
    ? stats.records.map((r) => `
      <div class="analysis-row">
        <div><strong>${escapeHTML(r.english)}</strong>
          <span class="muted">遇過 ${r.reviewCount} 次 · 答對 ${r.correctCount} · 答錯 ${r.wrongCount} · ${statusText(r.memoryScore)}</span>
        </div>
        <div class="track"><div class="value" style="width:${r.memoryScore}%"></div></div>
        <strong>${r.memoryScore}%</strong>
      </div>`).join("")
    : '<p class="muted">還沒有學習紀錄，先去記憶卡學習或遊戲區做測驗。</p>';
}

document.getElementById("resetButton").addEventListener("click", () => {
  if (confirm("確定要清除這個瀏覽器裡的學習紀錄和 XP 嗎？")) {
    resetProgress();
    render();
  }
});

render();
