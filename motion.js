// Lassie-style motion. Values measured from lassie.ai via Playwright DOM trace
// (landing/inspiration/lassie/motion/). Skipped entirely under reduced motion.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add('motion');
  const EASE = 'cubic-bezier(.22,1,.36,1)'; // lassie hero transition (Tier B)
  const ease = 'expo.out';

  // Smooth scroll (lassie uses Lenis)
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const t = document.querySelector(id); if (!t) return;
      e.preventDefault(); lenis.scrollTo(t, { offset: id === '#book-form' ? -200 : 0 });
      if (id === '#book-form') t.open = true;
    }));
  }

  // S0 header: wordmark collapses to the mark after the hero
  ScrollTrigger.create({
    trigger: '.hero', start: 'bottom 80px',
    onEnter: () => document.body.classList.add('scrolled'),
    onLeaveBack: () => document.body.classList.remove('scrolled'),
  });

  // S1 hero (lassie trace): no entrance animation. As soon as you scroll, the media
  // frame insets to a rounded card via a 1s CSS transition; it reverses at the top.
  ScrollTrigger.create({
    start: 8, end: 'max',
    onEnter: () => document.body.classList.add('hero-inset'),
    onLeaveBack: () => document.body.classList.remove('hero-inset'),
  });
  // Activity line under the headline cycles through real facts (like lassie's ticker)
  const items = gsap.utils.toArray('.hero__ticker li');
  if (items.length > 1) {
    gsap.set(items.slice(1), { autoAlpha: 0, y: 12 });
    let i = 0;
    setInterval(() => {
      const cur = items[i], next = items[(i = (i + 1) % items.length)];
      gsap.to(cur, { autoAlpha: 0, y: -12, duration: 0.45, ease: 'power2.in' });
      gsap.fromTo(next, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.6, ease, delay: 0.35 });
    }, 2800);
  }

  const mm = gsap.matchMedia();

  // S2 proof: pinned stage, statement steps through three facts, photos drift +30 → -30
  mm.add('(min-width: 1100px)', () => {
    const stats = gsap.utils.toArray('.proof__statement > .h2');
    gsap.set(stats.slice(1), { opacity: 0, y: 40 });
    const tl = gsap.timeline({
      scrollTrigger: { trigger: '.proof__stage', start: 'center center', end: '+=2200', pin: true, scrub: 0.6 },
    });
    stats.slice(1).forEach((s, i) => {
      tl.to(stats[i], { opacity: 0, y: -40, duration: 0.5, ease: 'power2.in' }, i * 1.6 + 0.8)
        .to(s, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, i * 1.6 + 1.35);
    });
    // Orbit: each card swings clockwise around the stage centre on an arc,
    // scaling .57 → 1 and settling in its corner (lassie trace: Δθ 38–91°, ease-out, ~70% of the pin).
    const stage = document.querySelector('.proof__stage');
    const sweep = [-80, -55, -60, -45]; // degrees of arc each card travels (start offset)
    const cards = gsap.utils.toArray('.floater').map((el, i) => {
      const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
      const dx = r.left + r.width / 2 - (s.left + s.width / 2);
      const dy = r.top + r.height / 2 - (s.top + s.height / 2);
      return { el, r1: Math.hypot(dx, dy), a1: Math.atan2(dy, dx), da: sweep[i % sweep.length] * Math.PI / 180, dx, dy };
    });
    const place = p => cards.forEach(c => {
      const a = c.a1 + c.da * (1 - p), rad = c.r1 * (0.8 + 0.2 * p);
      gsap.set(c.el, { x: Math.cos(a) * rad - c.dx, y: Math.sin(a) * rad - c.dy, scale: 0.57 + 0.43 * p });
    });
    const orbit = { p: 0 };
    place(0);
    tl.to(orbit, { p: 1, duration: 3.4, ease: 'sine.out', onUpdate: () => place(orbit.p) }, 0);
    tl.to({}, { duration: 1.2 }); // hold, then the pin releases and everything scrolls away together
    return () => gsap.set(cards.map(c => c.el), { clearProps: 'transform' });
  });

  // S5 steps. Desktop: pinned stage, one centred card swaps per step, text alternates
  // sides (lassie feature sequence). Card .92 → 1 / +60px, photo → 1, text +138px → 0.
  mm.add('(min-width: 1100px)', () => {
    document.documentElement.classList.add('how-pinned');
    const steps = gsap.utils.toArray('.step');
    const parts = steps.map(st => ({ media: st.querySelector('.step__media'), img: st.querySelector('.step__media img'), text: st.querySelector('.step__text'), chip: st.querySelector('.chip') }));
    gsap.set(parts.map(p => p.media), { xPercent: -50, yPercent: -50 });
    gsap.set(parts.map(p => p.text), { yPercent: -50 });
    parts.slice(1).forEach(p => {
      gsap.set(p.media, { opacity: 0, scale: 0.92, y: 60 });
      gsap.set(p.img, { scale: 1.06 });
      gsap.set(p.text, { opacity: 0, y: 138 });
    });
    const tl = gsap.timeline({
      scrollTrigger: { trigger: '.steps', start: 'center center', end: '+=' + (steps.length - 1) * 800, pin: true, scrub: 0.6 },
    });
    parts.slice(1).forEach((p, i) => {
      const prev = parts[i], t = i + 0.15;
      tl.to(prev.text, { opacity: 0, y: -60, duration: 0.35, ease: 'power2.in' }, t)
        .to(prev.media, { opacity: 0, scale: 0.97, duration: 0.45, ease: 'power1.in' }, t + 0.1)
        .to(p.media, { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: 'power2.out' }, t + 0.2)
        .to(p.img, { scale: 1, duration: 0.7, ease: 'power2.out' }, t + 0.2)
        .to(p.text, { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' }, t + 0.4);
    });
    tl.to({}, { duration: 0.3 });
    return () => { document.documentElement.classList.remove('how-pinned'); gsap.set(parts.flatMap(p => [p.media, p.img, p.text]), { clearProps: 'all' }); };
  });
  mm.add('(max-width: 1099px)', () => {
    gsap.utils.toArray('.step').forEach(step => {
      const st = { trigger: step, start: 'top 90%', end: 'center 55%', scrub: 0.6 };
      gsap.fromTo(step.querySelector('.step__media'), { scale: 0.92, y: 60 }, { scale: 1, y: 0, ease: 'none', scrollTrigger: st });
      gsap.fromTo(step.querySelector('.step__media img'), { scale: 1.06, opacity: 0.6 }, { scale: 1, opacity: 1, ease: 'none', scrollTrigger: st });
      gsap.fromTo(step.querySelector('.step__text'), { y: 138, opacity: 0 }, { y: 0, opacity: 1, ease: 'none', scrollTrigger: st });
    });
  });

  // Section reveals (headings, cards, panels, photos)
  const reveal = (sel, stagger = 0.08) => gsap.utils.toArray(sel).forEach(g => {
    const items = g.children.length && g.matches('ul,ol,.quotes,.compare__grid,.faq__list,.collage') ? g.children : [g];
    gsap.from(items, { y: 48, opacity: 0, duration: 1, ease, stagger, scrollTrigger: { trigger: g, start: 'top 85%' } });
  });
  reveal('.stack-intro, .voices .h2, .clutch, .people__text, .faq .h2');
  reveal('.modes__grid, .compare__grid, .quotes, .faq__list, .logo-row', 0.07);
  reveal('.collage', 0.1);

  // S9: booking card grows from an inset rounded frame to full, photo eases in
  gsap.fromTo('.book__card', { clipPath: 'inset(48px round 64px)' }, {
    clipPath: 'inset(0px round 0px)', ease: 'none',
    scrollTrigger: { trigger: '.book__card', start: 'top bottom', end: 'top 30%', scrub: true },
  });
  gsap.fromTo('.book__card img', { scale: 1.06 }, {
    scale: 1, ease: 'none',
    scrollTrigger: { trigger: '.book__card', start: 'top bottom', end: 'bottom top', scrub: true },
  });
  gsap.from('.book__panel', { y: 80, opacity: 0, duration: 1.1, ease, scrollTrigger: { trigger: '.book__panel', start: 'top 92%' } });

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
