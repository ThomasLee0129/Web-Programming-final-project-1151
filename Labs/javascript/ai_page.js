// =========================================================================
// 1. 嚴格的結構化輸出 JSON Schema（與 Ollama format 參數相容）
// =========================================================================
const WORD_JSON_SCHEMA = {
  type: "object",
  properties: {
    word: { type: "string" },
    part_of_speech: { type: "string" },
    phonetic: { type: "string" },
    meaning_zh_tw: { type: "string" },
    examples: {
      type: "array",
      items: {
        type: "object",
        properties: {
          sentence_en: { type: "string" },
          translation_zh_tw: { type: "string" },
          context: { type: "string" },
        },
        required: ["sentence_en", "translation_zh_tw", "context"],
        additionalProperties: false,
      },
    },
  },
  required: ["word", "part_of_speech", "phonetic", "meaning_zh_tw", "examples"],
  additionalProperties: false,
};

// =========================================================================
// 2. 內建演示模式 (Mock) 資料庫
// =========================================================================
const MOCK_DICTIONARY = {
  resilient: {
    word: "resilient",
    part_of_speech: "adjective",
    phonetic: "/rɪˈzɪl.jənt/",
    meaning_zh_tw: "有彈性的；有韌性的；能迅速從挫折中恢復的",
    examples: [
      {
        sentence_en:
          "She remained resilient even after facing several unexpected setbacks at work.",
        translation_zh_tw:
          "即使在職場上面對數次意料之外的挫折，她依然保持強大的韌性。",
        context: "職場",
      },
      {
        sentence_en:
          "Children are often surprisingly resilient when adapting to a new environment.",
        translation_zh_tw:
          "孩子在適應新環境時，往往展現出令人驚訝的恢復力與彈性。",
        context: "日常對話",
      },
      {
        sentence_en:
          "A resilient local economy depends on diverse industries and strong community networks.",
        translation_zh_tw: "具韌性的在地經濟仰賴多元產業與穩固的社群網絡。",
        context: "學術",
      },
    ],
  },
  serendipity: {
    word: "serendipity",
    part_of_speech: "noun",
    phonetic: "/ˌser.ənˈdɪp.ə.ti/",
    meaning_zh_tw: "機緣巧合；意外發現美好事物的幸運能力",
    examples: [
      {
        sentence_en:
          "Finding that cozy hidden bookstore in the rain was pure serendipity.",
        translation_zh_tw:
          "在雨中意外發現那間溫馨的巷弄書店，純屬美好的機緣巧合。",
        context: "日常對話",
      },
      {
        sentence_en:
          "Many scientific breakthroughs happen through a blend of rigorous research and serendipity.",
        translation_zh_tw: "許多科學突破都源於嚴謹研究與機緣巧合的結合。",
        context: "學術",
      },
      {
        sentence_en:
          "Our partnership started by serendipity when we sat next to each other at a conference.",
        translation_zh_tw:
          "我們的合作始於一場巧合，當時我們在研討會上剛好坐在彼此旁邊。",
        context: "職場",
      },
    ],
  },
  ephemeral: {
    word: "ephemeral",
    part_of_speech: "adjective",
    phonetic: "/ɪˈfem.ər.əl/",
    meaning_zh_tw: "短暫的；轉瞬即逝的",
    examples: [
      {
        sentence_en:
          "Cherry blossoms are loved precisely because their beauty is so ephemeral.",
        translation_zh_tw: "櫻花之所以深受喜愛，正是因為它的美麗如此短暫。",
        context: "日常對話",
      },
      {
        sentence_en:
          "Social media trends are often ephemeral, fading within just a few days.",
        translation_zh_tw: "社群媒體上的流行趨勢往往轉瞬即逝，幾天內就會消退。",
        context: "職場",
      },
      {
        sentence_en:
          "The study examines ephemeral architectural installations in contemporary urban spaces.",
        translation_zh_tw: "這項研究探討當代都市空間中的短暫性建築裝置。",
        context: "學術",
      },
    ],
  },
  pragmatic: {
    word: "pragmatic",
    part_of_speech: "adjective",
    phonetic: "/præɡˈmæt.ɪk/",
    meaning_zh_tw: "務實的；講求實際效果的",
    examples: [
      {
        sentence_en:
          "We need a pragmatic timeline that reflects the team’s actual capacity.",
        translation_zh_tw: "我們需要一份務實的時程表，如實反映團隊的實際產能。",
        context: "職場",
      },
      {
        sentence_en:
          "She took a pragmatic approach to budgeting by cutting small recurring expenses first.",
        translation_zh_tw: "她採取務實的理財方式，先從削減小額固定支出開始。",
        context: "日常對話",
      },
      {
        sentence_en:
          "The policy reflects a pragmatic compromise between economic growth and environmental protection.",
        translation_zh_tw: "這項政策體現了經濟成長與環境保護之間務實的妥協。",
        context: "學術",
      },
    ],
  },
  ubiquitous: {
    word: "ubiquitous",
    part_of_speech: "adjective",
    phonetic: "/juːˈbɪk.wɪ.təs/",
    meaning_zh_tw: "無處不在的；隨處可見的",
    examples: [
      {
        sentence_en:
          "QR codes have become ubiquitous in cafés and night markets across Taiwan.",
        translation_zh_tw: "QR Code 在台灣的咖啡廳與夜市已經變得隨處可見。",
        context: "日常對話",
      },
      {
        sentence_en:
          "Cloud collaboration tools are now ubiquitous among remote engineering teams.",
        translation_zh_tw: "雲端協作工具如今在遠端工程團隊中已是無處不在。",
        context: "職場",
      },
      {
        sentence_en:
          "The ubiquitous presence of smartphones has fundamentally reshaped human attention patterns.",
        translation_zh_tw:
          "智慧型手機的無處不在，從根本上重塑了人類的注意力模式。",
        context: "學術",
      },
    ],
  },
  eloquent: {
    word: "eloquent",
    part_of_speech: "adjective",
    phonetic: "/ˈel.ə.kwənt/",
    meaning_zh_tw: "雄辯的；口才出眾的；富有表現力的",
    examples: [
      {
        sentence_en:
          "Her eloquent presentation persuaded the stakeholders to support the new proposal.",
        translation_zh_tw:
          "她富有說服力且流暢的簡報，成功讓利害關係人支持這項新提案。",
        context: "職場",
      },
      {
        sentence_en:
          "He gave an eloquent toast that moved everyone at the wedding.",
        translation_zh_tw:
          "他在婚禮上發表了一段動人而優雅的祝詞，感動了在場每一個人。",
        context: "日常對話",
      },
      {
        sentence_en:
          "The essay provides an eloquent critique of rapid technological standardization.",
        translation_zh_tw:
          "這篇文章對快速的科技標準化現象提出了深刻且具表現力的批判。",
        context: "學術",
      },
    ],
  },
};

