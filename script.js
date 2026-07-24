(function () {
  const TOTAL_FRAMES = 242;
  const SOURCE_WIDTH = 1280;
  const SOURCE_HEIGHT = 720;

  const frameSrc = (i) => `assets/frames/ezgif-frame-${String(i).padStart(3, '0')}.jpg`;

  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const heroSticky = canvas.parentElement;

  const overlay = document.getElementById('loading-overlay');
  const progressFill = document.getElementById('progress-fill');
  const progressLabel = document.getElementById('progress-label');
  const heroScroll = document.getElementById('hero-scroll');
  const heroText = document.getElementById('hero-text');
  const scrollHint = document.getElementById('scroll-hint');

  const images = new Array(TOTAL_FRAMES);
  let loadedCount = 0;
  let currentFrame = -1;
  let ticking = false;

  document.body.style.overflow = 'hidden';

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const displayWidth = Math.round(heroSticky.clientWidth * dpr);
    const displayHeight = Math.round(heroSticky.clientHeight * dpr);
    if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
      canvas.width = displayWidth;
      canvas.height = displayHeight;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      currentFrame = -1; // force a redraw at the new resolution
    }
  }

  // Draws the frame scaled/cropped to fill the canvas ("cover" behavior),
  // matching the crop CSS object-fit:cover would have done, but at full
  // native resolution instead of a stretched-up low-res canvas.
  function drawFrame(index) {
    if (index === currentFrame) return;
    const img = images[index];
    if (!img || !img.complete) return;

    const canvasRatio = canvas.width / canvas.height;
    const sourceRatio = SOURCE_WIDTH / SOURCE_HEIGHT;

    let sx, sy, sw, sh;
    if (canvasRatio > sourceRatio) {
      sw = SOURCE_WIDTH;
      sh = SOURCE_WIDTH / canvasRatio;
      sx = 0;
      sy = (SOURCE_HEIGHT - sh) / 2;
    } else {
      sh = SOURCE_HEIGHT;
      sw = SOURCE_HEIGHT * canvasRatio;
      sy = 0;
      sx = (SOURCE_WIDTH - sw) / 2;
    }

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    currentFrame = index;
  }

  function updateOnScroll() {
    ticking = false;

    const rect = heroScroll.getBoundingClientRect();
    const scrollDistance = heroScroll.offsetHeight - window.innerHeight;
    const progress = scrollDistance > 0
      ? Math.min(1, Math.max(0, -rect.top / scrollDistance))
      : 0;

    const frameIndex = Math.min(TOTAL_FRAMES - 1, Math.floor(progress * TOTAL_FRAMES));
    drawFrame(frameIndex);

    heroText.classList.toggle('visible', progress > 0.85);
    scrollHint.classList.toggle('hidden', progress > 0.05);
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateOnScroll);
    }
  }

  let resizeTimeout;
  function onResize() {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      resizeCanvas();
      updateOnScroll();
    }, 150);
  }

  function finishLoading() {
    resizeCanvas();
    drawFrame(0);
    overlay.classList.add('hidden');
    document.body.style.overflow = '';
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    updateOnScroll();
  }

  function preloadFrames() {
    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      img.decoding = 'async';
      img.onload = img.onerror = () => {
        loadedCount++;
        const pct = Math.round((loadedCount / TOTAL_FRAMES) * 100);
        progressFill.style.width = pct + '%';
        progressLabel.textContent = `Loading ${pct}%`;
        if (loadedCount === TOTAL_FRAMES) finishLoading();
      };
      img.src = frameSrc(i);
      images[i - 1] = img;
    }
  }

  resizeCanvas();
  preloadFrames();
})();
