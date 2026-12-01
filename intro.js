(() => {
  'use strict';

  const introLayer = document.getElementById('intro-layer');
  const introCanvas = document.getElementById('intro-canvas');
  const warpCanvas = document.getElementById('warp-canvas');
  const loveBtn = document.getElementById('love-btn');
  const controls = document.getElementById('portrait-controls');
  const audioToggle = document.getElementById('audio-toggle');
  const replayBtn = document.getElementById('replay-btn');
  const bgmEl = document.getElementById('bgm');

  if (!introLayer || !loveBtn) return;

  const params = new URLSearchParams(window.location.search);
  if (params.has('_instant')) {
    document.body.classList.add('instant-reveal');
  }
  if (params.has('_t')) {
    introLayer.style.display = 'none';
    return;
  }

  // =========================================================================
  // 1. LIVING AURORA MIST, BOKEH ORBS & CONSTELLATION FLOW BACKGROUND
  // =========================================================================
  const ictx = introCanvas.getContext('2d');
  const GLYPHS = ['·', '.', '*', '+', '~', '✿', '♡'];
  const particles = [];
  const embers = [];
  let particleRAF = null;

  const pointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5, active: false };
  window.addEventListener('pointermove', (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  }, { passive: true });
  window.addEventListener('pointerleave', () => { pointer.active = false; }, { passive: true });

  function resizeIntro() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    introCanvas.width = window.innerWidth * dpr;
    introCanvas.height = window.innerHeight * dpr;
    ictx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeIntro();
  window.addEventListener('resize', resizeIntro);

  for (let i = 0; i < 64; i++) {
    particles.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vy: -(0.18 + Math.random() * 0.36),
      vx: (Math.random() - 0.5) * 0.24,
      glyph: GLYPHS[i % GLYPHS.length],
      pink: i % 2 === 0,
      alpha: 0.22 + Math.random() * 0.42,
      phase: Math.random() * Math.PI * 2,
      size: 11 + Math.random() * 7,
      waveAmp: 0.16 + Math.random() * 0.28,
    });
  }

  for (let i = 0; i < 18; i++) {
    embers.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 18 + Math.random() * 44,
      vy: -(0.08 + Math.random() * 0.16),
      vx: (Math.random() - 0.5) * 0.14,
      pink: i % 3 !== 0,
      alpha: 0.035 + Math.random() * 0.055,
      phase: Math.random() * Math.PI * 2,
    });
  }

  function drawAuroraBlob(cx, cy, radius, r, g, b, alpha) {
    const grad = ictx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`);
    grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, ${(alpha * 0.42).toFixed(4)})`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    ictx.fillStyle = grad;
    ictx.beginPath();
    ictx.arc(cx, cy, radius, 0, Math.PI * 2);
    ictx.fill();
  }

  function renderIntroParticles(now) {
    if (introLayer.classList.contains('is-hidden')) {
      particleRAF = null;
      return;
    }
    const w = window.innerWidth;
    const h = window.innerHeight;
    const t = now * 0.001;

    ictx.clearRect(0, 0, w, h);

    // 1) Living velvet aurora clouds drifting smoothly in background
    const pxShift = pointer.active ? (pointer.x - w * 0.5) * 0.035 : 0;
    const pyShift = pointer.active ? (pointer.y - h * 0.5) * 0.035 : 0;

    drawAuroraBlob(
      w * (0.28 + 0.08 * Math.sin(t * 0.22)) - pxShift,
      h * (0.34 + 0.07 * Math.cos(t * 0.19)) - pyShift,
      Math.max(w, h) * 0.44,
      205, 110, 155, 0.16
    );
    drawAuroraBlob(
      w * (0.76 + 0.07 * Math.cos(t * 0.17)) + pxShift * 0.8,
      h * (0.62 + 0.08 * Math.sin(t * 0.21)) + pyShift * 0.8,
      Math.max(w, h) * 0.42,
      115, 130, 210, 0.14
    );
    drawAuroraBlob(
      w * (0.55 + 0.09 * Math.sin(t * 0.14 + 1.8)),
      h * (0.22 + 0.06 * Math.cos(t * 0.24 + 0.9)),
      Math.max(w, h) * 0.34,
      255, 196, 224, 0.09
    );

    // 2) Flowing subtle silk wave ribbons
    ictx.save();
    for (let rib = 0; rib < 3; rib++) {
      ictx.beginPath();
      const baseY = h * (0.25 + rib * 0.26);
      for (let x = 0; x <= w; x += 28) {
        const y = baseY
          + Math.sin(x * 0.0045 + t * (0.35 + rib * 0.08) + rib * 1.9) * 34
          + Math.cos(x * 0.0022 - t * 0.24) * 18;
        if (x === 0) ictx.moveTo(x, y);
        else ictx.lineTo(x, y);
      }
      ictx.strokeStyle = rib === 1
        ? 'rgba(255, 212, 230, 0.08)'
        : 'rgba(200, 214, 242, 0.055)';
      ictx.lineWidth = 1.2;
      ictx.stroke();
    }
    ictx.restore();

    // 3) Soft glowing bokeh orbs
    for (let i = 0; i < embers.length; i++) {
      const e = embers[i];
      e.x += e.vx + Math.sin(t * 0.35 + e.phase) * 0.12;
      e.y += e.vy;
      if (e.y < -e.r) { e.y = h + e.r; e.x = Math.random() * w; }
      if (e.x < -e.r) e.x = w + e.r;
      if (e.x > w + e.r) e.x = -e.r;

      const pulse = 0.75 + 0.25 * Math.sin(t * 0.9 + e.phase);
      if (e.pink) {
        drawAuroraBlob(e.x, e.y, e.r, 255, 195, 225, e.alpha * pulse);
      } else {
        drawAuroraBlob(e.x, e.y, e.r, 190, 210, 255, e.alpha * pulse);
      }
    }

    // 4) Interactive ASCII sparkles + delicate constellation links
    ictx.textAlign = 'center';
    ictx.textBaseline = 'middle';

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx + Math.sin(t * 0.65 + p.phase) * p.waveAmp;
      p.y += p.vy;

      // Gentle cursor breeze repulsion
      if (pointer.active) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist2 = dx * dx + dy * dy;
        if (dist2 < 19600 && dist2 > 4) {
          const dist = Math.sqrt(dist2);
          const push = (1 - dist / 140) * 0.85;
          p.x += (dx / dist) * push;
          p.y += (dy / dist) * push;
        }
      }

      if (p.y < -20) { p.y = h + 20; p.x = Math.random() * w; }
      if (p.x < -20) p.x = w + 20;
      if (p.x > w + 20) p.x = -20;

      const twinkle = 0.58 + 0.42 * Math.sin(t * 1.6 + p.phase);
      const a = (p.alpha * twinkle).toFixed(3);
      ictx.font = `${p.size}px "Geist", monospace`;
      ictx.fillStyle = p.pink ? `rgba(255, 214, 232, ${a})` : `rgba(220, 228, 244, ${a})`;
      ictx.fillText(p.glyph, p.x, p.y);
    }

    // Faint constellation threads between nearby sparkles
    ictx.lineWidth = 0.7;
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 12100) { // < 110px
          const lineAlpha = (1 - Math.sqrt(d2) / 110) * 0.13;
          ictx.strokeStyle = a.pink || b.pink
            ? `rgba(255, 212, 230, ${lineAlpha.toFixed(3)})`
            : `rgba(210, 222, 245, ${lineAlpha.toFixed(3)})`;
          ictx.beginPath();
          ictx.moveTo(a.x, a.y);
          ictx.lineTo(b.x, b.y);
          ictx.stroke();
        }
      }
    }

    particleRAF = requestAnimationFrame(renderIntroParticles);
  }
  particleRAF = requestAnimationFrame(renderIntroParticles);

  // =========================================================================
  // 2. BUILT-IN SOFT ROMANTIC AMBIENT PIANO BGM (+ OPTIONAL bgm.mp3 OVERRIDE)
  // =========================================================================
  let isMuted = false;
  let audioMode = 'none';
  let bgmAvailable = true;
  let audioCtx = null;
  let masterGain = null;

  const bgmSource = bgmEl ? bgmEl.querySelector('source') : null;
  if (bgmSource) {
    bgmSource.addEventListener('error', () => {
      bgmAvailable = false;
    });
  }

  const CHORDS = [
    [174.61, 261.63, 329.63, 440.00], // Fmaj7
    [261.63, 329.63, 392.00, 523.25], // C
    [246.94, 392.00, 493.88, 587.33], // G/B
    [220.00, 329.63, 392.00, 523.25], // Am7
  ];
  const MELODY_PATTERN = [
    [3, 0.25], [2, 0.95], [3, 1.65], [1, 2.35], [2, 3.05],
  ];

  function playPianoNote(freq, startAt, duration, vol) {
    if (!audioCtx || !masterGain) return;
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startAt);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, startAt);

    const overGain = audioCtx.createGain();
    overGain.gain.value = 0.14;

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, startAt);
    filter.frequency.exponentialRampToValueAtTime(520, startAt + duration);

    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.linearRampToValueAtTime(vol, startAt + 0.045);
    gain.gain.exponentialRampToValueAtTime(vol * 0.42, startAt + duration * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

    osc1.connect(filter);
    osc2.connect(overGain);
    overGain.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    osc1.start(startAt);
    osc2.start(startAt);
    osc1.stop(startAt + duration + 0.06);
    osc2.stop(startAt + duration + 0.06);
  }

  function startAmbientPiano() {
    if (audioMode === 'synth') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    audioCtx = audioCtx || new AudioCtx();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(isMuted ? 0.0001 : 0.3, audioCtx.currentTime + 1.8);
    masterGain.connect(audioCtx.destination);

    audioMode = 'synth';
    let bar = 0;

    function scheduleBar() {
      if (audioMode !== 'synth') return;
      const now = audioCtx.currentTime + 0.06;
      const chord = CHORDS[bar % CHORDS.length];
      bar++;

      playPianoNote(chord[0] * 0.5, now, 3.9, 0.14);
      chord.forEach((f, idx) => {
        playPianoNote(f, now + idx * 0.08, 3.6, 0.075);
      });
      MELODY_PATTERN.forEach(([noteIdx, offset]) => {
        const freq = chord[noteIdx % chord.length] * 2;
        playPianoNote(freq, now + offset, 1.8, 0.055);
      });
    }

    scheduleBar();
    window.setInterval(scheduleBar, 3800);
  }

  let bgmUnlocked = false;

  function unlockBGM() {
    if (!bgmEl || !bgmAvailable || bgmEl.networkState === 3) return;
    // Start silently inside the click gesture so the song drops reliably right at the blast
    try {
      bgmEl.muted = true;
      bgmEl.volume = 0;
      const p = bgmEl.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          bgmUnlocked = true;
        }).catch(() => {
          bgmUnlocked = false;
        });
      }
    } catch (_) {}
  }

  function startBGM() {
    if (bgmEl && bgmAvailable && bgmEl.networkState !== 3) {
      try {
        bgmEl.currentTime = 0;
      } catch (_) {}
      bgmEl.muted = isMuted;
      bgmEl.volume = 0;
      const finishFade = () => {
        audioMode = 'file';
        const fadeStart = performance.now();
        function fadeIn(now) {
          if (isMuted || audioMode !== 'file') return;
          const prog = Math.min(1, (now - fadeStart) / 900);
          bgmEl.volume = prog * 0.85;
          if (prog < 1) requestAnimationFrame(fadeIn);
        }
        requestAnimationFrame(fadeIn);
      };

      if (bgmUnlocked && !bgmEl.paused) {
        finishFade();
        return;
      }
      const p = bgmEl.play();
      if (p && typeof p.then === 'function') {
        p.then(finishFade).catch(() => {
          startAmbientPiano();
        });
        return;
      }
    }
    startAmbientPiano();
  }

  function toggleMute() {
    isMuted = !isMuted;
    if (audioToggle) audioToggle.classList.toggle('is-muted', isMuted);
    if (audioMode === 'file' && bgmEl) {
      bgmEl.muted = isMuted;
    } else if (audioMode === 'synth' && masterGain && audioCtx) {
      masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
      masterGain.gain.linearRampToValueAtTime(isMuted ? 0.0001 : 0.3, audioCtx.currentTime + 0.25);
    }
  }

  // =========================================================================
  // 3. CLICK "FOR YOU" -> 3D SPACE STARFIELD -> COMET ARC -> BLAST -> PORTRAIT + SONG
  // =========================================================================
  let isTransitioning = false;

  function runSpaceBlastTransition(forcedTime = null) {
    if (!warpCanvas) {
      if (typeof window.startPortrait === 'function') window.startPortrait();
      startBGM();
      return;
    }

    const wctx = warpCanvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    warpCanvas.width = vw * dpr;
    warpCanvas.height = vh * dpr;
    warpCanvas.style.display = 'block';

    // Exact pacing matching the reference space-arc-blast clip
    const ARC_START = 3.20;  // glowing white comet arc sweeps in from upper-right
    const BLAST_AT  = 4.75;  // arc strikes center -> luminous cosmic blast!
    const BLAST_END = 6.10;  // blast dissolves into pure black + ASCII portrait reveal
    let blasted = false;

    // 1,300 true-3D stars (rich dense cosmic starfield matching the reference clip)
    const stars = [];
    for (let i = 0; i < 1300; i++) {
      const r1 = ((Math.sin(i * 12.9898 + 1.3) * 43758.5453) % 1 + 1) % 1;
      const r2 = ((Math.sin(i * 78.233 + 2.7) * 43758.5453) % 1 + 1) % 1;
      const r3 = ((Math.sin(i * 39.425 + 4.1) * 43758.5453) % 1 + 1) % 1;
      const tintPick = i % 11;
      let tint = '255,255,255';
      if (tintPick === 0) tint = '255,226,165';      // faint warm gold star
      else if (tintPick === 1) tint = '190,224,255'; // faint cool blue-white star
      else if (tintPick === 2) tint = '255,214,232'; // faint blush star

      stars.push({
        x: (r1 - 0.5) * 1.9,
        y: (r2 - 0.5) * 1.9,
        z: 0.05 + r3 * 1.55,
        size: 0.65 + (i % 4) * 0.36,
        tint,
      });
    }

    // Cosmic stardust sparks released during the blast (pure black & white)
    const blastDust = [];
    for (let i = 0; i < 240; i++) {
      const ang = ((Math.sin(i * 19.3) * 0.5 + 0.5) * Math.PI * 2);
      const spd = 120 + (((Math.sin(i * 43.7) * 0.5 + 0.5)) * 960);
      blastDust.push({
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        shade: i % 3 === 0 ? 255 : (i % 3 === 1 ? 220 : 185),
        size: 1.0 + (i % 4) * 0.65,
        drag: 1.1 + (i % 5) * 0.28,
      });
    }

    // Overlapping organic monochrome white nebula cloud offsets
    const nebulaClouds = [
      { ox: 0.00, oy: 0.00, rMul: 1.15, col: '255, 255, 255', a: 0.92 },
      { ox: -0.14, oy: -0.10, rMul: 0.95, col: '235, 235, 235', a: 0.55 },
      { ox: 0.16, oy: 0.08, rMul: 0.90, col: '210, 210, 210', a: 0.45 },
      { ox: -0.08, oy: 0.16, rMul: 0.85, col: '175, 175, 175', a: 0.38 },
      { ox: 0.12, oy: -0.15, rMul: 0.80, col: '245, 245, 245', a: 0.42 },
      { ox: 0.02, oy: -0.04, rMul: 0.55, col: '255, 255, 255', a: 0.40 },
    ];

    // Cubic Bezier curve for the glowing white comet arc sweeping in from upper-right to center
    function arcPoint(u, w, h) {
      const p0x = w * 1.06, p0y = -h * 0.04;
      const p1x = w * 0.56, p1y = h * 0.08;
      const p2x = w * 0.44, p2y = h * 0.46;
      const p3x = w * 0.50, p3y = h * 0.50;
      const inv = 1 - u;
      return {
        x: inv * inv * inv * p0x + 3 * inv * inv * u * p1x + 3 * inv * u * u * p2x + u * u * u * p3x,
        y: inv * inv * inv * p0y + 3 * inv * inv * u * p1y + 3 * inv * u * u * p2y + u * u * u * p3y,
      };
    }

    function drawFrame(elapsed, dt) {
      vw = window.innerWidth;
      vh = window.innerHeight;
      if (warpCanvas.width !== Math.round(vw * dpr) || warpCanvas.height !== Math.round(vh * dpr)) {
        warpCanvas.width = vw * dpr;
        warpCanvas.height = vh * dpr;
      }

      const cx = vw * 0.5;
      const cy = vh * 0.5;
      const fov = Math.max(vw, vh) * 0.85;

      wctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (elapsed < BLAST_AT) {
        const p = elapsed / BLAST_AT; // 0..1
        // Smooth fade-in from the intro card over first 0.5s, then pure deep space #000000
        const bgAlpha = elapsed < 0.55 ? (0.4 + (elapsed / 0.55) * 0.6) : 1.0;
        wctx.fillStyle = `rgba(0, 0, 0, ${bgAlpha.toFixed(3)})`;
        wctx.fillRect(0, 0, vw, vh);

        // Star speed: gentle drift early -> smooth fast space travel -> dramatic rush into arc
        const speedZ = 0.08 + Math.pow(p, 2.2) * 1.35;

        // Advance & render 3D stars with natural perspective streaks
        wctx.lineCap = 'round';
        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          s.z -= speedZ * dt;
          if (s.z <= 0.03) {
            s.z = 1.55;
          }

          // Streak tail length grows naturally with camera speed
          const tailZ = Math.min(1.6, s.z + speedZ * (0.035 + p * 0.095));
          const sx = cx + (s.x / s.z) * fov;
          const sy = cy + (s.y / s.z) * fov;
          const tx = cx + (s.x / tailZ) * fov;
          const ty = cy + (s.y / tailZ) * fov;

          if (sx < -40 || sx > vw + 40 || sy < -40 || sy > vh + 40) continue;

          const depthAlpha = Math.min(1, (1.6 - s.z) * 0.88) * Math.min(1, elapsed * 2.4);
          const radius = s.size * Math.min(2.4, 0.65 / s.z);

          if (p < 0.24) {
            wctx.fillStyle = `rgba(${s.tint}, ${depthAlpha.toFixed(3)})`;
            wctx.beginPath();
            wctx.arc(sx, sy, Math.max(0.6, radius * 0.65), 0, Math.PI * 2);
            wctx.fill();
          } else {
            wctx.strokeStyle = `rgba(${s.tint}, ${depthAlpha.toFixed(3)})`;
            wctx.lineWidth = Math.max(0.7, radius * 0.8);
            wctx.beginPath();
            wctx.moveTo(tx, ty);
            wctx.lineTo(sx, sy);
            wctx.stroke();
          }
        }

        // Sweeping tapered luminous white comet-arc from upper-right into center (3.20s -> 4.75s)
        if (elapsed >= ARC_START) {
          const ap = Math.min(1, (elapsed - ARC_START) / (BLAST_AT - ARC_START));
          const headU = Math.pow(ap, 1.35);
          const tailU = Math.max(0, headU - 0.62);
          const steps = 42;

          wctx.save();
          wctx.lineCap = 'round';
          for (let k = 0; k < steps; k++) {
            const frac0 = k / steps;
            const frac1 = (k + 1) / steps;
            const u0 = tailU + (headU - tailU) * frac0;
            const u1 = tailU + (headU - tailU) * frac1;
            const p0 = arcPoint(u0, vw, vh);
            const p1 = arcPoint(u1, vw, vh);
            const taper = Math.pow(frac1, 1.45);

            // Soft outer glow (pure white)
            wctx.strokeStyle = `rgba(255, 255, 255, ${(taper * 0.24).toFixed(3)})`;
            wctx.lineWidth = 2 + taper * 22;
            wctx.beginPath();
            wctx.moveTo(p0.x, p0.y);
            wctx.lineTo(p1.x, p1.y);
            wctx.stroke();

            // Crisp bright core
            wctx.strokeStyle = `rgba(255, 255, 255, ${(0.15 + taper * 0.85).toFixed(3)})`;
            wctx.lineWidth = 0.8 + taper * 6.5;
            wctx.beginPath();
            wctx.moveTo(p0.x, p0.y);
            wctx.lineTo(p1.x, p1.y);
            wctx.stroke();
          }

          // Bright leading comet head
          const headPt = arcPoint(headU, vw, vh);
          const tipGlow = wctx.createRadialGradient(headPt.x, headPt.y, 0, headPt.x, headPt.y, 44);
          tipGlow.addColorStop(0, 'rgba(255, 255, 255, 1)');
          tipGlow.addColorStop(0.28, 'rgba(240, 240, 240, 0.72)');
          tipGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
          wctx.fillStyle = tipGlow;
          wctx.beginPath();
          wctx.arc(headPt.x, headPt.y, 44, 0, Math.PI * 2);
          wctx.fill();
          wctx.restore();
        }
      } else {
        // BLAST MOMENT! Start song + Living ASCII Portrait right at t = BLAST_AT
        if (!blasted) {
          blasted = true;
          if (typeof window.startPortrait === 'function') {
            window.startPortrait();
          }
          startBGM();
          if (controls) {
            controls.classList.add('is-visible');
            controls.setAttribute('aria-hidden', 'false');
          }
        }

        const bTime = elapsed - BLAST_AT;
        const bp = Math.min(1, bTime / (BLAST_END - BLAST_AT));

        // Clear transparently so the falling ASCII portrait materializes directly behind the blast!
        wctx.clearRect(0, 0, vw, vh);

        // Organic multi-layered cosmic blue-white supernova nebula (no hard rings or wedges)
        const maxR = Math.hypot(cx, cy) * 1.25;
        const bloomR = Math.max(120, Math.pow(bp, 0.42) * maxR * 1.15);
        const coreAlpha = Math.max(0, 1 - Math.pow(bp, 0.80));

        if (coreAlpha > 0.01) {
          wctx.save();
          wctx.globalCompositeOperation = 'lighter';

          for (let i = 0; i < nebulaClouds.length; i++) {
            const c = nebulaClouds[i];
            const ncx = cx + c.ox * bloomR * 0.45;
            const ncy = cy + c.oy * bloomR * 0.45;
            const nr = bloomR * c.rMul;
            const a = coreAlpha * c.a;
            const neb = wctx.createRadialGradient(ncx, ncy, 0, ncx, ncy, nr);
            neb.addColorStop(0, `rgba(${c.col}, ${a.toFixed(3)})`);
            neb.addColorStop(0.38, `rgba(${c.col}, ${(a * 0.42).toFixed(3)})`);
            neb.addColorStop(1, `rgba(${c.col}, 0)`);
            wctx.fillStyle = neb;
            wctx.fillRect(0, 0, vw, vh);
          }

          wctx.restore();
        }

        // Bright pinpoint stardust sparks radiating softly from the blast (black & white)
        const dustFade = Math.max(0, 1 - Math.pow(bp, 1.1));
        for (let i = 0; i < blastDust.length; i++) {
          const d = blastDust[i];
          const k = (1 - Math.exp(-d.drag * bTime)) / d.drag;
          const x = cx + d.vx * k;
          const y = cy + d.vy * k;
          wctx.fillStyle = `rgba(${d.shade}, ${d.shade}, ${d.shade}, ${dustFade.toFixed(3)})`;
          wctx.beginPath();
          wctx.arc(x, y, d.size, 0, Math.PI * 2);
          wctx.fill();
        }
      }
    }

    // Support static frame inspection via ?_warp_t=...
    if (forcedTime !== null) {
      const steps = Math.max(1, Math.round(forcedTime / 0.016));
      for (let s = 0; s < steps; s++) {
        drawFrame(Math.min(forcedTime, (s + 1) * 0.016), 0.016);
      }
      return;
    }

    const warpStart = performance.now();
    let prevNow = warpStart;

    function tickWarp(now) {
      const elapsed = (now - warpStart) * 0.001;
      const dt = Math.min(0.05, (now - prevNow) * 0.001);
      prevNow = now;

      drawFrame(elapsed, dt);

      if (elapsed < BLAST_END) {
        requestAnimationFrame(tickWarp);
      } else {
        warpCanvas.style.display = 'none';
      }
    }

    requestAnimationFrame(tickWarp);
  }

  // Optional URL inspection hook for testing exact warp timestamps (?_warp_t=...)
  if (params.has('_warp_t')) {
    introLayer.style.display = 'none';
    if (particleRAF) cancelAnimationFrame(particleRAF);
    runSpaceBlastTransition(Math.max(0, parseFloat(params.get('_warp_t')) || 0));
    return;
  }

  loveBtn.addEventListener('click', () => {
    if (isTransitioning) return;
    isTransitioning = true;

    unlockBGM();

    introLayer.classList.add('is-hidden');
    window.setTimeout(() => {
      introLayer.style.display = 'none';
      if (particleRAF) cancelAnimationFrame(particleRAF);
    }, 650);

    runSpaceBlastTransition();
  });

  if (audioToggle) {
    audioToggle.addEventListener('click', toggleMute);
  }
  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      if (typeof window.startPortrait === 'function') {
        window.startPortrait();
      }
    });
  }
})();
