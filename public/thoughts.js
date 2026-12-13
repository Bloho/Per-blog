const thoughts = window.thoughts ?? [];
const list = document.querySelector('.thought-list');
const article = document.querySelector('.thought-article');
const requestedThought = new URLSearchParams(location.search).get('thought');
const selectedThought = thoughts.find(thought => thought.slug === requestedThought);
let previewedSlug;
const rippleWords = [];
const reducedRippleMotion = matchMedia('(prefers-reduced-motion: reduce)');

function clearRipple() {
  list.classList.remove('has-ripple');
  for (const { word } of rippleWords) word.style.setProperty('--ripple-delay', '0ms');
}

function rippleFrom(link, x, y) {
  // Read all positions before writing styles, keeping layout work out of the animation.
  const delays = rippleWords.map(({ word, owner }) => {
    if (owner === link || reducedRippleMotion.matches) return 0;
    const bounds = word.getBoundingClientRect();
    const distance = Math.hypot(bounds.x + bounds.width / 2 - x, bounds.y + bounds.height / 2 - y);
    return Math.min(distance / 0.85, 650);
  });
  for (const candidate of list.querySelectorAll('a')) {
    candidate.classList.toggle('ripple-source', candidate === link);
  }
  rippleWords.forEach(({ word }, index) => {
    word.style.setProperty('--ripple-delay', delays[index] + 'ms');
  });
  list.classList.add('has-ripple');
}

function clearPreview() {
  clearRipple();
  if (selectedThought) return;
  previewedSlug = undefined;
  window.selectThoughtImages([], '');
}

list.addEventListener('pointerleave', clearPreview);
window.addEventListener('blur', clearPreview);

function previewThought(thought) {
  if (previewedSlug === thought.slug) return;
  previewedSlug = thought.slug;
  window.selectThoughtImages(thought.images, thought.title);
  for (const link of list.querySelectorAll('a')) {
    link.classList.toggle('is-previewed', link.dataset.slug === thought.slug);
  }
}

for (const thought of thoughts) {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.setAttribute('aria-label', thought.title);
  for (const token of thought.title.split(/(\s+)/)) {
    if (!token.trim()) {
      link.append(document.createTextNode(token));
      continue;
    }
    const word = document.createElement('span');
    word.className = 'thought-word';
    word.textContent = token;
    word.setAttribute('aria-hidden', 'true');
    link.append(word);
    rippleWords.push({ word, owner: link });
  }
  link.href = 'thoughts.html?thought=' + encodeURIComponent(thought.slug);
  link.dataset.slug = thought.slug;
  link.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') {
      previewThought(thought);
      rippleFrom(link, event.clientX, event.clientY);
    }
  });
  link.addEventListener('pointerleave', clearPreview);
  link.addEventListener('focus', () => previewThought(thought));
  link.addEventListener('blur', clearPreview);
  item.append(link);
  list.append(item);
}

if (selectedThought) {
  document.body.classList.add('thought-detail');
  document.title = selectedThought.title + ' — Ayush';
  list.hidden = true;
  article.hidden = false;
  article.querySelector('h2').textContent = selectedThought.title;
  const date = article.querySelector('.thought-date');
  const parsedDate = new Date(selectedThought.date + 'T12:00:00');
  if (!Number.isNaN(parsedDate.getTime())) {
    date.dateTime = selectedThought.date;
    date.textContent = new Intl.DateTimeFormat('en-GB', {
      day: 'numeric', month: 'short', year: '2-digit'
    }).format(parsedDate) + '’';
  }
  for (const text of selectedThought.paragraphs) {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    article.querySelector('.thought-copy').append(paragraph);
  }
  previewThought(selectedThought);
}
