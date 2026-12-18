(() => {
  const intro = document.getElementById('intro');
  const wheel = document.getElementById('intro-wheel');
  const counter = document.getElementById('intro-counter');
  const mobileWarning = document.getElementById('intro-mobile-warning');
  const isMobile = window.matchMedia('(hover: none), (pointer: coarse)').matches
    || window.matchMedia('(max-width: 768px)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration = reducedMotion ? 300 : 5000;
  const startTime = performance.now();
  let frameId;
  const blockedEvents = ['click', 'pointerdown', 'wheel', 'touchmove', 'keydown'];

  if (isMobile) {
    mobileWarning.classList.add('is-visible');
    document.body.classList.add('is-mobile-blocked');
    return;
  }

  const blockInteraction = (event) => {
    event.preventDefault();
  };

  blockedEvents.forEach((eventName) => {
    window.addEventListener(eventName, blockInteraction, { capture: true, passive: false });
  });

  const updateWheel = (progress) => {
    if (reducedMotion) {
      wheel.style.transform = 'rotate(0deg)';
      return;
    }

    const easedProgress = progress * progress * (3 - 2 * progress);
    const rotation = easedProgress * 1080;
    wheel.style.transform = `rotate(${rotation}deg)`;
  };

  const updateCounter = (now) => {
    const progress = Math.min(1, (now - startTime) / duration);
    const easedProgress = progress * progress * (3 - 2 * progress);
    counter.textContent = `${String(Math.round(easedProgress * 100)).padStart(3, '0')}%`;
    updateWheel(progress);

    if (progress < 1) {
      frameId = requestAnimationFrame(updateCounter);
    } else {
      finishIntro();
    }
  };

  const finishIntro = () => {
    cancelAnimationFrame(frameId);
    blockedEvents.forEach((eventName) => {
      window.removeEventListener(eventName, blockInteraction, { capture: true });
    });
    wheel.style.transform = 'rotate(0deg)';
    intro.classList.add('is-fading');
    sessionStorage.setItem('introCompleted', 'true');
    localStorage.setItem('introShown', 'true');

    window.setTimeout(() => {
      window.location.replace('index.html');
    }, reducedMotion ? 0 : 1400);
  };

  requestAnimationFrame(updateCounter);
})();