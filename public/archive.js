const archiveImages = window.pageHeroImages ?? [];
const track = document.querySelector('.archive-track');
const sentinel = document.querySelector('.archive-sentinel');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let loadedCount = 0;
let loadingBatch = false;