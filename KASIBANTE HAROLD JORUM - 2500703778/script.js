/**
 * ============================================================================
 * MAKERERE UNIVERSITY – CoCIS (IST2108 Web Systems & Technologies)
 * Student : KASIBANTE HAROLD JORUM (25/U/03778/EVE | 2500703778)
 * File    : KASIBANTE HAROLD JORUM/script.js (External JS – Neo-Brutalist)
 * Purpose : 1. Sync global Dark / Light theme state with our Group 5 site
 *           2. Animate rotating brutalist wireframe squares on HTML5 <canvas>
 *           3. Handle client-side submission of my management dispatch form
 * ============================================================================
 */

'use strict';

/* ----------------------------------------------------------------------------
 * SECTION 1: ENTRY POINT ON DOMContentLoaded
 * ---------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', function () {
  initThemeSync();
  initInteractiveSounds();
  initBrutalistGeometryCanvas();
  initBrutalDispatchForm();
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
 * SECTION 3: KINETIC BRUTALIST WIREFRAME GEOMETRY CANVAS
 * Uses canvas translate() and rotate() transforms to animate falling squares.
 * ---------------------------------------------------------------------------- */
function initBrutalistGeometryCanvas() {
  const canvas = document.getElementById('brutalist-canvas');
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

  const BOX_COUNT = 26;
  const boxes = [];

  for (let i = 0; i < BOX_COUNT; i++) {
    boxes.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 60 + 22,
      rotation: Math.random() * Math.PI,
      rotationSpeed: (Math.random() - 0.5) * 0.024,
      vy: Math.random() * 1.5 + 0.6
    });
  }

  /**
   * Animation frame loop: advances descent & rotation and draws wireframe squares.
   */
  function renderGeometryFrame() {
    ctx.clearRect(0, 0, width, height);
    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    ctx.strokeStyle = isDark ? '#ffe600' : '#000000';
    ctx.lineWidth = 3;

    for (let i = 0; i < BOX_COUNT; i++) {
      const box = boxes[i];
      box.y += box.vy;
      box.rotation += box.rotationSpeed;

      if (box.y > height + 80) {
        box.y = -80;
        box.x = Math.random() * width;
      }

      ctx.save();
      ctx.translate(box.x, box.y);
      ctx.rotate(box.rotation);
      ctx.strokeRect(-box.size / 2, -box.size / 2, box.size, box.size);
      ctx.restore();
    }

    requestAnimationFrame(renderGeometryFrame);
  }

  renderGeometryFrame();
}

/* ----------------------------------------------------------------------------
 * SECTION 4: MANAGEMENT & EVENT DISPATCH FORM HANDLER
 * ---------------------------------------------------------------------------- */
function initBrutalDispatchForm() {
  const form = document.getElementById('brutal-event-form');
  const alertBox = document.getElementById('brutal-alert');

  if (!form || !alertBox) {
    return;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    const clientName = document.getElementById('b-name').value.trim();
    const operationTitle = document.getElementById('b-event').value.trim();

    alertBox.textContent = '⚡ OPERATION LOGGED: "' + operationTitle + '" from ' + clientName + ' is now queued for my review!';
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
