const archiveImages = window.pageHeroImages ?? [];
const track = document.querySelector('.archive-track');
const sentinel = document.querySelector('.archive-sentinel');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let loadedCount = 0; 
let loadingBatch = false;

const batchObserver = new IntersectionObserver((entries) => {
    if (entries.some(entry => entry.isIntersecting)) appendBatch();
},{ rootMargin: '0px', threshold: 0 });