// Entry point: paints the loading veil, dynamically loads the scene shell,
// holds the hero composition until the first paint, then lifts the veil.

const body = document.body;
const loaderBar = document.getElementById('loader-bar');
const loaderLabel = document.getElementById('loader-label');
const loaderPercent = document.getElementById('loader-percent');
const loadingEl = document.getElementById('loading');
const fatalEl = document.getElementById('fatal');
const fatalMessageEl = document.getElementById('fatal-message');
const canvas = document.getElementById('scene');

const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
const nextPaint = () =>
  new Promise((resolve) => {
    window.requestAnimationFrame(() => window.setTimeout(resolve, 0));
  });

let lastPercent = 0;
function setLoader(percent, label) {
  const p = Math.max(lastPercent, Math.min(100, Math.round(Number(percent) || 0)));
  lastPercent = p;
  if (loaderBar) loaderBar.style.width = `${p}%`;
  if (loaderPercent) loaderPercent.textContent = `${p}%`;
  if (loaderLabel && label) loaderLabel.textContent = label;
}

function showFatal(error) {
  console.error('[Aurelia] fatal startup error', error);
  const message = error && error.message ? error.message : String(error || 'Unknown error');
  body.classList.remove('is-loading');
  body.classList.add('loaded');
  if (loadingEl) loadingEl.style.display = 'none';
  if (fatalMessageEl) {
    fatalMessageEl.textContent = `${message} Check that WebGL 2 is enabled in this browser, then reload the page.`;
  }
  if (fatalEl) fatalEl.hidden = false;
  window.__aurelia = {
    ready: true,
    error: message,
    getDebugState: () => ({ ready: true, error: message }),
  };
}

async function boot() {
  setLoader(6, 'Charting the sky');
  await nextPaint();

  // Give the bundled local fonts a brief chance to decode so canvas labels use them.
  try {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([document.fonts.ready.catch(() => {}), wait(650)]);
    }
  } catch {
    /* fall back to system fonts */
  }

  setLoader(16, 'Charting the sky');
  await nextPaint();

  // Dynamic import keeps the veil interactive while the scene modules are fetched.
  const { createApp } = await import('./app.js');
  setLoader(24, 'Charting the sky');
  await nextPaint();

  const buildStartedAt = performance.now();
  const app = createApp({
    canvas,
    onProgress: (percent, label) => setLoader(percent, label),
  });

  setLoader(96, 'Opening the skies');
  await nextPaint();

  // Let the loader breathe for a beat without making startup feel sluggish.
  const buildElapsed = performance.now() - buildStartedAt;
  if (buildElapsed < 750) await wait(750 - buildElapsed);

  setLoader(100, 'Welcome to Aurelia');
  await nextPaint();

  // The app loop has rendered a few held frames behind the veil; begin the sim
  // exactly as the hero composition is revealed.
  window.__aurelia = app;
  app.startSimulation();
  body.classList.remove('is-loading');
  body.classList.add('loaded');
  if (loadingEl) loadingEl.setAttribute('aria-hidden', 'true');
  if (fatalEl) fatalEl.hidden = true;

  // Wait for the veil fade and staggered HUD reveal before announcing readiness,
  // so automated captures and screen readers both see the settled interface.
  window.setTimeout(() => {
    app.markReady();
  }, 1400);
}

boot().catch(showFatal);
