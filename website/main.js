const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Mobile menu
const header = document.querySelector('.site-header');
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

// Scroll progress bar and back-to-top button (added to every page)
const progress = document.createElement('div');
progress.className = 'scroll-progress';
progress.setAttribute('aria-hidden', 'true');
document.body.prepend(progress);

const toTop = document.createElement('button');
toTop.className = 'to-top';
toTop.type = 'button';
toTop.setAttribute('aria-label', 'Back to top');
toTop.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
document.body.append(toTop);

// Everything that reacts to scroll position runs in one rAF-throttled handler
const scrollHandlers = [];
let lastY = window.scrollY;
let ticking = false;
const runScroll = () => {
  ticking = false;
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.setProperty('--sp', max > 0 ? (y / max).toFixed(4) : 0);
  header.classList.toggle('scrolled', y > 10);
  toTop.classList.toggle('show', y > window.innerHeight * 0.9);
  // Hide the header while scrolling down, bring it back on the way up
  if (!nav.classList.contains('open')) {
    if (y > lastY + 4 && y > 240) header.classList.add('away');
    else if (y < lastY - 4 || y <= 240) header.classList.remove('away');
  }
  scrollHandlers.forEach(fn => fn(y, y - lastY));
  lastY = y;
};
window.addEventListener('scroll', () => {
  if (!ticking) { ticking = true; requestAnimationFrame(runScroll); }
}, { passive: true });
window.addEventListener('resize', runScroll);

// Tag inner-page elements for scroll effects before the observers start
if (!reduceMotion) {
  document.querySelectorAll('.product:not(.spec-card), .pill, .checks li, .partner-list li, .contact-list li')
    .forEach(el => el.classList.add('reveal'));
  document.querySelectorAll('.checks li, .partner-list li, .contact-list li')
    .forEach(el => el.classList.add('side'));

  // Industries: each tile is wiped open; rows alternate direction, columns cascade
  const grid = document.querySelector('.industry-grid');
  if (grid) {
    const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    [...grid.children].forEach((fig, i) => {
      fig.classList.remove('reveal');
      fig.classList.add('wipe');
      fig.dataset.from = Math.floor(i / cols) % 2 ? 'right' : 'left';
      fig.dataset.col = i % cols;
      fig.style.setProperty('--d', `${(i % cols) * 130}ms`);
      fig.insertAdjacentHTML('afterbegin', '<span class="wiper" aria-hidden="true"></span>');
    });
  }
  document.querySelectorAll('.duo').forEach(duo => {
    duo.classList.remove('reveal');
    [...duo.children].forEach((img, i) => {
      img.classList.add('wipe');
      img.dataset.from = i ? 'right' : 'left';
      img.style.setProperty('--d', `${i * 160}ms`);
    });
  });
  document.querySelectorAll('.split-media img, .steps img, .export-strip img').forEach(img => {
    img.classList.add('wipe');
    if (img.classList.contains('inset')) { img.dataset.from = 'right'; img.style.setProperty('--d', '350ms'); }
  });
  document.querySelectorAll('.banner.reveal').forEach(b => { b.classList.remove('reveal'); b.classList.add('grow'); });
}

// Reveal on scroll, staggered within each group of siblings
const reveals = document.querySelectorAll('.reveal');
reveals.forEach(el => {
  const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
  const i = sibs.indexOf(el);
  if (sibs.length > 1 && i > 0) {
    const d = `${Math.min(i, 6) * 90}ms`;
    el.style.transitionDelay = d;
    el.style.setProperty('--d', d);
  }
});

// Wipe and grow reveals. These start fully clipped, which IntersectionObserver
// counts as invisible, so they are triggered from the scroll position instead.
let pendingWipes = [...document.querySelectorAll('.wipe, .grow')];
if (reduceMotion) {
  pendingWipes.forEach(el => el.classList.add('in'));
} else {
  scrollHandlers.push(() => {
    if (!pendingWipes.length) return;
    const line = window.innerHeight * 0.88;
    pendingWipes = pendingWipes.filter(el => {
      const r = el.getBoundingClientRect();
      if (r.top < line && r.bottom > 0) { el.classList.add('in'); return false; }
      return true;
    });
  });
}
const markDone = el => {
  el.classList.add('done');
  el.style.transitionDelay = '';
};
if ('IntersectionObserver' in window && !reduceMotion) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add('in');
      io.unobserve(el);
      const delay = parseFloat(el.style.transitionDelay) || 0;
      setTimeout(() => markDone(el), 800 + delay);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  reveals.forEach(el => io.observe(el));
} else {
  reveals.forEach(el => { el.classList.add('in'); markDone(el); });
}

