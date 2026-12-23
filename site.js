const slides = [...document.querySelectorAll('.slide')];
const tabs = [...document.querySelectorAll('.tabs button')];
const dialog = document.querySelector('dialog');
const player = dialog.querySelector('video');
const gallery = document.querySelector('.gallery');
const pause = gallery.querySelector('.pause');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clips = slides.map(slide => slide.querySelector('video'));
let current = 0, visible = false, stopped = reduced.matches || Boolean(navigator.connection?.saveData);
function preview(video, key) {
  if (!video.hasAttribute('src')) video.src = 'assets/' + key + '-loop.mp4';
  video.muted = true;
  video.play().then(() => video.classList.add('running')).catch(error => {
    if (error.name !== 'AbortError' && video === clips[current]) {
      stopped = true;
      sync();
    }
  });
}
function sync() {
  pause.classList.toggle('stopped', stopped);
  pause.setAttribute('aria-label', stopped ? 'Reproduzir prévia' : 'Pausar prévia');
  clips.forEach((v, i) => {
    if (i !== current || !visible || stopped || dialog.open || document.hidden) v.pause();
    else preview(v, slides[i].querySelector('.play').dataset.film);
  });
}
function select(index) {
  current = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.hidden = i !== current;
    tabs[i].classList.toggle('selected', i === current);
    tabs[i].setAttribute('aria-pressed', i === current);
  });
  gallery.querySelector('output').value = '0' + (current + 1) + ' / 04';
  sync();
}
clips.forEach((v,i) => {
  v.onplay = () => {
    function track() {
      if (v.paused || i !== current) return;
      if (v.duration) tabs[i].style.setProperty('--progress', v.currentTime/v.duration);
      requestAnimationFrame(track);
    }
    track();
  };
});
new IntersectionObserver(([entry]) => {
  visible = entry.intersectionRatio > .15;
  sync();
}, {threshold:[0,.16]}).observe(gallery);
document.addEventListener('visibilitychange',sync);
reduced.onchange = () => { stopped = reduced.matches; sync(); };
pause.onclick = () => { stopped = !stopped; sync(); };
tabs.forEach((tab,i) => tab.onclick = () => select(i));
document.querySelectorAll('.arrows button').forEach((button,i) => {
  button.onclick = () => select(current + (i ? 1 : -1));
});
let start;
gallery.addEventListener('touchstart', e => {start=e.touches[0]}, {passive:true});
gallery.addEventListener('touchend', e => {
  if (!start) return;
  const end=e.changedTouches[0], dx=end.clientX-start.clientX;
  if (Math.abs(dx)>55 && Math.abs(dx)>Math.abs(end.clientY-start.clientY)*2) select(current-Math.sign(dx));
  start=null;
});
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('revealed');
    observer.unobserve(entry.target);
  });
});
document.querySelectorAll('.block h2,.pair article,.numbers>div,.about img').forEach(el=>observer.observe(el));
document.querySelectorAll('.still').forEach(btn => {
  const v = document.createElement('video');
  v.loop=true; v.muted=true; v.playsInline=true;
  v.setAttribute('aria-hidden','true');
  btn.querySelector('img').after(v);
  btn.onmouseenter = () => {
    if (!stopped && !reduced.matches && matchMedia('(hover:hover)').matches && !dialog.open) preview(v,btn.dataset.film);
  };
  btn.onmouseleave = () => {v.pause();v.classList.remove('running')};
});
document.querySelectorAll('[data-film]').forEach(button => {
  button.onclick = () => {
    document.querySelectorAll('.still video').forEach(v=>v.pause());
    player.src = 'assets/' + button.dataset.film + '.mp4';
    dialog.showModal();
    sync();
    player.play().catch(() => {});
  };
});
dialog.querySelector('.close').onclick = () => dialog.close();
dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
dialog.onclose = () => {player.pause();player.removeAttribute('src');player.load();sync()};
select(0);