// =========================================================================
// 3. 應用程式狀態與 DOM 參考
// =========================================================================
const PROVIDER_DEFAULTS = {
  ollama: {
    label: "Ollama 模式",
    url: "http://localhost:11434/api/chat",
    model: "qwen2.5:7b",
  },
  lmstudio: {
    label: "LM Studio 模式",
    url: "http://localhost:1234/v1/chat/completions",
    model: "local-model",
  },
};

const state = {
  mode: "mock", // 'mock' | 'ollama' | 'lmstudio'
  activeDevTab: "response", // 'response' | 'payload' | 'schema'
  lastResponseData: null,
  lastRequestPayload: null,
  lastEndpoint: "",
};

const el = {
  modeBadge: document.getElementById("modeBadge"),
  toggleSettingsBtn: document.getElementById("toggleSettingsBtn"),
  closeSettingsBtn: document.getElementById("closeSettingsBtn"),
  settingsPanel: document.getElementById("settingsPanel"),
  apiConfigFields: document.getElementById("apiConfigFields"),
  apiUrlLabel: document.getElementById("apiUrlLabel"),
  apiModelLabel: document.getElementById("apiModelLabel"),
  apiUrlInput: document.getElementById("apiUrlInput"),
  apiModelInput: document.getElementById("apiModelInput"),
  corsHintBox: document.getElementById("corsHintBox"),
  searchForm: document.getElementById("searchForm"),
  wordInput: document.getElementById("wordInput"),
  submitBtn: document.getElementById("submitBtn"),
  quickChips: document.getElementById("quickChips"),
  errorAlert: document.getElementById("errorAlert"),
  errorTitle: document.getElementById("errorTitle"),
  errorMessage: document.getElementById("errorMessage"),
  errorHint: document.getElementById("errorHint"),
  errorHintList: document.getElementById("errorHintList"),
  loadingState: document.getElementById("loadingState"),
  loadingText: document.getElementById("loadingText"),
  loadingSubText: document.getElementById("loadingSubText"),
  resultSection: document.getElementById("resultSection"),
  resWord: document.getElementById("resWord"),
  resPos: document.getElementById("resPos"),
  resPhonetic: document.getElementById("resPhonetic"),
  resMeaning: document.getElementById("resMeaning"),
  resSourceTag: document.getElementById("resSourceTag"),
  speakWordBtn: document.getElementById("speakWordBtn"),
  examplesCountBadge: document.getElementById("examplesCountBadge"),
  examplesList: document.getElementById("examplesList"),
  toggleDevPanelBtn: document.getElementById("toggleDevPanelBtn"),
  devPanelContent: document.getElementById("devPanelContent"),
  devChevron: document.getElementById("devChevron"),
  tabResponseBtn: document.getElementById("tabResponseBtn"),
  tabPayloadBtn: document.getElementById("tabPayloadBtn"),
  tabSchemaBtn: document.getElementById("tabSchemaBtn"),
  copyDevJsonBtn: document.getElementById("copyDevJsonBtn"),
  devCodeViewer: document.getElementById("devCodeViewer"),
  toast: document.getElementById("toast"),
  toastText: document.getElementById("toastText"),
};

