(function () {
  const prefetched = new Set();

  function isSameOriginHtml(href) {
    try {
      const url = new URL(href, location.origin);
      if (url.origin !== location.origin) return false;
      if (url.pathname === location.pathname && url.search === location.search) return false;
      return url.pathname.endsWith('.html') || url.pathname === '/';
    } catch {
      return false;
    }
  }

  function prefetch(href) {
    if (!isSameOriginHtml(href)) return;
    const key = new URL(href, location.origin).href;
    if (prefetched.has(key)) return;
    prefetched.add(key);

    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = key;
    link.as = 'document';
    document.head.appendChild(link);
  }

  document.addEventListener('pointerover', (e) => {
    const a = e.target.closest('a[href]');
    if (a && !a.target) prefetch(a.href);
  }, { passive: true });

  document.addEventListener('touchstart', (e) => {
    const a = e.target.closest('a[href]');
    if (a && !a.target) prefetch(a.href);
  }, { passive: true });

  const warmRoutes = ['/va-jobs.html', '/va-apply.html', '/language-verify.html', '/connect.html', 'ai.html'];
  const startWarm = () => warmRoutes.forEach(prefetch);
  if ('requestIdleCallback' in window) {
    requestIdleCallback(startWarm, { timeout: 2500 });
  } else {
    setTimeout(startWarm, 1500);
  }
})();
