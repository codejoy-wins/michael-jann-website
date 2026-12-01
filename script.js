const viewer = document.querySelector('#viewer');
const embed = document.querySelector('#embed');
const shelf = document.querySelector('#reel-shelf');
const shelfTools = document.querySelector('.shelf-tools');
const shelfButtons = shelfTools.querySelectorAll('button');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');

function player(url, title) {
  const frame = document.createElement('iframe');
  frame.src = url;
  frame.title = title;
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  return frame;
}

// One listener on the shelf works for both the original and updated cards.
shelf.addEventListener('click', event => {
  const card = event.target.closest('a.card');

  if (
    !card ||
    !viewer.showModal ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey
  ) return;

  event.preventDefault();

  const title = card.querySelector('span').textContent;
  const caption = card.dataset.caption || '';
  const details = viewer.querySelector('details');

  document.querySelector('#reel-title').textContent = title;
  document.querySelector('#caption').textContent = caption;
  document.querySelector('#direct').href = card.href;

  details.open = false;
  details.hidden = !caption.trim();

  embed.replaceChildren(player(card.href + 'embed/', title + ' on Instagram'));
  viewer.showModal();
});

document.querySelector('#close').addEventListener('click', () => viewer.close());

viewer.addEventListener('close', () => embed.replaceChildren());

viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});

// Load the Bug Therapy video when someone clicks its poster.
document.querySelector('#film-player').addEventListener('click', event => {
  if (
    location.protocol === 'file:' ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey
  ) return;

  event.preventDefault();

  const frame = player(
    'https://www.youtube-nocookie.com/embed/U6n7aMfxKec?autoplay=1',
    'Bug Therapy'
  );

  event.currentTarget.replaceWith(frame);
  frame.focus();
});

// Tilt Michael's portrait slightly as the mouse moves across it.
const photo = document.querySelector('.field-photo');

photo.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || !motion.matches) return;

  const bounds = photo.getBoundingClientRect();
  const tilt = ((event.clientX - bounds.left) / bounds.width) * 6 - 3;
  photo.style.setProperty('--tilt', tilt + 'deg');
});

photo.addEventListener('pointerleave', () => {
  photo.style.removeProperty('--tilt');
});

// Move through the reel shelf one visible shelf-width at a time.
function syncShelf() {
  const max = shelf.scrollWidth - shelf.clientWidth;
  shelfTools.hidden = max < 2;
  shelfButtons[0].disabled = shelf.scrollLeft < 2;
  shelfButtons[1].disabled = shelf.scrollLeft >= max - 2;
}

shelfButtons.forEach(button => {
  button.addEventListener('click', () => {
    shelf.scrollBy({
      left: Number(button.dataset.step) * shelf.clientWidth,
      behavior: motion.matches ? 'smooth' : 'instant'
    });
  });
});

shelf.addEventListener('scroll', syncShelf, { passive: true });
window.addEventListener('resize', syncShelf);
syncShelf();

// Reveal section headings as they come into view.
if ('IntersectionObserver' in window && motion.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(entry => {
      entry.target.classList.add('marked');
      observer.unobserve(entry.target);
    });
  }, { threshold: .15 });

  document.querySelectorAll('main h2').forEach(el => observer.observe(el));
}

// Keep the hand-written titles for reels already featured in the HTML.
const originalTitles = new Map(
  Array.from(shelf.querySelectorAll('a.card'), card => [
    new URL(card.href).pathname.replace(/\/$/, ''),
    card.querySelector('span').textContent
  ])
);

async function prepareReelCard(reel, index) {
  const url = new URL(reel.url);
  const thumbnail = new URL(reel.thumbnail);
  const path = url.pathname.replace(/\/$/, '');

  if (
    url.protocol !== 'https:' ||
    !['instagram.com', 'www.instagram.com'].includes(url.hostname) ||
    !/^\/reel\/[A-Za-z0-9_-]+$/.test(path) ||
    thumbnail.protocol !== 'https:' ||
    typeof reel.caption !== 'string'
  ) {
    throw new Error('Incomplete reel data.');
  }

  const caption = reel.caption.trim();
  const firstLine = caption.split(/\r?\n/, 1)[0];
  const shortTitle = firstLine.length > 75
    ? firstLine.slice(0, 72).trimEnd() + '…'
    : firstLine;

  const card = document.createElement('a');
  card.className = 'card';
  card.href = 'https://www.instagram.com' + path + '/';
  card.dataset.caption = caption;

  const label = document.createElement('span');
  label.textContent = originalTitles.get(path) || shortTitle || `Reel ${index + 1}`;

  const image = new Image();
  image.alt = '';
  image.src = thumbnail.href;
  await image.decode();

  card.append(image, label);
  return card;
}

async function refreshReelShelf() {
  if (location.protocol === 'file:') return;

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch('/.netlify/functions/instagram-reels', {
      headers: { Accept: 'application/json' },
      signal: controller.signal
    });

    if (!response.ok) return;

    const feed = await response.json();
    if (feed?.ready !== true || !Array.isArray(feed.reels) || !feed.reels.length) {
      return;
    }

    const cards = await Promise.all(feed.reels.slice(0, 10).map(prepareReelCard));

    // If loading took too long or someone is using the shelf, keep this visit stable.
    if (
      controller.signal.aborted ||
      viewer.open ||
      shelf.contains(document.activeElement) ||
      shelf.scrollLeft > 1
    ) return;

    // This is the only point where the original cards are replaced.
    shelf.replaceChildren(...cards);
    syncShelf();
  } catch {
    // The hardcoded cards are already on screen and remain fully interactive.
  } finally {
    window.clearTimeout(timeout);
  }
}

refreshReelShelf();