/**
 * ============================================================================
 * MAKERERE UNIVERSITY – CoCIS (IST2108 Web Systems & Technologies)
 * Student : KATUSIIME JOEL GILBERT (25/U/03786/EVE | 2500703786)
 * File    : KATUSIIME JOEL GILBERT/script.js (External JS – Neon Studio)
 * Purpose : 1. Sync global Dark / Light theme state with our Group 5 site
 *           2. Render a vivid animated Neon Studio HTML5 <canvas> (rotating
 *              camera aperture rings, laser bokeh flares & light streaks)
 *           3. Handle client-side submission of my photography/tech form
 * ============================================================================
 */

'use strict';

/* ----------------------------------------------------------------------------
 * SECTION 1: ENTRY POINT ON DOMContentLoaded
 * ---------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', function () {
  initThemeSync();
  initInteractiveSounds();
  initVividStudioCanvas();
  initBookingFormHandler();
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
 * SECTION 3: VIVID NEON STUDIO CANVAS ANIMATION
 * Combines bright glowing bokeh orbs, rotating camera-aperture hexagons, and
 * fast neon laser light streaks for an energetic photography studio backdrop.
 * ---------------------------------------------------------------------------- */
function initVividStudioCanvas() {
  const canvas = document.getElementById('studio-canvas');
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

  const PALETTE = [
    'rgba(255, 60, 172, ',  // Neon Pink
    'rgba(0, 245, 212, ',   // Electric Cyan
    'rgba(168, 85, 247, ',  // Vivid Purple
    'rgba(56, 189, 248, '   // Sky Laser Blue
  ];

  // 1. Vivid Floating Neon Bokeh Orbs
  const bokehOrbs = [];
  for (let i = 0; i < 42; i++) {
    bokehOrbs.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 48 + 18,
      vx: (Math.random() - 0.5) * 1.15,
      vy: (Math.random() - 0.5) * 1.15,
      colour: PALETTE[i % PALETTE.length],
      alpha: Math.random() * 0.32 + 0.16,
      pulsePhase: Math.random() * Math.PI * 2
    });
  }

  // 2. Rotating Camera Aperture Rings
  const apertures = [];
  for (let i = 0; i < 14; i++) {
    apertures.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 34 + 18,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.025,
      vx: (Math.random() - 0.5) * 0.9,
      vy: -(Math.random() * 0.9 + 0.35),
      colour: PALETTE[i % PALETTE.length]
    });
  }

  // 3. Fast Neon Light Streaks
  const streaks = [];
  for (let i = 0; i < 20; i++) {
    streaks.push({
      x: Math.random() * width,
      y: Math.random() * height,
      len: Math.random() * 90 + 45,
      speed: Math.random() * 3.2 + 1.6,
      colour: PALETTE[i % PALETTE.length]
    });
  }

  /**
   * Draws a 6-blade camera aperture ring centred at (x, y).
   */
  function drawApertureHexagon(x, y, radius, angle, strokeColour) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = strokeColour;
    ctx.lineWidth = 1.8;

    ctx.beginPath();
    for (let side = 0; side < 6; side++) {
      const theta = (side * Math.PI) / 3;
      const px = Math.cos(theta) * radius;
      const py = Math.sin(theta) * radius;
      if (side === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Renders one vivid animation frame across all three studio visual layers.
   */
  function renderStudioFrame() {
    ctx.clearRect(0, 0, width, height);
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const intensity = isLight ? 0.72 : 1.0;

    // Layer A: Pulsing Vivid Neon Bokeh Orbs
    for (let i = 0; i < bokehOrbs.length; i++) {
      const orb = bokehOrbs[i];
      orb.x += orb.vx;
      orb.y += orb.vy;
      orb.pulsePhase += 0.03;

      if (orb.x < -orb.radius) orb.x = width + orb.radius;
      if (orb.x > width + orb.radius) orb.x = -orb.radius;
      if (orb.y < -orb.radius) orb.y = height + orb.radius;
      if (orb.y > height + orb.radius) orb.y = -orb.radius;

      const dynamicAlpha = (orb.alpha + Math.sin(orb.pulsePhase) * 0.08) * intensity;
      const gradient = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.radius);
      gradient.addColorStop(0, orb.colour + Math.max(0.08, dynamicAlpha) + ')');
      gradient.addColorStop(0.6, orb.colour + (dynamicAlpha * 0.45) + ')');
      gradient.addColorStop(1, orb.colour + '0)');

      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
    }

    // Layer B: Rising Rotating Camera Aperture Rings
    for (let i = 0; i < apertures.length; i++) {
      const ap = apertures[i];
      ap.x += ap.vx;
      ap.y += ap.vy;
      ap.angle += ap.spin;

      if (ap.y < -60) {
        ap.y = height + 60;
        ap.x = Math.random() * width;
      }
      if (ap.x < -60) ap.x = width + 60;
      if (ap.x > width + 60) ap.x = -60;

      drawApertureHexagon(ap.x, ap.y, ap.size, ap.angle, ap.colour + (0.55 * intensity) + ')');
    }

    // Layer C: Sweeping Neon Light Streaks
    for (let i = 0; i < streaks.length; i++) {
      const st = streaks[i];
      st.x += st.speed;
      st.y += st.speed * 0.25;

      if (st.x > width + st.len || st.y > height + st.len) {
        st.x = -st.len;
        st.y = Math.random() * height;
      }

      const lineGrad = ctx.createLinearGradient(st.x, st.y, st.x + st.len, st.y + st.len * 0.25);
      lineGrad.addColorStop(0, st.colour + '0)');
      lineGrad.addColorStop(0.5, st.colour + (0.55 * intensity) + ')');
      lineGrad.addColorStop(1, st.colour + '0)');

      ctx.beginPath();
      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 2;
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x + st.len, st.y + st.len * 0.25);
      ctx.stroke();
    }

    requestAnimationFrame(renderStudioFrame);
  }

  renderStudioFrame();
}

/* ----------------------------------------------------------------------------
 * SECTION 4: INTERACTIVE BOOKING & CONSULTATION FORM HANDLER
 * ---------------------------------------------------------------------------- */
function initBookingFormHandler() {
  const form = document.getElementById('studio-booking-form');
  const alertBox = document.getElementById('studio-alert');

  if (!form || !alertBox) {
    return;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    const clientName = document.getElementById('client-name').value.trim();
    const serviceType = document.getElementById('service-type').value;

    alertBox.textContent = '📸 Booking confirmed for ' + clientName + '! I have received your ' + serviceType + ' request and will respond shortly.';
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
