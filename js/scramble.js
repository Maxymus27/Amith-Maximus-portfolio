(function (Portfolio) {
  'use strict';

  Portfolio.initScramble = function () {
    var $ = Portfolio.$;
    var $$ = Portfolio.$$;
    var rm = Portfolio.reducedMotion;
    var nameEl = $('#nm');

    $$('.nl').forEach(function (line) {
      line.innerHTML = line.dataset.n
        .split('')
        .map(function (ch) {
          return '<i data-c="' + ch + '">' + ch + '</i>';
        })
        .join('');
    });

    var chars = $$('.nl i');

    function fixWidths() {
      chars.forEach(function (s) {
        s.style.width = '';
      });
      chars.forEach(function (s) {
        s._w = s.getBoundingClientRect().width;
      });
      chars.forEach(function (s) {
        s.style.width = s._w + 'px';
      });
    }

    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(fixWidths);
    window.addEventListener('resize', fixWidths);

    function scrambleChar(s, i) {
      if (s._b) return;
      s._b = 1;
      var k = 0;
      var n = 3 + (i % 3);

      (function frame() {
        if (k++ < n) {
          s.textContent = String.fromCharCode(65 + ((Math.random() * 26) | 0));
          s.className = 'g';
          setTimeout(frame, 50);
        } else {
          s.textContent = s.dataset.c;
          s.className = '';
          s._b = 0;
        }
      })();
    }

    if (!rm && nameEl) {
      setTimeout(function () {
        chars.forEach(function (s, i) {
          setTimeout(function () {
            scrambleChar(s, i);
          }, i * 60);
        });
      }, 900);

      nameEl.addEventListener('pointermove', function (e) {
        chars.forEach(function (s, i) {
          var r = s.getBoundingClientRect();
          var d =
            Math.abs(e.clientX - r.left - r.width / 2) +
            Math.abs(e.clientY - r.top - r.height / 2) * 0.5;
          if (d < 90) {
            setTimeout(function () {
              scrambleChar(s, i);
            }, d);
          }
        });
      });

      nameEl.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'touch') {
          chars.forEach(function (s, i) {
            setTimeout(function () {
              scrambleChar(s, i);
            }, i * 40);
          });
        }
      });
    }
  };
})(window.Portfolio = window.Portfolio || {});