// Count-up numbers
const counters = document.querySelectorAll('[data-count]');
const countUp = el => {
  const end = Number(el.dataset.count);
  if (reduceMotion) { el.textContent = end; return; }
  const dur = 1400;
  const start = performance.now() + (el.closest('.hero') ? 800 : 0);
  el.textContent = '0';
  const step = now => {
    const t = clamp((now - start) / dur, 0, 1);
    el.textContent = Math.round(end * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
if (counters.length && 'IntersectionObserver' in window) {
  const co = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { countUp(e.target); co.unobserve(e.target); }
  }), { threshold: 0.6 });
  counters.forEach(el => co.observe(el));
}

// Heroes: text drifts down and fades, the background zooms or slides as you scroll past
document.querySelectorAll('.hero, .page-hero').forEach(hero => {
  const inner = hero.querySelector('.hero-inner, .page-hero-inner');
  const video = hero.querySelector('.hero-video');
  const bg = hero.querySelector('.hero-bg');
  if (!inner || reduceMotion) return;
  scrollHandlers.push(y => {
    const h = hero.offsetHeight;
    if (y > h) return;
    const p = y / h;
    inner.style.transform = `translate3d(0, ${y * 0.3}px, 0)`;
    inner.style.opacity = clamp(1 - p * 1.3, 0, 1);
    if (video) video.style.transform = `scale(${1 + p * 0.08})`;
    if (bg) bg.style.transform = `translate3d(0, ${y * 0.4}px, 0) scale(${1.05 + p * 0.1})`;
  });
});

// Industries: alternate columns drift at different speeds
const industryTiles = document.querySelectorAll('.industry[data-col]');
if (industryTiles.length && !reduceMotion) {
  scrollHandlers.push(() => {
    const vh = window.innerHeight;
    const speed = window.innerWidth > 640 ? 0.07 : 0.035;
    industryTiles.forEach(fig => {
      if (Number(fig.dataset.col) % 2 === 0) return;
      const r = fig.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const offset = (r.top + r.height / 2 - vh / 2) * -speed;
      fig.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    });
  });
}

// Parallax images
const parallax = document.querySelectorAll('[data-parallax]');
if (parallax.length && !reduceMotion) {
  scrollHandlers.push(() => {
    const vh = window.innerHeight;
    parallax.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const offset = (r.top + r.height / 2 - vh / 2) * Number(el.dataset.parallax);
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    });
  });
}

