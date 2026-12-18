/* =========================================================
   PITSTOP RACER
   ========================================================= */

(() => {
  const lenis = new Lenis({
    lerp: 0.08,
    wheelMultiplier: 0.5,
    touchMultiplier: 0.5,
    smoothWheel: true,
    smoothTouch: false,
  });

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
  });
  gsap.ticker.lagSmoothing(0);

  gsap.registerPlugin(ScrollTrigger);
  lenis.on('scroll', ScrollTrigger.update);

  const cursorDot = document.querySelector('.cursor-dot');
  if (cursorDot) {
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (isFinePointer) {
      let mouseX = window.innerWidth / 2;
      let mouseY = window.innerHeight / 2;
      let cursorX = mouseX;
      let cursorY = mouseY;

      document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
      });

      function animateCursor() {
        cursorX += (mouseX - cursorX) * 0.15;
        cursorY += (mouseY - cursorY) * 0.15;
        cursorDot.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
        requestAnimationFrame(animateCursor);
      }
      animateCursor();

      const interactiveSel = 'a, button, input, textarea, select, [role="button"]';
      document.querySelectorAll(interactiveSel).forEach((el) => {
        el.addEventListener('mouseenter', () => cursorDot.classList.add('is-hover'));
        el.addEventListener('mouseleave', () => cursorDot.classList.remove('is-hover'));
      });

      document.addEventListener('mousedown', () => cursorDot.classList.add('is-down'));
      document.addEventListener('mouseup', () => cursorDot.classList.remove('is-down'));
    }
  }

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

  gsap.to('.page-desc', { opacity: 1, duration: 1.2, ease: 'power2.out', delay: 0.7 });
  gsap.to('.back-link', { opacity: 1, duration: 1, ease: 'power2.out', delay: 0.3 });
  gsap.to('.project-info', { opacity: 1, duration: 1.2, ease: 'power2.out', delay: 1 });
  gsap.to('.project-info__col', { opacity: 1, duration: 1, ease: 'power2.out', stagger: 0.15, delay: 1.2 });

  function revealRail() {
    gsap.to(railLines, {
      opacity: 1,
      duration: 0.6,
      ease: 'power2.out',
      stagger: 0.05,
      delay: 1,
    });
  }

  revealRail();

  const pageTitleEl = document.querySelector('.page-title');
  let pageTitleLetters = [];
  if (pageTitleEl) {
    const titleText = pageTitleEl.textContent.trim();
    pageTitleEl.textContent = '';
    pageTitleLetters = titleText.split('').map((ch) => {
      const span = document.createElement('span');
      span.className = ch === ' '
        ? 'page-title__letter page-title__space'
        : 'page-title__letter';
      span.textContent = ch === ' ' ? ' ' : ch;
      pageTitleEl.appendChild(span);
      return span;
    });
  }

  function revealPageTitle() {
    if (!pageTitleLetters.length) return;
    gsap.to(pageTitleLetters, {
      opacity: 1,
      y: 0,
      duration: 1.1,
      ease: 'power2.out',
      stagger: 0.07,
      delay: 0.5,
    });
  }

  gsap.from('.badge', { opacity: 0, y: 10, duration: 1, ease: 'power2.out', delay: 0.3 });
  revealPageTitle();

  const scrollIndicator = document.querySelector('.scroll-indicator');
  if (scrollIndicator) {
    setTimeout(() => scrollIndicator.classList.add('is-visible'), 1200);
    window.addEventListener('scroll', () => {
      if (window.scrollY > 60) scrollIndicator.classList.remove('is-visible');
    }, { passive: true });
  }

  const carousel = document.querySelector('.boostbox-carousel');
  if (carousel) {
    const slides = [...carousel.querySelectorAll('.boostbox-carousel__slide')];
    const slideImages = [...carousel.querySelectorAll('.boostbox-carousel__slide > img')];
    const expandButtons = [...carousel.querySelectorAll('.boostbox-carousel__expand')];
    const exerciseButtons = [...document.querySelectorAll('.boostbox-exercise')];
    const exerciseImages = exerciseButtons.map((button) => button.querySelector('img')).filter(Boolean);
    const exerciseGroups = {
      exercises: exerciseButtons.filter((button) => !button.classList.contains('boostbox-home')).map((button) => button.querySelector('img')).filter(Boolean),
      home: exerciseButtons.filter((button) => button.classList.contains('boostbox-home')).map((button) => button.querySelector('img')).filter(Boolean),
      powerpack: exerciseButtons.filter((button) => button.classList.contains('boostbox-powerpack')).map((button) => button.querySelector('img')).filter(Boolean),
      dashboard: exerciseButtons.filter((button) => button.classList.contains('boostbox-dashboard')).map((button) => button.querySelector('img')).filter(Boolean),
    };
    const dots = [...carousel.querySelectorAll('.boostbox-carousel__dot')];
    const previousButton = carousel.querySelector('.boostbox-carousel__arrow--prev');
    const nextButton = carousel.querySelector('.boostbox-carousel__arrow--next');
    const lightbox = document.querySelector('.boostbox-lightbox');
    const lightboxImage = lightbox?.querySelector('.boostbox-lightbox__image');
    const lightboxClose = lightbox?.querySelector('.boostbox-lightbox__close');
    const lightboxPrevious = lightbox?.querySelector('.boostbox-lightbox__arrow--prev');
    const lightboxNext = lightbox?.querySelector('.boostbox-lightbox__arrow--next');
    let activeSlide = 0;
    let lightboxImages = slideImages;
    let closeTimer;

    function showSlide(index) {
      activeSlide = (index + slides.length) % slides.length;
      slides.forEach((slide, slideIndex) => {
        slide.classList.toggle('is-active', slideIndex === activeSlide);
      });
      dots.forEach((dot, dotIndex) => {
        const isActive = dotIndex === activeSlide;
        dot.classList.toggle('is-active', isActive);
        if (isActive) {
          dot.setAttribute('aria-current', 'true');
        } else {
          dot.removeAttribute('aria-current');
        }
      });
    }

    previousButton?.addEventListener('click', () => showSlide(activeSlide - 1));
    nextButton?.addEventListener('click', () => showSlide(activeSlide + 1));
    dots.forEach((dot, dotIndex) => {
      dot.addEventListener('click', () => showSlide(dotIndex));
    });

    function closeLightbox() {
      if (!lightbox || !lightboxImage) return;
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-lightbox-open');
      lenis.start();
      clearTimeout(closeTimer);
      closeTimer = window.setTimeout(() => {
        lightboxImage.removeAttribute('src');
        lightboxImage.removeAttribute('alt');
      }, 550);
    }

    function openLightbox(image) {
      if (!lightbox || !lightboxImage) return;
      clearTimeout(closeTimer);
      if (exerciseGroups.home.includes(image)) {
        lightboxImages = exerciseGroups.home;
      } else if (exerciseGroups.powerpack.includes(image)) {
        lightboxImages = exerciseGroups.powerpack;
      } else if (exerciseGroups.dashboard.includes(image)) {
        lightboxImages = exerciseGroups.dashboard;
      } else if (exerciseGroups.exercises.includes(image)) {
        lightboxImages = exerciseGroups.exercises;
      } else {
        lightboxImages = slideImages;
      }
      const imageIndex = lightboxImages.indexOf(image);
      if (imageIndex >= 0) activeSlide = imageIndex;
      lightboxImage.src = image.currentSrc || image.src;
      lightboxImage.alt = image.alt;
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-lightbox-open');
      lenis.stop();
      lightboxClose?.focus();
    }

    function showLightboxSlide(index) {
      if (!lightbox?.classList.contains('is-open')) return;
      activeSlide = (index + lightboxImages.length) % lightboxImages.length;
      const image = lightboxImages[activeSlide];
      lightboxImage.src = image.currentSrc || image.src;
      lightboxImage.alt = image.alt;
    }

    expandButtons.forEach((button, buttonIndex) => {
      button.addEventListener('click', () => openLightbox(slideImages[buttonIndex]));
    });
    exerciseButtons.forEach((button, buttonIndex) => {
      button.addEventListener('click', () => openLightbox(exerciseImages[buttonIndex]));
    });
    lightboxPrevious?.addEventListener('click', () => showLightboxSlide(activeSlide - 1));
    lightboxNext?.addEventListener('click', () => showLightboxSlide(activeSlide + 1));
    let lastWheelNavigation = 0;
    lightbox?.addEventListener('wheel', (event) => {
      if (!lightbox.classList.contains('is-open')) return;
      event.preventDefault();
      const now = Date.now();
      if (now - lastWheelNavigation < 450) return;
      lastWheelNavigation = now;
      showLightboxSlide(activeSlide + (event.deltaY > 0 ? 1 : -1));
    }, { passive: false });
    lightboxClose?.addEventListener('click', closeLightbox);
    lightbox?.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && lightbox?.classList.contains('is-open')) {
        closeLightbox();
      }
      if (lightbox?.classList.contains('is-open')) {
        if (event.key === 'ArrowLeft') showLightboxSlide(activeSlide - 1);
        if (event.key === 'ArrowRight') showLightboxSlide(activeSlide + 1);
      }
    });
  }


  const ideaEl = document.querySelector('.idea');
  if (ideaEl) {
    let ideaRevealed = false;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !ideaRevealed) {
          ideaRevealed = true;
          gsap.to(ideaEl, { opacity: 1, duration: 1.2, ease: 'power2.out' });
          io.disconnect();
        }
      });
    }, { threshold: 0.3 });
    io.observe(ideaEl);
  }

  // =========================================================
  // MARQUEE
  // =========================================================
  const marqueeEl = document.querySelector('.project-marquee');
  if (marqueeEl) {
    gsap.to(marqueeEl, {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: marqueeEl,
        start: 'top 90%',
        toggleActions: 'play none none reverse',
      },
    });
  }

  const marqueeTrack = document.querySelector('.project-marquee__track');
  if (marqueeTrack) {
    const half = marqueeTrack.scrollWidth / 2;
    gsap.to(marqueeTrack, { x: -half, duration: 22, ease: 'none', repeat: -1, modifiers: { x: (x) => `${parseFloat(x) % half}px` } });
  }

  // =========================================================
  // TIMER
  // =========================================================
  const timerEl = document.querySelector('.timer');
  if (timerEl) {
    gsap.to(timerEl, {
      opacity: 1,
      y: 0,
      duration: 1.2,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: timerEl,
        start: 'top 80%',
        toggleActions: 'play none none reverse',
      },
    });
  }

  // =========================================================
  // PROCESS — sticky phase tracker + step reveals
  // =========================================================
  const PHASES = ['phase-1', 'phase-2', 'phase-3', 'phase-4', 'phase-5'];
  const trackItems = document.querySelectorAll('.proces-track__item');

  gsap.utils.toArray('.proces-step').forEach((step, i) => {
    gsap.to(step, { opacity: 1, y: 0, duration: 1, ease: 'power2.out',
      scrollTrigger: { trigger: step, start: 'top 80%', toggleActions: 'play none none reverse' } });

    ScrollTrigger.create({
      trigger: step,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => {
        if (self.isActive) {
          trackItems.forEach((it) => it.classList.remove('is-active'));
          const item = document.querySelector(`.proces-track__item[data-phase="${PHASES[i]}"]`);
          if (item) item.classList.add('is-active');
        }
      },
    });

    const visual = step.querySelector('.proces-step__visual');
    if (visual) {
      gsap.fromTo(visual, { scale: 0.96 }, {
        scale: 1, ease: 'power2.out', duration: 1.2,
        scrollTrigger: { trigger: step, start: 'top 75%', toggleActions: 'play none none reverse' },
      });
    }
  });

})();
