// =========================================================
// SETUP — Lenis + GSAP
// =========================================================

function isMobile() {
  return (
    window.matchMedia('(hover: none)').matches ||
    window.matchMedia('(pointer: coarse)').matches
  );
}

const lenis = new Lenis({
  lerp: 0.1,
  wheelMultiplier: 0.5,
  touchMultiplier: 0.5,
  smoothWheel: true,
  smoothTouch: false,
});

gsap.registerPlugin(ScrollTrigger);

lenis.on('scroll', ScrollTrigger.update);

// =========================================================
// PROJECTS CAROUSEL — Swiper coverflow
// =========================================================

const projectsSwiperEl = document.querySelector('.projects-swiper');
if (projectsSwiperEl && typeof Swiper !== 'undefined') {
  new Swiper(projectsSwiperEl, {
    grabCursor: true,
    centeredSlides: true,
    slidesPerView: 'auto',
    loop: true,
    spaceBetween: 72,
    speed: 1000,
    watchSlidesProgress: true,
    keyboard: {
      enabled: true,
    },
    pagination: {
      el: '.projects-pagination',
      clickable: true,
    },
  });
}

// =========================================================
// PROGRESS RAIL — 17 lines on the right edge
// =========================================================

const RAIL_COUNT = 17;
const RAIL_BASE = 18;
const RAIL_MAX = 120;
const RAIL_SIGMA = 1.15;
const RAIL_COLOR_BASE = [150, 150, 150];
const RAIL_COLOR_ACTIVE = [255, 68, 0];

const railEl = document.querySelector('.progress-rail');
const railLines = [];
if (railEl) {
  for (let i = 0; i < RAIL_COUNT; i++) {
    const line = document.createElement('span');
    line.className = 'progress-rail__line';
    line.style.opacity = '0';
    railEl.appendChild(line);
    railLines.push(line);
  }
}

let railTarget = 0;
let railCurrent = 0;

function updateRailTarget() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  railTarget = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
}
window.addEventListener('scroll', updateRailTarget, { passive: true });
window.addEventListener('resize', updateRailTarget);
updateRailTarget();

// =========================================================
// MENU NAVIGATION — section links, active state, smooth scroll
// =========================================================

const MENU_SECTIONS = ['home', 'about-me', 'expertise', 'projects', 'contact'];
const menuLinks = {};
document.querySelectorAll('.menu-link').forEach((link) => {
  menuLinks[link.dataset.section] = link;
});

let activeMenuSection = null;

function updateActiveSection() {
  const mid = window.innerHeight * 0.5;
  let current = MENU_SECTIONS[0];
  for (const id of MENU_SECTIONS) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= mid) current = id;
  }
  if (current !== activeMenuSection) {
    if (activeMenuSection && menuLinks[activeMenuSection]) {
      menuLinks[activeMenuSection].classList.remove('is-active');
    }
    activeMenuSection = current;
    if (menuLinks[activeMenuSection]) menuLinks[activeMenuSection].classList.add('is-active');
  }
}
updateActiveSection();

document.querySelectorAll('.menu-link').forEach((link) => {
  link.addEventListener('click', (e) => {
    const targetId = link.getAttribute('href');
    if (!targetId || !targetId.startsWith('#')) return;
    const target = document.querySelector(targetId);
    if (!target) return;

    e.preventDefault();

    if (targetId === '#home') {
      lenis.scrollTo(0, {
        duration: 3,
        easing: (t) => 1 - Math.pow(1 - t, 3),
      });
      return;
    }

    lenis.scrollTo(target, {
      offset: 0,
      duration: 1,
      easing: (t) => 1 - Math.pow(1 - t, 3),
    });
  });
});

// =========================================================
// MENU LETTER ANIMATIONS — wave reveal on hover
// =========================================================

const menuToggleEl = document.querySelector('.menu-toggle');
const menuLinkLetters = new Map();

document.querySelectorAll('.menu-link').forEach((link) => {
  const text = link.textContent.trim();
  link.textContent = '';
  const letters = text.split('').map((ch) => {
    const span = document.createElement('span');
    span.className = 'menu-link__letter';
    span.textContent = ch === ' ' ? ' ' : ch;
    link.appendChild(span);
    return span;
  });
  menuLinkLetters.set(link, letters);
});