// =========================================================================
// 4. 工具函式（Toast、複製、朗讀、Payload 建構、客戶端驗證）
// =========================================================================
// 使用 Web Speech API 朗讀英文（支援點擊切換播放／停止）
let currentSpeakingBtn = null;

function resetSpeakingButton() {
  if (!currentSpeakingBtn) return;
  currentSpeakingBtn.dataset.speaking = "false";
  const label = currentSpeakingBtn.querySelector(".speak-label");
  if (label) label.textContent = "朗讀";
  currentSpeakingBtn.classList.remove(
    "ring-2",
    "ring-indigo-400",
    "bg-indigo-100",
    "text-indigo-700",
  );
  currentSpeakingBtn = null;
}

function speakEnglish(text, buttonEl = null) {
  if (!("speechSynthesis" in window)) {
    showToast("目前瀏覽器不支援語音朗讀");
    return;
  }

  // 若點擊同一個正在播放的按鈕，則立即停止
  if (
    buttonEl &&
    currentSpeakingBtn === buttonEl &&
    window.speechSynthesis.speaking
  ) {
    window.speechSynthesis.cancel();
    resetSpeakingButton();
    return;
  }

  window.speechSynthesis.cancel();
  resetSpeakingButton();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 0.92;

  if (buttonEl) {
    currentSpeakingBtn = buttonEl;
    buttonEl.dataset.speaking = "true";
    const label = buttonEl.querySelector(".speak-label");
    if (label) label.textContent = "停止";
    buttonEl.classList.add("ring-2", "ring-indigo-400");
  }

  utterance.onend = () => resetSpeakingButton();
  utterance.onerror = () => resetSpeakingButton();

  window.speechSynthesis.speak(utterance);
}

// 建構系統與使用者訊息（Ollama 與 LM Studio 共用）
function buildMessages(word) {
  return [
    {
      role: "system",
      content:
        "你是一位專業的英文教學助理。請針對使用者輸入的英文單字，嚴格依照指定的 JSON Schema 輸出結構化資料。meaning_zh_tw 與 translation_zh_tw 必須使用自然流暢的繁體中文，examples 請提供 3 個不同情境（例如 日常對話、職場、學術）的實用英文例句。",
    },
    {
      role: "user",
      content: `請產生英文單字 "${word}" 的詞性、音標、繁體中文釋義與 3 個情境例句。`,
    },
  ];
}

