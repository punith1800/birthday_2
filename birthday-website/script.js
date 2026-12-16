/* ==========================================================================
   1. EDITABLE PERSONALIZATION CONFIG
   Change the name, passkey, age counters, and birthday wishes right here!
   ========================================================================== */
const BIRTHDAY_CONFIG = {
  recipientName: "My Girl",
  passkey: "2026",
  ageCounter: {
    years: 19,
    months: 0,
    days: 19
  },
  letter: {
    greeting: "Happy Birthday, Love ❤️",
    message:
      "You are the most beautiful part of my life, and I'm so lucky to have you. Your smile makes my days better, and your presence makes everything feel special. I hope your birthday is filled with happiness, love, and endless smiles.",
    closing: "Always stay happy — because your happiness means a lot to me. ❤️"
  }
};

let currentPin = "";
let typingTimer = null;
let confettiAnimationId = null;
let confettiParticles = [];

const scenes = {
  lock: document.getElementById("scene-lock"),
  loader: document.getElementById("scene-loader"),
  intro: document.getElementById("scene-intro"),
  counter: document.getElementById("scene-counter"),
  memories: document.getElementById("scene-memories"),
  envelope: document.getElementById("scene-envelope"),
  letter: document.getElementById("scene-letter")
};

const bgMusic = document.getElementById("bg-music");
const musicToggle = document.getElementById("music-toggle");
const musicIcon = document.getElementById("music-icon");

function loadSavedConfig() {
  const saved = localStorage.getItem("birthdayCustomConfig");
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      Object.assign(BIRTHDAY_CONFIG, parsed);
    } catch (e) {
      console.warn("Could not parse saved config:", e);
    }
  }
  applyConfigToUI();
}

function applyConfigToUI() {
  document.getElementById("display-recipient-name").textContent = BIRTHDAY_CONFIG.recipientName;
  document.getElementById("hint-passkey-display").textContent = BIRTHDAY_CONFIG.passkey;

  document.getElementById("input-name").value = BIRTHDAY_CONFIG.recipientName;
  document.getElementById("input-passkey").value = BIRTHDAY_CONFIG.passkey;
  document.getElementById("input-years").value = BIRTHDAY_CONFIG.ageCounter.years;
  document.getElementById("input-months").value = BIRTHDAY_CONFIG.ageCounter.months;
  document.getElementById("input-days").value = BIRTHDAY_CONFIG.ageCounter.days;
  document.getElementById("input-greeting").value = BIRTHDAY_CONFIG.letter.greeting;
  document.getElementById("input-message").value = BIRTHDAY_CONFIG.letter.message;
  document.getElementById("input-closing").value = BIRTHDAY_CONFIG.letter.closing;
}

function switchScene(targetKey) {
  Object.values(scenes).forEach((el) => el.classList.remove("active"));
  scenes[targetKey].classList.add("active");
}

function startBackgroundMusic() {
  if (bgMusic.paused) {
    bgMusic.volume = 0.65;
    bgMusic
      .play()
      .then(() => {
        musicIcon.textContent = "🔊";
      })
      .catch(() => {});
  }
}

musicToggle.addEventListener("click", () => {
  if (bgMusic.paused) {
    bgMusic.play();
    musicIcon.textContent = "🔊";
  } else {
    bgMusic.pause();
    musicIcon.textContent = "🔇";
  }
});

const pinDotsContainer = document.getElementById("pin-dots");
const pinDots = pinDotsContainer.querySelectorAll(".dot");

function updatePinDots() {
  pinDots.forEach((dot, idx) => {
    dot.classList.toggle("filled", idx < currentPin.length);
  });
}

function handleKeypadPress(key) {
  startBackgroundMusic();
  if (currentPin.length >= 4) return;

  currentPin += key;
  updatePinDots();

  if (currentPin.length === 4) {
    if (currentPin === BIRTHDAY_CONFIG.passkey) {
      setTimeout(() => {
        switchScene("loader");
        runLoaderSequence();
      }, 280);
    } else {
      pinDotsContainer.classList.add("shake");
      setTimeout(() => {
        pinDotsContainer.classList.remove("shake");
        currentPin = "";
        updatePinDots();
      }, 450);
    }
  }
}

document.getElementById("keypad").addEventListener("click", (e) => {
  const btn = e.target.closest(".key-btn");
  if (!btn) return;

  if (btn.dataset.key !== undefined) {
    handleKeypadPress(btn.dataset.key);
  } else if (btn.dataset.action === "backspace") {
    currentPin = currentPin.slice(0, -1);
    updatePinDots();
  } else if (btn.dataset.action === "clear") {
    currentPin = "";
    updatePinDots();
  }
});

const hintModal = document.getElementById("hint-modal");
document.getElementById("hint-avatar-btn").addEventListener("click", () => {
  startBackgroundMusic();
  hintModal.classList.remove("hidden");
});

document.getElementById("close-hint-modal").addEventListener("click", () => {
  hintModal.classList.add("hidden");
});

hintModal.addEventListener("click", (e) => {
  if (e.target === hintModal) hintModal.classList.add("hidden");
});

