const lessonTypeSelect = document.getElementById("lessonType");
const lessonLengthSelect = document.getElementById("lessonLength");
const keyboardLayoutSelect = document.getElementById("keyboardLayout");
const textTargetEl = document.getElementById("textTarget");
const statusIndicatorEl = document.getElementById("statusIndicator");
const restartBtn = document.getElementById("restartBtn");
const keyboardDiagramEl = document.getElementById("keyboardDiagram");

const speedValueEl = document.getElementById("speedValue");
const accuracyValueEl = document.getElementById("accuracyValue");
const timeValueEl = document.getElementById("timeValue");
const errorsValueEl = document.getElementById("errorsValue");
const progressFillEl = document.getElementById("progressFill");
const progressPercentEl = document.getElementById("progressPercent");
const historyListEl = document.getElementById("historyList");
const soundToggleEl = document.getElementById("soundToggle");
const keyboardToggleEl = document.getElementById("keyboardToggle");

let targetText = "";
let typedChars = [];
let startedAt = null;
let finished = false;
let mistakeCount = 0;
let history = [];

function playErrorBeep() {
  if (!soundToggleEl || !soundToggleEl.checked) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.value = 220;
    gain.gain.value = 0.12;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  } catch {
    // аудио может быть недоступно — просто молча игнорируем
  }
}

const RU_LESSONS = {
  home: "ф ы в а о л д ж ; ф ы в а о л д ж ;",
  top: "й ц у к е н г ш щ з х ъ й ц у к е н г ш щ",
  bottom: "я ч с м и т ь б ю , я ч с м и т ь б ю ,",
  words: [
    "дом сад кот стол окно рука нога небо",
    "книга мышка пальцы клавиатура монитор",
    "кролик корабль дорога машина погода",
  ],
  mixed: [
    "Сегодня отличный день, чтобы потренировать слепую печать.",
    "Не смотри на клавиатуру — доверься памяти пальцев.",
    "Чем ровнее ритм печати, тем выше скорость и точность.",
  ],
};

const EN_LESSONS = {
  home: "a s d f j k l ; a s d f j k l ;",
  top: "q w e r t y u i o p q w e r t y u i o p",
  bottom: "z x c v b n m , . z x c v b n m , .",
  words: [
    "home row practice helps build muscle memory",
    "type without looking at the keyboard",
    "speed and accuracy grow with consistency",
  ],
  mixed: [
    "Touch typing lets you focus on ideas, not on keys.",
    "Keep your fingers on the home row and relax your hands.",
    "Short daily sessions are better than rare long marathons.",
  ],
};

const keyboardLayouts = {
  ru: [
    ["ё", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="],
    ["й", "ц", "у", "к", "е", "н", "г", "ш", "щ", "з", "х", "ъ"],
    ["ф", "ы", "в", "а", "п", "р", "о", "л", "д", "ж", "э"],
    ["я", "ч", "с", "м", "и", "т", "ь", "б", "ю", "."],
  ],
  en: [
    ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="],
    ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "[", "]"],
    ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'"],
    ["z", "x", "c", "v", "b", "n", "m", ",", ".", "/"],
  ],
};

const HOME_KEYS_RU = ["ф", "ы", "в", "а", "о", "л", "д", "ж"];
const HOME_KEYS_EN = ["a", "s", "d", "f", "j", "k", "l", ";"];

function generateLesson() {
  const layout = keyboardLayoutSelect.value;
  const type = lessonTypeSelect.value;
  const len = parseInt(lessonLengthSelect.value, 10);
  const src = layout === "ru" ? RU_LESSONS : EN_LESSONS;

  let base = "";
  if (type === "home" || type === "top" || type === "bottom") {
    base = src[type];
  } else if (type === "words" || type === "mixed") {
    const pool = src[type];
    base = pool[Math.floor(Math.random() * pool.length)];
  }

  let result = base;
  while (result.length < len) {
    result += " " + base;
  }
  return result.slice(0, len).trimEnd();
}

