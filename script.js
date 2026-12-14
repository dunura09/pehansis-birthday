/**
 * =========================================================
 *  EASY PERSONALIZATION — Edit these details for her!
 * =========================================================
 */
const BIRTHDAY_CONFIG = {
  recipientName: "Pehansi", // Or pass ?name=HerName in the URL
  senderName: "Dunura",
  targetScore: 15,
  wishParagraph1:
    "Happy Birthday! Today is all about celebrating the wonderful, bright, and one-of-a-kind person you are. Every moment with you feels lighter, happier, and a little bit magical.",
  wishParagraph2:
    "May this new year bring you endless laughter, cozy adventures, dreams coming true, and everything that makes your heart smile. You deserve the very best today and always!",
  highlights: [
    { icon: "✨", title: "Your Sparkle", text: "You brighten every room you walk into." },
    { icon: "💛", title: "Your Kindness", text: "The warmth you share means so much." },
    { icon: "🥂", title: "Your New Year", text: "Here’s to unforgettable memories ahead!" },
  ],
};

// Allow quick personalization via URL query (?name=Sarah&from=Alex)
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get("name")) {
  BIRTHDAY_CONFIG.recipientName = urlParams.get("name").trim();
}
if (urlParams.get("from")) {
  BIRTHDAY_CONFIG.senderName = urlParams.get("from").trim();
}

// =========================================================
//  DOM REFERENCES & PERSONALIZATION
// =========================================================
const screens = {
  intro: document.getElementById("screen-intro"),
  game: document.getElementById("screen-game"),
  cake: document.getElementById("screen-cake"),
  wish: document.getElementById("screen-wish"),
};

const soundToggleBtn = document.getElementById("sound-toggle");
const startGameBtn = document.getElementById("start-game-btn");
const scoreDisplay = document.getElementById("score-display");
const comboDisplay = document.getElementById("combo-display");
const progressFill = document.getElementById("progress-fill");
const gameCanvas = document.getElementById("game-canvas");
const confettiCanvas = document.getElementById("confetti-canvas");
const cakeBtn = document.getElementById("cake-btn");
const blowCandlesBtn = document.getElementById("blow-candles-btn");
const confettiBtn = document.getElementById("confetti-btn");
const replayBtn = document.getElementById("replay-btn");

function applyPersonalization() {
  document.querySelectorAll(".recipient-name").forEach((el) => {
    el.textContent = BIRTHDAY_CONFIG.recipientName;
  });
  document.getElementById("wish-message-p1").textContent = BIRTHDAY_CONFIG.wishParagraph1;
  document.getElementById("wish-message-p2").textContent = BIRTHDAY_CONFIG.wishParagraph2;
  document.getElementById("sender-name").textContent = BIRTHDAY_CONFIG.senderName;

  const grid = document.getElementById("highlights-grid");
  grid.innerHTML = "";
  BIRTHDAY_CONFIG.highlights.forEach((item) => {
    const card = document.createElement("div");
    card.className = "highlight-pill";
    card.innerHTML = `
      <span class="icon" aria-hidden="true">${item.icon}</span>
      <strong>${item.title}</strong>
      <span>${item.text}</span>
    `;
    grid.appendChild(card);
  });
}

function showScreen(name) {
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[name].classList.add("active");
}

// =========================================================
//  WEB AUDIO SOUND EFFECTS (No external audio files needed)
// =========================================================
let soundEnabled = true;
let audioCtx = null;

function ensureAudio() {
  if (!soundEnabled) return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

function playTone(freq, duration = 0.12, type = "sine", volume = 0.12, delay = 0) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

function playCatchSound(points) {
  if (points >= 3) {
    playTone(587.33, 0.1, "triangle", 0.14, 0);
    playTone(783.99, 0.12, "triangle", 0.14, 0.06);
    playTone(1046.5, 0.18, "triangle", 0.15, 0.12);
  } else if (points === 2) {
    playTone(523.25, 0.1, "sine", 0.13, 0);
    playTone(659.25, 0.14, "sine", 0.13, 0.06);
  } else {
    playTone(587.33, 0.12, "sine", 0.11, 0);
  }
}

function playOopsSound() {
  playTone(220, 0.14, "sawtooth", 0.06, 0);
  playTone(175, 0.18, "sawtooth", 0.06, 0.08);
}

function playFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => playTone(n, 0.25, "triangle", 0.14, idx * 0.09));
}