// 建立送往 Ollama 的標準 Payload
function buildOllamaPayload(word, modelName) {
  return {
    model: modelName || PROVIDER_DEFAULTS.ollama.model,
    stream: false,
    options: {
      temperature: 0.2,
    },
    format: WORD_JSON_SCHEMA,
    messages: buildMessages(word),
  };
}

// 建立送往 LM Studio（OpenAI 相容）的標準 Payload
function buildLmStudioPayload(word, modelName) {
  return {
    model: modelName || PROVIDER_DEFAULTS.lmstudio.model,
    temperature: 0.2,
    messages: buildMessages(word),
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "vocab_response",
        strict: true,
        schema: WORD_JSON_SCHEMA,
      },
    },
  };
}

// 客戶端嚴格驗證：確保模型或模擬資料符合預期 Schema
function validateWordSchema(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { valid: false, error: "回傳資料不是合法的 JSON 物件。" };
  }

  const requiredStrings = [
    "word",
    "part_of_speech",
    "phonetic",
    "meaning_zh_tw",
  ];
  for (const field of requiredStrings) {
    if (typeof data[field] !== "string" || !data[field].trim()) {
      return {
        valid: false,
        error: `欄位 "${field}" 缺失或不是非空字串。`,
      };
    }
  }

  if (!Array.isArray(data.examples) || data.examples.length === 0) {
    return {
      valid: false,
      error: '欄位 "examples" 必須是非空的陣列。',
    };
  }

  for (let i = 0; i < data.examples.length; i++) {
    const item = data.examples[i];
    if (!item || typeof item !== "object") {
      return { valid: false, error: `examples[${i}] 不是物件。` };
    }
    const exFields = ["sentence_en", "translation_zh_tw", "context"];
    for (const f of exFields) {
      if (typeof item[f] !== "string" || !item[f].trim()) {
        return {
          valid: false,
          error: `examples[${i}].${f} 缺失或不是非空字串。`,
        };
      }
    }
  }

  return { valid: true };
}

// 對於演示模式中非內建的單字，產生通用的模擬結構化資料
function generateFallbackMockData(word) {
  return {
    word: word,
    part_of_speech: "noun / verb (mock)",
    phonetic: `/ˈ${word.toLowerCase().slice(0, 4)}.../`,
    meaning_zh_tw: `「${word}」的模擬繁體中文釋義（此單字不在內建演示庫中；切換為「本地 Ollama / LM Studio 模式」即可取得 AI 即時生成的真實釋義與音標）。`,
    examples: [
      {
        sentence_en: `This is a mock example sentence using "${word}" in a daily conversation.`,
        translation_zh_tw: `這是一句在日常對話中使用「${word}」的模擬例句翻譯。`,
        context: "日常對話",
      },
      {
        sentence_en: `The team discussed how "${word}" could improve their workflow efficiency.`,
        translation_zh_tw: `團隊討論了「${word}」如何能提升工作流程的效率。`,
        context: "職場",
      },
      {
        sentence_en: `Researchers analyzed the role of "${word}" in modern communication studies.`,
        translation_zh_tw: `研究人員分析了「${word}」在現代傳播研究中所扮演的角色。`,
        context: "學術",
      },
    ],
  };
}

let toastTimer = null;
function showToast(message) {
  el.toastText.textContent = message;
  el.toast.classList.remove("opacity-0", "pointer-events-none");
  el.toast.classList.add("opacity-100");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.classList.remove("opacity-100");
    el.toast.classList.add("opacity-0", "pointer-events-none");
  }, 2200);
}

function copyText(text, toastMessage = "已複製") {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand("copy");
    showToast(toastMessage);
  } catch (err) {
    showToast("複製失敗，請手動選取複製");
  } finally {
    document.body.removeChild(textarea);
  }
}

