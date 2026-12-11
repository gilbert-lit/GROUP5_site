/**
 * ============================================================================
 * MAKERERE UNIVERSITY – CoCIS (IST2108 Web Systems & Technologies)
 * Student : CHELIMO RISPER (25/U/03730/EVE | 2500703730)
 * File    : CHELIMO RISPER/script.js (External JS – Executive Notebook)
 * Purpose : 1. Sync global Dark / Light theme state with our Group 5 site
 *           2. Animate floating connected data-analytics nodes on HTML5 <canvas>
 *           3. Handle client-side submission of my business advisory memo form
 * ============================================================================
 */

'use strict';

/* ----------------------------------------------------------------------------
 * SECTION 1: ENTRY POINT ON DOMContentLoaded
 * ---------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', function () {
  initThemeSync();
  initInteractiveSounds();
  initAnalyticsGraphCanvas();
  initAdvisoryMemoForm();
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
 * SECTION 3: FLOATING DATA GRAPH NODES CANVAS BACKGROUND
 * Connects drifting analytics nodes when Euclidean distance is below 100px.
 * ---------------------------------------------------------------------------- */
function initAnalyticsGraphCanvas() {
  const canvas = document.getElementById('notebook-canvas');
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

  const NODE_COUNT = 32;
  const LINK_RADIUS = 110;
  const nodes = [];

  for (let i = 0; i < NODE_COUNT; i++) {
    nodes.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.55,
      vy: (Math.random() - 0.5) * 0.55,
      radius: Math.random() * 6 + 4,
      colour: i % 2 === 0 ? 'rgba(56, 189, 248, ' : 'rgba(244, 114, 182, '
    });
  }

  /**
   * Animation frame loop: updates node positions and renders connecting edges.
   */
  function renderGraphFrame() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < NODE_COUNT; i++) {
      const node = nodes[i];
      node.x += node.vx;
      node.y += node.vy;

      if (node.x < 0) node.x = width;
      if (node.x > width) node.x = 0;
      if (node.y < 0) node.y = height;
      if (node.y > height) node.y = 0;

      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fillStyle = node.colour + '0.45)';
      ctx.fill();

      for (let j = i + 1; j < NODE_COUNT; j++) {
        const peer = nodes[j];
        const distance = Math.hypot(node.x - peer.x, node.y - peer.y);

        if (distance < LINK_RADIUS) {
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(56, 189, 248, ' + (1 - distance / LINK_RADIUS) * 0.45 + ')';
          ctx.lineWidth = 1;
          ctx.moveTo(node.x, node.y);
          ctx.lineTo(peer.x, peer.y);
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(renderGraphFrame);
  }

  renderGraphFrame();
}

/* ----------------------------------------------------------------------------
 * SECTION 4: BUSINESS CONSULTATION & RESEARCH MEMO FORM HANDLER
 * ---------------------------------------------------------------------------- */
function initAdvisoryMemoForm() {
  const form = document.getElementById('advisory-memo-form');
  const alertBox = document.getElementById('memo-alert');

  if (!form || !alertBox) {
    return;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    const clientName = document.getElementById('memo-name').value.trim();
    const focusTopic = document.getElementById('memo-topic').value;

    alertBox.textContent = '📓 MEMO FILED: Your research request on "' + focusTopic + '", ' + clientName + ', is now logged on my desk!';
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
