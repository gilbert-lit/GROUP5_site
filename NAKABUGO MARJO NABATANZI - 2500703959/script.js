/**
 * ============================================================================
 * MAKERERE UNIVERSITY – CoCIS (IST2108 Web Systems & Technologies)
 * Student : NAKABUGO MARJO NABATANZI (25/U/03959/PS | 2500703959)
 * File    : NAKABUGO MARJO NABATANZI/script.js (External JS – Rose Elegance)
 * Purpose : 1. Sync global Dark / Light theme state with our Group 5 site
 *           2. Animate drifting rose petals on an HTML5 <canvas> layer
 *           3. Handle client-side submission of my bespoke scent inquiry form
 * ============================================================================
 */

'use strict';

/* ----------------------------------------------------------------------------
 * SECTION 1: ENTRY POINT ON DOMContentLoaded
 * ---------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', function () {
  initThemeSync();
  initInteractiveSounds();
  initFloatingPetalsCanvas();
  initMarjoInquiryForm();
});

/* ----------------------------------------------------------------------------
 * SECTION 2: GLOBAL DARK / LIGHT THEME SYNCHRONIZATION
 * ---------------------------------------------------------------------------- */
function initThemeSync() {
  const STORAGE_KEY = 'group5-theme';
  const toggleBtn = document.getElementById('theme-toggle');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (toggleBtn) {
      toggleBtn.textContent = theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode';
    }
  }

  applyTheme(localStorage.getItem(STORAGE_KEY) || 'light');

  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const nextTheme = current === 'dark' ? 'light' : 'dark';
      localStorage.setItem(STORAGE_KEY, nextTheme);
      applyTheme(nextTheme);
    });
  }

  window.addEventListener('storage', function (event) {
    if (event.key === STORAGE_KEY && event.newValue) {
      applyTheme(event.newValue);
    }
  });
}

/* ----------------------------------------------------------------------------
 * SECTION 3: ANIMATED FALLING ROSE PETALS CANVAS BACKGROUND
 * Renders rotating elliptical petals swaying along a sine wave.
 * ---------------------------------------------------------------------------- */
function initFloatingPetalsCanvas() {
  const canvas = document.getElementById('petals-canvas');
  if (!canvas) {
    return;
  }

  const ctx = canvas.getContext('2d');
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', function () {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const PETAL_COUNT = 35;
  const petals = [];

  for (let i = 0; i < PETAL_COUNT; i++) {
    petals.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 8 + 5,
      tilt: Math.random() * 10,
      tiltStep: Math.random() * 0.05 + 0.02,
      vy: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.4 + 0.2
    });
  }

  /**
   * Animation frame loop: advances petal sway and redraws rotated ellipses.
   */
  function renderPetalsFrame() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < PETAL_COUNT; i++) {
      const petal = petals[i];
      petal.tilt += petal.tiltStep;
      petal.y += petal.vy;
      petal.x += Math.sin(petal.tilt) * 1.2;

      if (petal.y > height + 20) {
        petal.y = -20;
        petal.x = Math.random() * width;
      }

      ctx.beginPath();
      ctx.ellipse(petal.x, petal.y, petal.radius, petal.radius * 1.8, petal.tilt, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(232, 161, 189, ' + petal.alpha + ')';
      ctx.fill();
    }

    requestAnimationFrame(renderPetalsFrame);
  }

  renderPetalsFrame();
}

/* ----------------------------------------------------------------------------
 * SECTION 4: BESPOKE INQUIRY FORM HANDLER
 * ---------------------------------------------------------------------------- */
function initMarjoInquiryForm() {
  const form = document.getElementById('marjo-order-form');
  const alertBox = document.getElementById('marjo-alert');

  if (!form || !alertBox) {
    return;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    const clientName = document.getElementById('client-name').value.trim();
    const chosenScent = document.getElementById('scent-choice').value;

    alertBox.textContent = '🌷 Thank you, ' + clientName + '! I have received your inquiry for "' + chosenScent + '" and will reply soon.';
    playNotificationSound();
    alertBox.style.display = 'block';
    form.reset();

    setTimeout(function () {
      alertBox.style.display = 'none';
    }, 4500);
  });
}

/* ----------------------------------------------------------------------------
 * INTERACTIVE WEB AUDIO SOUND EFFECTS (CLICK, SELECT & NOTIFICATION CHIME)
 * Synthesized cleanly via Web Audio API with zero external audio dependencies.
 * ---------------------------------------------------------------------------- */
let sharedAudioCtx = null;

function getAudioContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    return null;
  }
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

function playTone(frequency, duration, type, gainPeak, delay) {
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }
  const startTime = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type || "sine";
  osc.frequency.setValueAtTime(frequency, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(gainPeak || 0.08, startTime + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

function playClickSound() {
  playTone(540, 0.06, "triangle", 0.07, 0);
}

function playSelectSound() {
  playTone(620, 0.055, "sine", 0.06, 0);
  playTone(780, 0.07, "sine", 0.06, 0.045);
}

function playNotificationSound() {
  playTone(523.25, 0.12, "sine", 0.08, 0);
  playTone(659.25, 0.12, "sine", 0.08, 0.08);
  playTone(783.99, 0.22, "sine", 0.09, 0.16);
}

function initInteractiveSounds() {
  document.addEventListener("click", function (event) {
    const interactive = event.target.closest("a, button");
    if (interactive) {
      playClickSound();
    }
  });

  document.addEventListener("change", function (event) {
    if (event.target.matches("select, input[type=\"radio\"], input[type=\"date\"]")) {
      playSelectSound();
    }
  });
}