function hideError() {
  el.errorAlert.classList.add("hidden");
}

function showError(title, message, providerMode = null) {
  el.errorTitle.textContent = title;
  el.errorMessage.textContent = message;
  if (providerMode === "ollama") {
    el.errorHintList.innerHTML = `
          <li>確認本機 Ollama 已啟動且位址正確（預設 <code class="font-mono">http://localhost:11434/api/chat</code>）。</li>
          <li>若為 CORS 阻擋，請使用 <code class="font-mono bg-slate-100 px-1 py-0.5 rounded">OLLAMA_ORIGINS="*" ollama serve</code> 重啟。</li>
          <li>確認已下載指定模型（例如 <code class="font-mono">ollama pull qwen2.5:7b</code>）。</li>
          <li>若本網站透過 HTTPS 開啟，瀏覽器可能會阻擋連向 HTTP 的 localhost 請求（Mixed Content）。</li>
        `;
    el.errorHint.classList.remove("hidden");
  } else if (providerMode === "lmstudio") {
    el.errorHintList.innerHTML = `
          <li>確認已在 LM Studio 左側 <strong>Local Server</strong> 頁籤啟動伺服器（預設 <code class="font-mono">http://localhost:1234/v1/chat/completions</code>）。</li>
          <li>請務必開啟 LM Studio 伺服器設定中的 <strong>Enable CORS</strong> 選項。</li>
          <li>確認已載入支援 JSON Schema / Structured Output 的模型，並填入正確的模型名稱。</li>
          <li>若本網站透過 HTTPS 開啟，瀏覽器可能會阻擋連向 HTTP 的 localhost 請求（Mixed Content）。</li>
        `;
    el.errorHint.classList.remove("hidden");
  } else {
    el.errorHint.classList.add("hidden");
  }
  el.errorAlert.classList.remove("hidden");
}

function updateDevViewer() {
  const inactiveClass =
    "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:bg-slate-700 transition";
  const activeClass =
    "px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white transition";

  el.tabResponseBtn.className =
    state.activeDevTab === "response" ? activeClass : inactiveClass;
  el.tabPayloadBtn.className =
    state.activeDevTab === "payload" ? activeClass : inactiveClass;
  el.tabSchemaBtn.className =
    state.activeDevTab === "schema" ? activeClass : inactiveClass;

  if (state.activeDevTab === "response") {
    el.devCodeViewer.textContent = state.lastResponseData
      ? JSON.stringify(state.lastResponseData, null, 2)
      : "// 尚未查詢單字，請先點擊上方按鈕產生結構化資料";
  } else if (state.activeDevTab === "payload") {
    const modelName = el.apiModelInput.value.trim();
    const fallbackPayload =
      state.mode === "lmstudio"
        ? buildLmStudioPayload("resilient", modelName)
        : buildOllamaPayload("resilient", modelName);
    const endpoint =
      state.lastEndpoint ||
      (state.mode === "lmstudio"
        ? PROVIDER_DEFAULTS.lmstudio.url
        : PROVIDER_DEFAULTS.ollama.url);
    el.devCodeViewer.textContent =
      `// POST ${endpoint}\n` +
      JSON.stringify(state.lastRequestPayload || fallbackPayload, null, 2);
  } else {
    el.devCodeViewer.textContent = JSON.stringify(WORD_JSON_SCHEMA, null, 2);
  }
}

function getContextStyle(contextText) {
  if (contextText.includes("職場"))
    return "bg-blue-50 text-blue-700 border-blue-200/80";
  if (contextText.includes("學術"))
    return "bg-violet-50 text-violet-700 border-violet-200/80";
  return "bg-emerald-50 text-emerald-700 border-emerald-200/80";
}

