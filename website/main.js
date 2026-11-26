// Sticky header shadow
const header = document.querySelector('.site-header');
const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 10);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Mobile menu
const toggle = document.querySelector('.menu-toggle');
const nav = document.getElementById('nav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}));

// Product filters
const chips = document.querySelectorAll('.chip');
const products = document.querySelectorAll('.product');
chips.forEach(chip => chip.addEventListener('click', () => {
  chips.forEach(c => { c.classList.remove('active'); c.setAttribute('aria-selected', 'false'); });
  chip.classList.add('active');
  chip.setAttribute('aria-selected', 'true');
  const f = chip.dataset.filter;
  products.forEach(p => {
    const show = f === 'all' || p.dataset.cat === f || p.dataset.cat === 'all';
    p.classList.toggle('hidden', !show);
  });
}));

// Reveal on scroll
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  reveals.forEach(el => io.observe(el));
} else {
  reveals.forEach(el => el.classList.add('in'));
}

// Enquiry form -> pre-filled email
document.getElementById('enquiry')?.addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(e.target);
  const subject = `Sample & price request – ${d.get('company')}`;
  const body = [
    `Name: ${d.get('name')}`,
    `Company: ${d.get('company')}`,
    `Email: ${d.get('email')}`,
    `Destination port: ${d.get('port') || '-'}`,
    `Grade of interest: ${d.get('grade')}`,
    `Packaging: ${d.get('packaging')}`,
    '',
    d.get('message') || ''
  ].join('\n');
  window.location.href = `mailto:info@friendwipers.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

// Phones get the portrait poster to match the portrait video source
if (window.matchMedia('(max-width: 640px)').matches) {
  document.querySelectorAll('.hero-video[data-poster-mobile]').forEach(v => { v.poster = v.dataset.posterMobile; });
}

// Background loops: hold on the poster frame for visitors who prefer reduced motion
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('.hero-video').forEach(v => { v.removeAttribute('autoplay'); v.pause(); });
}

document.getElementById('year').textContent = new Date().getFullYear();