function runLoaderSequence() {
  const bar = document.getElementById("loader-bar");
  let progress = 0;
  bar.style.width = "0%";

  const interval = setInterval(() => {
    progress += 4;
    bar.style.width = `${Math.min(progress, 100)}%`;
    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        switchScene("intro");
      }, 300);
    }
  }, 75);
}

document.getElementById("btn-start").addEventListener("click", () => {
  startBackgroundMusic();
  switchScene("counter");
  animateMilestoneCounters();
});

function animateCounterValue(elementId, targetValue, duration = 1200) {
  const el = document.getElementById(elementId);
  const startTime = performance.now();

  function tick(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * targetValue);
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function animateMilestoneCounters() {
  animateCounterValue("count-years", BIRTHDAY_CONFIG.ageCounter.years, 1100);
  animateCounterValue("count-months", BIRTHDAY_CONFIG.ageCounter.months, 900);
  animateCounterValue("count-days", BIRTHDAY_CONFIG.ageCounter.days, 1300);
}

document.getElementById("btn-to-memories").addEventListener("click", () => {
  switchScene("memories");
  centerCarouselSlide(0);
});

const carouselViewport = document.getElementById("carousel-viewport");
const memoryCards = document.querySelectorAll(".memory-card");
const carouselDots = document.querySelectorAll(".c-dot");

function updateActiveCardOnScroll() {
  const viewportCenter = carouselViewport.scrollLeft + carouselViewport.offsetWidth / 2;
  let closestIdx = 0;
  let minDistance = Infinity;

  memoryCards.forEach((card, index) => {
    const cardCenter = card.offsetLeft + card.offsetWidth / 2;
    const dist = Math.abs(viewportCenter - cardCenter);
    if (dist < minDistance) {
      minDistance = dist;
      closestIdx = index;
    }
  });

  memoryCards.forEach((c, idx) => c.classList.toggle("active", idx === closestIdx));
  carouselDots.forEach((d, idx) => d.classList.toggle("active", idx === closestIdx));
}

function centerCarouselSlide(index) {
  const targetCard = memoryCards[index];
  if (!targetCard) return;
  const scrollLeft =
    targetCard.offsetLeft - carouselViewport.offsetWidth / 2 + targetCard.offsetWidth / 2;
  carouselViewport.scrollTo({ left: scrollLeft, behavior: "smooth" });
}

carouselViewport.addEventListener("scroll", updateActiveCardOnScroll, { passive: true });

carouselDots.forEach((dot) => {
  dot.addEventListener("click", () => {
    centerCarouselSlide(Number(dot.dataset.slide));
  });
});

let isDragging = false;
let startX = 0;
let startScrollLeft = 0;

carouselViewport.addEventListener("mousedown", (e) => {
  isDragging = true;
  startX = e.pageX - carouselViewport.offsetLeft;
  startScrollLeft = carouselViewport.scrollLeft;
});
window.addEventListener("mouseup", () => {
  isDragging = false;
});
carouselViewport.addEventListener("mousemove", (e) => {
  if (!isDragging) return;
  e.preventDefault();
  const x = e.pageX - carouselViewport.offsetLeft;
  const walk = (x - startX) * 1.4;
  carouselViewport.scrollLeft = startScrollLeft - walk;
});

document.getElementById("btn-to-envelope").addEventListener("click", () => {
  switchScene("envelope");
});

const envelopeCard = document.getElementById("envelope-card");
const envelopeStatus = document.getElementById("envelope-status-text");
const sealIcon = document.getElementById("seal-heart-icon");

envelopeCard.addEventListener("click", () => {
  envelopeCard.classList.add("opening");
  sealIcon.textContent = "❤️";
  envelopeStatus.textContent = "OPENING LETTER...";

  setTimeout(() => {
    switchScene("letter");
    startTypewriterLetter();
    envelopeCard.classList.remove("opening");
    sealIcon.textContent = "♡";
    envelopeStatus.textContent = "TAP TO OPEN";
  }, 850);
});

function startTypewriterLetter() {
  clearTimeout(typingTimer);

  const greetingEl = document.getElementById("letter-greeting");
  const messageEl = document.getElementById("letter-typed-text");
  const closingEl = document.getElementById("letter-closing-text");

  greetingEl.textContent = "";
  messageEl.textContent = "";
  closingEl.textContent = "";

  const segments = [
    { el: greetingEl, text: BIRTHDAY_CONFIG.letter.greeting },
    { el: messageEl, text: BIRTHDAY_CONFIG.letter.message },
    { el: closingEl, text: BIRTHDAY_CONFIG.letter.closing }
  ];

  let segIdx = 0;
  let charIdx = 0;

  function typeNextChar() {
    if (segIdx >= segments.length) {
      closingEl.classList.remove("typing-cursor");
      return;
    }

    const currentSeg = segments[segIdx];
    segments.forEach((s) => s.el.classList.remove("typing-cursor"));
    currentSeg.el.classList.add("typing-cursor");

    if (charIdx < currentSeg.text.length) {
      currentSeg.el.textContent += currentSeg.text.charAt(charIdx);
      charIdx++;
      typingTimer = setTimeout(typeNextChar, 28);
    } else {
      segIdx++;
      charIdx = 0;
      typingTimer = setTimeout(typeNextChar, 320);
    }
  }

  typeNextChar();
}

document.getElementById("letter-close-btn").addEventListener("click", () => {
  clearTimeout(typingTimer);
  switchScene("envelope");
});

document.getElementById("btn-celebrate").addEventListener("click", () => {
  launchCelebrationConfetti();
});

document.getElementById("btn-restart").addEventListener("click", () => {
  clearTimeout(typingTimer);
  stopConfetti();
  currentPin = "";
  updatePinDots();
  switchScene("lock");
});

const customizerModal = document.getElementById("customizer-modal");

document.getElementById("open-customizer").addEventListener("click", () => {
  applyConfigToUI();
  customizerModal.classList.remove("hidden");
});

document.getElementById("close-customizer").addEventListener("click", () => {
  customizerModal.classList.add("hidden");
});

document.getElementById("customizer-form").addEventListener("submit", (e) => {
  e.preventDefault();
  BIRTHDAY_CONFIG.recipientName = document.getElementById("input-name").value.trim() || "My Girl";
  BIRTHDAY_CONFIG.passkey = document.getElementById("input-passkey").value.trim() || "2026";
  BIRTHDAY_CONFIG.ageCounter.years = Number(document.getElementById("input-years").value) || 19;
  BIRTHDAY_CONFIG.ageCounter.months = Number(document.getElementById("input-months").value) || 0;
  BIRTHDAY_CONFIG.ageCounter.days = Number(document.getElementById("input-days").value) || 0;
  BIRTHDAY_CONFIG.letter.greeting = document.getElementById("input-greeting").value;
  BIRTHDAY_CONFIG.letter.message = document.getElementById("input-message").value;
  BIRTHDAY_CONFIG.letter.closing = document.getElementById("input-closing").value;

  localStorage.setItem("birthdayCustomConfig", JSON.stringify(BIRTHDAY_CONFIG));
  applyConfigToUI();
  customizerModal.classList.add("hidden");

  if (scenes.counter.classList.contains("active")) animateMilestoneCounters();
  if (scenes.letter.classList.contains("active")) startTypewriterLetter();
});

const particleCanvas = document.getElementById("particle-canvas");
const pCtx = particleCanvas.getContext("2d");
let ambientParticles = [];

function resizeCanvases() {
  particleCanvas.width = window.innerWidth;
  particleCanvas.height = window.innerHeight;
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}

function initAmbientParticles() {
  ambientParticles = Array.from({ length: 42 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    radius: Math.random() * 1.8 + 0.6,
    speedY: Math.random() * 0.35 + 0.12,
    alpha: Math.random() * 0.55 + 0.15
  }));
}

