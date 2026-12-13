(function (Portfolio) {
  'use strict';

  Portfolio.initBoot = function () {
    var $ = Portfolio.$;
    var boot = $('#boot');
    var bar = $('#bb');
    var pct = $('#bp');

    if (!boot) return;

    function hide() {
      boot.classList.add('done');
    }

    var progress = 0;
    var interval = setInterval(function () {
      progress = Math.min(100, progress + 10);
      if (bar) bar.style.width = progress + '%';
      if (pct) pct.textContent = progress + '%';
      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(hide, 200);
      }
    }, 70);

    setTimeout(hide, 2500);
  };
})(window.Portfolio = window.Portfolio || {});
