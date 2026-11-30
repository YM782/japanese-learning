const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "jp_life_scenarios_progress_v1";
const DAILY_GOAL = 3;
let studyData = null;
let activeCategory = "family";
let activeSceneId = null;
let translationsHidden = false;
let playbackAudio = null;
let playbackToken = 0;
let activeRecognition = null;
let progress = readProgress();

function todayKey(date = new Date()) {
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
}
function readProgress() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      completed: Array.isArray(value.completed) ? value.completed : [],
      mistakes: Array.isArray(value.mistakes) ? value.mistakes : [],
      activityDates: Array.isArray(value.activityDates) ? value.activityDates : [],
      todayCompletions: value.todayCompletions && typeof value.todayCompletions === "object" ? value.todayCompletions : {}
    };
  } catch {
    return { completed: [], mistakes: [], activityDates: [], todayCompletions: {} };
  }
}
function saveProgress() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); }
  catch (error) { console.warn("Unable to save scenario progress", error); }
}
function recordActivity() {
  const today = todayKey();
  if (!progress.activityDates.includes(today)) progress.activityDates.push(today);
}
function recordTodayCompletion(sceneId, done) {
  const today = todayKey();
  const ids = new Set(progress.todayCompletions[today] || []);
  if (done) ids.add(sceneId);
  else ids.delete(sceneId);
  progress.todayCompletions[today] = Array.from(ids);
}
function getTodayCount() {
  return new Set(progress.todayCompletions[todayKey()] || []).size;
}
function getStreak() {
  const dates = new Set(progress.activityDates);
  const cursor = new Date();
  if (!dates.has(todayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (dates.has(todayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}
function currentScene() {
  return studyData.scenes.find((scene) => scene.id === activeSceneId) || null;
}
function filteredScenes() {
  if (activeCategory === "mistakes") return studyData.scenes.filter((scene) => progress.mistakes.includes(scene.id));
  return studyData.scenes.filter((scene) => activeCategory === "all" || scene.category === activeCategory);
}
function updateStats() {
  const totalScenes = studyData.scenes.length;
  const totalLines = studyData.scenes.reduce((sum, scene) => sum + scene.lines.length, 0);
  const completed = progress.completed.filter((id) => studyData.scenes.some((scene) => scene.id === id)).length;
  $("statScenes").textContent = totalScenes;
  $("statLines").textContent = totalLines;
  $("statCompleted").textContent = completed;
  $("statPercent").textContent = totalScenes ? Math.round(completed / totalScenes * 100) + "%" : "0%";
  $("statToday").textContent = Math.min(getTodayCount(), DAILY_GOAL) + "/" + DAILY_GOAL;
  $("statStreak").textContent = getStreak() + "天";
}
function renderCategories() {
  const container = $("categoryTabs");
  const categoriesHtml = studyData.categories.map((category) => {
    const count = studyData.scenes.filter((scene) => scene.category === category.id).length;
    return '<button class="category-button ' + (activeCategory === category.id ? "active" : "") + '" type="button" data-category="' + escapeHtml(category.id) + '">' +
      '<span class="category-icon">' + escapeHtml(category.icon) + '</span>' +
      '<span>' + escapeHtml(category.label) + '</span>' +
      '<span class="scene-count">' + count + '</span></button>';
  }).join("");
  const mistakeCount = progress.mistakes.filter((id) => studyData.scenes.some((scene) => scene.id === id)).length;
  const reviewHtml = '<button class="category-button review-button ' + (activeCategory === "mistakes" ? "active" : "") + '" type="button" data-category="mistakes">' +
    '<span class="category-icon">🧠</span><span>错题复习</span><span class="scene-count">' + mistakeCount + '</span></button>';
  container.innerHTML = categoriesHtml + reviewHtml;
  container.querySelectorAll("[data-category]").forEach((button) => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      activeSceneId = filteredScenes()[0]?.id || null;
      renderCategories();
      renderSceneList();
      renderScene();
    });
  });
}
function renderSceneList() {
  const container = $("sceneList");
  const scenes = filteredScenes();
  if (!scenes.length) {
    container.innerHTML = activeCategory === "mistakes"
      ? '<div class="scene-list-empty">目前没有待复习错题。答错听力题后，这里会自动收集。</div>'
      : '<div class="scene-list-empty">这个主题暂时没有课程。</div>';
    return;
  }
  container.innerHTML = scenes.map((scene) => {
    const done = progress.completed.includes(scene.id);
    return '<button type="button" class="scene-button ' + (activeSceneId === scene.id ? "active" : "") + '" data-scene="' + escapeHtml(scene.id) + '">' +
      '<span class="scene-title">' + escapeHtml(scene.title) + '</span>' +
      '<span class="done-mark">' + (done ? "✓" : "") + '</span></button>';
  }).join("");
  container.querySelectorAll("[data-scene]").forEach((button) => {
    button.addEventListener("click", () => {
      activeSceneId = button.dataset.scene;
      renderSceneList();
      renderScene();
    });
  });
}
function renderScene() {
  const scene = currentScene();
  const container = $("sceneContent");
  if (!scene) {
    container.innerHTML = '<div class="empty-state">' +
      (activeCategory === "mistakes" ? "错题本暂时是空的。继续完成听力测试，答错的题目会自动出现在这里。" : "这个主题暂时没有场景。") +
      '<p><button type="button" class="next-button" id="backToTopics">返回生活主题</button></p></div>';
    const back = $("backToTopics");
    if (back) back.addEventListener("click", () => {
      activeCategory = "family";
      activeSceneId = studyData.scenes[0]?.id || null;
      renderCategories(); renderSceneList(); renderScene();
    });
    return;
  }
  const done = progress.completed.includes(scene.id);
  const lines = scene.lines.map((line, index) => {
    const japanese = line.rubyHtml || escapeHtml(line.japanese);
    const nativeAudio = Boolean(line.audioUrl);
    return '<article class="dialogue-line">' +
      '<div class="speaker">' + escapeHtml(line.role) + '</div>' +
      '<div class="line-main">' +
        '<div class="line-japanese" lang="ja">' + japanese + '</div>' +
        '<div class="line-reading">' + escapeHtml(line.reading) + '</div>' +
        '<p class="line-meaning ' + (translationsHidden ? "is-hidden" : "") + '" id="meaning-' + index + '">' + escapeHtml(line.meaning) + '</p>' +
        '<div class="line-actions">' +
          '<button type="button" class="line-button ' + (nativeAudio ? "native" : "") + '" data-play-line="' + index + '">' + (nativeAudio ? "🔊 真人 MP3" : "🔊 听日语") + '</button>' +
          '<button type="button" class="line-button" data-shadow-line="' + index + '">🎙 跟读这句</button>' +
        '</div>' +
        '<div class="line-feedback" id="feedback-' + index + '" aria-live="polite">' + (nativeAudio ? "开放授权真人录音 · " + escapeHtml(line.audioLicense || "许可信息见音频署名") : "设备日语语音 · 非真人录音") + '</div>' +
      '</div></article>';
  }).join("");
  const quiz = scene.quiz;
  container.innerHTML =
    '<div class="scene-hero">' +
      '<div class="scene-meta">' +
        '<span class="scene-pill">' + escapeHtml(scene.categoryLabel) + '</span>' +
        '<span class="scene-pill level">' + escapeHtml(scene.level) + '</span>' +
        '<span class="scene-pill">' + scene.lines.length + ' 句对话</span>' +
        (progress.mistakes.includes(scene.id) ? '<span class="scene-pill mistake-pill">待复习</span>' : "") +
        (done ? '<span class="scene-pill level">已完成 ✓</span>' : "") +
      '</div>' +
      '<h2>' + escapeHtml(scene.title) + '</h2>' +
      '<p class="scene-goal">' + escapeHtml(scene.goal) + '</p>' +
    '</div>' +
    '<div class="scene-toolbar">' +
      '<button type="button" class="tool-button" data-action="play-all">▶ 播放整段对话</button>' +
      '<button type="button" class="tool-button" data-action="stop">■ 停止播放</button>' +
      '<button type="button" class="tool-button" data-action="toggle-translation">' + (translationsHidden ? "显示中文翻译" : "隐藏中文翻译") + '</button>' +
    '</div>' +
    '<div class="dialogue-list">' + lines + '</div>' +
    '<div class="tip-panel"><strong>日语使用提示</strong>' + escapeHtml(scene.tip) + '</div>' +
    '<section class="quiz-panel">' +
      '<div class="quiz-heading"><h3>听力小测</h3><span class="scene-pill">LISTENING CHECK</span></div>' +
      '<p class="quiz-question">' + escapeHtml(quiz.question) + '</p>' +
      '<button type="button" class="quiz-play" data-action="play-quiz">🔊 播放题目句子</button>' +
      '<div class="quiz-options">' +
        quiz.options.map((option, index) => '<button type="button" class="quiz-option" data-answer="' + index + '">' + String.fromCharCode(65 + index) + '. ' + escapeHtml(option) + '</button>').join("") +
      '</div>' +
      '<p class="quiz-feedback" id="quizFeedback" aria-live="polite">先听题，再选择你认为正确的中文意思。</p>' +
    '</section>' +
    '<div class="scene-footer">' +
      '<button type="button" class="complete-button ' + (done ? "done" : "") + '" data-action="complete">' + (done ? "✓ 已完成（点击取消）" : "✓ 标记本场景为已完成") + '</button>' +
      '<button type="button" class="next-button" data-action="next">下一个场景 →</button>' +
    '</div>';
  bindSceneEvents(scene);
}
function stopPlayback() {
  playbackToken++;
  if (playbackAudio) {
    playbackAudio.pause();
    playbackAudio.currentTime = 0;
    playbackAudio = null;
  }
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  if (activeRecognition) {
    const recognition = activeRecognition;
    activeRecognition = null;
    try { recognition.stop(); } catch {}
  }
}
function speakJapanese(text) {
  return new Promise((resolve) => {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      resolve(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ja-JP";
    utterance.rate = 0.88;
    utterance.pitch = 1;
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find((item) => item.lang && item.lang.toLowerCase().startsWith("ja"));
    if (voice) utterance.voice = voice;
    utterance.onend = () => resolve(true);
    utterance.onerror = () => resolve(false);
    window.speechSynthesis.speak(utterance);
  });
}
function playLine(line, feedbackElement = null) {
  stopPlayback();
  const token = playbackToken;
  if (line.audioUrl) {
    return new Promise((resolve) => {
      const audio = new Audio(line.audioUrl);
      playbackAudio = audio;
      const finish = () => {
        if (playbackToken === token && playbackAudio === audio) playbackAudio = null;
        resolve(true);
      };
      audio.addEventListener("ended", finish, { once: true });
      audio.addEventListener("error", async () => {
        if (feedbackElement) feedbackElement.textContent = "真人 MP3 无法播放，改用设备日语语音。";
        if (playbackToken === token) await speakJapanese(line.japanese);
        finish();
      }, { once: true });
      audio.play().then(() => {
        if (feedbackElement) feedbackElement.textContent = "正在播放开放授权真人 MP3。";
      }).catch(async () => {
        if (feedbackElement) feedbackElement.textContent = "真人 MP3 无法播放，改用设备日语语音。";
        if (playbackToken === token) await speakJapanese(line.japanese);
        finish();
      });
    });
  }
  if (feedbackElement) feedbackElement.textContent = "正在使用设备日语语音（不是真人录音）。";
  return speakJapanese(line.japanese);
}
async function playWholeScene(scene) {
  stopPlayback();
  const token = playbackToken;
  for (let index = 0; index < scene.lines.length; index++) {
    if (token !== playbackToken) break;
    const line = scene.lines[index];
    const feedback = $("feedback-" + index);
    if (line.audioUrl) {
      await new Promise((resolve) => {
        const audio = new Audio(line.audioUrl);
        playbackAudio = audio;
        const finish = () => {
          if (playbackAudio === audio) playbackAudio = null;
          resolve();
        };
        audio.addEventListener("ended", finish, { once: true });
        audio.addEventListener("error", async () => {
          if (token === playbackToken) await speakJapanese(line.japanese);
          finish();
        }, { once: true });
        audio.play().catch(async () => {
          if (token === playbackToken) await speakJapanese(line.japanese);
          finish();
        });
        if (feedback) feedback.textContent = "播放开放授权真人 MP3。";
      });
    } else {
      if (feedback) feedback.textContent = "播放设备日语语音（不是真人录音）。";
      await speakJapanese(line.japanese);
    }
    if (token !== playbackToken) break;
    await new Promise((resolve) => setTimeout(resolve, 280));
  }
}
function normalizeJapanese(value) {
  return String(value || "").replace(/[、。，．！？!?\s]/g, "").toLowerCase();
}
function editDistance(a, b) {
  const row = Array.from({length:b.length + 1}, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const old = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = old;
    }
  }
  return row[b.length];
}
function startShadowing(line, feedback) {
  stopPlayback();
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    feedback.textContent = "当前浏览器不支持日语语音识别。建议使用最新版 Chrome，并允许麦克风权限。";
    return;
  }
  const recognition = new Recognition();
  activeRecognition = recognition;
  recognition.lang = "ja-JP";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  feedback.textContent = "正在等待麦克风，请朗读上面这句话……";
  recognition.onresult = (event) => {
    const spoken = event.results[0][0].transcript || "";
    const expected = normalizeJapanese(line.japanese);
    const actual = normalizeJapanese(spoken);
    const score = Math.max(0, Math.round((1 - editDistance(expected, actual) / Math.max(expected.length, actual.length, 1)) * 100));
    feedback.textContent = "识别结果：「" + spoken + "」 · 参考匹配度约 " + score + "%。识别分数仅供练习参考。";
  };
  recognition.onerror = (event) => {
    feedback.textContent = event.error === "not-allowed"
      ? "麦克风权限未开启。请在浏览器地址栏左侧允许麦克风后重试。"
      : "语音识别暂时无法使用（" + event.error + "），请再试一次。";
  };
  recognition.onend = () => { if (activeRecognition === recognition) activeRecognition = null; };
  try { recognition.start(); }
  catch { feedback.textContent = "无法启动麦克风。请检查麦克风是否被其他程序占用。"; }
}
function bindSceneEvents(scene) {
  $("sceneContent").querySelectorAll("[data-play-line]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.playLine);
      playLine(scene.lines[index], $("feedback-" + index));
    });
  });
  $("sceneContent").querySelectorAll("[data-shadow-line]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.shadowLine);
      startShadowing(scene.lines[index], $("feedback-" + index));
    });
  });
  $("sceneContent").querySelectorAll("[data-answer]").forEach((button) => {
    button.addEventListener("click", () => {
      const selected = Number(button.dataset.answer);
      const quiz = scene.quiz;
      const feedback = $("quizFeedback");
      const wasMistake = progress.mistakes.includes(scene.id);
      const isCorrect = selected === quiz.answerIndex;
      if (isCorrect) progress.mistakes = progress.mistakes.filter((id) => id !== scene.id);
      else if (!progress.mistakes.includes(scene.id)) progress.mistakes.push(scene.id);
      recordActivity();
      saveProgress();
      updateStats();
      renderCategories();
      $("sceneContent").querySelectorAll("[data-answer]").forEach((option) => {
        option.disabled = true;
        const value = Number(option.dataset.answer);
        if (value === quiz.answerIndex) option.classList.add("correct");
        if (value === selected && value !== quiz.answerIndex) option.classList.add("incorrect");
      });
      feedback.textContent = isCorrect
        ? "回答正确！" + (wasMistake ? "这道题已从错题本移除。" : "") + quiz.explanation
        : "已加入错题本。正确答案是「" + quiz.options[quiz.answerIndex] + "」。" + quiz.explanation;
    });
  });
  $("sceneContent").querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", async () => {
      const action = button.dataset.action;
      if (action === "play-all") await playWholeScene(scene);
      if (action === "stop") stopPlayback();
      if (action === "toggle-translation") {
        translationsHidden = !translationsHidden;
        $("sceneContent").querySelectorAll(".line-meaning").forEach((item) => item.classList.toggle("is-hidden", translationsHidden));
        button.textContent = translationsHidden ? "显示中文翻译" : "隐藏中文翻译";
      }
      if (action === "play-quiz") playLine(scene.lines[scene.quiz.lineIndex]);
      if (action === "complete") {
        const done = !progress.completed.includes(scene.id);
        if (done) progress.completed.push(scene.id);
        else progress.completed = progress.completed.filter((id) => id !== scene.id);
        recordTodayCompletion(scene.id, done);
        recordActivity();
        saveProgress();
        updateStats();
        renderCategories();
        renderSceneList();
        renderScene();
      }
      if (action === "next") {
        const scenes = filteredScenes();
        const index = scenes.findIndex((item) => item.id === scene.id);
        const nextScene = index >= 0 ? scenes[(index + 1) % scenes.length] : scenes[0];
        activeSceneId = nextScene?.id || null;
        renderSceneList();
        renderScene();
        $("sceneContent").scrollIntoView({behavior:"smooth", block:"start"});
      }
    });
  });
}
async function init() {
  try {
    const response = await fetch("./data/scenarios.json");
    if (!response.ok) throw new Error("场景数据加载失败");
    studyData = await response.json();
    activeSceneId = studyData.scenes[0]?.id || null;
    updateStats();
    renderCategories();
    renderSceneList();
    renderScene();
  } catch (error) {
    $("sceneContent").innerHTML = '<div class="empty-state">生活场景数据暂时无法加载。请刷新页面，或检查 data/scenarios.json 是否已部署。</div>';
  }
}
init();