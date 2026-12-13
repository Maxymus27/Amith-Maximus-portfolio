(function (Portfolio) {
  'use strict';

  Portfolio.initNavigation = function () {
    var $ = Portfolio.$;
    var $$ = Portfolio.$$;
    var sections = $$('section');
    var total = sections.length;

    function revealAll() {
      $$('.rv').forEach(function (el) {
        el.classList.add('in');
      });
    }

    try {
      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var rv = entry.target.querySelector && entry.target.querySelector('.rv');
              if (rv) rv.classList.add('in');
            }
          });
        },
        { threshold: 0.08 }
      );

      sections.forEach(function (sec) {
        revealObserver.observe(sec);
      });

      var hudObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var sec = entry.target;
            var idx = sections.indexOf(sec);
            var ht = $('#ht');
            var hs = $('#hs');
            var hc = $('#hc');

            if (ht) ht.textContent = sec.dataset.scene || '';
            if (hs) hs.textContent = sec.dataset.sub || '';
            if (hc) hc.textContent = ('0' + (idx + 1)).slice(-2) + ' / 0' + total;

            $$('nav a').forEach(function (link) {
              link.classList.toggle('on', link.getAttribute('href') === '#' + sec.id);
            });
          });
        },
        { rootMargin: '-45% 0px -50% 0px' }
      );

      sections.forEach(function (sec) {
        hudObserver.observe(sec);
      });
    } catch (e) {
      revealAll();
    }

    setTimeout(revealAll, 4000);
  };
})(window.Portfolio = window.Portfolio || {});