function renderTargetText() {
  textTargetEl.innerHTML = "";
  targetText.split("").forEach((ch, index) => {
    const span = document.createElement("span");
    span.classList.add("char");
    if (ch === " ") span.classList.add("char-space");

    const typed = typedChars[index];
    if (typed != null) {
      if (typed === ch) {
        span.classList.add("char-correct");
      } else {
        span.classList.add("char-wrong");
      }
    } else if (index === typedChars.length && !finished) {
      span.classList.add("char-current");
    }

    span.textContent = ch === " " ? " " : ch;
    span.dataset.index = String(index);
    textTargetEl.appendChild(span);
  });
}

function buildKeyboardDiagram() {
  keyboardDiagramEl.innerHTML = "";
  const layoutKey = keyboardLayoutSelect.value;
  const rows = keyboardLayouts[layoutKey];
  const homeKeys = layoutKey === "ru" ? HOME_KEYS_RU : HOME_KEYS_EN;

  rows.forEach((row, rowIdx) => {
    const rowEl = document.createElement("div");
    rowEl.classList.add("keyboard-row");

    row.forEach((keyLabel) => {
      const keyEl = document.createElement("div");
      keyEl.classList.add("key");
      if (rowIdx === 2 && homeKeys.includes(keyLabel)) {
        keyEl.classList.add("key-home");
      }
      keyEl.dataset.key = keyLabel;
      keyEl.textContent = keyLabel.toUpperCase();
      rowEl.appendChild(keyEl);
    });

    if (rowIdx === rows.length - 1) {
      const spaceKey = document.createElement("div");
      spaceKey.classList.add("key", "key-space");
      spaceKey.dataset.key = " ";
      spaceKey.textContent = "SPACE";
      rowEl.appendChild(spaceKey);
    }

    keyboardDiagramEl.appendChild(rowEl);
  });
}

function updateKeyboardHighlight() {
  const currentIndex = typedChars.length;
  const currentChar = targetText[currentIndex];

  const keys = keyboardDiagramEl.querySelectorAll(".key");
  keys.forEach((keyEl) => {
    keyEl.classList.remove("key-active");
  });

  if (!currentChar || finished) return;

  const lower = currentChar.toLowerCase();
  const selector = lower === " " ? '[data-key=" "]' : `[data-key="${lower}"]`;
  const keyToHighlight = keyboardDiagramEl.querySelector(selector);
  if (keyToHighlight) {
    keyToHighlight.classList.add("key-active");
  }
}

function updateStatus(text, statusClass) {
  statusIndicatorEl.textContent = text;
  statusIndicatorEl.className = `status-indicator ${statusClass}`;
}

function resetStats() {
  speedValueEl.textContent = "0";
  accuracyValueEl.textContent = "100";
  timeValueEl.textContent = "0.0";
  errorsValueEl.textContent = "0";
  progressFillEl.style.width = "0%";
  progressPercentEl.textContent = "0%";
  mistakeCount = 0;
}

function calculateStats() {
  if (!startedAt) return;

  const elapsedSec = (performance.now() - startedAt) / 1000;
  const elapsedMin = elapsedSec / 60;

  let correct = 0;
  let totalTyped = typedChars.length;

  typedChars.forEach((ch, idx) => {
    if (ch === targetText[idx]) correct += 1;
  });

  const grossSpeed = totalTyped / (elapsedMin || 1);
  const accuracy = totalTyped === 0 ? 100 : (correct / totalTyped) * 100;
  const progress = targetText.length
    ? Math.min(100, Math.round((totalTyped / targetText.length) * 100))
    : 0;

  speedValueEl.textContent = Math.round(grossSpeed).toString();
  accuracyValueEl.textContent = accuracy.toFixed(0);
  timeValueEl.textContent = elapsedSec.toFixed(1);
  errorsValueEl.textContent = mistakeCount.toString();
  progressFillEl.style.width = `${progress}%`;
  progressPercentEl.textContent = `${progress}%`;
}

function startNewLesson() {
  targetText = generateLesson();
  typedChars = [];
  startedAt = null;
  finished = false;
   mistakeCount = 0;

  renderTargetText();
  buildKeyboardDiagram();
  updateKeyboardHighlight();
  resetStats();
  updateStatus("Начните печатать, чтобы запустить таймер", "status-idle");
}