soundToggleBtn.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundToggleBtn.textContent = soundEnabled ? "🔊" : "🔇";
  if (soundEnabled) playTone(660, 0.09, "sine", 0.1);
});

// =========================================================
//  CONFETTI CELEBRATION ENGINE
// =========================================================
const confettiCtx = confettiCanvas.getContext("2d");
let confettiPieces = [];
let confettiAnimId = null;

function resizeConfettiCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeConfettiCanvas);
resizeConfettiCanvas();

function launchConfetti(count = 140) {
  const colors = ["#ff5c8a", "#ffb703", "#2ec4b6", "#ff85a1", "#8338ec", "#ffd166"];
  for (let i = 0; i < count; i++) {
    confettiPieces.push({
      x: Math.random() * confettiCanvas.width,
      y: -20 - Math.random() * 140,
      w: 7 + Math.random() * 7,
      h: 5 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 5,
      vy: 2.8 + Math.random() * 4.2,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.22,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
    });
  }
  if (!confettiAnimId) {
    animateConfetti();
  }
}

function animateConfetti() {
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiPieces = confettiPieces.filter((p) => p.y < confettiCanvas.height + 30 && p.alpha > 0.05);

  confettiPieces.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.04;
    p.rot += p.vRot;
    if (p.y > confettiCanvas.height * 0.8) {
      p.alpha -= 0.02;
    }

    confettiCtx.save();
    confettiCtx.globalAlpha = Math.max(0, p.alpha);
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate(p.rot);
    confettiCtx.fillStyle = p.color;
    confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    confettiCtx.restore();
  });

  if (confettiPieces.length > 0) {
    confettiAnimId = requestAnimationFrame(animateConfetti);
  } else {
    confettiAnimId = null;
  }
}

// =========================================================
//  MINI-GAME: CATCH THE BIRTHDAY MAGIC
// =========================================================
const gCtx = gameCanvas.getContext("2d");

const ITEM_TYPES = [
  { emoji: "🌟", points: 1, weight: 38, speed: [2.4, 3.6], size: 32 },
  { emoji: "🎈", points: 1, weight: 30, speed: [2.2, 3.3], size: 34 },
  { emoji: "🧁", points: 2, weight: 16, speed: [2.8, 4.0], size: 34 },
  { emoji: "🎁", points: 3, weight: 8, speed: [3.2, 4.4], size: 36 },
  { emoji: "🌧️", points: -1, weight: 14, speed: [2.6, 3.8], size: 34 },
];

const gameState = {
  running: false,
  width: 600,
  height: 440,
  score: 0,
  combo: 0,
  playerX: 300,
  playerWidth: 92,
  playerHeight: 26,
  keys: { left: false, right: false },
  items: [],
  popups: [],
  sparkles: [],
  lastSpawn: 0,
  rafId: null,
};

function resizeGameCanvas() {
  const wrap = gameCanvas.parentElement;
  if (!wrap) return;
  const rect = wrap.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  const dpr = window.devicePixelRatio || 1;
  gameState.width = rect.width;
  gameState.height = rect.height;
  gameCanvas.width = rect.width * dpr;
  gameCanvas.height = rect.height * dpr;
  gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  gameState.playerX = Math.min(
    Math.max(gameState.playerX, gameState.playerWidth / 2),
    gameState.width - gameState.playerWidth / 2
  );
}

window.addEventListener("resize", () => {
  if (gameState.running) resizeGameCanvas();
});

function pickRandomItemType() {
  const totalWeight = ITEM_TYPES.reduce((sum, t) => sum + t.weight, 0);
  let r = Math.random() * totalWeight;
  for (const item of ITEM_TYPES) {
    r -= item.weight;
    if (r <= 0) return item;
  }
  return ITEM_TYPES[0];
}

function spawnFallingItem() {
  const spec = pickRandomItemType();
  const pad = 28;
  const x = pad + Math.random() * Math.max(40, gameState.width - pad * 2);
  const speed = spec.speed[0] + Math.random() * (spec.speed[1] - spec.speed[0]);
  gameState.items.push({
    x,
    y: -30,
    vy: speed,
    swayOffset: Math.random() * Math.PI * 2,
    emoji: spec.emoji,
    points: spec.points,
    size: spec.size,
  });
}

