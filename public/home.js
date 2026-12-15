const clock = document.querySelector('.location time');
const formatTime = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true
});

function updateClock() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = `${formatTime.format(now).toUpperCase()} IST`;
}

updateClock();
setInterval(updateClock, 1000);

let images = window.pageHeroImages ?? [];
const hero = document.querySelector('.hero-image');
const [previous, next] = document.querySelectorAll('.controls button');
const cache = new Map();
const failed = new Set();
let index = 0;
let direction = 1;
let lastNavigation = 0;
let navigationInterval = Infinity;
let loading = false;
let navigationTimer;
let previewReveal;

function wrap(value) {
  return (value + images.length) % images.length;
}

function displaySelected() {
  const image = cache.get(images[index]);
  if (!image) return;
  if (!hero.hidden && hero.src === image.src) return;
  const revealPreview = hero.hidden && document.body.matches('.thoughts-page:not(.thought-detail)');
  hero.style.setProperty("--image-ratio", image.naturalWidth / image.naturalHeight);
  hero.src = image.src;
  hero.hidden = false;
  if (revealPreview && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    previewReveal?.cancel();
    previewReveal = hero.animate([
      { opacity: 0, clipPath: 'circle(0% at 50% 50%)' },
      { opacity: 1, clipPath: 'circle(75% at 50% 50%)' }
    ], {
      duration: 600,
      delay: 60,
      easing: 'cubic-bezier(.22, 1, .36, 1)',
      fill: 'backwards'
    });
  }
  const status = document.querySelector('.gallery-status');
  if (status) status.hidden = true;
}

function trimCache() {
  // Keep a small decoded working set, including the current selection.
  for (const key of cache.keys()) {
    if (cache.size <= 5) break;
    if (key !== images[index]) cache.delete(key);
  }
}

async function loadImages() {
  if (loading || !images.length) return;
  loading = true;
  try {
    while (true) {
      const connection = navigator.connection;
      const constrained = connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? '');
      const activelyShuffling = performance.now() - lastNavigation < 1000 && navigationInterval < 250;
      const ahead = constrained ? 0 : activelyShuffling ? 2 : 1;
      if (!images.length) break;
      const candidates = Array.from({ length: ahead + 1 }, (_, step) => images[wrap(index + step * direction)]);
      const target = candidates.find(key => !cache.has(key) && !failed.has(key));
      if (target === undefined) break;

      // One request at a time. Recompute the queue after every load so
      // rapid clicks never build a backlog of obsolete selections.
      const image = new Image();
      image.decoding = 'async';
      image.fetchPriority = target === images[index] ? 'high' : 'low';
      try {
        await new Promise((resolve, reject) => {
          image.onload = resolve;
          image.onerror = reject;
          image.src = target;
        });
        await image.decode();
        cache.set(target, image);
        trimCache();
        displaySelected();
      } catch {
        failed.add(target);
        if (target === images[index]) {
          const status = document.querySelector('.gallery-status');
          if (status) {
            status.hidden = false;
            status.textContent = 'Image unavailable';
          }
        }
      }
    }
  } finally {
    loading = false;
  }
}

function showImage(offset) {
  if (!images.length) return;
  const now = performance.now();
  navigationInterval = now - lastNavigation;
  lastNavigation = now;
  direction = offset;
  index = wrap(index + offset);
  displaySelected();
  clearTimeout(navigationTimer);
  // Coalesce fast input while keeping already-cached navigation immediate.
  navigationTimer = setTimeout(loadImages, navigationInterval < 250 ? 60 : 0);
}

if (images.length) {
  loadImages();
  setupHeroScroll();
}

previous.disabled = next.disabled = images.length < 2;
previous.addEventListener('click', () => showImage(-1));
next.addEventListener('click', () => showImage(1));

window.selectThoughtImages = function (sources, title) {
  images = sources;
  index = 0;
  direction = 1;
  navigationInterval = Infinity;
  clearTimeout(navigationTimer);
  hero.hidden = true;
  previewReveal?.cancel();
  hero.alt = title;
  hero.closest('.hero').hidden = sources.length === 0;
  const status = document.querySelector('.gallery-status');
  status.hidden = false;
  status.textContent = sources.length ? 'Loading image…' : 'No images yet';
  previous.disabled = next.disabled = sources.length < 2;
  displaySelected();
  navigationTimer = setTimeout(loadImages, 90);
};

function setupHeroScroll() {
  const scene = document.querySelector('#home');
  const stage = scene.querySelector('main');
  const desktop = matchMedia('(min-width: 701px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = null;

  function render() {
    frame = null;
    if (!desktop.matches) return;

    const bounds = scene.getBoundingClientRect();
    const distance = bounds.height - stage.offsetHeight;
    const progress = Math.max(0, Math.min(1, -bounds.top / distance));
    const eased = progress * progress * (3 - 2 * progress);
    stage.style.setProperty('--hero-progress', reducedMotion.matches ? Math.round(progress) : eased);
  }

  function requestRender() {
    if (frame === null) frame = requestAnimationFrame(render);
  }

  scene.classList.add('has-hero');
  render();
  window.addEventListener('scroll', requestRender, { passive: true });
  window.addEventListener('resize', requestRender);
  window.addEventListener('pageshow', requestRender);
  reducedMotion.addEventListener('change', requestRender);
}