function renderResult(data, sourceLabel) {
  el.resWord.textContent = data.word;
  el.resPos.textContent = data.part_of_speech;
  el.resPhonetic.textContent = data.phonetic;
  el.resMeaning.textContent = data.meaning_zh_tw;
  el.resSourceTag.textContent = sourceLabel;
  el.examplesCountBadge.textContent = `${data.examples.length} 個例句`;

  el.examplesList.innerHTML = "";
  data.examples.forEach((ex, index) => {
    const card = document.createElement("div");
    card.className =
      "group rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-indigo-200 hover:shadow-sm p-4 transition";

    const header = document.createElement("div");
    header.className = "flex items-center justify-between gap-2 mb-2";

    const leftMeta = document.createElement("div");
    leftMeta.className = "flex items-center gap-2";

    const idxSpan = document.createElement("span");
    idxSpan.className =
      "w-5 h-5 rounded-md bg-slate-200/80 text-slate-700 text-[11px] font-bold flex items-center justify-center";
    idxSpan.textContent = String(index + 1);

    const ctxBadge = document.createElement("span");
    ctxBadge.className = `px-2 py-0.5 rounded-full text-[11px] font-semibold border ${getContextStyle(ex.context)}`;
    ctxBadge.textContent = ex.context;

    leftMeta.appendChild(idxSpan);
    leftMeta.appendChild(ctxBadge);

    const actions = document.createElement("div");
    actions.className = "flex items-center gap-1";

    // 朗讀例句按鈕
    const speakBtn = document.createElement("button");
    speakBtn.type = "button";
    speakBtn.className =
      "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 transition";
    speakBtn.innerHTML = `
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.536 8.464a5 5 0 010 7.072M12 5l-4.707 4.707H4a1 1 0 00-1 1v2.586a1 1 0 001 1h3.293L12 19V5z" />
          </svg>
          <span class="speak-label">朗讀</span>
        `;
    speakBtn.addEventListener("click", () =>
      speakEnglish(ex.sentence_en, speakBtn),
    );

    // 複製例句按鈕
    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className =
      "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 transition";
    copyBtn.innerHTML = `
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          <span>複製</span>
        `;
    copyBtn.addEventListener("click", () =>
      copyText(
        `${ex.sentence_en}\n${ex.translation_zh_tw}`,
        "已複製例句與翻譯",
      ),
    );

    actions.appendChild(speakBtn);
    actions.appendChild(copyBtn);

    header.appendChild(leftMeta);
    header.appendChild(actions);

    const enP = document.createElement("p");
    enP.className =
      "text-sm sm:text-base font-medium text-slate-900 leading-relaxed";
    enP.textContent = ex.sentence_en;

    const zhP = document.createElement("p");
    zhP.className = "text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed";
    zhP.textContent = ex.translation_zh_tw;

    card.appendChild(header);
    card.appendChild(enP);
    card.appendChild(zhP);
    el.examplesList.appendChild(card);
  });

  el.resultSection.classList.remove("hidden");
  updateDevViewer();
}

