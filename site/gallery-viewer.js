(() => {
  const gallerySelector = '.gallery, .vls-gf-gallery';
  const photoSelector = '.gallery-item a[href], .vls-gf-item a[href]';
  const galleries = document.querySelectorAll(gallerySelector);
  if (!galleries.length || typeof HTMLDialogElement === 'undefined' ||
      typeof HTMLDialogElement.prototype.showModal !== 'function') return;

  const dialog = document.createElement('dialog');
  dialog.className = 'photo-viewer';
  dialog.setAttribute('aria-label', 'Project photos');
  dialog.innerHTML = `
    <div class="photo-viewer__content">
      <div class="photo-viewer__controls">
        <button type="button" data-action="previous">‹ Previous</button>
        <button type="button" data-action="close" autofocus>× Close</button>
        <button type="button" data-action="next">Next ›</button>
      </div>
      <div class="photo-viewer__count" role="status" aria-live="polite"></div>
      <img class="photo-viewer__image" alt="">
      <div class="photo-viewer__caption" hidden></div>
    </div>`;
  document.body.append(dialog);

  const image = dialog.querySelector('img');
  const count = dialog.querySelector('.photo-viewer__count');
  const caption = dialog.querySelector('.photo-viewer__caption');
  const previous = dialog.querySelector('[data-action=previous]');
  const next = dialog.querySelector('[data-action=next]');
  let photos = [];
  let index = 0;
  let trigger;

  function showPhoto() {
    const link = photos[index];
    const alt = link.querySelector('img')?.alt ||
      link.closest('.vls-gf-item')?.querySelector('img')?.alt || '';
    image.alt = alt || 'Masonry project photo ' + (index + 1);
    image.src = link.href;
    count.textContent = (index + 1) + ' / ' + photos.length;
    caption.textContent = alt;
    caption.hidden = !alt;
    previous.disabled = next.disabled = photos.length < 2;
  }

  function move(by) {
    index = (index + by + photos.length) % photos.length;
    showPhoto();
  }

  document.addEventListener('click', (event) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest(photoSelector) ||
      event.target.closest('.vls-gf-item')?.querySelector('a[href]');
    const gallery = link?.closest(gallerySelector);
    if (!gallery) return;
    const links = [...gallery.querySelectorAll(photoSelector)].filter(
      (candidate) => /\.(avif|gif|jpe?g|png|webp)$/i.test(new URL(candidate.href).pathname)
    );
    const selected = links.indexOf(link);
    if (selected < 0) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    photos = links;
    index = selected;
    trigger = link;
    showPhoto();
    dialog.showModal();
  }, true);

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  dialog.querySelector('[data-action=close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  dialog.addEventListener('close', () => {
    image.removeAttribute('src');
    trigger?.focus({preventScroll: true});
  });
})();
