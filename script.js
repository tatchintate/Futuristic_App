// ---------- Mobile menu ----------
const toggle = document.getElementById('menu-toggle');
const menu = document.getElementById('mobile-menu');

function setMenu(open) {
  menu.classList.toggle('hidden', !open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

if (toggle && menu) {
  toggle.addEventListener('click', () => setMenu(menu.classList.contains('hidden')));
  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
}

// ---------- Desktop dropdowns (Products, Company) ----------
const dropdownButtons = document.querySelectorAll('[data-dropdown]');

function closeDropdowns(except) {
  dropdownButtons.forEach((btn) => {
    if (btn === except) return;
    btn.setAttribute('aria-expanded', 'false');
    document.getElementById(btn.dataset.dropdown).classList.add('hidden');
  });
}

dropdownButtons.forEach((btn) => {
  const panel = document.getElementById(btn.dataset.dropdown);
  btn.addEventListener('click', (event) => {
    event.stopPropagation();
    const open = panel.classList.contains('hidden');
    closeDropdowns(btn);
    panel.classList.toggle('hidden', !open);
    btn.setAttribute('aria-expanded', String(open));
  });
  panel.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => closeDropdowns()));
});

document.addEventListener('click', () => closeDropdowns());
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeDropdowns();
});

// ---------- "With / Without Spend.In" tabs ----------
const tabs = document.querySelectorAll('[role="tab"]');

function selectTab(tab) {
  tabs.forEach((t) => {
    const selected = t === tab;
    t.setAttribute('aria-selected', String(selected));
    t.tabIndex = selected ? 0 : -1;
    t.classList.toggle('bg-brand', selected);
    t.classList.toggle('text-white', selected);
    t.classList.toggle('text-slate-500', !selected);
    document.getElementById(t.getAttribute('aria-controls')).classList.toggle('hidden', !selected);
  });
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const next = tabs[(index + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    selectTab(next);
    next.focus();
  });
});
if (tabs.length) selectTab(tabs[0]);

// ---------- Testimonials carousel ----------
const track = document.getElementById('carousel');
const prev = document.getElementById('carousel-prev');
const next = document.getElementById('carousel-next');

function updateCarouselButtons() {
  const max = track.scrollWidth - track.clientWidth - 2;
  // Hide the arrows when every card already fits on screen
  document.getElementById('carousel-controls').classList.toggle('hidden', max <= 0);
  [
    [prev, track.scrollLeft > 2],
    [next, track.scrollLeft < max],
  ].forEach(([btn, active]) => {
    btn.disabled = !active;
    btn.classList.toggle('bg-brand', active);
    btn.classList.toggle('border-brand', active);
    btn.classList.toggle('opacity-50', !active);
  });
}

if (track && prev && next) {
  const step = () => track.firstElementChild.getBoundingClientRect().width + 24;
  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  track.addEventListener('scroll', updateCarouselButtons, { passive: true });
  window.addEventListener('resize', updateCarouselButtons);
  updateCarouselButtons();
}

// ---------- Pricing: monthly / yearly ----------
const billing = document.getElementById('billing-toggle');
const knob = document.getElementById('billing-knob');

if (billing) {
  billing.addEventListener('click', () => {
    const yearly = billing.getAttribute('aria-checked') !== 'true';
    billing.setAttribute('aria-checked', String(yearly));
    knob.classList.toggle('translate-x-5', yearly);
    const swap = (el, text) => {
      el.textContent = text;
      el.classList.remove('price-swap');
      void el.offsetWidth; // restart the animation
      el.classList.add('price-swap');
    };
    document.querySelectorAll('[data-monthly]').forEach((el) => swap(el, yearly ? el.dataset.yearly : el.dataset.monthly));
    document.querySelectorAll('.period').forEach((el) => swap(el, yearly ? '/year' : '/month'));
  });
}

// ---------- Footer year ----------
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// ---------- Header: solid background once the page is scrolled ----------
const header = document.getElementById('site-header');
const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 12);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------- Count-up numbers ----------
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function countUp(el) {
  const target = Number(el.dataset.count);
  const decimals = Number(el.dataset.decimals || 0);
  const format = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  if (reduceMotion) return (el.textContent = format(target));
  const duration = 1600;
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 4); // easeOutQuart: fast start, calm landing
    el.textContent = format(target * eased);
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// ---------- Scroll reveal ----------
document.querySelectorAll('[data-bars]').forEach((bars) =>
  [...bars.children].forEach((bar, i) => bar.style.setProperty('--i', i))
);

const revealTargets = document.querySelectorAll('[data-reveal], [data-bars], [data-count]');

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('is-visible');
        if (el.dataset.count) setTimeout(() => countUp(el), 300);
        revealObserver.unobserve(el); // animate once, then leave it alone
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
  );
  revealTargets.forEach((el) => revealObserver.observe(el));
} else {
  revealTargets.forEach((el) => el.classList.add('is-visible'));
}

// ---------- Active link in the navbar ----------
// Which nav item each section belongs to
const sectionToNav = {
  benefits: 'benefits',
  'how-it-works': 'how-it-works',
  productivity: 'products',
  features: 'products',
  testimonials: 'company',
  pricing: 'pricing',
  footer: 'company',
};
const navItems = document.querySelectorAll('[data-nav]');

function setActive(key) {
  navItems.forEach((item) => {
    const active = item.dataset.nav === key;
    item.classList.toggle('is-active', active);
    if (item.tagName === 'A') {
      if (active) item.setAttribute('aria-current', 'location');
      else item.removeAttribute('aria-current');
    }
  });
}

if ('IntersectionObserver' in window) {
  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(sectionToNav[entry.target.id] || null);
      });
    },
    // A section counts as "current" when it crosses the middle of the screen
    { rootMargin: '-45% 0px -50% 0px' }
  );
  Object.keys(sectionToNav).forEach((id) => {
    const section = document.getElementById(id);
    if (section) spyObserver.observe(section);
  });
  // Back at the top (hero): nothing is active
  window.addEventListener('scroll', () => window.scrollY < 200 && setActive(null), { passive: true });
}
