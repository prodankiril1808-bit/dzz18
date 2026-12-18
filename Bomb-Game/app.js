"use strict";

// Елементи сторінки
const bomb = document.getElementById("bomb");
const timer = document.getElementById("timer");
const roundText = document.getElementById("round");
const scoreText = document.getElementById("score");
const recordText = document.getElementById("record");
const lastResultText = document.getElementById("lastResult");
const message = document.getElementById("message");
const playArea = document.getElementById("playArea");
const startBtn = document.getElementById("startBtn");
const defuseBtn = document.getElementById("defuseBtn");
const fakeBtn = document.getElementById("fakeBtn");

// Перевірка, що HTML-елементи знайдені
if (!bomb || !timer || !roundText || !scoreText || !recordText ||
    !lastResultText || !message || !playArea || !startBtn ||
    !defuseBtn || !fakeBtn) {
  throw new Error("Не знайдено один або кілька HTML-елементів гри. Перевір index.html.");
}

let round = 1;
let score = 0;
let remainingTime = 5000;
let buttonLife = 1500;
let gameActive = false;
let buttonVisible = false;

let bombInterval = null;
let showTimeout = null;
let hideTimeout = null;
let nextRoundTimeout = null;

function getStorageNumber(key) {
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch (error) {
    return 0;
  }
}

function loadRecord() {
  recordText.textContent = getStorageNumber("bombRecord");
  lastResultText.textContent = getStorageNumber("bombLastResult");
}

function saveRecord() {
  try {
    const oldRecord = getStorageNumber("bombRecord");
    if (score > oldRecord) {
      localStorage.setItem("bombRecord", String(score));
    }
    localStorage.setItem("bombLastResult", String(score));
  } catch (error) {
    message.textContent = "Результат зіграно, але браузер не дозволив зберегти рекорд.";
  }
  loadRecord();
}

function clearAllTimers() {
  if (bombInterval !== null) clearInterval(bombInterval);
  if (showTimeout !== null) clearTimeout(showTimeout);
  if (hideTimeout !== null) clearTimeout(hideTimeout);
  if (nextRoundTimeout !== null) clearTimeout(nextRoundTimeout);

  bombInterval = null;
  showTimeout = null;
  hideTimeout = null;
  nextRoundTimeout = null;
}

function startGame() {
  clearAllTimers();
  gameActive = true;
  buttonVisible = false;
  round = 1;
  score = 0;

  bomb.textContent = "💣";
  timer.textContent = "5.0";
  roundText.textContent = round;
  scoreText.textContent = score;
  playArea.classList.remove("danger");
  defuseBtn.hidden = true;
  startBtn.textContent = "↻ ПОЧАТИ ЗНОВУ";
  startRound();
}

function startRound() {
  clearAllTimers();
  if (!gameActive) return;

  buttonVisible = false;
  defuseBtn.hidden = true;

  // Час бомби поступово зменшується, але не стає меншим за 2,5 секунди.
  remainingTime = Math.max(5000 - (round - 1) * 250, 2500);
  buttonLife = Math.max(1500 - (round - 1) * 200, 500);

  timer.textContent = (remainingTime / 1000).toFixed(1);
  roundText.textContent = round;
  scoreText.textContent = score;
  message.textContent = "Раунд " + round + "! Будь уважним!";
  playArea.classList.remove("danger");

  bombInterval = setInterval(() => {
    if (!gameActive) return;

    remainingTime = Math.max(0, remainingTime - 100);
    timer.textContent = (remainingTime / 1000).toFixed(1);

    if (remainingTime <= 2000) {
      playArea.classList.add("danger");
    }
    if (remainingTime === 0) {
      explode();
    }
  }, 100);

  // Кнопка з'являється через випадкові 1–3 секунди.
  const randomDelay = Math.floor(Math.random() * 2001) + 1000;
  showTimeout = setTimeout(showButton, randomDelay);
}

function showButton() {
  if (!gameActive || remainingTime <= 0) return;

  buttonVisible = true;

  // Залишаємо кнопку в межах ігрового поля.
  const maxLeft = Math.max(25, playArea.clientWidth - defuseBtn.offsetWidth / 2);
  const minLeft = Math.min(25, maxLeft);
  const leftPx = minLeft + Math.random() * (maxLeft - minLeft);
  const topPx = 45 + Math.random() * Math.max(0, playArea.clientHeight - 90);

  defuseBtn.style.left = leftPx + "px";
  defuseBtn.style.top = topPx + "px";
  defuseBtn.hidden = false;
  message.textContent = "⚡ ШВИДШЕ! НАТИСКАЙ!";

  hideTimeout = setTimeout(() => {
    if (gameActive && buttonVisible) explode();
  }, buttonLife);
}

function defuse() {
  if (!gameActive || !buttonVisible) return;

  clearAllTimers();
  buttonVisible = false;
  defuseBtn.hidden = true;

  score += 1;
  round += 1;
  scoreText.textContent = score;
  roundText.textContent = round;
  message.textContent = "✅ Розміновано! Наступний раунд через секунду.";
  playArea.classList.remove("danger");

  nextRoundTimeout = setTimeout(() => {
    if (gameActive) startRound();
  }, 1000);
}

function explode() {
  if (!gameActive) return;

  clearAllTimers();
  gameActive = false;
  buttonVisible = false;
  defuseBtn.hidden = true;
  bomb.textContent = "💥";
  timer.textContent = "0.0";
  playArea.classList.remove("danger");
  message.textContent = "💥 Гру завершено! Твій результат: " + score;
  saveRecord();
  startBtn.textContent = "↻ СПРОБУВАТИ ЩЕ РАЗ";
}

// Події кнопок
startBtn.addEventListener("click", startGame);
defuseBtn.addEventListener("click", defuse);
fakeBtn.addEventListener("click", () => {
  if (gameActive) explode();
});

loadRecord();
message.textContent = "JavaScript підключено! Натисни СТАРТ.";