// =========================================================================
// 6. 查詢核心邏輯（Mock / Ollama / LM Studio）
// =========================================================================
async function handleLookup(rawWord) {
  const word = rawWord.trim();
  if (!word) return;

  hideError();
  el.resultSection.classList.add("hidden");
  el.loadingState.classList.remove("hidden");
  el.submitBtn.disabled = true;

  try {
    if (state.mode === "mock") {
      const payload = buildOllamaPayload(word, PROVIDER_DEFAULTS.ollama.model);
      state.lastRequestPayload = payload;
      state.lastEndpoint = PROVIDER_DEFAULTS.ollama.url;

      el.loadingText.textContent = `正在準備「${word}」的演示資料...`;
      el.loadingSubText.textContent = "演示模式：模擬結構化輸出與 Schema 驗證";
      await new Promise((r) => setTimeout(r, 320));

      const normalized = word.toLowerCase();
      const mockResult =
        MOCK_DICTIONARY[normalized] || generateFallbackMockData(word);
      const validation = validateWordSchema(mockResult);

      if (!validation.valid) {
        throw new Error(`模擬資料驗證失敗：${validation.error}`);
      }

      state.lastResponseData = mockResult;
      const isBuiltIn = Boolean(MOCK_DICTIONARY[normalized]);
      renderResult(
        mockResult,
        isBuiltIn ? "演示模式 (內建範例)" : "演示模式 (通用模擬)",
      );
    } else {
      const isLmStudio = state.mode === "lmstudio";
      const defaults = PROVIDER_DEFAULTS[state.mode];
      const apiUrl = el.apiUrlInput.value.trim() || defaults.url;
      const modelName = el.apiModelInput.value.trim() || defaults.model;

      const payload = isLmStudio
        ? buildLmStudioPayload(word, modelName)
        : buildOllamaPayload(word, modelName);

      state.lastRequestPayload = payload;
      state.lastEndpoint = apiUrl;

      el.loadingText.textContent = `正在呼叫 ${defaults.label} (${modelName})...`;
      el.loadingSubText.textContent = `POST ${apiUrl}（啟用 JSON Schema 結構化約束）`;

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => "");
        throw new Error(
          `${defaults.label} 回應錯誤（HTTP ${response.status}）${errBody ? `：${errBody}` : ""}`,
        );
      }

      const rawApiJson = await response.json();
      const contentStr = isLmStudio
        ? rawApiJson?.choices?.[0]?.message?.content
        : rawApiJson?.message?.content;

      if (typeof contentStr !== "string") {
        throw new Error(
          isLmStudio
            ? "LM Studio 回傳格式異常：找不到 choices[0].message.content 字串。"
            : "Ollama 回傳格式異常：找不到 message.content 字串。",
        );
      }

      let parsedData;
      try {
        parsedData = JSON.parse(contentStr);
      } catch (parseErr) {
        state.lastResponseData = { raw_content: contentStr };
        updateDevViewer();
        throw new Error(
          `JSON 解析失敗：模型輸出並非合法的 JSON。(${parseErr.message})`,
        );
      }

      // 客戶端 Schema 驗證
      const validation = validateWordSchema(parsedData);
      state.lastResponseData = rawApiJson;
      if (!validation.valid) {
        updateDevViewer();
        throw new Error(`客戶端 Schema 驗證未通過：${validation.error}`);
      }

      renderResult(parsedData, `${defaults.label} (${modelName})`);
    }
  } catch (err) {
    const isLocalApi = state.mode === "ollama" || state.mode === "lmstudio";
    const isNetworkError =
      err instanceof TypeError ||
      /Failed to fetch|NetworkError|Load failed/i.test(err.message);
    showError(
      isLocalApi
        ? `${PROVIDER_DEFAULTS[state.mode].label} 連線或驗證失敗`
        : "查詢發生錯誤",
      isNetworkError && isLocalApi
        ? `無法連線至 ${PROVIDER_DEFAULTS[state.mode].label} API。這通常是因為本機服務未啟動、位址錯誤，或遭到瀏覽器 CORS 政策阻擋。`
        : err.message,
      isLocalApi ? state.mode : null,
    );
  } finally {
    el.loadingState.classList.add("hidden");
    el.submitBtn.disabled = false;
  }
}

