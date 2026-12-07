// Header sólido al bajar
const header = document.getElementById('header');
const onScroll = () => header.classList.toggle('solid', window.scrollY > 60);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Menú móvil
const menuBtn = document.getElementById('menuBtn');
const toggleMenu = open => {
  document.body.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', open);
};
menuBtn.addEventListener('click', () => toggleMenu(!document.body.classList.contains('menu-open')));
document.querySelectorAll('.js-close').forEach(a => a.addEventListener('click', () => toggleMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') toggleMenu(false); });

// Aparición al hacer scroll
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Brasas en la portada
const canvas = document.getElementById('embers');
const ctx = canvas && canvas.getContext('2d');
let particles = [];
const resize = () => {
  canvas.width = canvas.offsetWidth * devicePixelRatio;
  canvas.height = canvas.offsetHeight * devicePixelRatio;
};
const spawn = () => ({
  x: Math.random() * canvas.width,
  y: canvas.height + Math.random() * 40,
  r: (Math.random() * 1.5 + .5) * devicePixelRatio,
  vy: (Math.random() * .6 + .3) * devicePixelRatio,
  vx: (Math.random() - .5) * .4 * devicePixelRatio,
  life: 1,
  decay: Math.random() * .004 + .002
});
const tick = () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (particles.length < 45) particles.push(spawn());
  particles.forEach(p => {
    p.y -= p.vy; p.x += p.vx + Math.sin(p.y / 40) * .3; p.life -= p.decay;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, ${140 + Math.floor(p.life * 80)}, 60, ${Math.max(p.life, 0)})`;
    ctx.shadowBlur = 12; ctx.shadowColor = 'rgba(255,140,50,.8)';
    ctx.fill();
  });
  particles = particles.filter(p => p.life > 0 && p.y > -10);
  requestAnimationFrame(tick);
};
if (canvas && !matchMedia('(prefers-reduced-motion: reduce)').matches) { resize(); addEventListener('resize', resize); tick(); }

// Fondo de la cita según temporada: chimenea de abril a septiembre, terraza de octubre a marzo.
// La terraza solo reemplaza a la chimenea si su foto existe y carga bien.
const citaTemporada = document.getElementById('cita-temporada');
if (citaTemporada) {
  const mes = new Date().getMonth() + 1;
  const terraza = citaTemporada.querySelector('.terraza');
  if (terraza && (mes >= 10 || mes <= 3)) {
    terraza.addEventListener('load', () => citaTemporada.classList.add('verano'), { once: true });
    terraza.srcset = terraza.dataset.srcset;
    terraza.src = terraza.dataset.src;
  }
}

// Fotos de temporada en la galería: de octubre a marzo se usa la versión de verano (data-verano-*).
// Si la foto de verano no carga, vuelve a la de siempre.
const esVerano = (m => m >= 10 || m <= 3)(new Date().getMonth() + 1);
if (esVerano) {
  document.querySelectorAll('img[data-verano-src]').forEach(img => {
    const original = { src: img.getAttribute('src'), srcset: img.getAttribute('srcset'), alt: img.alt };
    img.addEventListener('error', () => {
      img.classList.remove('es-verano');
      img.srcset = original.srcset; img.src = original.src; img.alt = original.alt;
    }, { once: true });
    img.classList.add('es-verano');
    img.srcset = img.dataset.veranoSrcset;
    img.src = img.dataset.veranoSrc;
    if (img.dataset.veranoAlt) img.alt = img.dataset.veranoAlt;
  });
}

document.getElementById('year').textContent = new Date().getFullYear();
