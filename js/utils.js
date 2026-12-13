(function (Portfolio) {
  'use strict';

  document.documentElement.classList.add('js');

  Portfolio.$ = function (selector) {
    return document.querySelector(selector);
  };

  Portfolio.$$ = function (selector) {
    return [].slice.call(document.querySelectorAll(selector));
  };

  Portfolio.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
})(window.Portfolio = window.Portfolio || {});
