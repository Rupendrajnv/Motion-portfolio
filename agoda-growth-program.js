(() => {
  const navbar = document.getElementById('navbar');
  const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const preview = document.querySelector('.story-preview');
  let activeFilm;

  function closeFilm() {
    if (!activeFilm) return;
    activeFilm.frame.remove();
    activeFilm.link.hidden = false;
    activeFilm = null;
  }

  const previewImage = preview.querySelector('img');
  const previewButton = preview.querySelector('button');
  const previewGlyph = previewButton.querySelector('.play-disc');
  const previewTime = previewButton.querySelector('.preview-time');
  const stills = preview.dataset.frames.split(' ');
  const duration = stills.length * 2;
  let elapsed = 0;
  let started = 0;
  let timer = null;

  function pausePreview() {
    if (timer === null) return;
    elapsed = Math.min(duration, (performance.now() - started) / 1000);
    clearInterval(timer);
    timer = null;
    previewButton.setAttribute('aria-pressed', 'false');
    previewGlyph.textContent = elapsed >= duration ? '↻' : '▶';
  }

  function updatePreview() {
    const time = Math.min(duration, (performance.now() - started) / 1000);
    const index = Math.min(stills.length - 1, Math.floor(time / 2));
    if (previewImage.getAttribute('src') !== stills[index]) previewImage.src = stills[index];
    previewTime.textContent = Math.floor(time) + ' / ' + duration + ' s';
    if (time >= duration) pausePreview();
  }

  previewButton.hidden = false;
  previewButton.addEventListener('click', () => {
    if (timer !== null) {
      pausePreview();
      return;
    }
    closeFilm();
    if (elapsed >= duration) elapsed = 0;
    started = performance.now() - elapsed * 1000;
    previewButton.setAttribute('aria-pressed', 'true');
    previewGlyph.textContent = 'Ⅱ';
    previewTime.hidden = false;
    timer = setInterval(updatePreview, 200);
    updatePreview();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pausePreview();
  });

  document.addEventListener('click', event => {
    const link = event.target.closest('a.film-start');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    closeFilm();
    pausePreview();
    const frame = document.createElement('iframe');
    frame.title = link.dataset.title;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = link.dataset.embed + '&autoplay=1';
    link.hidden = true;
    link.after(frame);
    activeFilm = { link, frame };
    frame.focus();
  });

  const viewer = document.getElementById('viewer');
  if (typeof viewer.showModal !== 'function') return;
  const title = viewer.querySelector('#viewer-title');
  const media = viewer.querySelector('.viewer-media');
  const notes = viewer.querySelector('.viewer-notes');
  const buttons = [...viewer.querySelectorAll('[data-step]')];
  let group = [];
  let index = 0;
  let opener;

  function showFrame() {
    const link = group[index];
    const image = new Image();
    image.alt = link.querySelector('img').alt;
    image.src = link.href;
    media.replaceChildren(image);
    const caption = link.closest('figure').querySelector('figcaption');
    const description = [...caption.querySelectorAll('small,p')];
    notes.replaceChildren(...description.map(node => node.cloneNode(true)));
    title.textContent = image.alt + ' (' + (index + 1) + ' of ' + group.length + ')';
    buttons.forEach(button => {
      const target = index + Number(button.dataset.step);
      button.hidden = group.length < 2;
      button.disabled = target < 0 || target >= group.length;
    });
  }

  function navigate(step) {
    const target = index + step;
    if (target < 0 || target >= group.length) return;
    index = target;
    showFrame();
    viewer.scrollTop = 0;
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-gallery]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    opener = link;
    notes.replaceChildren();
    group = [...document.querySelectorAll('a[data-gallery]')].filter(item => item.dataset.gallery === link.dataset.gallery);
    index = group.indexOf(link);
    showFrame();
    viewer.showModal();
    viewer.scrollTop = 0;
  });

  buttons.forEach(button => button.addEventListener('click', () => navigate(Number(button.dataset.step))));
  viewer.addEventListener('keydown', event => {
    if (!group.length || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    navigate(event.key === 'ArrowRight' ? 1 : -1);
  });
  viewer.querySelector('.close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    const rect = viewer.getBoundingClientRect();
    if (event.target === viewer && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) viewer.close();
  });
  viewer.addEventListener('close', () => {
    media.replaceChildren();
    notes.replaceChildren();
    group = [];
    opener?.focus({ preventScroll: true });
  });
})();
