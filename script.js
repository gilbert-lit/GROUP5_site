/**
 * ============================================================================
 * MAKERERE UNIVERSITY – CoCIS (IST2108 Web Systems & Technologies)
 * File    : script.js (External JavaScript for Group 5 Home Portal)
 * Authors : Group 5 (Ruth, Joel, Marjo, Harold, Ian, Risper)
 * Purpose : 1. Manage global Dark / Light theme state across our Group 5 site
 *           2. Animate an interactive HTML5 <canvas> constellation background
 *           3. Handle client-side validation & feedback for our contact form
 * ============================================================================
 */

'use strict';

/* ----------------------------------------------------------------------------
 * SECTION 1: APPLICATION ENTRY POINT
 * Wait until the HTML DOM is fully parsed before querying elements.
 * ---------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', function () {
  initGlobalThemeToggle();
  initInteractiveSounds();
  initConstellationCanvas();
  initContactFormHandler();
});

/* ----------------------------------------------------------------------------
 * SECTION 2: GLOBAL DARK / LIGHT THEME SYNCHRONIZATION
 * Persists our chosen theme in localStorage and syncs across iframes/pages.
 * ---------------------------------------------------------------------------- */
function initGlobalThemeToggle() {
  const STORAGE_KEY = 'group5-theme';
  const toggleBtn = document.getElementById('theme-toggle');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (toggleBtn) {
      toggleBtn.textContent = theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode';
    }
  }

  const savedTheme = localStorage.getItem(STORAGE_KEY) || 'light';
  applyTheme(savedTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const nextTheme = current === 'dark' ? 'light' : 'dark';
      localStorage.setItem(STORAGE_KEY, nextTheme);
      applyTheme(nextTheme);

      // Sync same-origin preview iframe if present on the home portal
      const previewFrame = document.querySelector('iframe[name="member-preview-frame"]');
      if (previewFrame && previewFrame.contentDocument) {
        previewFrame.contentDocument.documentElement.setAttribute('data-theme', nextTheme);
        const childBtn = previewFrame.contentDocument.getElementById('theme-toggle');
        if (childBtn) {
          childBtn.textContent = nextTheme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode';
        }
      }
    });
  }

  window.addEventListener('storage', function (event) {
    if (event.key === STORAGE_KEY && event.newValue) {
      applyTheme(event.newValue);
    }
  });
}

/* ----------------------------------------------------------------------------
 * SECTION 3: ANIMATED HTML5 CANVAS CONSTELLATION BACKGROUND
 * Creates 70 floating nodes connected by proximity lines via requestAnimationFrame.
 * ---------------------------------------------------------------------------- */
function initConstellationCanvas() {
  const canvas = document.getElementById('bg-canvas');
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

  const PARTICLE_COUNT = 70;
  const LINK_DISTANCE = 120;
  const particles = [];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    let colourPrefix = 'rgba(6, 182, 212, ';
    if (i % 3 === 0) {
      colourPrefix = 'rgba(99, 102, 241, ';
    } else if (i % 3 === 1) {
      colourPrefix = 'rgba(236, 72, 153, ';
    }

    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.85,
      vy: (Math.random() - 0.5) * 0.85,
      radius: Math.random() * 2 + 1,
      colour: colourPrefix
    });
  }

  /**
   * Animation frame loop: updates positions, draws nodes, and connects neighbours.
   */
  function renderFrame() {
    ctx.clearRect(0, 0, width, height);
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const dotAlpha = isLight ? '0.55)' : '0.75)';
    const lineScale = isLight ? 0.22 : 0.28;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.colour + dotAlpha;
      ctx.fill();

      for (let j = i + 1; j < PARTICLE_COUNT; j++) {
        const p2 = particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < LINK_DISTANCE) {
          const opacity = (1 - distance / LINK_DISTANCE) * lineScale;
          ctx.beginPath();
          ctx.strokeStyle = p.colour + opacity + ')';
          ctx.lineWidth = 0.85;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(renderFrame);
  }

  renderFrame();
}

/* ----------------------------------------------------------------------------
 * SECTION 4: INTERACTIVE CONTACT FORM SUBMISSION HANDLER
 * Intercepts form submission, reads user values, displays feedback, and resets.
 * ---------------------------------------------------------------------------- */
function initContactFormHandler() {
  const form = document.getElementById('contact-form');
  if (!form) {
    return;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    const senderName = document.getElementById('sender-name').value.trim();
    const recipient = document.getElementById('recipient-member').value;

    playNotificationSound();
    showToastMessage('Thank you, ' + senderName + '! We have recorded your message for ' + recipient + '.');
    form.reset();
  });
}

/**
 * Displays a temporary confirmation toast banner at the bottom-right corner.
 * @param {string} message - Confirmation text to display to the user.
 */
function showToastMessage(message) {
  const toast = document.getElementById('toast');
  if (!toast) {
    return;
  }

  toast.textContent = message;
  toast.style.display = 'block';

  setTimeout(function () {
    toast.style.display = 'none';
  }, 4000);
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
