const sections = Array.from(document.querySelectorAll('.chapter, #materiali'));
const indexLinks = Array.from(document.querySelectorAll('.index li a'));
function showCurrentSection() {
  const active = sections.filter(section => section.getBoundingClientRect().top < window.innerHeight * 0.35).pop() || sections[0];
  for (const link of indexLinks) {
    if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
let queued = false;
window.addEventListener('scroll', () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { showCurrentSection(); queued = false; });
}, { passive: true });
showCurrentSection();