function playMenuLetters(link, stagger, duration) {
  const letters = menuLinkLetters.get(link);
  if (!letters || !letters.length) return;
  gsap.fromTo(
    letters,
    { opacity: 0, y: 10 },
    { opacity: 1, y: 0, duration, ease: 'power2.out', stagger, overwrite: true }
  );
}

function resetMenuLetters(link) {
  const letters = menuLinkLetters.get(link);
  if (!letters) return;
  gsap.to(letters, {
    opacity: 0,
    y: 10,
    duration: 0.3,
    ease: 'power2.in',
    overwrite: true
  });
}

menuToggleEl.addEventListener('mouseenter', () => {
  menuLinkLetters.forEach((letters, link) => playMenuLetters(link, 0.04, 0.35));
});

document.querySelectorAll('.menu-link').forEach((link) => {
  link.addEventListener('mouseenter', () => playMenuLetters(link, 0.03, 0.5));
});

// =========================================================
// TICKER — Lenis RAF + rail update + active section
// =========================================================

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);

  railCurrent += (railTarget - railCurrent) * 0.1;
  const active = railCurrent * (RAIL_COUNT - 1);
  for (let i = 0; i < RAIL_COUNT; i++) {
    const d = i - active;
    const factor = Math.exp(-(d * d) / (2 * RAIL_SIGMA * RAIL_SIGMA));
    const line = railLines[i];
    line.style.width = (RAIL_BASE + (RAIL_MAX - RAIL_BASE) * factor).toFixed(1) + 'px';
    const r = Math.round(RAIL_COLOR_BASE[0] + (RAIL_COLOR_ACTIVE[0] - RAIL_COLOR_BASE[0]) * factor);
    const g = Math.round(RAIL_COLOR_BASE[1] + (RAIL_COLOR_ACTIVE[1] - RAIL_COLOR_BASE[1]) * factor);
    const b = Math.round(RAIL_COLOR_BASE[2] + (RAIL_COLOR_ACTIVE[2] - RAIL_COLOR_BASE[2]) * factor);
    line.style.backgroundColor = `rgba(${r}, ${g}, ${b}, ${(0.4 + 0.6 * factor).toFixed(3)})`;
  }

  updateActiveSection();
});
gsap.ticker.lagSmoothing(0);

// =========================================================
// CUSTOM CURSOR — orange dot follows the pointer
// =========================================================

const cursorDot = document.querySelector('.cursor-dot');
if (cursorDot && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const xTo = gsap.quickTo(cursorDot, 'x', { duration: 0.15, ease: 'power2.out' });
  const yTo = gsap.quickTo(cursorDot, 'y', { duration: 0.15, ease: 'power2.out' });
  window.addEventListener('mousemove', (e) => {
    xTo(e.clientX);
    yTo(e.clientY);
  });

  const interactiveSel = 'a, button, .expertise-card, input, textarea, select, [role="button"]';
  document.querySelectorAll(interactiveSel).forEach((el) => {
    el.addEventListener('mouseenter', () => cursorDot.classList.add('is-hover'));
    el.addEventListener('mouseleave', () => cursorDot.classList.remove('is-hover'));
  });

  window.addEventListener('mousedown', () => cursorDot.classList.add('is-down'));
  window.addEventListener('mouseup', () => cursorDot.classList.remove('is-down'));
}

// The standalone intro page has already completed before this script runs.
document.addEventListener('DOMContentLoaded', () => {
  revealWelcome();
  revealWidgets();
  revealRail();
  revealMenu();
  revealScrollIndicator();
});

// =========================================================
// HERO SCROLL — welcome fade, then images scroll up
// =========================================================

const heroImages = gsap.utils.toArray('.hero img');

const fadeDist = 1100;
const imageDist = 1600;
const compositionHeight = () => isMobile()
  ? window.innerHeight
  : Math.min(window.innerHeight, window.innerWidth * 0.5625);

const heroTl = gsap.timeline({
  scrollTrigger: {
    trigger: '.hero',
    start: 'top top',
    end: '+=' + (fadeDist + imageDist),
    scrub: 1,
    pin: true,
    invalidateOnRefresh: true,
  },
});

heroTl.to('.welcome-text', {
  opacity: 0,
  scale: 0.92,
  filter: 'blur(14px)',
  ease: 'power2.inOut',
  duration: fadeDist,
});

