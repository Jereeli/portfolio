// Jeremia Haapasalmi – portfolio v2
// Yläpalkki muuttuu vaaleaksi, kun kansikuva on ohitettu.
const topbar = document.getElementById('topbar');
const hero = document.querySelector('.hero');
const onScroll = () => {
  const limit = hero ? hero.offsetHeight - 60 : 0;
  topbar.classList.toggle('solid', window.scrollY > limit);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Modaali: kuvat (lightbox) ja YouTube-videot
const modal = document.getElementById('modal');
const content = document.getElementById('modal-content');
function openModal(html) {
  content.innerHTML = html;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  modal.classList.remove('open');
  content.innerHTML = '';
  document.body.style.overflow = '';
}
document.getElementById('modal-close').addEventListener('click', closeModal);
modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

// Kuvan klikkaus avaa sen isona (ei kansikuvaa, nauhoja eikä videolinkkejä)
document.querySelectorAll('figure img').forEach((img) => {
  if (img.closest('.video-thumb')) return;
  img.addEventListener('click', () => {
    openModal(`<img src="${img.currentSrc || img.src}" alt="${img.alt.replace(/"/g, '&quot;')}">`);
  });
});

// Videolinkit: data-yt="YOUTUBE_ID". Jos ID puuttuu, linkki toimii tavallisena linkkinä.
// YouTube vaatii upotukselta Referer-otsakkeen (muuten "Virhe 153"). Paikallisesta
// tiedostosta (file://) avattuna selain ei lähetä sitä, joten silloin video avataan
// YouTubessa uudessa välilehdessä. Palvelimelta (http/https) video toistuu sivun päällä.
const canEmbed = location.protocol === 'http:' || location.protocol === 'https:';
document.querySelectorAll('[data-yt]').forEach((el) => {
  if (!canEmbed) { el.target = '_blank'; el.rel = 'noopener'; }
  el.addEventListener('click', (e) => {
    const id = el.dataset.yt;
    if (!id || !canEmbed) return;
    e.preventDefault();
    const cls = el.hasAttribute('data-vertical') ? ' class="vertical"' : '';
    const origin = encodeURIComponent(location.origin);
    openModal(`<iframe${cls} src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&origin=${origin}" title="YouTube video" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`);
  });
});


// ============================================================
// VISUAALINEN PÄIVITYS 4.12.2026 (peruminen: ks. style.css)
// ============================================================

// Lukemisen edistymispalkki
const progress = document.getElementById('progress');
const onProgress = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
};
addEventListener('scroll', onProgress, { passive: true });
onProgress();

// Yläpalkin aktiivinen osio
const navLinks = [...document.querySelectorAll('.topbar nav a[href^="#"]')];
const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
const navObs = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
sections.forEach((s) => navObs.observe(s));

// Sisältö liukuu esiin vierittäessä
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const targets = document.querySelectorAll(
    'main figure, section:not(.hero) figure, article figure, .chapter-head > div, .nn-grid > div, ' +
    '.cols-3 > div, .cols-2 > div, .cobra-quote, .cobra-head > div, .confidential, .press a, .small-projects > div, footer'
  );
  const revObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); revObs.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -2% 0px' });
  targets.forEach((el) => {
    if (el.closest('.hero')) return;
    // pieni porrastus vierekkäisille elementeille
    const sib = [...el.parentElement.children].indexOf(el);
    el.style.transitionDelay = `${Math.min(sib, 3) * 40}ms`;
    el.classList.add('reveal');
    revObs.observe(el);
  });
}
