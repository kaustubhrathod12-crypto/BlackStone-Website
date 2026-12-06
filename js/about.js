(function () {
  var sections = document.querySelectorAll('.page-about main > .section');
  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!sections.length || reduceMotion || !('IntersectionObserver' in window)) return;

  var observer = new IntersectionObserver(function (entries, currentObserver) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      currentObserver.unobserve(entry.target);
    });
  }, {
    rootMargin: '0px 0px -8% 0px',
    threshold: 0.08
  });

  sections.forEach(function (section) {
    section.classList.add('reveal');
    observer.observe(section);
  });
})();