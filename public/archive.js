const archiveImages = window.pageHeroImages ?? [];
const track = document.querySelector('.archive-track');
const sentinel = document.querySelector('.archive-sentinel');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let loadedCount = 0;
let loadingBatch = false;

const batchObserver = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) appendBatch();
}, { rootMargin: '0px', threshold: 0 });

async function appendBatch() {
  if (loadingBatch || loadedCount >= archiveImages.length) return;
  loadingBatch = true;
  batchObserver.disconnect();
  const end = Math.min(loadedCount + 5, archiveImages.length);
  const fragment = document.createDocumentFragment();
  const pending = [];
  for (let index = loadedCount; index < end; index++) {
    const figure = document.createElement('figure');
    figure.className = 'archive-image';
    figure.setAttribute('aria-label', 'Image ' + (index + 1) + ' of ' + archiveImages.length);
    const image = document.createElement('img');
    image.alt = decodeURIComponent(archiveImages[index].split('/').pop()).replace(/\.[^.]+$/, '');
    image.decoding = 'async';
    image.fetchPriority = index === 0 ? 'high' : 'low';
    pending.push(new Promise(resolve => {
      image.onload = () => {
        image.width = image.naturalWidth;
        image.height = image.naturalHeight;
        figure.classList.add('is-loaded');
        resolve();
      };
      image.onerror = () => {
        figure.classList.add('is-unavailable');
        resolve();
      };
    }));
    image.src = archiveImages[index];
    figure.append(image);
    fragment.append(figure);
  }
  track.append(fragment);
  loadedCount = end;
  // Wait for this batch's dimensions before watching its bottom edge.
  await Promise.all(pending);
  loadingBatch = false;
  if (loadedCount < archiveImages.length) batchObserver.observe(sentinel);
}

if (archiveImages.length) appendBatch();
else document.querySelector('.archive-empty').hidden = false;

// The SVG is always available, including offline, failed playback and data-saving mode.
const logo = document.querySelector('.archive-logo');
const video = document.querySelector('.archive-animation');
const brand = document.querySelector('.archive-brand');
const connection = navigator.connection;
let videoFailed = false;
let checkingConnection = false;

function keepStatic() {
  brand.classList.remove('is-playing');
  video.pause();
  video.removeAttribute('src');
  video.load();
}

function constrainedConnection() {
  return reducedMotion.matches || connection?.saveData ||
    (connection?.effectiveType && connection.effectiveType !== '4g') ||
    (typeof connection?.downlink === 'number' && connection.downlink < 1.5);
}

async function canAnimate() {
  if (constrainedConnection() || !navigator.onLine) return false;
  if (location.protocol === 'file:') return true;
  if (connection?.effectiveType === '4g') return true;
  // Browsers without Network Information get a small, time-bounded SVG probe.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1000);
  const start = performance.now();
  try {
    const response = await fetch(logo.src, { cache: 'no-store', signal: controller.signal });
    if (!response.ok) return false;
    const bytes = (await response.arrayBuffer()).byteLength;
    const elapsed = Math.max(1, performance.now() - start);
    return elapsed < 500 && bytes * 8 / elapsed / 1000 >= 1;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

async function upgradeLogo() {
  if (constrainedConnection()) {
    keepStatic();
    return;
  }
  if (checkingConnection || videoFailed || video.hasAttribute('src')) return;
  checkingConnection = true;
  const allowed = await canAnimate();
  checkingConnection = false;
  if (!allowed || constrainedConnection()) return;
  video.muted = true;
  video.src = 'utilities/Bloho_North_Archives.mp4';
  try {
    await video.play();
  } catch {
    keepStatic();
  }
}
video.addEventListener('playing', () => brand.classList.add('is-playing'));
video.addEventListener('error', () => { videoFailed = true; keepStatic(); });
connection?.addEventListener('change', upgradeLogo);
reducedMotion.addEventListener('change', upgradeLogo);
if (logo.complete && logo.naturalWidth) requestAnimationFrame(upgradeLogo);
else logo.addEventListener('load', () => requestAnimationFrame(upgradeLogo), { once: true });