// Product ribbon: a looping marquee that speeds up, and turns around, with scrolling
document.querySelectorAll('.ribbon-track').forEach(track => {
  [...track.children].forEach(item => {
    const clone = item.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.tabIndex = -1;
    track.append(clone);
  });
  if (reduceMotion) { track.parentElement.style.overflowX = 'auto'; return; }
  let x = 0, dir = 1, boost = 0, last = performance.now(), paused = false;
  track.addEventListener('pointerenter', () => { paused = true; });
  track.addEventListener('pointerleave', () => { paused = false; });
  scrollHandlers.push((y, dy) => {
    if (dy) dir = dy > 0 ? 1 : -1;
    boost = Math.min(boost + Math.abs(dy) * 0.6, 900);
  });
  const frame = now => {
    const dt = Math.min(now - last, 50) / 1000;
    last = now;
    boost *= 0.92;
    if (!paused) x -= dir * (40 + boost) * dt;
    const half = track.scrollWidth / 2;
    if (half > 0) {
      if (x <= -half) x += half;
      if (x > 0) x -= half;
    }
    track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
});

// Pinned "how it's made" section: scrolling steps through the six stages
const pin = document.querySelector('[data-pin]');
if (pin) {
  const steps = [...pin.querySelectorAll('.pin-steps li')];
  const imgs = [...pin.querySelectorAll('.pin-media img')];
  const big = pin.querySelector('.pin-big');
  const bar = pin.querySelector('.pin-bar');
  imgs.forEach(img => { img.loading = 'eager'; });
  let current = 0;
  const setStep = i => {
    if (i === current) return;
    current = i;
    steps.forEach((s, j) => s.classList.toggle('active', j === i));
    imgs.forEach((m, j) => m.classList.toggle('active', j === i));
    big.textContent = String(i + 1).padStart(2, '0');
  };
  const total = () => pin.offsetHeight - window.innerHeight;
  scrollHandlers.push(() => {
    const p = clamp(-pin.getBoundingClientRect().top / total(), 0, 1);
    bar.style.setProperty('--pp', p.toFixed(4));
    setStep(Math.min(steps.length - 1, Math.floor(p * steps.length)));
  });
  steps.forEach((s, i) => s.addEventListener('click', () => {
    const top = pin.getBoundingClientRect().top + window.scrollY + total() * ((i + 0.5) / steps.length);
    window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
  }));
}

// Cards tilt toward the pointer; dark cards get a spotlight that follows it
if (finePointer && !reduceMotion) {
  document.querySelectorAll('.explore-card, .product:not(.spec-card), .feature, .pack').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', `${px * 100}%`);
      card.style.setProperty('--my', `${py * 100}%`);
      card.style.transform = `perspective(900px) rotateX(${((0.5 - py) * 6).toFixed(2)}deg) rotateY(${((px - 0.5) * 8).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}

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
    p.classList.remove('pop');
    if (show) { p.classList.add('in', 'done'); void p.offsetWidth; p.classList.add('pop'); }
  });
}));

// Product quick view
const grades = [...document.querySelectorAll('.product:not(.spec-card)')].filter(p => p.querySelector('img'));
if (grades.length && window.HTMLDialogElement) {
  const families = { polo: 'Polo knit', jogging: 'Jogging fleece', cotton: 'Woven cotton', flannel: 'Flannel', towel: 'Terry towel' };
  const dlg = document.createElement('dialog');
  dlg.className = 'quick-view';
  dlg.innerHTML = `
    <button class="qv-close" type="button" aria-label="Close">×</button>
    <div class="qv-inner">
      <div class="qv-media"><img alt=""></div>
      <div class="qv-body">
        <p class="eyebrow">Wiping grade</p>
        <h3></h3>
        <p class="qv-desc"></p>
        <p class="use"></p>
        <ul class="qv-specs"></ul>
        <a class="btn btn-primary qv-cta" href="contact.html">Request this grade</a>
        <div class="qv-nav"><button type="button" data-step="-1">← Previous</button><button type="button" data-step="1">Next →</button></div>
      </div>
    </div>`;
  document.body.append(dlg);
  let idx = 0;
  const show = i => {
    const visible = grades.filter(g => !g.classList.contains('hidden'));
    const list = visible.length ? visible : grades;
    idx = (i + list.length) % list.length;
    const card = list[idx];
    const name = card.querySelector('h3').textContent;
    dlg.querySelector('.qv-media img').src = card.querySelector('img').src;
    dlg.querySelector('.qv-media img').alt = `${name} wiping rags`;
    dlg.querySelector('h3').textContent = name;
    dlg.querySelector('.qv-desc').textContent = card.querySelector('p:not(.use)')?.textContent || '';
    dlg.querySelector('.use').innerHTML = card.querySelector('.use')?.innerHTML || '';
    const fam = families[card.dataset.cat] || 'Recycled cotton';
    dlg.querySelector('.qv-specs').innerHTML = [fam, 'Cut 12–18 cm', 'Brick, bale or OEM pack'].map(t => `<li>${t}</li>`).join('');
    dlg.querySelector('.qv-cta').href = `contact.html?grade=${encodeURIComponent(name)}`;
    return list;
  };
  grades.forEach(card => {
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `View ${card.querySelector('h3').textContent}`);
    const open = () => {
      const visible = grades.filter(g => !g.classList.contains('hidden'));
      show(visible.indexOf(card));
      card.style.transform = '';
      dlg.showModal();
    };
    card.addEventListener('click', open);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  dlg.querySelector('.qv-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => show(idx + Number(b.dataset.step))));
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') show(idx + 1);
    if (e.key === 'ArrowLeft') show(idx - 1);
  });
}

// Contact form: pre-select a grade passed from the product quick view
const gradeSelect = document.querySelector('#enquiry select[name="grade"]');
const wanted = new URLSearchParams(location.search).get('grade');
if (gradeSelect && wanted && [...gradeSelect.options].some(o => o.value === wanted)) gradeSelect.value = wanted;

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
if (reduceMotion) {
  document.querySelectorAll('.hero-video').forEach(v => { v.removeAttribute('autoplay'); v.pause(); });
}

document.getElementById('year').textContent = new Date().getFullYear();
runScroll();
