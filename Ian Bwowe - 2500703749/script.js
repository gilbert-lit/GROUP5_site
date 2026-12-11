/**
 * ============================================================================
 * MAKERERE UNIVERSITY – CoCIS (IST2108 Web Systems & Technologies)
 * Student : BWOWE IAN (25/U/03749/PS | 2500703749)
 * File    : Ian Bwowe/script.js (External JS – Stadium Athletic Pitch)
 * Purpose : 1. Sync global Dark / Light theme state with our Group 5 site
 *           2. Animate rising gold stadium sparks on an HTML5 <canvas>
 *           3. Process client-side training & coding connect form submissions
 * ============================================================================
 */

'use strict';

/* ----------------------------------------------------------------------------
 * SECTION 1: ENTRY POINT ON DOMContentLoaded
 * ---------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', function () {
  initThemeSync();
  initInteractiveSounds();
  initStadiumSparksCanvas();
  initStadiumFormHandler();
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
 * SECTION 3: RISING GOLD STADIUM SPARKS CANVAS BACKGROUND
 * Renders upward-drifting glowing gold embers across the turf backdrop.
 * ---------------------------------------------------------------------------- */
function initStadiumSparksCanvas() {
  const canvas = document.getElementById('athletic-canvas');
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

  const SPARK_COUNT = 42;
  const sparks = [];

  for (let i = 0; i < SPARK_COUNT; i++) {
    sparks.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.2) * 2,
      vy: -(Math.random() * 2 + 1),
      radius: Math.random() * 3 + 1.2,
      alpha: Math.random() * 0.7 + 0.3
    });
  }

  /**
   * Animation frame loop: moves sparks upward and recycles them at the bottom.
   */
  function renderSparksFrame() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < SPARK_COUNT; i++) {
      const spark = sparks[i];
      spark.x += spark.vx;
      spark.y += spark.vy;

      if (spark.y < -10) {
        spark.y = height + 10;
        spark.x = Math.random() * width;
      }
      if (spark.x > width) {
        spark.x = 0;
      }

      ctx.beginPath();
      ctx.arc(spark.x, spark.y, spark.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(242, 183, 5, ' + spark.alpha + ')';
      ctx.fill();
    }

    requestAnimationFrame(renderSparksFrame);
  }

  renderSparksFrame();
}

/* ----------------------------------------------------------------------------
 * SECTION 4: ATHLETIC & CODE CONNECT FORM HANDLER
 * ---------------------------------------------------------------------------- */
function initStadiumFormHandler() {
  const form = document.getElementById('stadium-session-form');
  const alertBox = document.getElementById('stadium-alert');

  if (!form || !alertBox) {
    return;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    const athleteName = document.getElementById('ath-name').value.trim();
    const trackType = document.getElementById('ath-type').value;

    alertBox.textContent = '🏉 MATCH READY: Session "' + trackType + '" booked for ' + athleteName + '! I have received your request.';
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
