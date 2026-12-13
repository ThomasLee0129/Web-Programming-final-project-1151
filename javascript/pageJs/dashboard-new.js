import { getWords } from "../util/database.js";
import { downloadUserBackup, getAllWordProgress, getProfile, getStudyHistory, importUserData, initUserDatabase, userDB } from "../util/userDatabase.js";

const $ = (id) => document.getElementById(id);
const escapeHTML = (text) => String(text ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const levelForXP = (xp) => Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1;
const titleForLevel = (level) => level >= 30 ? "單字大師" : level >= 20 ? "字彙達人" : level >= 10 ? "記憶達人" : level >= 5 ? "學習冒險家" : "初學者";
const statusText = (score) => score >= 80 ? "熟悉" : score >= 50 ? "需要複習" : "加強記憶";
const dayKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

function renderLevel(xp) {
  const level = levelForXP(xp); const current = 100 * (level - 1) ** 2; const next = 100 * level ** 2;
  $("dashXP").textContent = `${xp} XP`; $("dashLevel").textContent = `Lv.${level} ${titleForLevel(level)}`;
  $("experienceValue").style.width = `${Math.min(100, ((xp - current) / (next - current)) * 100)}%`;
  $("experienceCurrent").textContent = `${xp} XP`; $("experienceNext").textContent = `${next} XP`;
  $("experienceHint").textContent = `再累積 ${Math.max(0, next - xp)} XP 升到下一級`;
}

function renderChart(history) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 14 }, (_, i) => { const date = new Date(today); date.setDate(today.getDate() - 13 + i); return { key: dayKey(date), label: `${date.getMonth() + 1}/${date.getDate()}`, newWords: new Set(), reviews: new Set() }; });
  const firstSeen = new Set();
  [...history].sort((a, b) => a.timestamp.localeCompare(b.timestamp)).forEach((item) => { const target = days.find((day) => day.key === dayKey(new Date(item.timestamp))); if (!target) { firstSeen.add(item.wordId); return; } if (firstSeen.has(item.wordId)) target.reviews.add(item.wordId); else { target.newWords.add(item.wordId); firstSeen.add(item.wordId); } });
  const max = Math.max(1, ...days.map((day) => day.newWords.size + day.reviews.size));
  const chartHeight = 160;
  $("activityChart").innerHTML = days.map((day) => { const newCount = day.newWords.size; const reviewCount = day.reviews.size; const total = newCount + reviewCount; const height = total ? Math.max(8, Math.round(total / max * chartHeight)) : 3; const newHeight = total ? Math.round(newCount / total * height) : 0; const reviewHeight = total ? height - newHeight : 0; return `<div class="chart-column"><div class="chart-value">${total || 0}</div><div class="chart-bar" style="height:${height}px"><span class="bar-new" style="height:${newHeight}px"></span><span class="bar-review" style="height:${reviewHeight}px"></span></div><span class="chart-label">${day.label}</span></div>`; }).join("");
}

function renderAnalysisLegacy(progress, words) {
  const wordMap = new Map(words.map((word) => [Number(word.id), word]));
  const rows = progress.map((item) => { const word = wordMap.get(Number(item.wordId)); const total = item.correctCount + item.wrongCount; return { ...item, english: word?.english ?? word?.english_word ?? `單字 #${item.wordId}`, score: total ? Math.round(item.correctCount / total * 100) : 0 }; }).sort((a, b) => b.wrongCount - a.wrongCount || a.score - b.score);
  $("analysisList").innerHTML = rows.length ? rows.map((row) => `<div class="analysis-row"><div><strong>${escapeHTML(row.english)}</strong><span class="muted analysis-meta">答題 ${row.correctCount + row.wrongCount} 次 · 答對 ${row.correctCount} · 答錯 ${row.wrongCount} · ${statusText(row.score)}</span></div><div class="track"><div class="value" style="width:${row.score}%"></div></div><strong>${row.score}%</strong></div>`).join("") : '<p class="muted">目前還沒有學習紀錄，完成一次學習後就會顯示在這裡。</p>';
}

async function render() { const [profile, progress, history, words] = await Promise.all([getProfile(), getAllWordProgress(), getStudyHistory({ limit: 10000 }), getWords({ limit: 1500 })]); const xp = Number(profile.exp) || 0; const correct = history.filter((item) => item.correct).length; renderLevel(xp); $("dashReviews").textContent = history.length; $("dashRate").textContent = `${history.length ? Math.round(correct / history.length * 100) : 0}%`; $("dashLearned").textContent = progress.filter((item) => item.familiarity > 0).length; renderChart(history); renderAnalysis(progress, words); }

$("exportButton").addEventListener("click", () => downloadUserBackup(`wordly-backup-${new Date().toISOString().slice(0, 10)}.json`));
$("importButton").addEventListener("click", () => $("importFile").click());
$("importFile").addEventListener("change", async (event) => { const file = event.target.files[0]; if (!file) return; try { await importUserData(await file.text()); await render(); alert("資料匯入成功。"); } catch (error) { alert(`匯入失敗：${error.message || "檔案格式錯誤"}`); } event.target.value = ""; });
$("resetButton").addEventListener("click", async () => { if (!confirm("確定要清除學習紀錄與 XP 嗎？此操作無法復原。")) return; await initUserDatabase(); await userDB.transaction("rw", userDB.profile, userDB.wordProgress, userDB.studyHistory, async () => { await userDB.wordProgress.clear(); await userDB.studyHistory.clear(); await userDB.profile.update(1, { exp: 0, totalLearned: 0, level: 1 }); }); await render(); });
initUserDatabase().then(render).catch((error) => console.error("載入儀表板失敗", error));

// 記憶分析使用實際熟悉度（0–10），而不是答題正確率。
function renderAnalysis(progress, words) {
  const wordMap = new Map(words.map((word) => [Number(word.id), word]));
  const rows = progress.map((item) => {
    const word = wordMap.get(Number(item.wordId));
    const familiarity = Math.max(0, Math.min(10, Number(item.familiarity) || 0));
    return { ...item, english: word?.english ?? word?.english_word ?? `單字 #${item.wordId}`, familiarity };
  }).sort((a, b) => a.familiarity - b.familiarity || b.wrongCount - a.wrongCount);
  $("analysisList").innerHTML = rows.length ? rows.map((row) => `<div class="analysis-row"><div><strong>${escapeHTML(row.english)}</strong><span class="muted analysis-meta">熟悉度 ${row.familiarity}/10 · 答對 ${row.correctCount} · 答錯 ${row.wrongCount}</span></div><div class="track"><div class="value" style="width:${row.familiarity * 10}%"></div></div><strong>${row.familiarity}/10</strong></div>`).join("") : '<p class="muted">目前還沒有學習紀錄。</p>';
}
