(() => {
  const navbar = document.getElementById('navbar');
  const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const viewer = document.getElementById('viewer');
  if (typeof viewer.showModal !== 'function') return;
  const title = viewer.querySelector('#viewer-title');
  const media = viewer.querySelector('.viewer-media');
  const notes = viewer.querySelector('.viewer-notes');
  const original = viewer.querySelector('.original');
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
    const link = event.target.closest('a[data-film],a[data-gallery]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    opener = link;
    notes.replaceChildren();
    original.hidden = !link.dataset.film;
    if (link.dataset.film) {
      group = [];
      buttons.forEach(button => button.hidden = true);
      const frame = document.createElement('iframe');
      frame.title = link.dataset.title;
      frame.src = 'https://drive.google.com/file/d/' + link.dataset.film + '/preview';
      frame.allow = 'fullscreen; autoplay';
      frame.allowFullscreen = true;
      title.textContent = link.dataset.title;
      original.href = link.href;
      media.replaceChildren(frame);
    } else {
      group = [...document.querySelectorAll('a[data-gallery]')].filter(item => item.dataset.gallery === link.dataset.gallery);
      index = group.indexOf(link);
      showFrame();
    }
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