// =========================================================================
// 7. 事件監聽與初始化
// =========================================================================
function updateModeUI() {
  if (state.mode === "mock") {
    el.apiConfigFields.classList.add("hidden");
    el.modeBadge.className =
      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80";
    el.modeBadge.innerHTML =
      '<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>演示模式 (Demo)';
  } else if (state.mode === "ollama") {
    const d = PROVIDER_DEFAULTS.ollama;
    el.apiConfigFields.classList.remove("hidden");
    el.apiUrlLabel.textContent = "Ollama API 位址";
    el.apiModelLabel.textContent = "Ollama 模型名稱";
    el.apiUrlInput.value = d.url;
    el.apiUrlInput.placeholder = d.url;
    el.apiModelInput.value = d.model;
    el.apiModelInput.placeholder = "例如：qwen2.5:7b, llama3.2:3b";
    el.corsHintBox.innerHTML = `
          <p class="font-semibold flex items-center gap-1.5">
            <svg class="w-4 h-4 text-amber-600 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            Ollama 瀏覽器直連提示（CORS 設定）
          </p>
          <p class="leading-relaxed text-amber-800">若由網頁前端直接呼叫 localhost，請確認啟動 Ollama 時有允許跨來源請求：</p>
          <code class="block bg-white/80 border border-amber-200 rounded-lg px-3 py-2 font-mono text-[11px] text-slate-800 overflow-x-auto">OLLAMA_ORIGINS="*" ollama serve</code>
        `;
    el.modeBadge.className =
      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200/80";
    el.modeBadge.innerHTML =
      '<span class="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>Ollama 模式';
  } else {
    const d = PROVIDER_DEFAULTS.lmstudio;
    el.apiConfigFields.classList.remove("hidden");
    el.apiUrlLabel.textContent = "LM Studio API 位址";
    el.apiModelLabel.textContent = "LM Studio 模型名稱";
    el.apiUrlInput.value = d.url;
    el.apiUrlInput.placeholder = d.url;
    el.apiModelInput.value = d.model;
    el.apiModelInput.placeholder = "例如：local-model 或已載入的模型 ID";
    el.corsHintBox.innerHTML = `
          <p class="font-semibold flex items-center gap-1.5">
            <svg class="w-4 h-4 text-amber-600 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            LM Studio 瀏覽器直連提示（CORS 設定）
          </p>
          <p class="leading-relaxed text-amber-800">請開啟 LM Studio 左側 <strong>Local Server</strong> 頁籤，啟動伺服器（埠號 1234），並務必將 <strong>Enable CORS</strong> 切換為開啟狀態。</p>
        `;
    el.modeBadge.className =
      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-violet-50 text-violet-700 border border-violet-200/80";
    el.modeBadge.innerHTML =
      '<span class="w-1.5 h-1.5 rounded-full bg-violet-500"></span>LM Studio 模式';
  }
  updateDevViewer();
}

// 渲染快速單字標籤
Object.keys(MOCK_DICTIONARY).forEach((word) => {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className =
    "px-3 py-1 rounded-full text-xs font-medium bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200/80 hover:border-indigo-200 text-slate-700 transition";
  chip.textContent = word;
  chip.addEventListener("click", () => {
    el.wordInput.value = word;
    handleLookup(word);
  });
  el.quickChips.appendChild(chip);
});

// 設定面板開關
el.toggleSettingsBtn.addEventListener("click", () => {
  el.settingsPanel.classList.toggle("hidden");
});
el.closeSettingsBtn.addEventListener("click", () => {
  el.settingsPanel.classList.add("hidden");
});

// 模式單選切換
document.querySelectorAll('input[name="connectionMode"]').forEach((radio) => {
  radio.addEventListener("change", (e) => {
    state.mode = e.target.value;
    hideError();
    updateModeUI();
  });
});

// 查詢表單送出
el.searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  handleLookup(el.wordInput.value);
});

// 朗讀單字按鈕
el.speakWordBtn.addEventListener("click", () => {
  const word = el.resWord.textContent.trim();
  if (word) speakEnglish(word, el.speakWordBtn);
});

// 開發者檢視面板折疊
el.toggleDevPanelBtn.addEventListener("click", () => {
  const isHidden = el.devPanelContent.classList.toggle("hidden");
  el.devChevron.style.transform = isHidden ? "rotate(0deg)" : "rotate(180deg)";
  if (!isHidden) updateDevViewer();
});

el.tabResponseBtn.addEventListener("click", () => {
  state.activeDevTab = "response";
  updateDevViewer();
});
el.tabPayloadBtn.addEventListener("click", () => {
  state.activeDevTab = "payload";
  updateDevViewer();
});
el.tabSchemaBtn.addEventListener("click", () => {
  state.activeDevTab = "schema";
  updateDevViewer();
});
el.copyDevJsonBtn.addEventListener("click", () => {
  copyText(el.devCodeViewer.textContent, "已複製 JSON 內容");
});

// 預設先載入 resilient 範例，讓使用者打開頁面就能看到完整結構化效果
window.addEventListener("DOMContentLoaded", () => {
  el.wordInput.value = "resilient";
  updateModeUI();
  handleLookup("resilient");
});
