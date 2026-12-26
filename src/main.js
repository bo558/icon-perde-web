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
import { PRODUCTS, WORKS, CATALOG } from './data.js';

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

const intro = gsap.timeline({ paused: true })
  .from('.hero h1 .satir > span', { yPercent: 115, duration: 1.3, stagger: 0.12, ease: 'power4.out' }, 0)
  .from('.hero-metin p, .hero-eylem', { autoAlpha: 0, y: 24, duration: 0.9, stagger: 0.1 }, 0.35)
  .from('.ust, .gun', { autoAlpha: 0, duration: 0.8 }, 0.4);

function finishOpening() {
  if (opened) return;
  opened = true;
  document.body.classList.remove('is-opening');
  lenis?.start();
  intro.play();
  ScrollTrigger.refresh();
  setTimeout(() => bootStudio(), 1500); // açılış bitince, kaydırmadan önce hazırla
}

async function openCurtain() {
  lenis?.stop();
  lenis?.scrollTo(0, { immediate: true, force: true });
  scrollTo(0, 0);
  opened = false;
  document.body.classList.add('is-opening');
  intro.pause(0);
  curtain.canvas.hidden = false;
  poster.hidden = false;
  gsap.set('.perde', { opacity: 1 });
  gsap.set('.perde-imza, .gec', { autoAlpha: 1, y: 0 });
  await new Promise((r) => setTimeout(r, 900));
  const v = curtain.video;
  if (curtain.gl && v.readyState < 3) await Promise.race([new Promise((r) => v.addEventListener('canplay', r, { once: true })), new Promise((r) => setTimeout(r, 4000))]);
  gsap.to('.perde-imza', { autoAlpha: 0, y: -30, duration: 0.6 });
  gsap.fromTo('.hero-foto', { scale: 1.18 }, { scale: 1.04, duration: 4.2, ease: 'power2.out' });
  const early = setTimeout(finishOpening, 2100);
  const hidePoster = () => (curtain.ready ? (poster.hidden = true) : requestAnimationFrame(hidePoster));
  v.addEventListener('playing', () => setTimeout(hidePoster, 60), { once: true });
  try {
    await curtain.play(1);
  } catch {
    // oynatılamazsa açık perde görseline yumuşak geçiş
    curtain.canvas.hidden = true;
    poster.hidden = false;
    $('source', poster).srcset = `${BASE}perde/dikey-acik.webp`;
    $('img', poster).src = `${BASE}perde/yatay-acik.webp`;
    gsap.fromTo(poster, { opacity: 0 }, { opacity: 1, duration: 1 });
  }
  clearTimeout(early);
  gsap.set('.gec', { autoAlpha: 0 });
  finishOpening();
}

$('.gec').addEventListener('click', () => {
  curtain.abort?.();
  curtain.seek(1);
  poster.hidden = true;
  gsap.set('.perde-imza, .gec', { autoAlpha: 0 });
  finishOpening();
});
$('.tekrar').addEventListener('click', openCurtain);

if (calm) {
  poster.hidden = false;
  $('source', poster).srcset = `${BASE}perde/dikey-acik.webp`;
  $('img', poster).src = `${BASE}perde/yatay-acik.webp`;
  gsap.set('.perde-imza, .gec, .tekrar', { display: 'none' });
  intro.progress(1);
  finishOpening();
} else {
  openCurtain();
}

/* ---------- ışık atölyesi ---------- */
const studyo = $('.studyo');
const slider = $('.studyo-ayar input');
const tabs = $('.studyo-sekme');
let studio;
let progress = 0;
let current = -1;
let manual = null;
let visible = false;

const clock = (t) => {
  const m = Math.round((7.5 + t * 12) * 60);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};
const ease = gsap.parseEase('power2.inOut');

PRODUCTS.forEach((p, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.role = 'tab';
  b.textContent = p.name;
  b.addEventListener('click', () => {
    if (calm) {
      progress = (i + 0.6) / 4;
      update();
      return;
    }
    const st = ScrollTrigger.getById('studyo');
    lenis.scrollTo(st.start + (st.end - st.start) * ((i + 0.55) / 4), { duration: 1.2 });
  });
  tabs.append(b);
});

function update() {
  const i = Math.min(3, Math.floor(progress * 4));
  const local = progress * 4 - i;
  const p = PRODUCTS[i];
  if (i !== current) {
    current = i;
    manual = null;
    $('.studyo-ad').textContent = p.name;
    $('.studyo-aciklama').textContent = p.text;
    $('.studyo-ayar span').textContent = p.control;
    $$('button', tabs).forEach((b, k) => b.setAttribute('aria-selected', String(k === i)));
    if (!calm) gsap.fromTo('.studyo-bilgi > *', { y: 34, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.07, overwrite: true });
  }
  const drop = ease(gsap.utils.clamp(0, 1, local / 0.32));
  const auto = p.from + (p.to - p.from) * ease(gsap.utils.clamp(0, 1, (local - 0.34) / 0.6));
  const k = manual ?? auto;
  if (manual === null) slider.value = Math.round(k * 100);
  $('.studyo-saat output').textContent = clock(progress);
  studio?.setDay(progress);
  studio?.setProduct(p.key, drop, k);
}
slider.addEventListener('input', () => {
  manual = slider.value / 100;
  update();
});

