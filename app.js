const $ = (id) => document.getElementById(id);
const KEYS = {
  custom: "jp_cards_custom_v1",
  progress: "jp_cards_progress_v1"
};

function readStore(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    return fallback;
  }
}
function writeStore(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch (error) { console.warn("Unable to save local study data", error); }
}

let baseWords = [];
let basePhrases = [];
function validWord(word) {
  return word && typeof word === "object" &&
    ["id", "word", "reading", "meaning"].every((key) => typeof word[key] === "string" && word[key].trim());
}
const storedCustomWords = readStore(KEYS.custom, []);
let customWords = Array.isArray(storedCustomWords) ? storedCustomWords.filter(validWord) : [];
const storedProgress = readStore(KEYS.progress, {});
let progress = {
  known: Array.isArray(storedProgress?.known) ? storedProgress.known.filter((id) => typeof id === "string") : [],
  favorites: Array.isArray(storedProgress?.favorites) ? storedProgress.favorites.filter((id) => typeof id === "string") : []
};
let levelFilter = "all";
let categoryFilter = "all";
let statusFilter = "all";
let searchTerm = "";
let visibleWords = [];
let currentId = null;
let currentAudio = null;

function allWords() {
  return baseWords.concat(customWords);
}
function isKnown(id) {
  return progress.known.includes(id);
}
function isFavorite(id) {
  return progress.favorites.includes(id);
}
function levelName(level) {
  if (level === "extra") return "拓展";
  return level || "自定义";
}
function filteredWords() {
  let list = allWords();
  if (levelFilter !== "all") list = list.filter((word) => word.level === levelFilter);
  if (categoryFilter !== "all") list = list.filter((word) => (word.category || "自定义") === categoryFilter);
  if (statusFilter === "known") list = list.filter((word) => isKnown(word.id));
  if (statusFilter === "unknown") list = list.filter((word) => !isKnown(word.id));
  if (statusFilter === "favorites") list = list.filter((word) => isFavorite(word.id));
  if (searchTerm) {
    const q = searchTerm.toLocaleLowerCase();
    list = list.filter((word) => [
      word.word, word.reading, word.meaning, word.pos, word.category,
      word.example, word.exampleReading, word.exampleZh
    ].join(" ").toLocaleLowerCase().includes(q));
  }
  return list;
}
function saveProgress() {
  writeStore(KEYS.progress, progress);
}
function updateStats() {
  const words = allWords();
  const knownCount = words.filter((word) => isKnown(word.id)).length;
  const favoriteCount = words.filter((word) => isFavorite(word.id)).length;
  const percent = words.length ? Math.round(knownCount / words.length * 100) : 0;
  $("statTotal").textContent = words.length;
  $("statKnown").textContent = knownCount;
  $("statFavorites").textContent = favoriteCount;
  $("statPercent").textContent = percent + "%";
  $("statProgressText").textContent = percent === 100 ? "全部掌握，太棒了！" : "一步一步积累";
}
function updateDeckProgress() {
  const knownCount = visibleWords.filter((word) => isKnown(word.id)).length;
  const total = visibleWords.length;
  $("deckProgress").style.width = (total ? knownCount / total * 100 : 0) + "%";
  $("progressLabel").textContent = knownCount + " / " + total + " 已掌握";
}
function setText(id, value) {
  $(id).textContent = value || "";
}
function renderCard() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  const word = visibleWords.find((item) => item.id === currentId);
  if (!word) {
    $("emptyState").hidden = false;
    $("flashcard").hidden = true;
    $("currentCounter").textContent = "没有匹配的词汇";
    $("listCount").textContent = "0 个词汇";
    $("wordList").replaceChildren();
    return;
  }
  $("emptyState").hidden = true;
  $("flashcard").hidden = false;
  $("cardInner").classList.remove("is-flipped");
  const index = visibleWords.findIndex((item) => item.id === currentId);
  setText("currentCounter", (index + 1) + " / " + visibleWords.length);
  setText("levelBadge", levelName(word.level) + " · " + (word.category || "自定义"));
  setText("wordMain", word.word);
  setText("wordReading", word.reading);
  setText("wordMeaning", word.meaning);
  setText("wordPos", word.pos || "词汇");
  setText("exampleJapanese", word.example || "暂无例句");
  setText("exampleReading", word.exampleReading || "");
  setText("exampleChinese", word.exampleZh || "");
  $("exampleChinese").hidden = !word.exampleZh;
  const exampleEnglish = $("exampleEnglish");
  if (exampleEnglish) {
    setText("exampleEnglish", word.exampleEn ? "英文参考：" + word.exampleEn : "");
    exampleEnglish.hidden = !word.exampleEn || !!word.exampleZh;
  }
  $("speakWord").textContent = word.audioUrl ? "🔊 听真人发音" : "🔊 听单词发音";
  const wordAudioSource = word.audioSourceLabel || "Tofugu / WaniKani";
  $("speakExample").textContent = word.exampleAudioUrl ? "🔊 听真人例句 MP3" : "🔊 听例句（设备语音）";
  setText("voiceStatus", word.audioUrl
    ? "真人录音 MP3：" + wordAudioSource + "。声音为开放授权录音，可能包含不同录音者。"
    : "这个词暂时没有匹配的开放授权真人录音；点击发音按钮将使用设备日语语音。");
  $("favoriteButton").classList.toggle("is-active", isFavorite(word.id));
  $("favoriteButton").textContent = isFavorite(word.id) ? "★ 已收藏" : "☆ 收藏";
  $("knownButton").classList.toggle("is-active", isKnown(word.id));
  $("knownButton").textContent = isKnown(word.id) ? "✓ 已掌握" : "✓ 我掌握了";
  updateDeckProgress();
}
function renderPhrases() {
  const container = $("phraseList");
  if (!container) return;
  container.replaceChildren();
  basePhrases.forEach((phrase) => {
    const card = document.createElement("article");
    card.className = "phrase-card";

    const top = document.createElement("div");
    top.className = "phrase-top";
    const category = document.createElement("span");
    category.className = "phrase-category";
    category.textContent = phrase.category || "日常表达";
    const credit = document.createElement("span");
    credit.className = "phrase-credit";
    credit.textContent = phrase.audioUrl
      ? "真人录音 · " + (phrase.audioLicense || "开放授权")
      : "设备日语语音 · 合成音（非真人录音）";
    top.append(category, credit);

    const japanese = document.createElement("h3");
    japanese.className = "phrase-japanese";
    japanese.textContent = phrase.japanese;
    const reading = document.createElement("p");
    reading.className = "phrase-reading";
    reading.textContent = phrase.reading;
    const meaning = document.createElement("p");
    meaning.className = "phrase-meaning";
    meaning.textContent = phrase.meaning;
    const usage = document.createElement("p");
    usage.className = "phrase-usage";
    usage.textContent = phrase.usage;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "phrase-audio-button";
    button.textContent = phrase.audioUrl ? "🔊 听真人发音 MP3" : "🔊 播放日语发音（设备语音）";
    button.addEventListener("click", () => playWordAudio(phrase));

    card.append(top, japanese, reading, meaning, usage, button);
    container.appendChild(card);
  });
  const count = $("phraseCount");
  if (count) {
    const humanCount = basePhrases.filter((phrase) => !!phrase.audioUrl).length;
    const syntheticCount = basePhrases.length - humanCount;
    count.textContent = humanCount + " 条真人录音 · " + syntheticCount + " 条设备语音";
  }
}
function renderWordList() {
  const container = $("wordList");
  container.replaceChildren();
  $("listCount").textContent = visibleWords.length + " 个词汇";
  visibleWords.forEach((word) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "word-row";
    const main = document.createElement("span");
    main.className = "word-row-main";
    main.textContent = word.word;
    const reading = document.createElement("span");
    reading.className = "word-row-reading";
    reading.textContent = word.reading;
    main.appendChild(reading);
    const meaning = document.createElement("span");
    meaning.className = "word-row-meaning";
    meaning.textContent = word.meaning;
    const level = document.createElement("span");
    level.className = "word-row-level";
    level.textContent = levelName(word.level) + " · " + (word.category || "自定义");
    const state = document.createElement("span");
    state.className = "word-row-status";
    state.textContent = isKnown(word.id) ? "✓" : (isFavorite(word.id) ? "★" : "");
    button.append(main, meaning, level, state);
    button.addEventListener("click", () => {
      currentId = word.id;
      render();
      $("flashcard").scrollIntoView({ behavior: "smooth", block: "center" });
    });
    container.appendChild(button);
  });
}
function populateCategoryOptions() {
  const select = $("categorySelect");
  if (!select) return;
  const existing = new Set(Array.from(select.options).map((option) => option.value));
  const categories = [...new Set(allWords().map((word) => word.category).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, "zh-CN"));
  categories.forEach((category) => {
    if (existing.has(category)) return;
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    select.appendChild(option);
    existing.add(category);
  });
}
function render() {
  populateCategoryOptions();
  visibleWords = filteredWords();
  if (!visibleWords.some((word) => word.id === currentId)) {
    currentId = visibleWords.length ? visibleWords[0].id : null;
  }
  updateStats();
  renderCard();
  renderWordList();
}
function moveCard(direction) {
  if (!visibleWords.length) return;
  let index = visibleWords.findIndex((word) => word.id === currentId);
  index = (index + direction + visibleWords.length) % visibleWords.length;
  currentId = visibleWords[index].id;
  renderCard();
}
function flipCard() {
  if (visibleWords.length) $("cardInner").classList.toggle("is-flipped");
}
function playJapanese(text) {
  if (!text) return;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
    setText("voiceStatus", "当前浏览器不支持语音朗读。请使用最新版 Chrome 或 Edge。");
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ja-JP";
  utterance.rate = 0.86;
  utterance.pitch = 1;
  const voices = window.speechSynthesis.getVoices();
  const japaneseVoice = voices.find((voice) => voice.lang && voice.lang.toLowerCase().startsWith("ja"));
  if (japaneseVoice) {
    utterance.voice = japaneseVoice;
    setText("voiceStatus", "当前日语语音：" + japaneseVoice.name);
  } else {
    setText("voiceStatus", "没有检测到日语语音。浏览器仍会尝试朗读；如发音不正确，请在 Windows 安装日语语音包。");
  }
  window.speechSynthesis.speak(utterance);
}
function playWordAudio(word) {
  if (!word) return;
  if (!word.audioUrl) {
    playJapanese(word.reading);
    return;
  }
  const sourceLabel = word.audioSourceLabel || "Tofugu / WaniKani";
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
  const audio = new Audio(word.audioUrl);
  currentAudio = audio;
  let fallbackUsed = false;
  const fallback = () => {
    if (fallbackUsed) return;
    fallbackUsed = true;
    if (currentAudio === audio) currentAudio = null;
    setText("voiceStatus", "真人 MP3 暂时无法播放，已切换到设备日语语音。");
    playJapanese(word.reading);
  };
  audio.addEventListener("error", fallback, { once: true });
  audio.addEventListener("ended", () => {
    if (currentAudio === audio) currentAudio = null;
    setText("voiceStatus", "真人 MP3 播放完成。");
  }, { once: true });
  setText("voiceStatus", "正在播放真人录音 MP3（" + sourceLabel + "）。");
  audio.play().catch(fallback);
}
function toggleItem(listName, id) {
  const list = progress[listName];
  progress[listName] = list.includes(id) ? list.filter((item) => item !== id) : list.concat(id);
  saveProgress();
  render();
}
function bindEvents() {
  $("searchInput").addEventListener("input", (event) => {
    searchTerm = event.target.value.trim();
    render();
  });
  $("levelSelect").addEventListener("change", (event) => {
    levelFilter = event.target.value;
    render();
  });
  $("categorySelect").addEventListener("change", (event) => {
    categoryFilter = event.target.value;
    render();
  });
  document.querySelectorAll("[data-status]").forEach((button) => {
    button.addEventListener("click", () => {
      statusFilter = button.dataset.status;
      document.querySelectorAll("[data-status]").forEach((item) => item.classList.toggle("active", item === button));
      render();
    });
  });
  $("prevButton").addEventListener("click", () => moveCard(-1));
  $("nextButton").addEventListener("click", () => moveCard(1));
  $("flipButton").addEventListener("click", flipCard);
  $("backFlipButton").addEventListener("click", flipCard);
  $("flashcard").addEventListener("click", (event) => {
    if (event.target.closest("button")) return;
    flipCard();
  });
  $("speakWord").addEventListener("click", () => {
    const word = visibleWords.find((item) => item.id === currentId);
    if (word) playWordAudio(word);
  });
  $("speakExample").addEventListener("click", () => {
    const word = visibleWords.find((item) => item.id === currentId);
    if (!word || !word.example) return;
    if (word.exampleAudioUrl) {
      playWordAudio({
        audioUrl: word.exampleAudioUrl,
        reading: word.exampleReading,
        audioSourceLabel: word.exampleAudioSourceLabel || "Wikimedia Commons · Lingua Libre"
      });
    } else {
      playJapanese(word.example);
    }
  });
  $("favoriteButton").addEventListener("click", () => {
    if (currentId) toggleItem("favorites", currentId);
  });
  $("knownButton").addEventListener("click", () => {
    if (currentId) toggleItem("known", currentId);
  });
  $("addForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const word = {
      id: "custom-" + Date.now(),
      word: String(form.get("word") || "").trim(),
      reading: String(form.get("reading") || "").trim(),
      meaning: String(form.get("meaning") || "").trim(),
      level: String(form.get("level") || "extra"),
      category: String(form.get("category") || "自定义"),
      pos: String(form.get("pos") || "词汇").trim(),
      example: String(form.get("example") || "").trim(),
      exampleReading: String(form.get("exampleReading") || "").trim(),
      exampleZh: String(form.get("exampleZh") || "").trim()
    };
    if (!word.word || !word.reading || !word.meaning) return;
    const duplicate = allWords().some((item) => item.word === word.word && item.reading === word.reading);
    if (duplicate) {
      alert("这个单词已经在词库中了。");
      return;
    }
    customWords.push(word);
    writeStore(KEYS.custom, customWords);
    event.currentTarget.reset();
    levelFilter = "all";
    categoryFilter = "all";
    statusFilter = "all";
    $("levelSelect").value = "all";
    $("categorySelect").value = "all";
    document.querySelectorAll("[data-status]").forEach((item) => item.classList.toggle("active", item.dataset.status === "all"));
    $("searchInput").value = "";
    searchTerm = "";
    currentId = word.id;
    render();
    $("flashcard").scrollIntoView({ behavior: "smooth", block: "center" });
  });
  $("exportButton").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(customWords, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "japanese-custom-words.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  });
  document.addEventListener("keydown", (event) => {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    if (event.code === "ArrowRight") moveCard(1);
    if (event.code === "ArrowLeft") moveCard(-1);
    if (event.code === "Space") {
      event.preventDefault();
      flipCard();
    }
  });
}
function updateVoiceStatus() {
  const activeWord = visibleWords.find((word) => word.id === currentId);
  if (activeWord) {
    setText("voiceStatus", activeWord.audioUrl
      ? "当前词条有真人 MP3 录音；例句使用设备日语语音。"
      : "当前词条没有匹配的真人 MP3，单词和例句将使用设备日语语音。");
    return;
  }
  if (!("speechSynthesis" in window)) {
    setText("voiceStatus", "当前浏览器不支持语音朗读，请使用最新版 Chrome 或 Edge。");
    return;
  }
  const voices = window.speechSynthesis.getVoices();
  const japaneseVoices = voices.filter((voice) => voice.lang && voice.lang.toLowerCase().startsWith("ja"));
  if (japaneseVoices.length) {
    setText("voiceStatus", "已检测到日语语音：" + japaneseVoices[0].name + "。点击喇叭即可播放。");
  } else {
    setText("voiceStatus", "尚未检测到日语语音。可在 Windows 设置中安装日语语音，或检查浏览器语音支持。");
  }
}
function showVocabularyWarning(message) {
  let notice = $("vocabularyLoadWarning");
  if (!notice) {
    notice = document.createElement("p");
    notice.id = "vocabularyLoadWarning";
    notice.className = "vocabulary-note";
    notice.setAttribute("role", "status");
    notice.setAttribute("aria-live", "polite");
    const hero = document.querySelector(".hero");
    if (hero) hero.insertAdjacentElement("afterend", notice);
    else document.body.prepend(notice);
  }
  notice.textContent = [notice.textContent, message].filter(Boolean).join(" ");
}
async function init() {
  try {
    const response = await fetch("./data/words.json");
    if (!response.ok) throw new Error("Vocabulary data could not be loaded");
    const words = await response.json();
    if (!Array.isArray(words) || !words.every(validWord)) throw new Error("Invalid vocabulary data");
    baseWords = words;
  } catch (error) {
    baseWords = [];
    showVocabularyWarning("基础词库加载失败，请刷新页面或检查网络连接；已保存的自定义词汇仍可使用。");
  }
  try {
    const response = await fetch("./data/vocabulary-expansion.json");
    if (!response.ok) throw new Error("Vocabulary expansion could not be loaded");
    const words = await response.json();
    if (!Array.isArray(words) || !words.every(validWord)) throw new Error("Invalid vocabulary expansion");
    const ids = new Set(baseWords.map((word) => word.id));
    for (const word of words) {
      if (!ids.has(word.id)) {
        baseWords.push(word);
        ids.add(word.id);
      }
    }
  } catch (error) {
    showVocabularyWarning("扩展词库暂未加载成功，原有词库可继续学习。请刷新页面重试。");
  }
  try {
    const phraseResponse = await fetch("./data/phrases.json");
    if (phraseResponse.ok) basePhrases = await phraseResponse.json();
  } catch (error) {
    basePhrases = [];
  }
  bindEvents();
  updateVoiceStatus();
  if ("speechSynthesis" in window) window.speechSynthesis.onvoiceschanged = updateVoiceStatus;
  render();
  renderPhrases();
}
init();
