const colors = [
  "#ff5555", "#50fa7b", "#f1fa8c", "#bd93f9",
  "#ff79c6", "#8be9fd", "#ffb86c", "#ff6e6e",
  "#69ff94", "#ffa500", "#00e5ff", "#e040fb",
  "#ffd740", "#64ffda", "#ff80ab"
];

const targetName = "Ánh Thy xinh gái";
const flyingLayer = document.getElementById("flyingLayer");

let audioCtx = null;
let isPlayingMusic = false;
let floatingItems = [];
let spawnInterval = null;

// --- 1. CÂU CHÚC BAY KHẮP MÀN HÌNH ---
function spawnFlyingText() {
  const el = document.createElement("div");
  el.className = "floating-text";
  el.textContent = `HAPPY BIRTHDAY ${targetName}!`;

  const color = colors[Math.floor(Math.random() * colors.length)];
  const fontSize = Math.floor(Math.random() * 14) + 16;
  el.style.color = color;
  el.style.fontSize = `${fontSize}px`;

  flyingLayer.appendChild(el);
  const rect = el.getBoundingClientRect();
  const w = window.innerWidth;
  const h = window.innerHeight;

  const mode = Math.floor(Math.random() * 3);
  let x, y, vx, vy;

  if (mode === 0) {
    x = -rect.width - 20;
    y = Math.random() * Math.max(80, h - 60) + 20;
    vx = Math.random() * 2.2 + 1.4;
    vy = (Math.random() - 0.5) * 0.8;
  } else if (mode === 1) {
    x = w + 20;
    y = Math.random() * Math.max(80, h - 60) + 20;
    vx = -(Math.random() * 2.2 + 1.4);
    vy = (Math.random() - 0.5) * 0.8;
  } else {
    const fromBottom = Math.random() > 0.5;
    x = Math.random() * Math.max(100, w - rect.width);
    y = fromBottom ? h + 20 : -30;
    vx = (Math.random() - 0.5) * 2.4;
    vy = fromBottom ? -(Math.random() * 2.0 + 1.2) : (Math.random() * 2.0 + 1.2);
  }

  el.style.transform = `translate3d(${x}px, ${y}px, 0)`;

  floatingItems.push({
    el,
    x,
    y,
    vx,
    vy,
    width: rect.width
  });
}

function animateFlyingTexts() {
  const w = window.innerWidth;
  const h = window.innerHeight;

  for (let i = floatingItems.length - 1; i >= 0; i--) {
    const item = floatingItems[i];
    item.x += item.vx;
    item.y += item.vy;

    if (
      item.x < -item.width - 120 ||
      item.x > w + 120 ||
      item.y < -100 ||
      item.y > h + 100
    ) {
      item.el.remove();
      floatingItems.splice(i, 1);
      continue;
    }

    item.el.style.transform = `translate3d(${item.x}px, ${item.y}px, 0)`;
  }

  requestAnimationFrame(animateFlyingTexts);
}

function startFlyingBurst() {
  for (let i = 0; i < 8; i++) {
    setTimeout(spawnFlyingText, i * 140);
  }

  if (spawnInterval) clearInterval(spawnInterval);
  spawnInterval = setInterval(() => {
    if (floatingItems.length < 22) {
      spawnFlyingText();
    }
  }, 420);
}

// --- 2. NHẠC NỀN HAPPY BIRTHDAY ---
const notes = [
  [392.00, 0.3], [392.00, 0.3], [440.00, 0.6], [392.00, 0.6], [523.25, 0.6], [493.88, 1.0],
  [392.00, 0.3], [392.00, 0.3], [440.00, 0.6], [392.00, 0.6], [587.33, 0.6], [523.25, 1.0],
  [392.00, 0.3], [392.00, 0.3], [783.99, 0.6], [659.25, 0.6], [523.25, 0.6], [493.88, 0.6], [440.00, 1.0],
  [698.46, 0.3], [698.46, 0.3], [659.25, 0.6], [523.25, 0.6], [587.33, 0.6], [523.25, 1.2]
];

function playBirthdaySong() {
  if (isPlayingMusic) return;
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  isPlayingMusic = true;
  let currentTime = audioCtx.currentTime + 0.05;

  notes.forEach(([freq, duration]) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, currentTime);

    gain.gain.setValueAtTime(0.001, currentTime);
    gain.gain.exponentialRampToValueAtTime(0.18, currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, currentTime + duration * 0.92);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(currentTime);
    osc.stop(currentTime + duration);

    currentTime += duration;
  });

  const totalDuration = notes.reduce((sum, n) => sum + n[1], 0);
  setTimeout(() => {
    isPlayingMusic = false;
  }, totalDuration * 1000);
}

function unlockAudioOnce() {
  playBirthdaySong();
  document.removeEventListener("pointerdown", unlockAudioOnce);
  document.removeEventListener("keydown", unlockAudioOnce);
}
document.addEventListener("pointerdown", unlockAudioOnce);
document.addEventListener("keydown", unlockAudioOnce);

// --- 3. PHÁO HOA NỀN ---
const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function createFirework(x, y) {
  const color = colors[Math.floor(Math.random() * colors.length)];
  const count = 42;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count;
    const speed = Math.random() * 4 + 1.5;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      color,
      decay: Math.random() * 0.015 + 0.012
    });
  }
}

function animateFireworks() {
  ctx.fillStyle = "rgba(7, 9, 14, 0.22)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.04;
    p.alpha -= p.decay;

    if (p.alpha <= 0) {
      particles.splice(i, 1);
      continue;
    }

    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(animateFireworks);
}

setInterval(() => {
  const x = Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
  const y = Math.random() * canvas.height * 0.45 + canvas.height * 0.1;
  createFirework(x, y);
}, 900);

window.addEventListener("DOMContentLoaded", () => {
  animateFireworks();
  animateFlyingTexts();
  startFlyingBurst();
  createFirework(canvas.width * 0.3, canvas.height * 0.25);
  createFirework(canvas.width * 0.7, canvas.height * 0.25);
  playBirthdaySong();
});