let booting;
function bootStudio() {
  booting ??= (async () => {
    try {
      const { createStudio } = await import('./studio.js');
      const s = createStudio($('.studyo-tuval'));
      await s.warmUp();
      studio = s;
      update();
    } catch (e) {
      console.warn('3D sahne açılamadı, sabit görsel gösteriliyor', e);
      studyo.classList.add('no-3d');
    }
  })();
}
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting;
  if (visible) bootStudio();
}, { rootMargin: '35% 0px' }).observe(studyo);
gsap.ticker.add(() => visible && studio?.render());

if (calm) progress = 0.15;
update();

/* ---------- gün çizgisi ---------- */
const header = $('.ust');
const dayNames = [[0, 'Sabah'], [0.3, 'Öğle'], [0.6, 'İkindi'], [0.85, 'Akşam']];
ScrollTrigger.create({
  start: 0,
  end: 'max',
  onUpdate: (s) => {
    header.classList.toggle('gizli', s.direction > 0 && s.scroll() > innerHeight);
    // stüdyodan önce sabah, stüdyoda sahnenin saati, sonrasında akşam
    const y = s.scroll();
    const top = studyo.getBoundingClientRect().top + scrollY;
    const b = top + studyo.offsetHeight - innerHeight;
    const t = y <= top ? 0 : y >= b ? 1 : (y - top) / (b - top);
    $('.gun-saat').textContent = clock(t);
    $('.gun-ad').textContent = dayNames.findLast(([v]) => t >= v)[1];
    $('.gun-cizgi i').style.transform = `scaleY(${s.progress})`;
  },
});
// üst menü rengi: açık zeminli bölümlerde koyu yazı
$$('.soz, .studyo, .koleksiyon, .atolye').forEach((el) =>
  ScrollTrigger.create({ trigger: el, start: 'top 50px', end: 'bottom 50px', toggleClass: { targets: [header, $('.gun')], className: 'koyu' } }),
);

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
  gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: '+=110%', pin: true, scrub: true } })
    .to('.perde, .perde-poster', { scaleX: 1.32, ease: 'none' }, 0)
    .to('.hero-sahne', { scale: 1.16, ease: 'none' }, 0)
    .fromTo('.hero-isik', { xPercent: -14, opacity: 0.25 }, { xPercent: 16, opacity: 0.85, ease: 'none' }, 0)
    .to('.hero-golge', { opacity: 0.95, ease: 'none' }, 0)
    .to('.hero-metin', { yPercent: -35, autoAlpha: 0, ease: 'power1.in' }, 0.25)
    .to('.tekrar', { autoAlpha: 0, duration: 0.2 }, 0);

  document.fonts.ready.then(() => {
    const split = new SplitText('.soz-metin', { type: 'words', aria: 'none' });
    gsap.fromTo(split.words, { opacity: 0.55 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.soz', start: 'top 72%', end: 'bottom 72%', scrub: true } });
    ScrollTrigger.refresh();
  });

  ScrollTrigger.create({
    id: 'studyo',
    trigger: studyo,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (s) => {
    header.classList.toggle('gizli', s.direction > 0 && s.scroll() > innerHeight);
      if (Math.abs(s.progress - progress) > 0.015) manual = null;
      progress = Math.min(0.999, s.progress);
      update();
    },
  });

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

  gsap.timeline({ scrollTrigger: { trigger: '.doku', start: 'top top', end: 'bottom bottom', scrub: true } })
    .fromTo('.doku-pencere', { clipPath: 'inset(22% 36% 22% 36%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.55, ease: 'power1.inOut' }, 0)
    .fromTo('.doku-pencere img', { scale: 1 }, { scale: 1.9, duration: 1, ease: 'power1.in' }, 0)
    .fromTo('.doku-a', { xPercent: 0 }, { xPercent: -130, duration: 0.55, ease: 'power2.in' }, 0)
    .fromTo('.doku-b', { xPercent: 0 }, { xPercent: 130, duration: 0.55, ease: 'power2.in' }, 0)
    .fromTo('.doku-c', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.2 }, 0.62);

  $$('.adimlar li').forEach((li) => {
    gsap.fromTo($('figure', li), { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: li, start: 'top 90%', end: 'top 35%', scrub: true } });
    gsap.fromTo($('img', li), { yPercent: -10, scale: 1.22 }, { yPercent: 8, scale: 1.22, ease: 'none', scrollTrigger: { trigger: li, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  const state = { p: 1 };
  gsap.timeline({ scrollTrigger: { trigger: kesif, start: 'top top', end: 'bottom bottom', scrub: true } })
    .to(state, { p: 0, duration: 0.6, ease: 'none', onUpdate: () => dusk?.seek(state.p) }, 0)
    .fromTo('.kesif-foto', { scale: 1.15 }, { scale: 1, duration: 1, ease: 'none' }, 0)
    .fromTo('.kesif-kutu', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.2 }, 0.64)
    .set({}, {}, 1);
}

addEventListener('load', () => {
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
});
