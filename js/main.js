(function (Portfolio) {
  'use strict';

  function start() {
    if (Portfolio.initBoot) Portfolio.initBoot();
    if (Portfolio.initScramble) Portfolio.initScramble();
    if (Portfolio.initNavigation) Portfolio.initNavigation();
    if (Portfolio.initScene3D) Portfolio.initScene3D();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})(window.Portfolio = window.Portfolio || {});
