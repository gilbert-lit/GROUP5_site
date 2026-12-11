/**
 * ============================================================================
 * MAKERERE UNIVERSITY – CoCIS (IST2108 Web Systems & Technologies)
 * Student : BIRUNGI RUTH AKAO (25/U/03715/PS | 2500703715)
 * File    : BIRUNGI RUTH/script.js (External JavaScript – Cyber Terminal)
 * Purpose : 1. Sync global Dark / Light theme state with our Group 5 site
 *           2. Render an animated Matrix digital rain HTML5 <canvas>
 *           3. Process client-side form submission for task dispatch
 * ============================================================================
 */

'use strict';

/* ----------------------------------------------------------------------------
 * SECTION 1: INITIALIZATION ON DOM READY
 * ---------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', function () {
  initThemeSync();
  initInteractiveSounds();
  initMatrixRainCanvas();
  initTerminalFormHandler();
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
 * SECTION 3: ANIMATED MATRIX RAIN CANVAS BACKGROUND
 * Draws cascading monospace characters across columns of the viewport.
 * ---------------------------------------------------------------------------- */
function initMatrixRainCanvas() {
  const canvas = document.getElementById('matrix-canvas');
  if (!canvas) {
    return;
  }

  const ctx = canvas.getContext('2d');
  const CHARACTERS = '01ABCDEFGHIJKLMNOPQRSTUVWXYZアイウエオカキクケコサシスセソタチツテト';
  const FONT_SIZE = 15;

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);
  let columns = Math.floor(width / FONT_SIZE);
  let drops = Array(columns).fill(1);

  window.addEventListener('resize', function () {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    columns = Math.floor(width / FONT_SIZE);
    drops = Array(columns).fill(1);
  });

  /**
   * Renders one step of the falling digital rain effect.
   */
  function drawMatrixFrame() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    ctx.fillStyle = isLight ? 'rgba(246, 248, 250, 0.14)' : 'rgba(13, 17, 23, 0.08)';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = isLight ? '#1a7f37' : '#39d353';
    ctx.font = FONT_SIZE + 'px monospace';

    for (let i = 0; i < drops.length; i++) {
      const randomChar = CHARACTERS.charAt(Math.floor(Math.random() * CHARACTERS.length));
      ctx.fillText(randomChar, i * FONT_SIZE, drops[i] * FONT_SIZE);

      if (drops[i] * FONT_SIZE > height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i]++;
    }
  }

  setInterval(drawMatrixFrame, 35);
}

/* ----------------------------------------------------------------------------
 * SECTION 4: INTERACTIVE TERMINAL FORM DISPATCH HANDLER
 * ---------------------------------------------------------------------------- */
function initTerminalFormHandler() {
  const form = document.getElementById('terminal-form');
  const alertBox = document.getElementById('term-alert');

  if (!form || !alertBox) {
    return;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    const callerName = document.getElementById('caller-name').value.trim();
    const taskDetails = document.getElementById('task-input').value.trim();

    alertBox.textContent = '[SUCCESS] Task from ' + callerName + ' ("' + taskDetails + '") has been logged to my leader backlog.';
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