function renderAmbientParticles() {
  pCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
  ambientParticles.forEach((p) => {
    p.y -= p.speedY;
    if (p.y < -5) {
      p.y = particleCanvas.height + 5;
      p.x = Math.random() * particleCanvas.width;
    }
    pCtx.beginPath();
    pCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    pCtx.fillStyle = `rgba(255, 160, 175, ${p.alpha})`;
    pCtx.fill();
  });
  requestAnimationFrame(renderAmbientParticles);
}

const confettiCanvas = document.getElementById("confetti-canvas");
const cCtx = confettiCanvas.getContext("2d");
const CONFETTI_COLORS = ["#ff4d6d", "#ff8fa3", "#ffffff", "#ffd166", "#c9184a", "#ffccd5"];

function launchCelebrationConfetti() {
  for (let i = 0; i < 140; i++) {
    confettiParticles.push({
      x: Math.random() * confettiCanvas.width,
      y: -20 - Math.random() * confettiCanvas.height * 0.5,
      w: Math.random() * 8 + 5,
      h: Math.random() * 5 + 3,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      vx: (Math.random() - 0.5) * 3.5,
      vy: Math.random() * 3.2 + 2.2,
      rotation: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 8
    });
  }
  if (!confettiAnimationId) {
    renderConfetti();
  }
}

function renderConfetti() {
  cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiParticles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.rotation += p.vRot;

    cCtx.save();
    cCtx.translate(p.x, p.y);
    cCtx.rotate((p.rotation * Math.PI) / 180);
    cCtx.fillStyle = p.color;
    cCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    cCtx.restore();
  });

  confettiParticles = confettiParticles.filter((p) => p.y < confettiCanvas.height + 30);

  if (confettiParticles.length > 0) {
    confettiAnimationId = requestAnimationFrame(renderConfetti);
  } else {
    confettiAnimationId = null;
  }
}

function stopConfetti() {
  confettiParticles = [];
  if (confettiAnimationId) {
    cancelAnimationFrame(confettiAnimationId);
    confettiAnimationId = null;
  }
  cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
}

window.addEventListener("resize", resizeCanvases);
resizeCanvases();
initAmbientParticles();
renderAmbientParticles();
loadSavedConfig();