function finishLesson() {
  finished = true;
  calculateStats();
  updateStatus("Упражнение завершено. Нажмите «Новое упражнение» для продолжения.", "status-finished");
  updateKeyboardHighlight();

  const lastSpeed = Number(speedValueEl.textContent) || 0;
  const lastAccuracy = Number(accuracyValueEl.textContent) || 0;
  const lastTime = Number(timeValueEl.textContent) || 0;
  const lastErrors = mistakeCount;

  const entry = {
    speed: lastSpeed,
    accuracy: lastAccuracy,
    time: lastTime,
    errors: lastErrors,
    layout: keyboardLayoutSelect.value,
    type: lessonTypeSelect.value,
  };

  history.unshift(entry);
  history = history.slice(0, 6);
  renderHistory();
}

function renderHistory() {
  if (!historyListEl) return;
  historyListEl.innerHTML = "";

  if (history.length === 0) {
    const li = document.createElement("li");
    li.className = "history-empty";
    li.textContent = "Сделайте несколько попыток, чтобы увидеть историю.";
    historyListEl.appendChild(li);
    return;
  }

  history.forEach((item, idx) => {
    const li = document.createElement("li");
    li.className = "history-item";

    const main = document.createElement("span");
    main.textContent = `#${idx + 1}: ${item.speed} зн/мин, ${item.accuracy}%`;

    const meta = document.createElement("span");
    meta.className = "history-meta";
    meta.textContent = `${item.time.toFixed(1)} c, ошибки: ${item.errors}`;

    li.appendChild(main);
    li.appendChild(meta);
    historyListEl.appendChild(li);
  });
}

function handleTypedChar(ch) {
  if (!targetText) return;
  if (finished) return;

  if (!startedAt) {
    startedAt = performance.now();
    updateStatus("Упражнение в процессе — продолжайте печатать.", "status-active");
  }

  if (typedChars.length >= targetText.length) return;

  // фиксируем, была ли ошибка по этому символу
  const expected = targetText[typedChars.length];
  if (expected && ch !== expected) {
    mistakeCount += 1;
    playErrorBeep();
  }

  typedChars.push(ch);
  renderTargetText();
  updateKeyboardHighlight();
  calculateStats();

  if (typedChars.length === targetText.length) {
    finishLesson();
  }
}

function handleBackspace() {
  if (!startedAt || finished) return;
  if (typedChars.length === 0) return;

  const lastIndex = typedChars.length - 1;
  const expected = targetText[lastIndex];
  const wasWrong = typedChars[lastIndex] !== expected;

  if (wasWrong && mistakeCount > 0) {
    mistakeCount -= 1;
  }

  typedChars.pop();
  renderTargetText();
  updateKeyboardHighlight();
  calculateStats();
}

window.addEventListener("keydown", (event) => {
  if (["Alt", "Meta"].includes(event.key)) return;

  if (event.key === "Tab") {
    event.preventDefault();
    return;
  }

  if (event.key === "Backspace") {
    event.preventDefault();
    handleBackspace();
    return;
  }

  if (event.key === "Escape" || event.key === "Enter") {
    event.preventDefault();
    startNewLesson();
    return;
  }

  if (event.key.length === 1 || event.key === "Spacebar" || event.key === " ") {
    event.preventDefault();
    const ch = event.key === "Spacebar" ? " " : event.key;
    handleTypedChar(ch);
  }
});

restartBtn.addEventListener("click", () => {
  startNewLesson();
});

lessonTypeSelect.addEventListener("change", () => {
  startNewLesson();
});

lessonLengthSelect.addEventListener("change", () => {
  startNewLesson();
});

keyboardLayoutSelect.addEventListener("change", () => {
  startNewLesson();
});

if (keyboardToggleEl) {
  keyboardToggleEl.addEventListener("change", () => {
    const card = document.querySelector(".keyboard-card");
    if (!card) return;
    card.style.display = keyboardToggleEl.checked ? "" : "none";
  });
}

startNewLesson();