heroTl.to(heroImages, {
  y: () => `-=${compositionHeight() * 1.1}`,
  ease: 'none',
  duration: imageDist,
});

// =========================================================
// REVEAL FUNCTIONS — called after intro finishes
// =========================================================

function revealWidgets() {
  gsap.to('.brand', {
    opacity: 1,
    duration: 0.8,
    ease: 'power2.out',
    delay: 1,
  });

  gsap.utils.toArray('.status-box').forEach((box, i) => {
    gsap.to(box, {
      opacity: 1,
      y: 0,
      duration: 1.1,
      ease: 'power2.out',
      delay: 1 + i * 0.15,
    });
  });
}

function revealRail() {
  gsap.to(railLines, {
    opacity: 1,
    duration: 0.6,
    ease: 'power2.out',
    stagger: 0.05,
    delay: 1,
  });
}

function revealMenu() {
  gsap.to('.menu-toggle', {
    opacity: 1,
    duration: 0.8,
    ease: 'power2.out',
    delay: 1,
  });
}

// =========================================================
// CONTENT ANIMATIONS — text splits, cards, images
// =========================================================

// Welcome text — split into letters (hidden until intro finishes)
const welcomeTextEl = document.querySelector('.welcome-text');
let welcomeLetters = [];
if (welcomeTextEl) {
  const innerSpan = welcomeTextEl.querySelector('.welcome-text-inner');
  const welcomeText = innerSpan ? innerSpan.textContent.trim() : welcomeTextEl.textContent.trim();
  welcomeTextEl.textContent = '';
  if (innerSpan) {
    welcomeTextEl.appendChild(innerSpan);
    innerSpan.textContent = '';
  }
  welcomeLetters = welcomeText.split('').map((ch) => {
    const span = document.createElement('span');
    span.className = 'welcome-text__letter';
    span.textContent = ch === ' ' ? ' ' : ch;
    if (innerSpan) {
      innerSpan.appendChild(span);
    } else {
      welcomeTextEl.appendChild(span);
    }
    return span;
  });
}

function revealWelcome() {
  if (!welcomeLetters.length) return;
  gsap.to(welcomeLetters, {
    opacity: 1,
    y: 0,
    duration: 1.1,
    ease: 'power2.out',
    stagger: 0.14,
  });
}

// About Me title — letters appear one by one
const aboutMeTitleEl = document.querySelector('.about-me-title');
if (aboutMeTitleEl) {
  const titleText = aboutMeTitleEl.textContent.trim();
  aboutMeTitleEl.textContent = '';
  const titleLetters = titleText.split('').map((ch) => {
    const span = document.createElement('span');
    span.className = 'about-me-title__letter';
    span.textContent = ch === ' ' ? ' ' : ch;
    aboutMeTitleEl.appendChild(span);
    return span;
  });

  gsap.to(titleLetters, {
    opacity: 1,
    y: 0,
    duration: 0.5,
    ease: 'power2.out',
    stagger: 0.06,
    scrollTrigger: {
      trigger: aboutMeTitleEl,
      start: 'top 85%',
      toggleActions: 'play none none reverse',
    },
  });
}

// About Me image — fade in
gsap.to('.about-me-image', {
  opacity: 1,
  y: 0,
  duration: 1.1,
  ease: 'power2.out',
  scrollTrigger: {
    trigger: '.about-me-image',
    start: 'top 80%',
    toggleActions: 'play none none reverse',
  },
});

// About Me text — fade in
gsap.to('.about-me-text', {
  opacity: 1,
  y: 0,
  duration: 1.1,
  ease: 'power2.out',
  scrollTrigger: {
    trigger: '.about-me-text',
    start: 'top 80%',
    toggleActions: 'play none none reverse',
  },
});

// Contact title — letters appear one by one
const contactTitleEl = document.querySelector('.contact-title');
if (contactTitleEl) {
  const titleText = contactTitleEl.textContent.trim();
  contactTitleEl.textContent = '';
  const titleLetters = titleText.split('').map((ch) => {
    const span = document.createElement('span');
    span.className = 'contact-title__letter';
    span.textContent = ch === ' ' ? ' ' : ch;
    contactTitleEl.appendChild(span);
    return span;
  });

  gsap.to(titleLetters, {
    opacity: 1,
    y: 0,
    duration: 0.5,
    ease: 'power2.out',
    stagger: 0.06,
    scrollTrigger: {
      trigger: contactTitleEl,
      start: 'top 85%',
      toggleActions: 'play none none reverse',
    },
  });
}

