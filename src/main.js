import '@fontsource-variable/cinzel';
import '@fontsource-variable/cormorant-garamond';
import '@fontsource-variable/cormorant-garamond/wght-italic.css';
import '@fontsource-variable/montserrat';
import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { CurtainVideo } from './curtain.js';
import { WORKS, CATALOG } from './data.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const BASE = import.meta.env.BASE_URL;
root.classList.toggle('calm', calm);
history.scrollRestoration = 'manual';
scrollTo(0, 0);

/* ---------- scroll ---------- */
let lenis;
if (!calm) {
  lenis = new Lenis({ lerp: 0.11 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const goTo = (target) => (lenis ? lenis.scrollTo(target, { duration: 1.4 }) : $(target).scrollIntoView());
$$('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2 || !$(id)) return;
    e.preventDefault();
    if (a.closest('dialog')) closeDetail();
    goTo(id);
  }),
);

/* ---------- içerik ---------- */
const rail = $('.isler-ray');
WORKS.forEach((w, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `is is-${(i % 3) + 1}`;
  b.innerHTML = `<figure><img src="${BASE}img/${w.img}.webp" alt="${w.alt}" loading="lazy"></figure>
    <span class="is-ad">${w.title}</span><span class="is-tur">${w.system}</span>`;
  b.addEventListener('click', () => openDetail(w));
  rail.append(b);
});

const list = $('.kol-liste');
const preview = $('.kol-onizleme');
CATALOG.forEach((c, i) => {
  const li = document.createElement('li');
  li.innerHTML = `<button type="button" aria-expanded="false" aria-controls="kol-${i}">${c.name}</button>
    <div class="kol-ic" id="kol-${i}"><div>
      <div class="kol-numune n-${c.key}" aria-hidden="true"></div>
      <p>${c.text}</p>
      <dl>${c.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    </div></div>`;
  list.append(li);
  const sw = document.createElement('div');
  sw.className = `numune n-${c.key}`;
  preview.append(sw);
  const btn = $('button', li);
  const show = () => $$('.numune', preview).forEach((n, k) => n.classList.toggle('on', k === i));
  btn.addEventListener('pointerenter', show);
  btn.addEventListener('focus', show);
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    $$('button', list).forEach((x) => x.setAttribute('aria-expanded', 'false'));
    btn.setAttribute('aria-expanded', String(open));
    show();
    setTimeout(() => ScrollTrigger.refresh(), 650);
  });
});
preview.firstElementChild.classList.add('on');

/* ---------- proje detayı (perde geçişi) ---------- */
const dialog = $('dialog.detay');
const wipe = $$('.gecis i');
function transition(swap) {
  if (calm) return swap();
  gsap.timeline()
    .set('.gecis', { display: 'block' })
    .fromTo(wipe, { scaleX: 0 }, { scaleX: 1, duration: 0.55, ease: 'power3.inOut' })
    .add(swap)
    .to(wipe, { scaleX: 0, duration: 0.7, ease: 'power3.inOut', delay: 0.08 })
    .set('.gecis', { display: 'none' });
}
function openDetail(w) {
  transition(() => {
    $('img', dialog).src = `${BASE}img/${w.img}.webp`;
    $('img', dialog).alt = w.alt;
    $('h3', dialog).textContent = w.title;
    $('dl', dialog).innerHTML = `<div><dt>Mekân</dt><dd>${w.space}</dd></div><div><dt>Sistem</dt><dd>${w.system}</dd></div><div><dt>Uygulama</dt><dd>ICON Perde &amp; Tasarım</dd></div>`;
    dialog.showModal();
    lenis?.stop();
  });
}
function closeDetail() {
  if (!dialog.open) return;
  dialog.close();
  lenis?.start();
}
$('.detay-kapat').addEventListener('click', () => transition(closeDetail));
dialog.addEventListener('close', () => lenis?.start());
// dialog en üst katmanda olduğundan geçiş de onun içinde oynar
dialog.append($('.gecis').cloneNode(true));
wipe.push(...$$('.gecis i', dialog));

/* ---------- açılış perdesi ---------- */
const hero = $('.hero');
const curtain = new CurtainVideo($('.perde canvas'));
const poster = $('.perde-poster');
let opened = false;

