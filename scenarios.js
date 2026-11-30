const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "jp_life_scenarios_progress_v1";
let studyData = null;
let activeCategory = "family";
let activeSceneId = null;
let translationsHidden = false;
let playbackAudio = null;
let playbackToken = 0;
let activeRecognition = null;
let progress = readProgress();

function readProgress() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return { completed: Array.isArray(value.completed) ? value.completed : [] };
  } catch {
    return { completed: [] };
  }
}
function saveProgress() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); }
  catch (error) { console.warn("Unable to save scenario progress", error); }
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
}
function renderCategories() {
  const container = $("categoryTabs");
  container.innerHTML = studyData.categories.map((category) => {
    const count = studyData.scenes.filter((scene) => scene.category === category.id).length;
    return `<button class="category-button ${activeCategory === category.id ? "active" : ""}" type="button" data-category="${escapeHtml(category.id)}">
      <span class="category-icon">${escapeHtml(category.icon)}</span>
      <span>${escapeHtml(category.label)}</span>
      <span class="scene-count">${count}</span>
    </button>`;
  }).join("");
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
  container.innerHTML = scenes.map((scene) => {
    const done = progress.completed.includes(scene.id);
    return `<button type="button" class="scene-button ${activeSceneId === scene.id ? "active" : ""}" data-scene="${escapeHtml(scene.id)}">
      <span class="scene-title">${escapeHtml(scene.title)}</span>
      <span class="done-mark">${done ? "✓" : ""}</span>
    </button>`;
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
    container.innerHTML = '<div class="empty-state">这个主题暂时没有场景。</div>';
    return;
  }
  const done = progress.completed.includes(scene.id);
  const lines = scene.lines.map((line, index) => {
    const japanese = line.rubyHtml || escapeHtml(line.japanese);
    const nativeAudio = Boolean(line.audioUrl);
    return `<article class="dialogue-line">
      <div class="speaker">${escapeHtml(line.role)}</div>
      <div class="line-main">
        <div class="line-japanese" lang="ja">${japanese}</div>
        <div class="line-reading">${escapeHtml(line.reading)}</div>
        <p class="line-meaning ${translationsHidden ? "is-hidden" : ""}" id="meaning-${index}">${escapeHtml(line.meaning)}</p>
        <div class="line-actions">
          <button type="button" class="line-button ${nativeAudio ? "native" : ""}" data-play-line="${index}">${nativeAudio ? "🔊 真人 MP3" : "🔊 听日语"}</button>
          <button type="button" class="line-button" data-shadow-line="${index}">🎙 跟读这句</button>
        </div>
        <div class="line-feedback" id="feedback-${index}" aria-live="polite">${nativeAudio ? "开放授权真人录音 · " + escapeHtml(line.audioLicense || "许可信息见音频署名") : "设备日语语音 · 非真人录音"}</div>
      </div>
    </article>`;
  }).join("");
  const quiz = scene.quiz;
  const quizLine = scene.lines[quiz.lineIndex];
  container.innerHTML = `
    <div class="scene-hero">
      <div class="scene-meta">
        <span class="scene-pill">${escapeHtml(scene.categoryLabel)}</span>
        <span class="scene-pill level">${escapeHtml(scene.level)}</span>
        <span class="scene-pill">${scene.lines.length} 句对话</span>
        ${done ? '<span class="scene-pill level">已完成 ✓</span>' : ""}
      </div>
      <h2>${escapeHtml(scene.title)}</h2>
      <p class="scene-goal">${escapeHtml(scene.goal)}</p>
    </div>
    <div class="scene-toolbar">
      <button type="button" class="tool-button" data-action="play-all">▶ 播放整段对话</button>
      <button type="button" class="tool-button" data-action="stop">■ 停止播放</button>
      <button type="button" class="tool-button" data-action="toggle-translation">${translationsHidden ? "显示中文翻译" : "隐藏中文翻译"}</button>
    </div>
    <div class="dialogue-list">${lines}</div>
    <div class="tip-panel"><strong>日语使用提示</strong>${escapeHtml(scene.tip)}</div>
    <section class="quiz-panel">
      <div class="quiz-heading"><h3>听力小测</h3><span class="scene-pill">LISTENING CHECK</span></div>
      <p class="quiz-question">${escapeHtml(quiz.question)}</p>
      <button type="button" class="quiz-play" data-action="play-quiz">🔊 播放题目句子</button>
      <div class="quiz-options">
        ${quiz.options.map((option, index) => `<button type="button" class="quiz-option" data-answer="${index}">${String.fromCharCode(65 + index)}. ${escapeHtml(option)}</button>`).join("")}
      </div>
      <p class="quiz-feedback" id="quizFeedback" aria-live="polite">先听题，再选择你认为正确的中文意思。</p>
    </section>
    <div class="scene-footer">
      <button type="button" class="complete-button ${done ? "done" : ""}" data-action="complete">${done ? "✓ 已完成（点击取消）" : "✓ 标记本场景为已完成"}</button>
      <button type="button" class="next-button" data-action="next">下一个场景 →</button>
    </div>`;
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
  if (activeRecognition) {
    try { activeRecognition.stop(); } catch {}
    activeRecognition = null;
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
      $("sceneContent").querySelectorAll("[data-answer]").forEach((option) => {
        option.disabled = true;
        const value = Number(option.dataset.answer);
        if (value === quiz.answerIndex) option.classList.add("correct");
        if (value === selected && value !== quiz.answerIndex) option.classList.add("incorrect");
      });
      feedback.textContent = selected === quiz.answerIndex
        ? "回答正确！" + quiz.explanation
        : "再记一下正确答案。正确选项是「" + quiz.options[quiz.answerIndex] + "」。" + quiz.explanation;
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
        if (progress.completed.includes(scene.id)) progress.completed = progress.completed.filter((id) => id !== scene.id);
        else progress.completed.push(scene.id);
        saveProgress();
        updateStats();
        renderSceneList();
        renderScene();
      }
      if (action === "next") {
        const scenes = filteredScenes();
        const index = scenes.findIndex((item) => item.id === scene.id);
        activeSceneId = scenes[(index + 1) % scenes.length]?.id || scene.id;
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