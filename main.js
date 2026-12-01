// TrianglZ landing page (mockup) — the only script on the page.
(() => {
  // Show stub outlines with ?stubs in the URL (review aid, see 06-build-log.md)
  if (new URLSearchParams(location.search).has('stubs')) document.documentElement.classList.add('stubs');

  // "#book-form" opens the inquiry form disclosure
  const formDetails = document.getElementById('book-form');
  const openFormFromHash = () => {
    if (location.hash === '#book-form' && formDetails) {
      formDetails.open = true;
      formDetails.querySelector('summary')?.focus({ preventScroll: true });
    }
  };
  window.addEventListener('hashchange', openFormFromHash);
  openFormFromHash();

  // Mockup form: validate natively, then show a thanks state. Nothing is sent (U-002).
  const form = document.getElementById('inquiry');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const thanks = document.createElement('div');
    thanks.className = 'form-thanks';
    thanks.setAttribute('role', 'status');
    thanks.innerHTML = '<p class="h3">Thanks.</p><p>We\'ll reply within 1 business day.</p>';
    form.replaceWith(thanks);
  });

  // Calendly: clear the loading line once the iframe exists; fall back to a link after 6s.
  const status = document.getElementById('cal-status');
  const widget = document.querySelector('.calendly-inline-widget');
  if (status && widget) {
    const fallback = status.innerHTML; // no-JS booking link from the HTML (Q-06)
    status.textContent = 'Loading calendar…';
    const done = () => widget.querySelector('iframe');
    const hide = () => { status.hidden = true; };
    const obs = new MutationObserver(() => { if (done()) { hide(); obs.disconnect(); } });
    if (done()) hide(); else obs.observe(widget, { childList: true, subtree: true });
    setTimeout(() => {
      if (done()) return;
      obs.disconnect();
      widget.style.height = 'auto';
      status.innerHTML = 'The calendar didn\'t load. ' + fallback;
    }, 6000);
  }
})();
