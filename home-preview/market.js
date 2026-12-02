const shops = [...document.querySelectorAll('.shop')];
const still = matchMedia('(prefers-reduced-motion: reduce)');
function preview(shop) {
  for (const other of shops) {
    const clip = other.querySelector('video');
    if (other !== shop) {
      other.classList.remove('lit');
      clip.pause();
    }
  }
  shop.classList.add('lit');
  if (!still.matches) {
    const clip = shop.querySelector('video');
    if (!clip.getAttribute('src')) clip.src = clip.dataset.src;
    clip.play().catch(() => {});
  }
}
for (const shop of shops) {
  shop.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') preview(shop); });
  shop.addEventListener('pointerleave', e => {
    if (e.pointerType === 'mouse') { shop.classList.remove('lit'); shop.querySelector('video').pause(); }
  });
  shop.addEventListener('click', e => {
    if (!shop.classList.contains('lit')) { e.preventDefault(); preview(shop); }
  });
}
still.addEventListener('change', () => { if (still.matches) shops.forEach(s => s.querySelector('video').pause()); });