// Contact card — fade in
gsap.to('.contact-card', {
  opacity: 1,
  y: 0,
  duration: 1.1,
  ease: 'power2.out',
  scrollTrigger: {
    trigger: '.contact-card',
    start: 'top 85%',
    toggleActions: 'play none none reverse',
  },
});

// Thank You bar — fade in
gsap.to('.thank-you-bar', {
  opacity: 1,
  y: 0,
  duration: 1.1,
  ease: 'power2.out',
  scrollTrigger: {
    trigger: '.thank-you-bar',
    start: 'top 85%',
    toggleActions: 'play none none reverse',
  },
});

// Expertise title — letters appear one by one
const expertiseTitleEl = document.querySelector('.expertise-title');
if (expertiseTitleEl) {
  const titleText = expertiseTitleEl.textContent.trim();
  expertiseTitleEl.textContent = '';
  const titleLetters = titleText.split('').map((ch) => {
    const span = document.createElement('span');
    span.className = 'expertise-title__letter';
    span.textContent = ch === ' ' ? ' ' : ch;
    expertiseTitleEl.appendChild(span);
    return span;
  });

  gsap.to(titleLetters, {
    opacity: 1,
    y: 0,
    duration: 0.5,
    ease: 'power2.out',
    stagger: 0.06,
    scrollTrigger: {
      trigger: expertiseTitleEl,
      start: 'top 85%',
      toggleActions: 'play none none reverse',
    },
  });
}

// Expertise cards — fade in + hover scale
gsap.utils.toArray('.expertise-card').forEach((card, i) => {
  gsap.to(card, {
    opacity: 1,
    y: 0,
    duration: 1.1,
    ease: 'power2.out',
    delay: i * 0.12,
    scrollTrigger: {
      trigger: card,
      start: 'top 80%',
      toggleActions: 'play none none reverse',
    },
  });

  card.addEventListener('mouseenter', () => {
    gsap.to(card, { scale: 1.06, duration: 0.35, ease: 'power2.out' });
  });
  card.addEventListener('mouseleave', () => {
    gsap.to(card, { scale: 1, duration: 0.35, ease: 'power2.out' });
  });
});

// Project cards — short card-level fade in
gsap.utils.toArray('.project-card').forEach((card) => {
  const targetOpacity = card.classList.contains('swiper-slide-active') ? 1 : 0.8;

  gsap.fromTo(card,
    { opacity: 0 },
    {
      opacity: targetOpacity,
      duration: 0.5,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: card,
        start: 'top 80%',
        toggleActions: 'play none none reverse',
      },
      onComplete: () => gsap.set(card, { clearProps: 'opacity' }),
    }
  );
});

// =========================================================
// SCROLL INDICATOR — show after intro, hide on scroll
// =========================================================

const scrollIndicator = document.querySelector('.scroll-indicator');
let scrollIndicatorHidden = false;

function revealScrollIndicator() {
  if (!scrollIndicator) return;
  scrollIndicator.classList.add('is-visible');
}

function hideScrollIndicator() {
  if (!scrollIndicator || scrollIndicatorHidden) return;
  scrollIndicatorHidden = true;
  scrollIndicator.classList.remove('is-visible');
}

window.addEventListener('scroll', hideScrollIndicator, { passive: true });

// =========================================================
// DATE/TIME — live clock in status widget
// =========================================================

function updateDateTime() {
  const datetimeBox = document.getElementById('datetime-box');
  if (!datetimeBox) return;

  const now = new Date();
  const day = now.getDate();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');

  datetimeBox.textContent = `${day}-${month}-${year}  ${hours}:${minutes}:${seconds}`;
}

updateDateTime();
setInterval(updateDateTime, 1000);

// =========================================================
// PAGE TRANSITION — fade to black before navigating
// =========================================================

const fadeOverlay = document.getElementById('fade-overlay');

document.querySelectorAll('a[href="pitstop-racer.html"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = link.getAttribute('href');
    gsap.to(fadeOverlay, {
      opacity: 1,
      duration: 0.8,
      ease: 'power2.inOut',
      onComplete: () => {
        window.location.href = target;
      },
    });
  });
});
