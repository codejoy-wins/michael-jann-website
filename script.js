const viewer = document.querySelector('#viewer');
const embed = document.querySelector('#embed');

function player(url, title) {
  const frame = document.createElement('iframe');
  frame.src = url;
  frame.title = title;
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  return frame;
}

// Open a reel with its caption and a direct link to Instagram.
document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('click', event => {
    if (
      !viewer.showModal ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    ) return;

    event.preventDefault();

    const title = card.querySelector('span').textContent;
    document.querySelector('#reel-title').textContent = title;
    document.querySelector('#caption').textContent = card.dataset.caption;
    document.querySelector('#direct').href = card.href;
    viewer.querySelector('details').open = false;

    embed.replaceChildren(player(card.href + 'embed/', title + ' on Instagram'));
    viewer.showModal();
  });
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
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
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
const shelf = document.querySelector('#reel-shelf');
const shelfTools = document.querySelector('.shelf-tools');
const shelfButtons = shelfTools.querySelectorAll('button');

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