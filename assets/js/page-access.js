/**
 * Page access
 *
 * The intro page is the entry point for the portfolio. Keep the redirect
 * logic outside the document markup so every page has a clean HTML structure.
 */

(() => {
  const page = document.body?.dataset.page;

  if (page === 'home') {
    if (!sessionStorage.getItem('introCompleted')) {
      window.location.replace('intro.html');
      return;
    }

    sessionStorage.removeItem('introCompleted');
  }

  if (page === 'project' && !localStorage.getItem('introShown')) {
    window.location.replace('intro.html');
  }
})();