function addCatchBurst(x, y, color, text) {
  gameState.popups.push({ x, y, text, color, life: 1 });
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI * 2 * i) / 8;
    gameState.sparkles.push({
      x,
      y,
      vx: Math.cos(angle) * (1.8 + Math.random() * 2),
      vy: Math.sin(angle) * (1.8 + Math.random() * 2),
      color,
      life: 1,
    });
  }
}

function updateHud() {
  const target = BIRTHDAY_CONFIG.targetScore;
  scoreDisplay.textContent = `${gameState.score} / ${target}`;
  const multiplier = gameState.combo >= 6 ? 3 : gameState.combo >= 3 ? 2 : 1;
  comboDisplay.textContent = `x${multiplier}`;
  progressFill.style.width = `${Math.min(100, (gameState.score / target) * 100)}%`;
}

function startGame() {
  ensureAudio();
  showScreen("game");
  resizeGameCanvas();

  gameState.running = true;
  gameState.score = 0;
  gameState.combo = 0;
  gameState.items = [];
  gameState.popups = [];
  gameState.sparkles = [];
  gameState.playerX = gameState.width / 2;
  gameState.lastSpawn = performance.now();
  updateHud();

  if (gameState.rafId) cancelAnimationFrame(gameState.rafId);
  gameState.rafId = requestAnimationFrame(gameLoop);
}

function finishGame() {
  gameState.running = false;
  if (gameState.rafId) cancelAnimationFrame(gameState.rafId);
  playFanfare();
  launchConfetti(90);

  cakeBtn.classList.remove("blown");
  blowCandlesBtn.disabled = false;
  blowCandlesBtn.textContent = "Blow Out Candles 🎂";

  setTimeout(() => {
    showScreen("cake");
  }, 350);
}

