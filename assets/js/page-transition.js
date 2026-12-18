(() => {
  const overlay = document.getElementById('fade-overlay');
  if (!overlay) return;

  const duration = document.body.dataset.page === 'project' ? 400 : 900;
  overlay.style.transition = `opacity ${duration}ms ${duration === 400 ? 'ease' : 'ease'}`;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      overlay.style.opacity = '0';
    });
  });

  document.querySelectorAll('a[href]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return;
      if (href.startsWith('http') && !href.includes(location.hostname)) return;

      if (href === 'index.html' || href.startsWith('index.html#')) {
        sessionStorage.setItem('introCompleted', 'true');
      }

      event.preventDefault();
      overlay.style.opacity = '1';
      window.setTimeout(() => {
        window.location.href = href;
      }, duration);
    });
  });
})();