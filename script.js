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
document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('click', event => {
    if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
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
viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
document.querySelector('#film-player').addEventListener('click', event => {
  if (location.protocol === 'file:' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const frame = player('https://www.youtube-nocookie.com/embed/U6n7aMfxKec?autoplay=1', 'Bug Therapy');
  event.currentTarget.replaceWith(frame);
  frame.focus();
});

// Netlify inserts this field when its form handler is active during deployment.
const inquiry = document.querySelector('#inquiry');
if (inquiry.querySelector('input[name="form-name"]')) {
  inquiry.hidden = false;
  document.querySelectorAll('a[href*="#block-3d1a8d2d1b5dfa56337a"]').forEach(link => {
    link.href = '#inquiry';
  });
}

// A pencil specimen of Citronella, with the same pose available without motion.
const specimen = document.querySelector('.specimen');
const canvas = specimen.querySelector('canvas');
const pencil = canvas.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
function drawMosquito(beat = 0) {
  if (!pencil) return;
  pencil.clearRect(0, 0, canvas.width, canvas.height);
  pencil.save();
  pencil.translate(143, 85);
  pencil.rotate(-0.24);
  pencil.strokeStyle = '#354c3b';
  pencil.fillStyle = '#354c3b';
  pencil.lineWidth = 2;
  pencil.lineCap = 'round';
  function stroke(path) { pencil.stroke(new Path2D(path)); }
  for (const side of [-1, 1]) {
    pencil.save();
    pencil.scale(1, side);
    pencil.rotate(beat * 0.075);
    stroke('M4 2 Q-63 13 -84 48 Q-87 60 -71 54 Q-22 37 4 2 Z');
    stroke('M0 4 Q-48 33 -77 50 M-24 22 L-52 27 M-36 31 L-64 37');
    pencil.restore();
    pencil.save();
    pencil.scale(1, side);
    stroke('M6 2 L24 24 L56 36 L66 47 M0 2 L-3 29 L20 58 L37 65 M-3 4 L-25 33 L-14 63 L-26 76');
    pencil.restore();
  }
  pencil.fill(new Path2D('M4 -4 Q-25 -4 -58 9 Q-66 14 -47 12 Q-18 9 4 3 Z'));
  for (const x of [-42,-32,-22,-12]) {
    pencil.strokeStyle = '#e1e3cb';
    stroke('M'+x+' '+(-x*.18-2)+' l2 5');
  }
  pencil.strokeStyle = '#354c3b';
  pencil.beginPath(); pencil.ellipse(3,0,12,7,0,0,2*Math.PI); pencil.fill();
  pencil.beginPath(); pencil.arc(18,-2,5,0,2*Math.PI); pencil.fill();
  stroke('M22 -3 L65 -10 M18 -5 Q22 -20 38 -27 M21 -4 Q32 -14 46 -17');
  pencil.restore();
}
drawMosquito();
let flight = 0;
function flutter() {
  cancelAnimationFrame(flight);
  if (!motion.matches) return;
  const start = performance.now();
  function frame(now) {
    const t = (now - start) / 1000;
    if (t < .8 && motion.matches) {
      drawMosquito(Math.sin(t * 42) * (1 - t / .8));
      flight = requestAnimationFrame(frame);
    } else drawMosquito();
  }
  flight = requestAnimationFrame(frame);
}
specimen.addEventListener('pointerenter', flutter);
specimen.addEventListener('focus', flutter);

const photo = document.querySelector('.field-photo');
photo.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || !motion.matches) return;
  const bounds = photo.getBoundingClientRect();
  photo.style.setProperty('--tilt', ((event.clientX-bounds.left)/bounds.width*6-3)+'deg');
});
photo.addEventListener('pointerleave', () => photo.style.removeProperty('--tilt'));

const take = document.querySelector('#change-scene');
const direction = document.querySelector('#direction');
const takes = [
  [
    "EXT. USED CAR LOT — DAY",
    "The car Dan just bought rolls past him in flames. The salesman quietly takes the five-star review card out of Dan’s hand."
  ],
  [
    "INT. KITCHEN — MORNING",
    "Dan’s daughter rushes in with a first-aid kit. Dan holds up his uncut hand, then points to the beet juice on the cutting board."
  ],
  [
    "INT. WEDDING RECEPTION — NIGHT",
    "Dan’s mother asks how he’s holding up. Across the room, his ex and his brother share their first dance. Dan has twisted his cloth napkin into a knot."
  ],
  
];
let takeIndex = 0;
document.querySelector('.script-page .slug').textContent = takes[takeIndex][0];
direction.textContent = takes[takeIndex][1];
take.hidden = false;
take.addEventListener('click', () => {
  takeIndex = (takeIndex + 1) % takes.length;
  const [heading, action] = takes[takeIndex];
  document.querySelector('.script-page .slug').textContent = heading;
  direction.textContent = action;
  if (motion.matches && direction.animate) direction.animate(
    [{opacity:.15, transform:'translateY(5px)'},{opacity:1, transform:'translateY(0)'}],
    {duration:250}
  );
});

const shelf = document.querySelector('#reel-shelf');
const shelfTools = document.querySelector('.shelf-tools');
const shelfButtons = shelfTools.querySelectorAll('button');
function syncShelf() {
  const max = shelf.scrollWidth - shelf.clientWidth;
  shelfTools.hidden = max < 2;
  shelfButtons[0].disabled = shelf.scrollLeft < 2;
  shelfButtons[1].disabled = shelf.scrollLeft >= max - 2;
}
shelfButtons.forEach(button => button.addEventListener('click', () => {
  shelf.scrollBy({left: Number(button.dataset.step) * shelf.clientWidth, behavior:motion.matches ? 'smooth' : 'instant'});
}));
shelf.addEventListener('scroll', syncShelf, {passive:true});
window.addEventListener('resize', syncShelf);
syncShelf();
if ('IntersectionObserver' in window && motion.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(entry => {
      entry.target.classList.add('marked');
      observer.unobserve(entry.target);
    });
  }, {threshold:.15});
  document.querySelectorAll('main h2,.quote-section aside,.script-page').forEach(el => observer.observe(el));
}