// Logo perde gibi ortadan iki yana açılır, slogan kelime kelime belirir.
const intro = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
  .fromTo('.imza-logo .logo-m', { autoAlpha: 0, y: 28, scale: 0.92 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.3 }, 0)
  .fromTo('.imza-logo .logo-y', { autoAlpha: 0, clipPath: 'inset(0% 50% 0% 50%)' }, { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power2.inOut' }, 0.35)
  .fromTo('.hero-imza h1', { autoAlpha: 0, y: 22, filter: 'blur(10px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.3 }, 1.1);

function finishOpening() {
  if (opened) return;
  opened = true;
  document.body.classList.remove('is-opening');
  lenis?.start();
  intro.play();
  ScrollTrigger.refresh();
}

function showOpenPoster() {
  curtain.canvas.hidden = true;
  poster.hidden = false;
  $('source', poster).srcset = `${BASE}perde/dikey-acik.webp`;
  $('img', poster).src = `${BASE}perde/yatay-acik.webp`;
}

// Beklemek istemeyen kaydırarak, dokunarak ya da tuşa basarak açılışı geçer.
const skipEvents = ['wheel', 'touchmove', 'keydown', 'pointerdown'];
let skipped = false;
function skip() {
  skipEvents.forEach((n) => removeEventListener(n, skip));
  if (opened) return;
  skipped = true;
  curtain.abort?.();
  if (curtain.ready) {
    curtain.seek(1);
    poster.hidden = true;
  } else showOpenPoster();
  finishOpening();
}

async function openCurtain() {
  lenis?.stop();
  skipEvents.forEach((n) => addEventListener(n, skip, { passive: true }));
  await new Promise((r) => setTimeout(r, 500));
  const v = curtain.video;
  if (curtain.gl && v.readyState < 3) await Promise.race([new Promise((r) => v.addEventListener('canplay', r, { once: true })), new Promise((r) => setTimeout(r, 4000))]);
  if (skipped) return;
  gsap.fromTo('.hero-foto', { scale: 1.12 }, { scale: 1, duration: 4.2, ease: 'power2.out' });
  const early = setTimeout(finishOpening, 2100);
  const hidePoster = () => (curtain.ready ? (poster.hidden = true) : requestAnimationFrame(hidePoster));
  v.addEventListener('playing', () => setTimeout(hidePoster, 60), { once: true });
  try {
    await curtain.play(1);
  } catch {
    // oynatılamazsa açık perde görseline yumuşak geçiş
    showOpenPoster();
    gsap.fromTo(poster, { opacity: 0 }, { opacity: 1, duration: 1 });
  }
  clearTimeout(early);
  finishOpening();
}

if (calm) {
  showOpenPoster();
  intro.progress(1);
  finishOpening();
} else {
  openCurtain();
}

/* ---------- üst menü ---------- */
// Açılış ekranı sade kalsın diye menü portfolyoya gelince görünür.
const header = $('.ust');
const works = $('.isler');
const lightSections = [works, $('.koleksiyon')];
function paintHeader() {
  header.classList.toggle('sakli', works.getBoundingClientRect().top > innerHeight * 0.4);
  header.classList.toggle('koyu', lightSections.some((el) => {
    const r = el.getBoundingClientRect();
    return r.top <= 50 && r.bottom > 50;
  }));
}
addEventListener('scroll', paintHeader, { passive: true });
addEventListener('resize', paintHeader);
ScrollTrigger.create({
  start: 0,
  end: 'max',
  onUpdate: (s) => header.classList.toggle('gizli', s.direction > 0 && s.scroll() > innerHeight),
});
paintHeader();

/* ---------- akşam perdesi ---------- */
let dusk;
const kesif = $('.kesif');
new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return;
  o.disconnect();
  dusk = new CurtainVideo($('.kesif-perde canvas'));
  dusk.video.addEventListener('loadeddata', () => dusk.seek(calm ? 1 : 0.999), { once: true });
}, { rootMargin: '150% 0px' }).observe(kesif);

$('.kesif form').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const ok = f.ad.value.trim() && f.tel.value.replace(/\D/g, '').length >= 10;
  $('.form-durum').textContent = ok
    ? 'Prototip olduğu için talep gönderilmedi. Yayında bu bilgiler size ulaşacak.'
    : 'Adınızı ve 10 haneli telefon numaranızı yazın.';
});

/* ---------- scroll hareketleri ---------- */
if (!calm) {
  // düzen sırasıyla kurulur ki sabitlenen bölümler doğru hesaplansın
  gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: '+=80%', pin: true, scrub: true } })
    .to('.perde, .perde-poster', { scaleX: 1.32, ease: 'none' }, 0)
    .to('.hero-sahne', { scale: 1.14, ease: 'none' }, 0)
    .to('.hero-imza', { yPercent: -12, ease: 'none' }, 0);

  const mm = gsap.matchMedia();
  mm.add('(min-width: 861px)', () => {
    const dist = () => rail.scrollWidth - innerWidth;
    const slide = gsap.to(rail, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.isler', start: 'top top', end: () => '+=' + dist(), pin: '.isler-sabit', scrub: 0.6, invalidateOnRefresh: true } });
    $$('.is').forEach((card) => {
      const fig = $('figure', card);
      gsap.fromTo(fig, { clipPath: 'inset(0% 50% 0% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out', scrollTrigger: { trigger: card, containerAnimation: slide, start: 'left 98%', end: 'left 48%', scrub: true } });
      gsap.fromTo($('img', card), { xPercent: -9 }, { xPercent: 9, ease: 'none', scrollTrigger: { trigger: card, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true } });
    });
  });
  mm.add('(max-width: 860px)', () => {
    $$('.is').forEach((card) => {
      gsap.fromTo($('figure', card), { clipPath: 'inset(0% 50% 0% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out', scrollTrigger: { trigger: card, start: 'top 92%', end: 'top 45%', scrub: true } });
    });
  });

  const state = { p: 1 };
  gsap.timeline({ scrollTrigger: { trigger: kesif, start: 'top top', end: 'bottom bottom', scrub: true } })
    .to(state, { p: 0, duration: 0.6, ease: 'none', onUpdate: () => dusk?.seek(state.p) }, 0.14)
    .fromTo('.kesif-foto', { scale: 1.1 }, { scale: 1, duration: 1, ease: 'none' }, 0)
    .fromTo('.kesif-kutu', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.2 }, 0.76)
    .set({}, {}, 1);
}

addEventListener('load', () => {
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  paintHeader();
});
