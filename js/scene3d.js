(function (Portfolio) {
  'use strict';

  Portfolio.initScene3D = function () {
    var $ = Portfolio.$;
    var rm = Portfolio.reducedMotion;
    var canvas = $('#gl');

    try {
      if (typeof THREE === 'undefined' || !canvas) {
        throw new Error('Three.js or canvas unavailable');
      }

      var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
      var scene = new THREE.Scene();
      var cam = new THREE.PerspectiveCamera(55, 1, 0.1, 80);
      var mob = window.innerWidth < 800;

      renderer.setClearColor(0x05070d);
      scene.fog = new THREE.Fog(0x05070d, 8, 46);
      scene.add(cam);

      scene.add(new THREE.HemisphereLight(0x5577aa, 0x05070d, 0.7));
      var pointLight = new THREE.PointLight(0x12c8e8, 1.2, 22);
      cam.add(pointLight);

      var grid = new THREE.GridHelper(120, 120, 0x12c8e8, 0x0c2a35);
      scene.add(grid);

      var rackGeo = new THREE.BoxGeometry(1.4, 3.2, 1.6);
      var rackMat = new THREE.MeshStandardMaterial({
        color: 0x0c111c,
        roughness: 0.6,
        metalness: 0.4
      });
      var zPositions = [];
      for (var z = 14; z >= -30; z -= 4) {
        zPositions.push(z);
      }

      var ledMesh = new THREE.InstancedMesh(
        new THREE.BoxGeometry(0.08, 0.08, 0.02),
        new THREE.MeshBasicMaterial(),
        zPositions.length * 2 * 12
      );
      var ledIdx = 0;
      var colors = [0x12c8e8, 0xff7a36, 0x38e8a0];
      var m4 = new THREE.Matrix4();

      zPositions.forEach(function (zPos) {
        [-3.4, 3.4].forEach(function (xPos) {
          var rack = new THREE.Mesh(rackGeo, rackMat);
          rack.position.set(xPos, 1.6, zPos);
          scene.add(rack);

          for (var i = 0; i < 12; i++) {
            m4.makeTranslation(
              xPos + (xPos > 0 ? -0.4 : 0.4) + ((i % 3) - 1) * 0.25,
              0.5 + Math.floor(i / 3) * 0.7,
              zPos + 0.82
            );
            ledMesh.setMatrixAt(ledIdx, m4);
            ledMesh.setColorAt(
              ledIdx++,
              new THREE.Color(colors[(i + zPos) & 3 ? (i + Math.abs(zPos)) % 3 : 0])
            );
          }
        });
      });
      scene.add(ledMesh);

      var core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(2, 1),
        new THREE.MeshBasicMaterial({ color: 0xff7a36, wireframe: true })
      );
      core.position.set(0, 3, -34);
      scene.add(core);

      var coreLight = new THREE.PointLight(0xff7a36, 2, 30);
      coreLight.position.copy(core.position);
      scene.add(coreLight);

      var particleCount = mob ? 30 : 60;
      var particles = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.07, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x12c8e8 }),
        particleCount
      );
      var particleData = [];
      for (var pIdx = 0; pIdx < particleCount; pIdx++) {
        particleData.push({
          x: (Math.random() - 0.5) * 4.4,
          y: 0.1 + Math.random() * 1.5,
          z: Math.random() * 50 - 34,
          s: 2 + Math.random() * 3
        });
      }
      scene.add(particles);

      var waypoints = [
        [0, 2.2, 16, 0, 2, 4],
        [2, 2.4, 8, -3, 2, 0],
        [-1.8, 1.8, 2, 3, 1.5, -6],
        [1.6, 2.2, -6, -3, 1.5, -12],
        [-1.6, 2, -12, 3, 2, -18],
        [1.2, 2.8, -18, -2, 2, -24],
        [0, 3, -24, 0, 3, -34],
        [0, 2.6, -27, 0, 3, -36]
      ];
      var camPos = new THREE.Vector3(0, 2.2, 16);
      var camLookAt = new THREE.Vector3(0, 2, 4);
      var targetPos = new THREE.Vector3();
      var targetLook = new THREE.Vector3();

      function resize() {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, mob ? 1.5 : 2));
        renderer.setSize(window.innerWidth, window.innerHeight, false);
        cam.aspect = window.innerWidth / window.innerHeight;
        cam.updateProjectionMatrix();
      }
      resize();
      window.addEventListener('resize', resize);

      var mx = 0;
      var my = 0;
      window.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'touch') {
          mx = e.clientX / window.innerWidth - 0.5;
          my = e.clientY / window.innerHeight - 0.5;
        }
      });

      function renderFrame(dt, t) {
        var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        var p = Math.min(1, Math.max(0, window.scrollY / maxScroll)) * (waypoints.length - 1);
        var i = Math.min(waypoints.length - 2, Math.floor(p));
        var f = p - i;
        f = f * f * (3 - 2 * f);

        var a = waypoints[i];
        var c = waypoints[i + 1];
        var k = rm ? 1 : Math.min(1, dt * 3);

        targetPos.set(
          a[0] + (c[0] - a[0]) * f + (rm ? 0 : mx * 0.8),
          a[1] + (c[1] - a[1]) * f - (rm ? 0 : my * 0.4),
          a[2] + (c[2] - a[2]) * f
        );
        targetLook.set(
          a[3] + (c[3] - a[3]) * f,
          a[4] + (c[4] - a[4]) * f,
          a[5] + (c[5] - a[5]) * f
        );

        camPos.lerp(targetPos, k);
        camLookAt.lerp(targetLook, k);
        cam.position.copy(camPos);
        cam.lookAt(camLookAt);

        var hp = $('#hp');
        if (hp) hp.style.width = (window.scrollY / maxScroll) * 100 + '%';

        if (!rm) {
          core.rotation.y = t * 0.4;
          core.rotation.x = t * 0.2;
          for (var j = 0; j < particleCount; j++) {
            var d = particleData[j];
            d.z += d.s * dt;
            if (d.z > 16) d.z = -34;
            m4.makeTranslation(d.x, d.y, d.z);
            particles.setMatrixAt(j, m4);
          }
          particles.instanceMatrix.needsUpdate = true;
        }

        renderer.render(scene, cam);
      }

      var last = performance.now();
      var t0 = last;
      var raf = 0;

      function tick(now) {
        raf = 0;
        if (document.hidden) return;
        var dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        renderFrame(dt, (now - t0) / 1000);
        raf = requestAnimationFrame(tick);
      }

      if (rm) {
        renderFrame(1, 0);
        window.addEventListener(
          'scroll',
          function () {
            renderFrame(1, 0);
          },
          { passive: true }
        );
      } else {
        raf = requestAnimationFrame(tick);
      }

      document.addEventListener('visibilitychange', function () {
        if (!rm && !document.hidden && !raf) {
          last = performance.now();
          raf = requestAnimationFrame(tick);
        }
      });
    } catch (err) {
      if (canvas) canvas.style.display = 'none';
      document.body.style.background = 'radial-gradient(circle at 70% 20%, #10243a, #05070d 60%)';
      console.warn('3D disabled:', err);
    }
  };
})(window.Portfolio = window.Portfolio || {});
