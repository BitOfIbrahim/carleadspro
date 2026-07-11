/* ═══════════════════════════════════════════════════════════════
   AutoBDC Pro — script.js
   Three.js + GSAP + ScrollTrigger
═══════════════════════════════════════════════════════════════ */

/* ── Wait for DOM ─────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {

  gsap.registerPlugin(ScrollTrigger);

  /* ════════════════════════════════════════════════
     1. PRELOADER
  ════════════════════════════════════════════════ */
  const preloader   = document.getElementById('preloader');
  const fillBar     = document.getElementById('preloader-fill');
  const pctText     = document.getElementById('preloader-pct');
  const pCanvas     = document.getElementById('preloader-canvas');

  /* Preloader Three.js: floating particles */
  let pRenderer, pScene, pCamera, pParticles, pAnimId;
  function initPreloaderCanvas() {
    pScene    = new THREE.Scene();
    pCamera   = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 100);
    pCamera.position.z = 5;
    pRenderer = new THREE.WebGLRenderer({ canvas: pCanvas, alpha: true, antialias: true });
    pRenderer.setSize(window.innerWidth, window.innerHeight);
    pRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const geo  = new THREE.BufferGeometry();
    const count = 800;
    const pos  = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * 18;
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat  = new THREE.PointsMaterial({ color: 0xFF6B00, size: 0.04, transparent: true, opacity: 0.6 });
    pParticles = new THREE.Points(geo, mat);
    pScene.add(pParticles);

    function pLoop() {
      pAnimId = requestAnimationFrame(pLoop);
      pParticles.rotation.y += 0.0015;
      pParticles.rotation.x += 0.0008;
      pRenderer.render(pScene, pCamera);
    }
    pLoop();
  }
  initPreloaderCanvas();

  /* Progress tween */
  let pct = 0;
  const pInterval = setInterval(() => {
    pct += Math.random() * 6 + 1;
    if (pct > 100) pct = 100;
    fillBar.style.width = pct + '%';
    pctText.textContent = Math.round(pct) + '%';
    if (pct >= 100) {
      clearInterval(pInterval);
      setTimeout(hidePreloader, 400);
    }
  }, 55);

  function hidePreloader() {
    cancelAnimationFrame(pAnimId);
    gsap.to(preloader, {
      opacity: 0, duration: 0.9, ease: 'power2.inOut',
      onComplete: () => {
        preloader.style.display = 'none';
        pRenderer.dispose();
        initHeroCanvas();
        initStatsCanvas();
        initCtaCanvas();
        startAnimations();
      }
    });
  }

  /* ════════════════════════════════════════════════
     2. HERO THREE.JS — 3D Car + Particles
  ════════════════════════════════════════════════ */
  function initHeroCanvas() {
    const canvas   = document.getElementById('hero-canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type    = THREE.PCFSoftShadowMap;

    const scene  = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
    camera.position.set(0, 1.5, 9);

    /* Fog */
    scene.fog = new THREE.FogExp2(0x050505, 0.035);

    /* Lighting */
    const ambientLight = new THREE.AmbientLight(0x111111, 1.5);
    scene.add(ambientLight);

    const redSpot1 = new THREE.SpotLight(0xFF6B00, 12, 30, Math.PI / 5, 0.3);
    redSpot1.position.set(-6, 6, 2);
    redSpot1.castShadow = true;
    scene.add(redSpot1);

    const redSpot2 = new THREE.SpotLight(0xCC5500, 8, 25, Math.PI / 4, 0.4);
    redSpot2.position.set(6, 4, -2);
    scene.add(redSpot2);

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.5);
    rimLight.position.set(0, 8, -8);
    scene.add(rimLight);

    const pointUnder = new THREE.PointLight(0xFF6B00, 4, 12);
    pointUnder.position.set(0, -1.5, 0);
    scene.add(pointUnder);

    /* ── Build a detailed car body ── */
    const carGroup = new THREE.Group();

    // Materials
    const bodyMat  = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.9, roughness: 0.12, envMapIntensity: 1.5 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x88bbff, metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.35 });
    const chromeMat= new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 1.0, roughness: 0.05 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.1, roughness: 0.8 });
    const rimMat   = new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.95, roughness: 0.1 });
    const redMat   = new THREE.MeshStandardMaterial({ color: 0xFF6B00, metalness: 0.6, roughness: 0.2, emissive: 0xFF6B00, emissiveIntensity: 0.15 });
    const lightMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.5, metalness: 0, roughness: 1 });

    // Main body — elongated capsule-like chassis
    const bodyGeo = new THREE.BoxGeometry(3.8, 0.55, 1.7, 2, 1, 2);
    positionVertices(bodyGeo, (v, i) => {
      // taper front and back
      const z = v.z;
      v.x *= 1 - Math.abs(z / 1.1) * 0.25;
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.position.y = 0.28;
    bodyMesh.receiveShadow = true;
    carGroup.add(bodyMesh);

    // Cabin roof
    const cabinGeo = new THREE.BoxGeometry(1.8, 0.48, 1.45);
    positionVertices(cabinGeo, (v) => {
      if (v.y > 0) v.y *= 1 - Math.abs(v.x / 1.1) * 0.15;
      if (v.z < 0) v.x *= 0.92;
    });
    const cabinMesh = new THREE.Mesh(cabinGeo, bodyMat);
    cabinMesh.position.set(-0.15, 0.8, 0);
    cabinMesh.castShadow = true;
    carGroup.add(cabinMesh);

    // Windshield
    const wsGeo  = new THREE.PlaneGeometry(1.35, 0.44);
    const ws     = new THREE.Mesh(wsGeo, glassMat);
    ws.position.set(0.65, 0.78, 0);
    ws.rotation.y = Math.PI / 2 + 0.35;
    ws.rotation.z = -0.08;
    carGroup.add(ws);

    // Rear window
    const rwGeo  = new THREE.PlaneGeometry(1.3, 0.4);
    const rw     = new THREE.Mesh(rwGeo, glassMat);
    rw.position.set(-0.95, 0.76, 0);
    rw.rotation.y = Math.PI / 2 - 0.3;
    rw.rotation.z = 0.06;
    carGroup.add(rw);

    // Hood slope
    const hoodGeo = new THREE.BoxGeometry(1.3, 0.09, 1.6);
    positionVertices(hoodGeo, (v) => { if (v.x > 0) v.y += 0.07; });
    const hood = new THREE.Mesh(hoodGeo, bodyMat);
    hood.position.set(1.45, 0.56, 0);
    hood.rotation.z = -0.04;
    carGroup.add(hood);

    // Front bumper
    const fbGeo = new THREE.BoxGeometry(0.18, 0.32, 1.65);
    const fb    = new THREE.Mesh(fbGeo, bodyMat);
    fb.position.set(2.0, 0.2, 0);
    carGroup.add(fb);

    // Rear bumper
    const rbGeo = new THREE.BoxGeometry(0.18, 0.32, 1.65);
    const rb    = new THREE.Mesh(rbGeo, bodyMat);
    rb.position.set(-2.0, 0.2, 0);
    carGroup.add(rb);

    // Red grille strip
    const grilleGeo = new THREE.BoxGeometry(0.06, 0.06, 1.4);
    const grille    = new THREE.Mesh(grilleGeo, redMat);
    grille.position.set(2.06, 0.28, 0);
    carGroup.add(grille);

    // Headlights
    addLight(carGroup, lightMat, 2.05, 0.36,  0.55, 0.22, 0.07, 0.22);
    addLight(carGroup, lightMat, 2.05, 0.36, -0.55, 0.22, 0.07, 0.22);

    // Tail lights
    const tailMat = new THREE.MeshStandardMaterial({ color: 0xFF6B00, emissive: 0xFF6B00, emissiveIntensity: 2, metalness: 0, roughness: 1 });
    addLight(carGroup, tailMat, -2.05, 0.36,  0.58, 0.22, 0.06, 0.2);
    addLight(carGroup, tailMat, -2.05, 0.36, -0.58, 0.22, 0.06, 0.2);

    // Side skirts
    const ssGeo = new THREE.BoxGeometry(3.2, 0.12, 0.1);
    [-0.84, 0.84].forEach(z => {
      const ss = new THREE.Mesh(ssGeo, chromeMat);
      ss.position.set(0, 0.08, z);
      carGroup.add(ss);
    });

    // Door handles
    [-0.4, 0.55].forEach(x => {
      [-0.86, 0.86].forEach(z => {
        const dhGeo = new THREE.BoxGeometry(0.28, 0.05, 0.04);
        const dh    = new THREE.Mesh(dhGeo, chromeMat);
        dh.position.set(x, 0.42, z);
        carGroup.add(dh);
      });
    });

    // Wheels + rims
    addWheel(carGroup, wheelMat, rimMat,  1.35, -0.15,  0.92);
    addWheel(carGroup, wheelMat, rimMat,  1.35, -0.15, -0.92);
    addWheel(carGroup, wheelMat, rimMat, -1.35, -0.15,  0.92);
    addWheel(carGroup, wheelMat, rimMat, -1.35, -0.15, -0.92);

    // Wheel arch cutouts (visual)
    [[ 1.35, 0.92],[ 1.35,-0.92],[-1.35, 0.92],[-1.35,-0.92]].forEach(([x,z]) => {
      const archGeo = new THREE.TorusGeometry(0.38, 0.04, 8, 24, Math.PI);
      const arch    = new THREE.Mesh(archGeo, chromeMat);
      arch.position.set(x, 0.12, z);
      arch.rotation.z = Math.PI;
      carGroup.add(arch);
    });

    // Undercarriage glow plane
    const glowGeo  = new THREE.PlaneGeometry(3.2, 1.4);
    const glowMat  = new THREE.MeshBasicMaterial({ color: 0xFF6B00, transparent: true, opacity: 0.06, side: THREE.DoubleSide });
    const glowMesh = new THREE.Mesh(glowGeo, glowMat);
    glowMesh.rotation.x = -Math.PI / 2;
    glowMesh.position.y = -0.34;
    carGroup.add(glowMesh);

    // Ground reflection
    const groundGeo = new THREE.PlaneGeometry(40, 40);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x060606, metalness: 0.9, roughness: 0.2 });
    const ground    = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.42;
    ground.receiveShadow = true;
    scene.add(ground);

    carGroup.position.set(1.5, 0, 0);
    carGroup.rotation.y = -0.35;
    scene.add(carGroup);

    /* ── Floating Particles around scene ── */
    const partGeo = new THREE.BufferGeometry();
    const pCount  = 1800;
    const pPos    = new Float32Array(pCount * 3);
    const pSizes  = new Float32Array(pCount);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3]     = (Math.random() - 0.5) * 30;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 20;
      pSizes[i] = Math.random() * 0.05 + 0.01;
    }
    partGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    partGeo.setAttribute('size', new THREE.BufferAttribute(pSizes, 1));
    const partMat  = new THREE.PointsMaterial({ color: 0xFF6B00, size: 0.04, transparent: true, opacity: 0.45, sizeAttenuation: true });
    const particles = new THREE.Points(partGeo, partMat);
    scene.add(particles);

    /* Dust-like small white particles */
    const dustGeo = new THREE.BufferGeometry();
    const dCount  = 600;
    const dPos    = new Float32Array(dCount * 3);
    for (let i = 0; i < dCount; i++) {
      dPos[i*3]   = (Math.random()-0.5)*20;
      dPos[i*3+1] = (Math.random()-0.5)*8;
      dPos[i*3+2] = (Math.random()-0.5)*14;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    const dustMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.025, transparent: true, opacity: 0.18 });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    /* Mouse tracking */
    let mouseX = 0, mouseY = 0;
    document.addEventListener('mousemove', e => {
      mouseX = (e.clientX / window.innerWidth  - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    /* Scroll camera move */
    let scrollY = 0;
    window.addEventListener('scroll', () => { scrollY = window.scrollY; });

    /* Resize */
    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    let clock = new THREE.Clock();
    (function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      /* Gentle auto-rotate */
      carGroup.rotation.y = -0.35 + Math.sin(t * 0.22) * 0.18;
      carGroup.position.y = Math.sin(t * 0.4) * 0.06;

      /* Mouse parallax on camera */
      camera.position.x += (mouseX * 0.5 - camera.position.x) * 0.04;
      camera.position.y += (1.5 - mouseY * 0.3 - camera.position.y) * 0.04;
      camera.lookAt(1.5, 0.2, 0);

      /* Scroll push camera back */
      const heroH = window.innerHeight;
      if (scrollY < heroH) {
        camera.position.z = 9 + (scrollY / heroH) * 4;
      }

      /* Animate particles */
      particles.rotation.y = t * 0.02;
      dust.rotation.y = -t * 0.012;
      dust.rotation.x = t * 0.006;

      /* Pulse glow */
      glowMesh.material.opacity = 0.04 + Math.sin(t * 1.4) * 0.03;
      pointUnder.intensity = 3 + Math.sin(t * 1.4) * 1.5;

      renderer.render(scene, camera);
    })();
  }

  /* ── Helper: vertex transformer ─────────────── */
  function positionVertices(geo, fn) {
    const pos = geo.attributes.position;
    const v   = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      fn(v, i);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  function addLight(parent, mat, x, y, z, w, h, d) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
  }

  function addWheel(parent, tireMat, rimMat, x, y, z) {
    const g     = new THREE.Group();
    const tireG = new THREE.TorusGeometry(0.36, 0.14, 16, 32);
    const tire  = new THREE.Mesh(tireG, tireMat);
    tire.rotation.y = Math.PI / 2;
    g.add(tire);

    // Rim spokes
    for (let i = 0; i < 5; i++) {
      const sGeo = new THREE.BoxGeometry(0.04, 0.04, 0.26);
      const spr  = new THREE.Mesh(sGeo, rimMat);
      spr.rotation.z = (i / 5) * Math.PI * 2;
      spr.position.z = i % 2 === 0 ? 0.01 : -0.01;
      g.add(spr);
    }
    // Hub cap
    const hubGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.06, 16);
    const hub    = new THREE.Mesh(hubGeo, rimMat);
    hub.rotation.z = Math.PI / 2;
    g.add(hub);

    g.position.set(x, y, z);
    parent.add(g);
  }

  /* ════════════════════════════════════════════════
     3. STATS CANVAS — Animated ring + particles
  ════════════════════════════════════════════════ */
  function initStatsCanvas() {
    const canvas = document.getElementById('stats-canvas');
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
    const w = canvas.parentElement.offsetWidth;
    const h = canvas.parentElement.offsetHeight || 300;
    renderer.setSize(w, h);
    renderer.setPixelRatio(1);

    const scene  = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 100);
    camera.position.z = 5;

    const geo = new THREE.BufferGeometry();
    const n   = 500;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i*3]   = (Math.random()-0.5)*14;
      pos[i*3+1] = (Math.random()-0.5)*6;
      pos[i*3+2] = (Math.random()-0.5)*6;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos,3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xFF6B00, size: 0.04, transparent: true, opacity: 0.3 }));
    scene.add(pts);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(3, 0.015, 8, 120),
      new THREE.MeshBasicMaterial({ color: 0xFF6B00, transparent: true, opacity: 0.15 })
    );
    scene.add(ring);

    let t = 0;
    (function loop() {
      requestAnimationFrame(loop);
      t += 0.008;
      pts.rotation.z = t * 0.15;
      ring.rotation.z = t * 0.05;
      ring.rotation.x = Math.sin(t * 0.3) * 0.3;
      renderer.render(scene, camera);
    })();
  }

  /* ════════════════════════════════════════════════
     4. CTA CANVAS — Flowing lines
  ════════════════════════════════════════════════ */
  function initCtaCanvas() {
    const canvas = document.getElementById('cta-canvas');
    if (!canvas) return;
    const w = canvas.parentElement.offsetWidth;
    const h = canvas.parentElement.offsetHeight || 500;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
    renderer.setSize(w, h);
    renderer.setPixelRatio(1);

    const scene  = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, w/h, 0.1, 100);
    camera.position.z = 6;

    const lines = [];
    for (let i = 0; i < 14; i++) {
      const pts = [];
      const y   = (Math.random() - 0.5) * 5;
      for (let x = -8; x <= 8; x += 0.25) {
        pts.push(new THREE.Vector3(x, y + Math.sin(x * 0.5 + i) * 0.4, (Math.random()-0.5) * 0.5));
      }
      const geo  = new THREE.BufferGeometry().setFromPoints(pts);
      const mat  = new THREE.LineBasicMaterial({ color: 0xFF6B00, transparent: true, opacity: 0.08 + Math.random() * 0.1 });
      lines.push({ line: new THREE.Line(geo, mat), speed: 0.003 + Math.random() * 0.004, offset: Math.random() * Math.PI * 2 });
      scene.add(lines[lines.length - 1].line);
    }

    let t = 0;
    (function loop() {
      requestAnimationFrame(loop);
      t += 0.01;
      lines.forEach(({ line, speed, offset }) => {
        line.rotation.z = Math.sin(t * speed * 10 + offset) * 0.02;
        line.position.y = Math.sin(t * speed * 5 + offset) * 0.3;
      });
      renderer.render(scene, camera);
    })();
  }

  /* ════════════════════════════════════════════════
     5. GSAP ANIMATIONS
  ════════════════════════════════════════════════ */
  function startAnimations() {
    /* Navbar */
    gsap.to('#navbar', { opacity: 1, y: 0, duration: 0.8, delay: 0.2, ease: 'power3.out' });

    /* Hero entrance */
    gsap.to('.hero-content .reveal-up', {
      opacity: 1, y: 0, duration: 1,
      stagger: 0.15, ease: 'power3.out', delay: 0.3
    });

    /* ── ScrollTrigger for all sections ── */
    document.querySelectorAll('.reveal-up').forEach(el => {
      if (el.closest('#hero')) return; // hero already animated
      ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        onEnter: () => gsap.to(el, { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out' }),
        once: true
      });
    });

    /* Stats counters */
    document.querySelectorAll('.stat-num').forEach(el => {
      const target = parseInt(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          gsap.to({ val: 0 }, {
            val: target, duration: 2.2, ease: 'power2.out',
            onUpdate: function() {
              el.textContent = prefix + Math.round(this.targets()[0].val).toLocaleString() + suffix;
            }
          });
        }
      });
    });

    /* Timeline progress */
    ScrollTrigger.create({
      trigger: '#process',
      start: 'top 60%',
      end: 'bottom 60%',
      scrub: 1.5,
      onUpdate: self => {
        const p = document.getElementById('timeline-progress');
        if (p) p.style.height = (self.progress * 100) + '%';
        // Activate nodes
        const steps = document.querySelectorAll('.step-node');
        const active = Math.floor(self.progress * (steps.length + 0.5));
        steps.forEach((node, i) => {
          if (i < active) node.classList.add('done');
          else node.classList.remove('done');
        });
      }
    });

    /* Tilt cards */
    document.querySelectorAll('.tilt-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r   = card.getBoundingClientRect();
        const x   = ((e.clientX - r.left) / r.width  - 0.5) * 18;
        const y   = ((e.clientY - r.top)  / r.height - 0.5) * -14;
        gsap.to(card, { rotateX: y, rotateY: x, duration: 0.4, ease: 'power2.out', transformPerspective: 800 });
      });
      card.addEventListener('mouseleave', () => {
        gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)' });
      });
    });

    /* Section labels stagger */
    gsap.utils.toArray('.section-label').forEach(el => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        once: true,
        onEnter: () => gsap.fromTo(el, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.7, ease: 'power3.out' })
      });
    });

    /* Service items hover parallax */
    document.querySelectorAll('.service-item').forEach(item => {
      item.addEventListener('mouseenter', () => {
        gsap.to(item.querySelector('.service-body'), { x: 8, duration: 0.35, ease: 'power2.out' });
      });
      item.addEventListener('mouseleave', () => {
        gsap.to(item.querySelector('.service-body'), { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.6)' });
      });
    });

    /* Hero content stays visible on scroll — no fade/parallax */
  }

  /* ════════════════════════════════════════════════
     6. NAVBAR SCROLL + MOBILE TOGGLE
  ════════════════════════════════════════════════ */
  const navbar    = document.getElementById('navbar');
  const navToggle = document.getElementById('nav-toggle');
  const navLinks  = document.getElementById('nav-links');
  const navItems  = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);

    /* Active link highlight */
    const sections = document.querySelectorAll('section[id], #hero');
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 120) current = s.id;
    });
    navItems.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  });

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  navItems.forEach(a => {
    a.addEventListener('click', () => {
      navToggle.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  /* Smooth scroll for all anchor links */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      window.scrollTo({ top: target.offsetTop - 70, behavior: 'smooth' });
    });
  });

  /* ════════════════════════════════════════════════
     7. CONTACT FORM
  ════════════════════════════════════════════════ */
  document.getElementById('contact-form').addEventListener('submit', e => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const orig = btn.textContent;
    btn.textContent = 'Sending…';
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = '✓ Message Sent!';
      btn.style.background = '#1a8a1a';
      setTimeout(() => {
        btn.textContent = orig;
        btn.style.background = '';
        btn.disabled = false;
        e.target.reset();
      }, 3000);
    }, 1400);
  });

});