function gameLoop(now) {
  if (!gameState.running) return;

  // Keyboard movement
  const moveSpeed = 7.5;
  if (gameState.keys.left) gameState.playerX -= moveSpeed;
  if (gameState.keys.right) gameState.playerX += moveSpeed;
  const halfW = gameState.playerWidth / 2;
  gameState.playerX = Math.min(Math.max(gameState.playerX, halfW + 6), gameState.width - halfW - 6);

  // Spawn items every ~650ms
  if (now - gameState.lastSpawn > 640) {
    spawnFallingItem();
    gameState.lastSpawn = now;
  }

  gCtx.clearRect(0, 0, gameState.width, gameState.height);

  // Subtle decorative stars on canvas background
  gCtx.fillStyle = "rgba(255, 182, 206, 0.25)";
  for (let i = 0; i < 6; i++) {
    const sx = ((i * 137 + 40) % gameState.width);
    const sy = ((i * 97 + 30) % (gameState.height - 90));
    gCtx.beginPath();
    gCtx.arc(sx, sy, 3, 0, Math.PI * 2);
    gCtx.fill();
  }

  const basketY = gameState.height - 46;

  // Update & draw falling items
  for (let i = gameState.items.length - 1; i >= 0; i--) {
    const item = gameState.items[i];
    item.y += item.vy;
    item.x += Math.sin(now * 0.003 + item.swayOffset) * 0.6;

    gCtx.font = `${item.size}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
    gCtx.textAlign = "center";
    gCtx.textBaseline = "middle";
    gCtx.fillText(item.emoji, item.x, item.y);

    // Collision with basket
    const hitX = Math.abs(item.x - gameState.playerX) < halfW + 14;
    const hitY = item.y > basketY - 20 && item.y < basketY + 24;

    if (hitX && hitY) {
      gameState.items.splice(i, 1);

      if (item.points > 0) {
        gameState.combo += 1;
        const bonus = gameState.combo >= 6 ? 1 : 0;
        const gained = item.points + bonus;
        gameState.score = Math.min(BIRTHDAY_CONFIG.targetScore, gameState.score + gained);
        playCatchSound(item.points);
        addCatchBurst(item.x, basketY - 14, "#ff5c8a", `+${gained}!`);
      } else {
        gameState.combo = 0;
        gameState.score = Math.max(0, gameState.score + item.points);
        playOopsSound();
        addCatchBurst(item.x, basketY - 14, "#6c757d", "-1");
      }

      updateHud();

      if (gameState.score >= BIRTHDAY_CONFIG.targetScore) {
        finishGame();
        return;
      }
      continue;
    }

    if (item.y > gameState.height + 40) {
      gameState.items.splice(i, 1);
    }
  }

  // Draw cute glowing catcher basket
  gCtx.save();
  const bx = gameState.playerX - halfW;
  const by = basketY - gameState.playerHeight / 2;
  const grad = gCtx.createLinearGradient(bx, by, bx + gameState.playerWidth, by + gameState.playerHeight);
  grad.addColorStop(0, "#ff5c8a");
  grad.addColorStop(1, "#ff85a1");
  gCtx.fillStyle = grad;
  gCtx.beginPath();
  gCtx.roundRect(bx, by, gameState.playerWidth, gameState.playerHeight, 14);
  gCtx.fill();

  gCtx.fillStyle = "#ffffff";
  gCtx.font = "700 13px Nunito, sans-serif";
  gCtx.textAlign = "center";
  gCtx.textBaseline = "middle";
  gCtx.fillText("✨ CATCH ✨", gameState.playerX, basketY);
  gCtx.restore();

  // Draw burst sparkles
  for (let i = gameState.sparkles.length - 1; i >= 0; i--) {
    const s = gameState.sparkles[i];
    s.x += s.vx;
    s.y += s.vy;
    s.life -= 0.04;
    if (s.life <= 0) {
      gameState.sparkles.splice(i, 1);
      continue;
    }
    gCtx.globalAlpha = s.life;
    gCtx.fillStyle = s.color;
    gCtx.beginPath();
    gCtx.arc(s.x, s.y, 4, 0, Math.PI * 2);
    gCtx.fill();
    gCtx.globalAlpha = 1;
  }

  // Draw floating score popups
  for (let i = gameState.popups.length - 1; i >= 0; i--) {
    const p = gameState.popups[i];
    p.y -= 1.2;
    p.life -= 0.03;
    if (p.life <= 0) {
      gameState.popups.splice(i, 1);
      continue;
    }
    gCtx.globalAlpha = p.life;
    gCtx.fillStyle = p.color;
    gCtx.font = "700 18px Fredoka, sans-serif";
    gCtx.textAlign = "center";
    gCtx.fillText(p.text, p.x, p.y);
    gCtx.globalAlpha = 1;
  }

  gameState.rafId = requestAnimationFrame(gameLoop);
}

// Pointer & keyboard controls
function updatePointerPosition(clientX) {
  const rect = gameCanvas.getBoundingClientRect();
  gameState.playerX = clientX - rect.left;
}

gameCanvas.addEventListener("mousemove", (e) => {
  if (gameState.running) updatePointerPosition(e.clientX);
});

gameCanvas.addEventListener(
  "touchmove",
  (e) => {
    if (!gameState.running || !e.touches[0]) return;
    e.preventDefault();
    updatePointerPosition(e.touches[0].clientX);
  },
  { passive: false }
);

gameCanvas.addEventListener(
  "touchstart",
  (e) => {
    if (!gameState.running || !e.touches[0]) return;
    updatePointerPosition(e.touches[0].clientX);
  },
  { passive: true }
);

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key === "a") gameState.keys.left = true;
  if (e.key === "ArrowRight" || e.key === "d") gameState.keys.right = true;
});

window.addEventListener("keyup", (e) => {
  if (e.key === "ArrowLeft" || e.key === "a") gameState.keys.left = false;
  if (e.key === "ArrowRight" || e.key === "d") gameState.keys.right = false;
});

// =========================================================
//  CAKE BLOWOUT & SURPRISE WISH REVEAL
// =========================================================
function blowOutCandles() {
  if (cakeBtn.classList.contains("blown")) return;
  cakeBtn.classList.add("blown");
  blowCandlesBtn.disabled = true;
  blowCandlesBtn.textContent = "Wish Made! ✨";

  playFanfare();
  launchConfetti(180);

  setTimeout(() => {
    showScreen("wish");
    launchConfetti(100);
  }, 1100);
}

startGameBtn.addEventListener("click", startGame);
cakeBtn.addEventListener("click", blowOutCandles);
blowCandlesBtn.addEventListener("click", blowOutCandles);
confettiBtn.addEventListener("click", () => {
  playCatchSound(3);
  launchConfetti(140);
});
replayBtn.addEventListener("click", startGame);

// Initialize text on load
applyPersonalization();
