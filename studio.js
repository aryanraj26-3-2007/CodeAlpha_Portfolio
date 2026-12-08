/**
 * Aryan Raj — Free Browser-Based LinkedIn Demo Video Studio
 * Renders an animated walkthrough of this portfolio's screen features
 * onto an HTML5 Canvas and exports a downloadable .webm video via MediaRecorder.
 */

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('demo-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  if (!canvas || !ctx) return;

  const timerEl = document.getElementById('studio-timer');
  const playPauseBtn = document.getElementById('btn-play-pause');
  const restartBtn = document.getElementById('btn-restart');
  const exportBtn = document.getElementById('btn-export-video');
  const exportStatus = document.getElementById('export-status');
  const copyCaptionBtn = document.getElementById('btn-copy-caption');
  const captionTextarea = document.getElementById('linkedin-caption');
  const aspectButtons = document.querySelectorAll('[data-aspect]');
  const sceneButtons = document.querySelectorAll('[data-scene]');
  const scriptItems = document.querySelectorAll('[data-script-scene]');

  const TOTAL_DURATION = 32; // seconds
  const SCENES = [
    {
      index: 0,
      start: 0,
      end: 5,
      label: '01 · Hero Split & Summary Strip',
      caption: 'Built from scratch with HTML5, CSS3 & Vanilla JS — B.Tech CSE Portfolio (RCCIIT).',
    },
    {
      index: 1,
      start: 5,
      end: 10,
      label: '02 · About Me & Engineering Ledger',
      caption: 'Clean editorial narrative paired with a 3-row academic & technical ledger.',
    },
    {
      index: 2,
      start: 10,
      end: 16,
      label: '03 · Interactive Skills & Animated Bars',
      caption: 'Filterable skills across HTML5, CSS3, JS, React, C, Java & Python.',
    },
    {
      index: 3,
      start: 16,
      end: 22,
      label: '04 · Selected Projects & Case Modal',
      caption: 'Interactive project cards featuring Habitly & accessible Case Overview modals.',
    },
    {
      index: 4,
      start: 22,
      end: 27,
      label: '05 · Resume Preview & PDF Download',
      caption: 'One-click PDF resume download and print-ready browser preview.',
    },
    {
      index: 5,
      start: 27,
      end: 32,
      label: '06 · Contact Flow & GitHub Pages Ready',
      caption: 'Clipboard email copy, validated form, and zero-build GitHub Pages deployment.',
    },
  ];

  // Preload actual portfolio assets from ./assets/images/
  const loadAsset = (src) =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });

  const assets = {
    portrait: null,
    habitly: null,
    algoviz: null,
    campussync: null,
    leximark: null,
  };

  Promise.all([
    loadAsset('./assets/images/hero_developer_portrait_1796695159902.jpg'),
    loadAsset('./assets/images/project_habitly_preview_1796695159297.jpg'),
    loadAsset('./assets/images/project_algoviz_preview_1796695158623.jpg'),
    loadAsset('./assets/images/project_campussync_preview_1796695159376.jpg'),
    loadAsset('./assets/images/project_leximark_preview_1796695159957.jpg'),
  ]).then(([portrait, habitly, algoviz, campussync, leximark]) => {
    assets.portrait = portrait;
    assets.habitly = habitly;
    assets.algoviz = algoviz;
    assets.campussync = campussync;
    assets.leximark = leximark;
  });

  // Playback & Recording State
  let currentTime = 0;
  let isPlaying = true;
  let isRecording = false;
  let lastTimestamp = null;
  let activeSceneIdx = 0;

  // Color Palette matching style.css
  const C = {
    canvasBg: '#070B14',
    altBg: '#0B1120',
    surface: '#10172A',
    surfaceHi: '#151E36',
    border: 'rgba(148, 163, 184, 0.20)',
    text: '#F1F5F9',
    textMuted: '#94A3B8',
    textDim: '#64748B',
    cobalt: '#2563EB',
    sky: '#38BDF8',
    emerald: '#34D399',
  };

  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));
  const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

  const drawRoundRect = (x, y, w, h, r) => {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  };

  const fillRoundRect = (x, y, w, h, r, fill, stroke) => {
    drawRoundRect(x, y, w, h, r);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  };

  const drawImageCover = (img, x, y, w, h, r = 10) => {
    ctx.save();
    drawRoundRect(x, y, w, h, r);
    ctx.clip();
    if (img) {
      const imgRatio = img.width / img.height;
      const boxRatio = w / h;
      let sx = 0;
      let sy = 0;
      let sw = img.width;
      let sh = img.height;
      if (imgRatio > boxRatio) {
        sw = img.height * boxRatio;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / boxRatio;
        sy = (img.height - sh) * 0.25;
      }
      ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    } else {
      ctx.fillStyle = '#172554';
      ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
  };

  const drawWrappedText = (text, x, y, maxWidth, lineHeight) => {
    const words = text.split(' ');
    let line = '';
    let cursorY = y;
    for (let i = 0; i < words.length; i += 1) {
      const testLine = line + words[i] + ' ';
      if (ctx.measureText(testLine).width > maxWidth && i > 0) {
        ctx.fillText(line.trim(), x, cursorY);
        line = words[i] + ' ';
        cursorY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line.trim()) {
      ctx.fillText(line.trim(), x, cursorY);
    }
    return cursorY;
  };

  // Shared Browser Frame Chrome showing Aryan Raj's Portfolio Screen
  const drawBrowserShell = (w, h, activeNavIndex) => {
    ctx.fillStyle = C.canvasBg;
    ctx.fillRect(0, 0, w, h);

    // Subtle top ambient gradient
    const grad = ctx.createRadialGradient(w * 0.2, 0, 20, w * 0.2, 0, w * 0.7);
    grad.addColorStop(0, 'rgba(37, 99, 235, 0.14)');
    grad.addColorStop(1, 'rgba(7, 11, 20, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const pad = Math.round(w * 0.045);
    const frameW = w - pad * 2;
    const frameH = h - pad * 2 - 74; // reserve bottom caption bar

    // Browser window container
    fillRoundRect(pad, pad, frameW, frameH, 16, C.altBg, C.border);

    // Top bar inside portfolio screen
    const headerH = 54;
    fillRoundRect(pad, pad, frameW, headerH, 16, C.canvasBg, null);
    ctx.fillStyle = C.canvasBg;
    ctx.fillRect(pad, pad + 32, frameW, 22);
    ctx.strokeStyle = C.border;
    ctx.beginPath();
    ctx.moveTo(pad, pad + headerH);
    ctx.lineTo(pad + frameW, pad + headerH);
    ctx.stroke();

    // Brand Wordmark
    ctx.fillStyle = C.text;
    ctx.font = '700 18px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Aryan Raj', pad + 26, pad + 34);

    // Nav links
    const navLabels = ['About', 'Skills', 'Projects', 'Resume', 'Contact'];
    ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
    const navStartX = pad + frameW * 0.38;
    navLabels.forEach((label, idx) => {
      const lx = navStartX + idx * 72;
      ctx.fillStyle = idx === activeNavIndex ? C.sky : C.textMuted;
      ctx.fillText(label, lx, pad + 33);
      if (idx === activeNavIndex) {
        ctx.fillStyle = C.sky;
        ctx.fillRect(lx, pad + 40, ctx.measureText(label).width, 2);
      }
    });

    // Header CTA button
    const ctaW = 108;
    fillRoundRect(pad + frameW - ctaW - 22, pad + 12, ctaW, 30, 7, C.cobalt, null);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Get in Touch', pad + frameW - ctaW - 7, pad + 31);

    return {
      x: pad + 28,
      y: pad + headerH + 22,
      w: frameW - 56,
      h: frameH - headerH - 44,
      frameBottom: pad + frameH,
    };
  };

  // Bottom Kinetic Caption + Progress Bar
  const drawCaptionOverlay = (w, h, scene, progress) => {
    const barY = h - 76;
    ctx.fillStyle = 'rgba(7, 11, 20, 0.94)';
    ctx.fillRect(0, barY, w, 76);

    ctx.strokeStyle = C.border;
    ctx.beginPath();
    ctx.moveTo(0, barY);
    ctx.lineTo(w, barY);
    ctx.stroke();

    // Overall progress track
    ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.fillRect(0, barY, w, 3);
    ctx.fillStyle = C.sky;
    ctx.fillRect(0, barY, w * clamp(currentTime / TOTAL_DURATION, 0, 1), 3);

    const padX = Math.round(w * 0.045);
    ctx.fillStyle = C.sky;
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillText(scene.label, padX, barY + 28);

    ctx.fillStyle = C.text;
    ctx.font = `500 ${w < 1150 ? 15 : 17}px "Plus Jakarta Sans", sans-serif`;
    ctx.globalAlpha = easeOut(progress * 2.5);
    ctx.fillText(scene.caption, padX, barY + 54);
    ctx.globalAlpha = 1;
  };

  /* =========================================================================
     Scene Renderers (Strictly Features from This Project Screen)
     ========================================================================= */
  const renderScene0 = (box, t) => {
    const p = easeOut(t);
    const leftW = box.w * 0.56;
    const rightX = box.x + leftW + 28;
    const rightW = box.w - leftW - 28;
    const contentH = box.h - 86;

    ctx.save();
    ctx.globalAlpha = p;

    // Kicker
    ctx.fillStyle = C.sky;
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('B.Tech Computer Science Engineering · RCCIIT', box.x, box.y + 34);

    // Hero Headline
    ctx.fillStyle = C.text;
    ctx.font = `700 ${box.w < 900 ? 32 : 38}px "Bricolage Grotesque", sans-serif`;
    const endY = drawWrappedText(
      'Aryan Raj — Frontend Developer crafting crisp, resilient interfaces.',
      box.x,
      box.y + 78,
      leftW - 12,
      44
    );

    // Lead copy
    ctx.fillStyle = C.textMuted;
    ctx.font = '400 15px "Plus Jakarta Sans", sans-serif';
    drawWrappedText(
      'Computer Science undergraduate at RCCIIT building accessible web experiences with HTML5, CSS3, JavaScript & React.',
      box.x,
      endY + 34,
      leftW - 20,
      23
    );

    // Primary & Secondary CTAs
    const btnY = endY + 96;
    fillRoundRect(box.x, btnY, 152, 42, 8, C.cobalt, null);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Explore Projects', box.x + 20, btnY + 26);

    fillRoundRect(box.x + 166, btnY, 168, 42, 8, C.surface, C.border);
    ctx.fillStyle = C.text;
    ctx.fillText('Download Resume', box.x + 186, btnY + 26);

    // Right Column Portrait
    const portraitShift = (1 - p) * 18;
    fillRoundRect(rightX, box.y + portraitShift, rightW, contentH, 14, C.surface, C.border);
    drawImageCover(assets.portrait, rightX + 2, box.y + 2 + portraitShift, rightW - 4, contentH - 4, 12);

    // 4-Column Summary Strip at bottom
    const stripY = box.y + contentH + 18;
    ctx.strokeStyle = C.border;
    ctx.beginPath();
    ctx.moveTo(box.x, stripY);
    ctx.lineTo(box.x + box.w, stripY);
    ctx.stroke();

    const cols = [
      ['Degree Program', 'B.Tech CSE · RCCIIT'],
      ['Primary Craft', 'Frontend Engineering'],
      ['Core Languages', '7 Technologies'],
      ['Availability', 'Open to Internships'],
    ];
    const colW = box.w / 4;
    cols.forEach(([lbl, val], idx) => {
      const cx = box.x + idx * colW;
      if (idx > 0) {
        ctx.strokeStyle = C.border;
        ctx.beginPath();
        ctx.moveTo(cx, stripY + 10);
        ctx.lineTo(cx, stripY + 58);
        ctx.stroke();
      }
      ctx.fillStyle = C.textDim;
      ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(lbl, cx + (idx > 0 ? 14 : 0), stripY + 26);
      ctx.fillStyle = C.text;
      ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(val, cx + (idx > 0 ? 14 : 0), stripY + 48);
    });

    ctx.restore();
  };

  const renderScene1 = (box, t) => {
    const p = easeOut(t);
    ctx.save();
    ctx.globalAlpha = p;

    ctx.fillStyle = C.sky;
    ctx.font = '500 13px "JetBrains Mono", monospace';
    ctx.fillText('01. About Me', box.x, box.y + 20);

    ctx.fillStyle = C.text;
    ctx.font = '700 28px "Bricolage Grotesque", sans-serif';
    drawWrappedText(
      'Bridging computer science fundamentals with deliberate frontend craft.',
      box.x,
      box.y + 58,
      box.w * 0.72,
      36
    );

    const colY = box.y + 128;
    const leftW = box.w * 0.46;
    ctx.fillStyle = C.textMuted;
    ctx.font = '400 15px "Plus Jakarta Sans", sans-serif';
    const nextY = drawWrappedText(
      'As a B.Tech Computer Science Engineering student at RCCIIT, I treat the browser as a precision engineering surface focusing on semantic markup and responsive interaction design.',
      box.x,
      colY + 12,
      leftW,
      24
    );
    drawWrappedText(
      'Coursework in C, Java, and Python keeps my frontend engineering grounded in data structures and clean algorithmic logic.',
      box.x,
      nextY + 34,
      leftW,
      24
    );

    // Right 3-Row Editorial Ledger
    const ledX = box.x + leftW + 40;
    const ledW = box.w - leftW - 40;
    const rows = [
      ['Education', 'B.Tech in Computer Science Engineering', 'RCC Institute of Information Technology (RCCIIT)'],
      ['Specialization', 'Frontend Web Development', 'Semantic HTML5, CSS3 Grid/Flexbox, ES6+ & React'],
      ['CS Foundations', 'Systems & Algorithms', 'Data Structures, Java OOP, C & Python Scripting'],
    ];

    rows.forEach(([k, title, sub], idx) => {
      const ry = colY + idx * 92;
      const rowReveal = easeOut((t - idx * 0.14) * 1.4);
      ctx.globalAlpha = rowReveal;
      ctx.strokeStyle = C.border;
      ctx.beginPath();
      ctx.moveTo(ledX, ry);
      ctx.lineTo(ledX + ledW, ry);
      ctx.stroke();

      ctx.fillStyle = C.textDim;
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(k, ledX, ry + 26);

      ctx.fillStyle = C.text;
      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(title, ledX + 125, ry + 26);

      ctx.fillStyle = C.textMuted;
      ctx.font = '400 13px "Plus Jakarta Sans", sans-serif';
      drawWrappedText(sub, ledX + 125, ry + 48, ledW - 130, 18);
    });

    ctx.restore();
  };

  const renderScene2 = (box, t) => {
    ctx.fillStyle = C.sky;
    ctx.font = '500 13px "JetBrains Mono", monospace';
    ctx.fillText('02. Technical Skills', box.x, box.y + 18);

    ctx.fillStyle = C.text;
    ctx.font = '700 26px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Languages, frameworks & engineering toolkit.', box.x, box.y + 52);

    // Filter Tabs on top right
    const tabs = ['All', 'Frontend', 'Core CS'];
    const tabBarW = 246;
    const tabBarX = box.x + box.w - tabBarW;
    fillRoundRect(tabBarX, box.y + 18, tabBarW, 36, 8, C.surface, C.border);
    const activeTab = t > 0.58 ? 1 : 0;
    tabs.forEach((tab, idx) => {
      const tx = tabBarX + 4 + idx * 80;
      if (idx === activeTab) {
        fillRoundRect(tx, box.y + 22, 76, 28, 6, C.cobalt, null);
      }
      ctx.fillStyle = idx === activeTab ? '#FFFFFF' : C.textMuted;
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(tab, tx + 16, box.y + 40);
    });

    const skills = [
      ['HTML5', 'Frontend · Semantic Architecture', 0.95],
      ['CSS3', 'Frontend · Layout & Design Systems', 0.92],
      ['JavaScript', 'Frontend · ES6+ & DOM Engineering', 0.88],
      ['React', 'Frontend · Component UI', 0.82],
      ['C', 'Core CS · Procedural & Memory', 0.84],
      ['Java', 'Core CS · Object-Oriented Systems', 0.80],
      ['Python', 'Core CS · Scripting & Automation', 0.83],
    ];

    const cols = box.w < 900 ? 2 : 3;
    const gap = 16;
    const cardW = (box.w - gap * (cols - 1)) / cols;
    const cardH = 104;
    const startY = box.y + 82;

    skills.forEach(([name, meta, pct], idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const cx = box.x + c * (cardW + gap);
      const cy = startY + r * (cardH + gap);
      if (cy + cardH > box.y + box.h + 10) return;

      const isDimmed = activeTab === 1 && idx >= 4;
      ctx.save();
      ctx.globalAlpha = isDimmed ? 0.22 : 1;

      fillRoundRect(cx, cy, cardW, cardH, 10, C.surface, C.border);
      ctx.fillStyle = C.text;
      ctx.font = '700 17px "Bricolage Grotesque", sans-serif';
      ctx.fillText(name, cx + 18, cy + 32);

      ctx.fillStyle = C.sky;
      ctx.font = '500 13px "JetBrains Mono", monospace';
      ctx.fillText(`${Math.round(pct * 100)}%`, cx + cardW - 50, cy + 32);

      ctx.fillStyle = C.textDim;
      ctx.font = '400 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(meta, cx + 18, cy + 54);

      // Animated progress track & fill
      const trackX = cx + 18;
      const trackW = cardW - 36;
      const trackY = cy + 76;
      fillRoundRect(trackX, trackY, trackW, 7, 4, 'rgba(148,163,184,0.16)', null);

      const barProgress = easeOut((t - idx * 0.05) * 2.1);
      const barGrad = ctx.createLinearGradient(trackX, 0, trackX + trackW, 0);
      barGrad.addColorStop(0, C.cobalt);
      barGrad.addColorStop(1, C.sky);
      fillRoundRect(trackX, trackY, Math.max(8, trackW * pct * barProgress), 7, 4, barGrad, null);
      ctx.restore();
    });
  };

  const renderScene3 = (box, t) => {
    ctx.fillStyle = C.sky;
    ctx.font = '500 13px "JetBrains Mono", monospace';
    ctx.fillText('03. Selected Projects', box.x, box.y + 18);

    ctx.fillStyle = C.text;
    ctx.font = '700 26px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Work built for clarity, speed, and daily utility.', box.x, box.y + 52);

    const projects = [
      ['Habitly', 'HTML5 · CSS3 · JavaScript · LocalStorage', assets.habitly],
      ['AlgoViz Studio', 'JavaScript · HTML5 Canvas · CSS3', assets.algoviz],
      ['CampusSync RCCIIT', 'React · JavaScript · CSS3', assets.campussync],
      ['LexiMark Workspace', 'HTML5 · CSS3 · Vanilla JS', assets.leximark],
    ];

    const gap = 18;
    const cardW = (box.w - gap) / 2;
    const cardH = (box.h - 76 - gap) / 2;
    const startY = box.y + 76;

    projects.forEach(([title, tags, img], idx) => {
      const r = Math.floor(idx / 2);
      const c = idx % 2;
      const cx = box.x + c * (cardW + gap);
      const cy = startY + r * (cardH + gap);

      fillRoundRect(cx, cy, cardW, cardH, 12, C.surface, C.border);
      const imgW = cardH * 1.15;
      drawImageCover(img, cx + 10, cy + 10, imgW, cardH - 20, 8);

      const tx = cx + imgW + 22;
      ctx.fillStyle = C.sky;
      ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
      drawWrappedText(tags, tx, cy + 32, cardW - imgW - 34, 15);

      ctx.fillStyle = C.text;
      ctx.font = '700 18px "Bricolage Grotesque", sans-serif';
      ctx.fillText(title, tx, cy + 68);

      ctx.fillStyle = C.textMuted;
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Case Overview  |  GitHub ->', tx, cy + cardH - 22);
    });

    // Animated Case Overview Modal pop-in during second half of Scene 3
    if (t > 0.42) {
      const mp = easeOut((t - 0.42) * 2.2);
      ctx.fillStyle = `rgba(3, 6, 14, ${0.72 * mp})`;
      ctx.fillRect(box.x - 28, box.y - 22, box.w + 56, box.h + 44);

      const mw = Math.min(540, box.w * 0.72);
      const mh = 290;
      const mx = box.x + (box.w - mw) / 2;
      const my = box.y + (box.h - mh) / 2 + (1 - mp) * 24;

      ctx.save();
      ctx.globalAlpha = mp;
      fillRoundRect(mx, my, mw, mh, 14, C.surface, C.sky);
      ctx.fillStyle = C.sky;
      ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('HTML5 · CSS3 · JavaScript · LocalStorage', mx + 24, my + 34);

      ctx.fillStyle = C.text;
      ctx.font = '700 22px "Bricolage Grotesque", sans-serif';
      ctx.fillText('Habitly — Case Overview', mx + 24, my + 64);

      drawImageCover(assets.habitly, mx + 24, my + 82, 180, 130, 8);

      ctx.fillStyle = C.textMuted;
      ctx.font = '400 13px "Plus Jakarta Sans", sans-serif';
      drawWrappedText(
        'Daily habit & streak tracking app built with semantic HTML5, dark-mode CSS3, and LocalStorage persistence.',
        mx + 220,
        my + 102,
        mw - 244,
        20
      );

      fillRoundRect(mx + 220, my + 180, 172, 34, 7, C.cobalt, null);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Open Habitly on GitHub', mx + 234, my + 201);
      ctx.restore();
    }
  };

  const renderScene4 = (box, t) => {
    const p = easeOut(t);
    ctx.save();
    ctx.globalAlpha = p;

    fillRoundRect(box.x, box.y + 12, box.w, box.h - 24, 14, C.surface, C.border);

    const leftW = box.w * 0.58;
    ctx.fillStyle = C.sky;
    ctx.font = '500 13px "JetBrains Mono", monospace';
    ctx.fillText('04. Resume', box.x + 28, box.y + 52);

    ctx.fillStyle = C.text;
    ctx.font = '700 28px "Bricolage Grotesque", sans-serif';
    drawWrappedText(
      'Academic background & engineering summary.',
      box.x + 28,
      box.y + 92,
      leftW - 36,
      34
    );

    const items = [
      ['Education', 'B.Tech CSE · RCC Institute of Information Technology (RCCIIT)'],
      ['Frontend Stack', 'HTML5, CSS3, JavaScript (ES6+), React'],
      ['Core Programming', 'C, Java, Python, Data Structures & Algorithms'],
    ];

    items.forEach(([lbl, det], idx) => {
      const iy = box.y + 178 + idx * 64;
      ctx.strokeStyle = C.border;
      ctx.beginPath();
      ctx.moveTo(box.x + 28, iy);
      ctx.lineTo(box.x + leftW - 10, iy);
      ctx.stroke();

      ctx.fillStyle = C.textDim;
      ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(lbl, box.x + 28, iy + 22);

      ctx.fillStyle = C.text;
      ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(det, box.x + 28, iy + 44);
    });

    // Right Resume Actions Card
    const rx = box.x + leftW + 24;
    const rw = box.w - leftW - 52;
    fillRoundRect(rx, box.y + 44, rw, box.h - 88, 12, C.altBg, C.border);

    ctx.fillStyle = C.text;
    ctx.font = '700 20px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Curriculum Vitae', rx + 24, box.y + 88);

    ctx.fillStyle = C.textMuted;
    ctx.font = '400 13px "Plus Jakarta Sans", sans-serif';
    drawWrappedText(
      'Download Aryan_Raj_Resume.pdf directly or preview the print-ready document in browser.',
      rx + 24,
      box.y + 118,
      rw - 48,
      20
    );

    fillRoundRect(rx + 24, box.y + 190, rw - 48, 42, 8, C.cobalt, null);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Download Resume (PDF)', rx + 42, box.y + 216);

    fillRoundRect(rx + 24, box.y + 244, rw - 48, 42, 8, C.surface, C.border);
    ctx.fillStyle = C.text;
    ctx.fillText('Preview Resume', rx + 42, box.y + 270);

    ctx.restore();
  };

  const renderScene5 = (box, t) => {
    const p = easeOut(t);
    ctx.save();
    ctx.globalAlpha = p;

    ctx.fillStyle = C.sky;
    ctx.font = '500 13px "JetBrains Mono", monospace';
    ctx.fillText('05. Contact & Deployment', box.x, box.y + 20);

    ctx.fillStyle = C.text;
    ctx.font = '700 26px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Open to frontend internships and collaborations.', box.x, box.y + 56);

    const leftW = box.w * 0.48;
    const channels = [
      ['Email', 'cse2026b04@rcciit.org.in', t > 0.45 ? 'Copied' : 'Copy Email'],
      ['LinkedIn', 'linkedin.com/in/aryan-raj-394aa5315', 'Connect'],
      ['GitHub', 'github.com/aryanraj26-3-2007/Habitly', 'View Code'],
    ];

    channels.forEach(([lbl, val, action], idx) => {
      const cy = box.y + 92 + idx * 80;
      ctx.strokeStyle = C.border;
      ctx.beginPath();
      ctx.moveTo(box.x, cy);
      ctx.lineTo(box.x + leftW, cy);
      ctx.stroke();

      ctx.fillStyle = C.textDim;
      ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(lbl, box.x, cy + 24);

      ctx.fillStyle = C.text;
      ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(val, box.x, cy + 48);

      if (idx === 0) {
        const copied = action === 'Copied';
        fillRoundRect(box.x + leftW - 96, cy + 20, 96, 32, 7, C.surface, copied ? C.emerald : C.border);
        ctx.fillStyle = copied ? C.emerald : C.text;
        ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(action, box.x + leftW - 78, cy + 40);
      } else {
        ctx.fillStyle = C.sky;
        ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(action, box.x + leftW - 70, cy + 42);
      }
    });

    // Right Validated Contact Form card
    const fx = box.x + leftW + 32;
    const fw = box.w - leftW - 32;
    fillRoundRect(fx, box.y + 84, fw, box.h - 94, 12, C.surface, C.border);

    ctx.fillStyle = C.text;
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Client-Side Validated Inquiry Form', fx + 22, box.y + 116);

    const fields = [
      ['Your Name', 'Aryan Raj'],
      ['Subject', 'Frontend Developer Internship'],
      ['Message', 'Built with pure HTML5, CSS3 & Vanilla JS. Ready for GitHub Pages.'],
    ];

    fields.forEach(([lbl, sample], idx) => {
      const fy = box.y + 136 + idx * 62;
      ctx.fillStyle = C.textMuted;
      ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(lbl, fx + 22, fy + 14);
      fillRoundRect(fx + 22, fy + 20, fw - 44, 34, 7, C.canvasBg, C.border);
      ctx.fillStyle = C.text;
      ctx.font = '400 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(sample, fx + 34, fy + 42);
    });

    fillRoundRect(fx + 22, box.y + 328, 136, 38, 8, C.cobalt, null);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Send Message', fx + 44, box.y + 352);

    ctx.restore();
  };

  const renderFrame = (timeSec) => {
    const w = canvas.width;
    const h = canvas.height;
    const scene =
      SCENES.find((s) => timeSec >= s.start && timeSec < s.end) || SCENES[SCENES.length - 1];

    if (scene.index !== activeSceneIdx) {
      activeSceneIdx = scene.index;
      syncSceneUI(activeSceneIdx);
    }

    const localProgress = (timeSec - scene.start) / (scene.end - scene.start);
    const navMap = [-1, 0, 1, 2, 3, 4];
    const box = drawBrowserShell(w, h, navMap[scene.index]);

    if (scene.index === 0) renderScene0(box, localProgress);
    else if (scene.index === 1) renderScene1(box, localProgress);
    else if (scene.index === 2) renderScene2(box, localProgress);
    else if (scene.index === 3) renderScene3(box, localProgress);
    else if (scene.index === 4) renderScene4(box, localProgress);
    else renderScene5(box, localProgress);

    drawCaptionOverlay(w, h, scene, localProgress);

    if (timerEl) {
      const fmt = (sec) => `00:${String(Math.floor(sec)).padStart(2, '0')}`;
      timerEl.textContent = `${fmt(timeSec)} / ${fmt(TOTAL_DURATION)}`;
    }
  };

  const syncSceneUI = (idx) => {
    sceneButtons.forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.getAttribute('data-scene')) === idx);
    });
    scriptItems.forEach((item) => {
      item.classList.toggle('is-active', Number(item.getAttribute('data-script-scene')) === idx);
    });
  };

  /* =========================================================================
     Animation Loop
     ========================================================================= */
  const tick = (timestamp) => {
    if (lastTimestamp === null) lastTimestamp = timestamp;
    const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
    lastTimestamp = timestamp;

    if (isPlaying) {
      currentTime += dt;
      if (currentTime >= TOTAL_DURATION) {
        if (isRecording) {
          currentTime = TOTAL_DURATION;
          renderFrame(currentTime);
          stopAndSaveRecording();
        } else {
          currentTime = 0;
        }
      }
    }

    renderFrame(currentTime);
    window.requestAnimationFrame(tick);
  };

  window.requestAnimationFrame(tick);

  /* =========================================================================
     Controls: Play/Pause, Restart, Scene Jump, Aspect Toggle, Copy Caption
     ========================================================================= */
  if (playPauseBtn) {
    playPauseBtn.addEventListener('click', () => {
      if (isRecording) return;
      isPlaying = !isPlaying;
      playPauseBtn.textContent = isPlaying ? 'Pause' : 'Play';
    });
  }

  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      if (isRecording) return;
      currentTime = 0;
      isPlaying = true;
      if (playPauseBtn) playPauseBtn.textContent = 'Pause';
      syncSceneUI(0);
    });
  }

  const jumpToScene = (idx) => {
    if (isRecording) return;
    const target = SCENES[idx];
    if (!target) return;
    currentTime = target.start + 0.05;
    syncSceneUI(idx);
    renderFrame(currentTime);
  };

  sceneButtons.forEach((btn) => {
    btn.addEventListener('click', () => jumpToScene(Number(btn.getAttribute('data-scene'))));
  });

  scriptItems.forEach((item) => {
    item.addEventListener('click', () => jumpToScene(Number(item.getAttribute('data-script-scene'))));
  });

  aspectButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (isRecording) return;
      const ratio = btn.getAttribute('data-aspect');
      aspectButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      if (ratio === '1:1') {
        canvas.width = 1080;
        canvas.height = 1080;
      } else {
        canvas.width = 1280;
        canvas.height = 720;
      }
      renderFrame(currentTime);
    });
  });

  if (copyCaptionBtn && captionTextarea) {
    copyCaptionBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(captionTextarea.value);
        copyCaptionBtn.textContent = 'Copied';
        window.setTimeout(() => {
          copyCaptionBtn.textContent = 'Copy Caption';
        }, 2000);
      } catch {
        captionTextarea.select();
      }
    });
  }

  /* =========================================================================
     Free Zero-Cost Browser Video Export (Canvas.captureStream + MediaRecorder)
     ========================================================================= */
  let activeRecorder = null;
  let recordedChunks = [];

  const stopAndSaveRecording = () => {
    isRecording = false;
    isPlaying = false;
    if (playPauseBtn) playPauseBtn.textContent = 'Play';
    if (exportBtn) {
      exportBtn.disabled = false;
      exportBtn.textContent = 'Record & Download Video (.webm)';
    }
    if (activeRecorder && activeRecorder.state !== 'inactive') {
      activeRecorder.stop();
    }
  };

  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      if (isRecording) return;

      if (typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
        if (exportStatus) {
          exportStatus.textContent =
            'Your current browser does not support MediaRecorder canvas export. Use Chrome/Edge or OBS Studio.';
        }
        return;
      }

      const mimeCandidates = [
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm',
      ];
      const supportedMime =
        mimeCandidates.find((type) => MediaRecorder.isTypeSupported(type)) || '';

      try {
        const stream = canvas.captureStream(30);
        recordedChunks = [];
        activeRecorder = supportedMime
          ? new MediaRecorder(stream, { mimeType: supportedMime, videoBitsPerSecond: 4000000 })
          : new MediaRecorder(stream);

        activeRecorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            recordedChunks.push(event.data);
          }
        };

        activeRecorder.onstop = () => {
          const blob = new Blob(recordedChunks, { type: supportedMime || 'video/webm' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = 'Aryan_Raj_Portfolio_LinkedIn_Demo.webm';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.setTimeout(() => URL.revokeObjectURL(url), 4000);
          if (exportStatus) {
            exportStatus.textContent =
              'Video exported: Aryan_Raj_Portfolio_LinkedIn_Demo.webm (ready to upload on LinkedIn).';
          }
        };

        currentTime = 0;
        isRecording = true;
        isPlaying = true;
        if (playPauseBtn) playPauseBtn.textContent = 'Recording...';
        exportBtn.disabled = true;
        exportBtn.textContent = 'Recording 32s Walkthrough...';
        if (exportStatus) {
          exportStatus.textContent =
            'Recording all 6 portfolio screen features in real time (32 seconds)...';
        }

        activeRecorder.start(250);
      } catch (err) {
        isRecording = false;
        exportBtn.disabled = false;
        exportBtn.textContent = 'Record & Download Video (.webm)';
        if (exportStatus) {
          exportStatus.textContent = `Could not start recording: ${err.message || err}`;
        }
      }
    });
  }
});
