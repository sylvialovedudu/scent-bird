// 4x4 Bayer ordered dithering matrix (normalized 0..1)
const BAYER_4 = [
  [0 / 16, 8 / 16, 2 / 16, 10 / 16],
  [12 / 16, 4 / 16, 14 / 16, 6 / 16],
  [3 / 16, 11 / 16, 1 / 16, 9 / 16],
  [15 / 16, 7 / 16, 13 / 16, 5 / 16],
];

// Warm alabaster palette anchored to swatch #F2EFEC (242, 239, 236)
function toneColor(level) {
  // level: 0..1 (muted alabaster -> full #F2EFEC)
  const scale = 0.5 + level * 0.5;
  const r = Math.round(242 * scale);
  const g = Math.round(239 * scale);
  const b = Math.round(236 * scale);
  return `rgb(${r},${g},${b})`;
}

export class ParticleStage {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.particles = [];
    this.pointer = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };
    this.time = 0;
    this.rafId = null;
    this.dispersing = false;
    this.imageCache = new Map();
    this.currentConfig = null;
    this.loadToken = 0;

    this.resize();
    this.bindEvents();
    this.start();
  }

  bindEvents() {
    this.onResize = () => {
      this.resize();
      if (this.currentConfig) {
        this.renderFromConfig(this.currentConfig, true);
      }
    };
    this.onMove = (e) => {
      const x = e.touches ? e.touches[0].clientX : e.clientX;
      const y = e.touches ? e.touches[0].clientY : e.clientY;
      this.pointer.vx = (x - this.pointer.x) * 0.4;
      this.pointer.vy = (y - this.pointer.y) * 0.4;
      this.pointer.x = x;
      this.pointer.y = y;
      this.pointer.active = true;
    };
    this.onLeave = () => {
      this.pointer.active = false;
      this.pointer.x = -9999;
      this.pointer.y = -9999;
    };

    window.addEventListener('resize', this.onResize);
    window.addEventListener('pointermove', this.onMove, { passive: true });
    window.addEventListener('pointerleave', this.onLeave);
    window.addEventListener('touchmove', this.onMove, { passive: true });
    window.addEventListener('touchend', this.onLeave, { passive: true });
  }

  destroy() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerleave', this.onLeave);
    window.removeEventListener('touchmove', this.onMove);
    window.removeEventListener('touchend', this.onLeave);
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  loadImage(src) {
    if (this.imageCache.has(src)) {
      return Promise.resolve(this.imageCache.get(src));
    }
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this.imageCache.set(src, img);
        resolve(img);
      };
      img.onerror = reject;
      img.src = src;
    });
  }

  async setImage(config, { immediate = false } = {}) {
    this.currentConfig = config;
    const token = ++this.loadToken;
    const img = await this.loadImage(config.src);
    if (token !== this.loadToken) return;
    this.buildParticles(img, config, immediate);
  }

  evaporateOut() {
    this.dispersing = true;
    const cx = this.width / 2;
    const cy = this.height / 2;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const dx = p.x - cx;
      const dy = p.y - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const burst = 5 + Math.random() * 14;
      p.vx += (dx / dist) * burst + (Math.random() - 0.5) * 6;
      p.vy += (dy / dist) * burst - Math.random() * 5;
      p.targetAlpha = 0;
    }
  }

  renderFromConfig(config, immediate = false) {
    const img = this.imageCache.get(config.src);
    if (img) this.buildParticles(img, config, immediate);
  }

  buildParticles(img, config, immediate = false) {
    this.dispersing = false;
    const w = this.width;
    const h = this.height;

    const isMobile = w < 640;
    const step = isMobile ? Math.max(config.step + 1, 6) : config.step;
    const cols = Math.ceil(w / step);
    const rows = Math.ceil(h / step);

    // Offscreen canvas for sampling
    const off = document.createElement('canvas');
    off.width = cols;
    off.height = rows;
    const octx = off.getContext('2d', { willReadFrequently: true });

    // Compute draw rect — always span the full width of the viewport edge-to-edge
    const imgAspect = img.naturalWidth / img.naturalHeight;
    const viewAspect = cols / rows;
    const scale = config.scale || 1;
    let drawW, drawH;

    if (config.mode === 'photo') {
      // Full-bleed cover
      if (imgAspect > viewAspect) {
        drawH = rows * scale;
        drawW = drawH * imgAspect;
      } else {
        drawW = cols * scale;
        drawH = drawW / imgAspect;
      }
    } else {
      // Cutout subjects span edge-to-edge horizontally (or match explicit scale)
      drawW = cols * scale;
      drawH = drawW / imgAspect;
      // Ensure ultra-wide viewports still don't crop too tightly unless intended
      if (config.fit === 'cover' && drawH < rows) {
        drawH = rows * scale;
        drawW = drawH * imgAspect;
      }
    }

    const drawX = (cols - drawW) / 2;
    const drawY = (rows - drawH) / 2 + rows * (config.offsetY || 0);

    octx.clearRect(0, 0, cols, rows);
    if (config.mode === 'cutout') {
      // Fill white so transparent and white-bg cutouts behave identically
      octx.fillStyle = '#ffffff';
      octx.fillRect(0, 0, cols, rows);
    }
    octx.drawImage(img, drawX, drawY, drawW, drawH);

    const { data } = octx.getImageData(0, 0, cols, rows);
    const nextParticles = [];
    const cx = w / 2;
    const cy = h / 2;
    const maxR = Math.hypot(cx, cy);

    const contrast = config.contrast || 1.35;
    const brightness = config.brightness || 1.0;

    for (let gy = 0; gy < rows; gy++) {
      for (let gx = 0; gx < cols; gx++) {
        const idx = (gy * cols + gx) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const a = data[idx + 3] / 255;

        let lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        let intensity = 0;

        if (config.mode === 'cutout') {
          // Near-white background -> empty black space
          const sat = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
          const isBg = lum > 0.94 && sat < 0.06;
          if (isBg || a < 0.15) continue;

          // Map object's shading so highlights AND crisp silhouettes both sparkle in white dots
          // Dark edges/leaves become medium-bright textured dots; bright glass facets become brightest
          const rawMask = Math.min(1, (1 - lum) * 2.4 + sat * 1.4);
          // Give internal shading crisp relief
          const detail = Math.max(0.28, Math.pow(lum, 0.72) * brightness);
          intensity = Math.min(1, Math.max(rawMask * 0.65, detail * rawMask) * contrast * 0.78);
        } else {
          // Photo mode: bright crests/highlights -> halftone dots on black
          let v = (lum - 0.42) * contrast + 0.48;
          v *= brightness;
          if (config.vignette) {
            const dx = (gx * step - cx) / cx;
            const dy = (gy * step - cy) / cy;
            const d = Math.hypot(dx * 0.85, dy * 1.05);
            const fade = Math.max(0, 1 - Math.pow(Math.max(0, d - 0.25) / 0.85, 1.8));
            v *= fade;
          }
          intensity = Math.max(0, Math.min(1, v));
        }

        // Ordered Bayer dithering for authentic grained print look
        const threshold = BAYER_4[gy & 3][gx & 3];
        if (intensity <= threshold * 0.92 + 0.04) continue;

        const px = gx * step + step * 0.5;
        const py = gy * step + step * 0.5;

        // Slightly soften particle density directly under the center question band so text stays effortless to read
        const cdx = Math.abs(px - cx) / (isMobile ? w * 0.45 : Math.min(w * 0.34, 420));
        const cdy = Math.abs(py - cy) / (isMobile ? h * 0.3 : 190);
        const centerDist = Math.hypot(cdx, cdy);
        const centerDim = centerDist < 1 ? 0.36 + 0.64 * Math.pow(centerDist, 1.6) : 1;

        const level = Math.min(1, intensity * centerDim);
        const size = (config.dotSize || 1.5) * (0.65 + intensity * 0.75);

        // Start scattered softly like drifting vapor, then condense into the silhouette
        const spread = immediate ? 0 : 120 + Math.random() * 260;
        const angle = Math.atan2(py - cy, px - cx) + (Math.random() - 0.5) * 0.9;
        const startX = immediate ? px : px + Math.cos(angle) * spread * (0.5 + (Math.hypot(px - cx, py - cy) / maxR) * 0.8);
        const startY = immediate ? py : py + Math.sin(angle) * spread + (Math.random() - 0.5) * 80;

        nextParticles.push({
          homeX: px,
          homeY: py,
          x: startX,
          y: startY,
          vx: 0,
          vy: 0,
          size,
          baseAlpha: Math.min(0.95, 0.25 + intensity * 0.72) * centerDim,
          alpha: immediate ? Math.min(0.95, 0.25 + intensity * 0.72) * centerDim : 0,
          targetAlpha: Math.min(0.95, 0.25 + intensity * 0.72) * centerDim,
          color: toneColor(level),
          phase: Math.random() * Math.PI * 2,
          drift: 0.4 + Math.random() * 0.8,
        });
      }
    }

    this.particles = nextParticles;
  }

  start() {
    const loop = () => {
      this.step();
      this.draw();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  step() {
    this.time += 0.015;
    const px = this.pointer.x;
    const py = this.pointer.y;
    const radius = this.width < 640 ? 85 : 125;
    const radiusSq = radius * radius;
    const particles = this.particles;
    const t = this.time;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      if (!this.dispersing) {
        // Balanced, calm vapor drift
        const swayX = Math.sin(t * p.drift + p.phase) * 2.2;
        const swayY = Math.cos(t * p.drift * 0.78 + p.phase * 1.1) * 2.4;
        const tx = p.homeX + swayX;
        const ty = p.homeY + swayY;

        p.vx += (tx - p.x) * 0.048;
        p.vy += (ty - p.y) * 0.048;

        // Focused, gentle cursor vapor trail
        if (this.pointer.active) {
          const dx = p.x - px;
          const dy = p.y - py;
          const dSq = dx * dx + dy * dy;
          if (dSq < radiusSq && dSq > 0.01) {
            const d = Math.sqrt(dSq);
            const force = 1 - d / radius;
            const push = force * force * 5.2;
            const nx = dx / d;
            const ny = dy / d;
            p.vx += nx * push - ny * push * 0.32 + this.pointer.vx * force * 0.15;
            p.vy += ny * push + nx * push * 0.32 - force * 1.0 + this.pointer.vy * force * 0.15;
          }
        }

        p.vx *= 0.84;
        p.vy *= 0.84;
      } else {
        // Evaporating into the air
        p.vx *= 0.95;
        p.vy -= 0.04;
        p.vy *= 0.96;
      }

      p.x += p.vx;
      p.y += p.vy;
      p.alpha += (p.targetAlpha - p.alpha) * (this.dispersing ? 0.1 : 0.055);
    }

    // Dampen pointer velocity
    this.pointer.vx *= 0.85;
    this.pointer.vy *= 0.85;
  }

  draw() {
    const ctx = this.ctx;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, this.width, this.height);

    const particles = this.particles;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.alpha < 0.02) continue;
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }
}
