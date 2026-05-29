(() => {
  const pageLoader = document.getElementById('page-loader');
  const heroCanvas = document.getElementById('hero-canvas');
  let revealObserver = null;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const lerp = (start, end, t) => start + (end - start) * t;

  const showPageLoader = () => {
    if (!pageLoader) return;
    pageLoader.classList.add('loaded');
    window.setTimeout(() => {
      if (pageLoader && pageLoader.parentNode) {
        pageLoader.parentNode.removeChild(pageLoader);
      }
    }, 600);
  };

  const revealItems = () => {
    const items = Array.from(document.querySelectorAll('.reveal-item:not(.reveal-visible)'));
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach((item, index) => {
        window.setTimeout(() => item.classList.add('visible', 'reveal-visible'), index * 80);
      });
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('visible', 'reveal-visible');
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.18 });
    }

    items.forEach((item) => revealObserver.observe(item));
  };

  const initCardTilt = () => {
    const cards = document.querySelectorAll('.product-card[data-tilt]');
    if (!cards.length) return;

    const applyTilt = (card, event) => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      const rotateX = clamp(-y * 16, -16, 16);
      const rotateY = clamp(x * 16, -16, 16);
      card.style.transform = `perspective(1100px) translateZ(0px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    };

    cards.forEach((card) => {
      card.addEventListener('pointermove', (event) => applyTilt(card, event));
      card.addEventListener('pointerleave', () => {
        card.style.transform = 'perspective(1100px) translateZ(0px) rotateX(0deg) rotateY(0deg)';
      });
      card.addEventListener('pointerenter', () => {
        card.style.willChange = 'transform';
      });
    });
  };

  const initFallbackHeroScene = () => {
    if (!heroCanvas) return;

    const context = heroCanvas.getContext('2d');
    if (!context) return;

    let frame = 0;
    const resize = () => {
      const width = heroCanvas.clientWidth;
      const height = heroCanvas.clientHeight;
      if (!width || !height) return;
      heroCanvas.width = width;
      heroCanvas.height = height;
    };

    const draw = () => {
      const width = heroCanvas.clientWidth;
      const height = heroCanvas.clientHeight;
      if (!width || !height) return;

      const time = frame * 0.016;
      context.clearRect(0, 0, width, height);

      const bgGradient = context.createLinearGradient(0, 0, 0, height);
      bgGradient.addColorStop(0, 'rgba(3, 9, 20, 0.95)');
      bgGradient.addColorStop(0.55, 'rgba(8, 17, 36, 0.92)');
      bgGradient.addColorStop(1, 'rgba(2, 6, 13, 0.98)');
      context.fillStyle = bgGradient;
      context.fillRect(0, 0, width, height);

      const orbitalGradient = context.createRadialGradient(width * 0.5, height * 0.42, 10, width * 0.5, height * 0.42, width * 0.68);
      orbitalGradient.addColorStop(0, 'rgba(24, 80, 165, 0.55)');
      orbitalGradient.addColorStop(0.5, 'rgba(25, 41, 78, 0.18)');
      orbitalGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      context.fillStyle = orbitalGradient;
      context.beginPath();
      context.arc(width * 0.5, height * 0.42, width * 0.68, 0, Math.PI * 2);
      context.fill();

      const orbs = [
        { x: width * 0.36, y: height * 0.5, radius: 28, color: 'rgba(110, 161, 255, 0.8)' },
        { x: width * 0.62, y: height * 0.38, radius: 22, color: 'rgba(99, 244, 190, 0.72)' },
        { x: width * 0.48, y: height * 0.68, radius: 16, color: 'rgba(172, 111, 255, 0.7)' },
      ];

      orbs.forEach((orb, index) => {
        const offsetX = Math.sin(time * 0.7 + index) * 14;
        const offsetY = Math.cos(time * 0.65 + index) * 10;
        const glow = context.createRadialGradient(orb.x + offsetX, orb.y + offsetY, 4, orb.x + offsetX, orb.y + offsetY, orb.radius * 1.8);
        glow.addColorStop(0, orb.color);
        glow.addColorStop(0.4, orb.color.replace('0.8', '0.46').replace('0.72', '0.38').replace('0.7', '0.35'));
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        context.fillStyle = glow;
        context.beginPath();
        context.arc(orb.x + offsetX, orb.y + offsetY, orb.radius * 1.8, 0, Math.PI * 2);
        context.fill();
      });

      context.strokeStyle = 'rgba(115, 178, 255, 0.22)';
      context.lineWidth = 1.2;
      context.beginPath();
      context.roundRect(width * 0.18, height * 0.2, width * 0.64, height * 0.48, 24);
      context.stroke();

      context.fillStyle = 'rgba(8, 14, 26, 0.74)';
      context.strokeStyle = 'rgba(126, 164, 255, 0.26)';
      context.lineWidth = 1;
      context.beginPath();
      context.roundRect(width * 0.22, height * 0.68, width * 0.26, 82, 18);
      context.fill();
      context.stroke();
      context.fillStyle = '#e8f2ff';
      context.font = '600 13px Inter, system-ui, sans-serif';
      context.fillText('Featured Drop', width * 0.24, height * 0.72);
      context.font = '500 11px Inter, system-ui, sans-serif';
      context.fillStyle = 'rgba(232, 242, 255, 0.72)';
      context.fillText('Premium product showcase', width * 0.24, height * 0.748);

      frame += 1;
      requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    draw();
  };

  const initHeroScene = () => {
    if (!heroCanvas) return;

    if (!window.THREE) {
      initFallbackHeroScene();
      return;
    }

    const renderer = new THREE.WebGLRenderer({ canvas: heroCanvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x08101f, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 2000);
    camera.position.set(0, 12, 58);

    const ambientLight = new THREE.AmbientLight(0xc6d8ff, 0.8);
    scene.add(ambientLight);
    const directionalLight = new THREE.PointLight(0x85f1ff, 1.1, 240);
    directionalLight.position.set(-30, 40, 60);
    scene.add(directionalLight);
    const accentLight = new THREE.PointLight(0x6f66ff, 1.2, 160);
    accentLight.position.set(32, 20, 55);
    scene.add(accentLight);

    const group = new THREE.Group();
    scene.add(group);

    const productColors = [0x5f4dff, 0x46d5ff, 0x7c9cff, 0x94d1ff];
    const cardSizes = [ [9, 5.5, 1.6], [9.6, 6, 1.7], [8.8, 5.2, 1.5], [9.2, 5.8, 1.7] ];
    const positions = [-18, -6, 6, 18];
    const cards = [];

    positions.forEach((x, idx) => {
      const geo = new THREE.BoxGeometry(...cardSizes[idx]);
      const mat = new THREE.MeshPhysicalMaterial({
        color: productColors[idx],
        metalness: 0.4,
        roughness: 0.1,
        transmission: 0.2,
        clearcoat: 0.9,
        clearcoatRoughness: 0.05,
        opacity: 0.98,
        transparent: true,
      });
      const cardMesh = new THREE.Mesh(geo, mat);
      cardMesh.position.set(x, 2 + (idx % 2) * 0.6, -3 + ((idx % 2) * 1.4));
      cardMesh.rotation.set(0.08, -0.18 + idx * 0.1, 0.02);
      group.add(cardMesh);
      cards.push(cardMesh);

      const edgeGeo = new THREE.EdgesGeometry(geo);
      const edgeMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12 });
      const edgeMesh = new THREE.LineSegments(edgeGeo, edgeMat);
      edgeMesh.position.copy(cardMesh.position);
      edgeMesh.rotation.copy(cardMesh.rotation);
      group.add(edgeMesh);
    });

    const particleCount = 180;
    const particleGeometry = new THREE.BufferGeometry();
    const positionsArray = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i += 1) {
      const radius = THREE.MathUtils.randFloat(12, 45);
      const angle = THREE.MathUtils.randFloat(0, Math.PI * 2);
      positionsArray[i * 3] = Math.cos(angle) * radius;
      positionsArray[i * 3 + 1] = THREE.MathUtils.randFloat(-12, 12);
      positionsArray[i * 3 + 2] = Math.sin(angle) * radius * 0.35;
      sizes[i] = THREE.MathUtils.randFloat(1.6, 3.2);
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positionsArray, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const particleMaterial = new THREE.PointsMaterial({
      color: 0x9ad8ff,
      size: 1.9,
      opacity: 0.45,
      transparent: true,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    const ringGeo = new THREE.TorusGeometry(28, 0.25, 72, 140);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x4faeff, transparent: true, opacity: 0.14 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = -1.5;
    scene.add(ring);

    const labelGeo = new THREE.CircleGeometry(7.4, 64);
    const labelMat = new THREE.MeshBasicMaterial({ color: 0x21364e, transparent: true, opacity: 0.18 });
    const label = new THREE.Mesh(labelGeo, labelMat);
    label.rotation.x = -Math.PI * 0.2;
    label.position.set(0, -7.7, -2.1);
    scene.add(label);

    let pointer = { x: 0, y: 0 };
    let target = { x: 0, y: 0 };
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = heroCanvas.clientWidth;
      height = heroCanvas.clientHeight;
      if (height === 0 || width === 0) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };

    const handlePointer = (event) => {
      const rect = heroCanvas.getBoundingClientRect();
      target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 1.6;
      target.y = ((event.clientY - rect.top) / rect.height - 0.5) * 1.1;
    };

    const animate = () => {
      const time = performance.now() * 0.00055;
      pointer.x = lerp(pointer.x, target.x, 0.08);
      pointer.y = lerp(pointer.y, target.y, 0.08);

      group.rotation.y = time * 0.12 + pointer.x * 0.08;
      group.rotation.x = pointer.y * 0.08;
      group.position.y = Math.sin(time * 0.7) * 0.6;

      cards.forEach((cardMesh, index) => {
        cardMesh.position.y += Math.sin(time * 1.2 + index) * 0.0012;
        cardMesh.rotation.z = Math.sin(time * 0.5 + index * 0.7) * 0.03;
      });

      particles.rotation.x = time * 0.02;
      particles.rotation.y = time * 0.04;
      particles.position.y = Math.sin(time * 0.8) * 0.9;
      ring.rotation.z = time * 0.06;

      camera.position.x = pointer.x * 8;
      camera.position.y = 13 + pointer.y * 3;
      camera.lookAt(0, 1.5, 0);

      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };

    resize();
    window.addEventListener('resize', resize);
    heroCanvas.addEventListener('pointermove', handlePointer);
    heroCanvas.addEventListener('pointerleave', () => {
      target.x = 0;
      target.y = 0;
    });
    animate();
  };

  const init = () => {
    revealItems();
    initCardTilt();
    initHeroScene();
    showPageLoader();
  };

  window.shopeeObserveRevealItems = revealItems;

  if (document.readyState === 'complete') {
    init();
  } else {
    window.addEventListener('load', init);
  }
})();
