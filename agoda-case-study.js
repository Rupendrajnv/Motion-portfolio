const navbar = document.getElementById('navbar');
const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

const player = document.querySelector('#film-player');
const screen = player.querySelector('.screen');
const playerTitle = player.querySelector('#player-title');
const youtubeLink = player.querySelector('.youtube');

document.querySelectorAll('[data-film]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || typeof player.showModal !== 'function') return;
    event.preventDefault();
    playerTitle.textContent = 'Agoda · ' + link.dataset.language;
    youtubeLink.href = link.href;
    const frame = document.createElement('iframe');
    frame.title = playerTitle.textContent + ' concept film';
    frame.src = 'https://www.youtube-nocookie.com/embed/' + link.dataset.film + '?autoplay=1&playsinline=1&rel=0';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    screen.replaceChildren(frame);
    player.showModal();
  });
});
player.querySelector('button').addEventListener('click', () => player.close());
player.addEventListener('close', () => screen.replaceChildren());
