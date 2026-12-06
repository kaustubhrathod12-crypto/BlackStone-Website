/* Shared behavior for the site navigation and unavailable image fallbacks. */
(function () {
  var btn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (btn && nav) {
    function setOpen(open) {
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      btn.textContent = open ? '✕' : '☰';
    }

    btn.addEventListener('click', function () {
      setOpen(!nav.classList.contains('open'));
    });

    nav.addEventListener('click', function (event) {
      if (event.target instanceof Element && event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('pointerdown', function (event) {
      if (!nav.contains(event.target) && !btn.contains(event.target)) setOpen(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        setOpen(false);
        btn.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) setOpen(false);
    });
  }

  var revealSelector = [
    'main > section > .wrap > :not(.split):not(.book-layout):not(.request-layout):not(.grid):not(.menu-grid):not(.toolbar):not(.menu-note)',
    'main > section > .split > *',
    'main > section > .book-layout > *',
    'main > section > .request-layout > *',
    'main > section > .grid > *',
    'main .menu-grid > *',
    'main .toolbar > *',
    'main .menu-note > *',
    '.home-intro > .hero .hero-copy > :not(.rise)',
    '.home-intro > .facts .perks > li',
    '.site-footer > .wrap > .row > *',
    '.site-footer > .wrap > .music-credits',
    '.site-footer > .wrap > .small',
    '.site-footer > .wrap > .creator-credit'
  ].join(',');

  if (!reduceMotion && 'IntersectionObserver' in window) {
    var revealItems = document.querySelectorAll(revealSelector);

    if (revealItems.length) {
      var revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      }, {
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.08
      });

      revealItems.forEach(function (item, index) {
        item.classList.add('scroll-reveal');
        item.style.setProperty('--scroll-reveal-delay', (index % 4) * 70 + 'ms');
        revealObserver.observe(item);
      });
    }
  }

  document.querySelectorAll('.media img').forEach(function (img) {
    function removeUnavailableImage() {
      var credit = img.parentElement.querySelector('.photo-credit');
      if (credit) credit.remove();
      img.remove();
    }

    if (img.complete && img.naturalWidth === 0) removeUnavailableImage();
    else img.addEventListener('error', removeUnavailableImage, { once: true });
  });
})();
