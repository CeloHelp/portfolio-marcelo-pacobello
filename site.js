const slides = [...document.querySelectorAll('.slide')];
const tabs = [...document.querySelectorAll('.tabs button')];
const dialog = document.querySelector('dialog');
const player = dialog.querySelector('video');
let current = 0;
function select(index) {
  current = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.hidden = i !== current;
    tabs[i].classList.toggle('selected', i === current);
    tabs[i].setAttribute('aria-pressed', i === current);
  });
}
tabs.forEach((tab, i) => tab.onclick = () => select(i));
document.querySelectorAll('.arrows button').forEach((button, i) => {
  button.onclick = () => select(current + (i ? 1 : -1));
});
document.querySelectorAll('[data-film]').forEach(button => {
  button.onclick = () => {
    player.src = 'assets/' + button.dataset.film + '.mp4';
    dialog.showModal();
    player.play().catch(() => {});
  };
});
dialog.querySelector('.close').onclick = () => dialog.close();
dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
dialog.onclose = () => { player.pause(); player.removeAttribute('src'); player.load(); };
