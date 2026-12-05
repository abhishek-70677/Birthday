// Interactive 9-stage Gift Experience Engine (shared by Studio Preview and Standalone Gift Page)

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgTimer = null;
    this.bgPlaying = false;
    this.step = 0;
    // Happy Birthday melody in G major ({ freq, dur } in ms)
    this.notes = [
      // Happy birthday to you
      { freq: 293.66, dur: 300 }, { freq: 293.66, dur: 180 }, { freq: 329.63, dur: 450 },
      { freq: 293.66, dur: 450 }, { freq: 392.00, dur: 450 }, { freq: 369.99, dur: 850 },
      // Happy birthday to you
      { freq: 293.66, dur: 300 }, { freq: 293.66, dur: 180 }, { freq: 329.63, dur: 450 },
      { freq: 293.66, dur: 450 }, { freq: 440.00, dur: 450 }, { freq: 392.00, dur: 850 },
      // Happy birthday dear butterflyy
      { freq: 293.66, dur: 300 }, { freq: 293.66, dur: 180 }, { freq: 587.33, dur: 450 },
      { freq: 493.88, dur: 450 }, { freq: 392.00, dur: 450 }, { freq: 369.99, dur: 450 }, { freq: 329.63, dur: 850 },
      // Happy birthday to you
      { freq: 523.25, dur: 300 }, { freq: 523.25, dur: 180 }, { freq: 493.88, dur: 450 },
      { freq: 392.00, dur: 450 }, { freq: 440.00, dur: 450 }, { freq: 392.00, dur: 1100 }
    ];
  }

  ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted) {
      this.stopMusic();
    }
  }

  playTone(freq, duration = 0.25, type = 'triangle', gainVal = 0.08) {
    if (this.muted) return;
    this.ensureCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  startMusic() {
    if (this.muted || this.bgPlaying) return;
    this.ensureCtx();
    if (!this.ctx) return;
    this.bgPlaying = true;
    const tick = () => {
      if (!this.bgPlaying || this.muted) return;
      const note = this.notes[this.step % this.notes.length];
      this.playTone(note.freq, (note.dur / 1000) * 1.15, 'triangle', 0.045);
      this.step++;
      this.bgTimer = setTimeout(tick, note.dur);
    };
    tick();
  }

  stopMusic() {
    this.bgPlaying = false;
    if (this.bgTimer) {
      clearTimeout(this.bgTimer);
      this.bgTimer = null;
    }
  }

  sfxTap() { this.playTone(620, 0.08, 'sine', 0.06); }
  sfxPop() {
    this.playTone(420, 0.06, 'sine', 0.1);
    setTimeout(() => this.playTone(760, 0.1, 'triangle', 0.07), 35);
  }
  sfxUnlock() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.28, 'triangle', 0.08), i * 85);
    });
  }
  sfxError() {
    this.playTone(190, 0.16, 'sawtooth', 0.05);
  }
}

class ConfettiSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.running = false;
  }

  burst(count = 45) {
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width || 360;
    this.canvas.height = rect.height || 640;
    const colors = ['#ff4d6d', '#ff85a1', '#ffd166', '#06d6a0', '#4cc9f0', '#b5179e'];

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: this.canvas.width * (0.2 + Math.random() * 0.6),
        y: this.canvas.height * (0.25 + Math.random() * 0.25),
        vx: (Math.random() - 0.5) * 7,
        vy: -Math.random() * 6 - 2,
        size: 4 + Math.random() * 5,
        color: colors[i % colors.length],
        rot: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 12,
        life: 1
      });
    }

    if (!this.running) {
      this.running = true;
      this.loop();
    }
  }

  loop() {
    if (!this.running) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.particles = this.particles.filter((p) => p.life > 0.02);

    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.rot += p.vRot;
      p.life *= 0.982;

      this.ctx.save();
      this.ctx.globalAlpha = p.life;
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate((p.rot * Math.PI) / 180);
      this.ctx.fillStyle = p.color;
      this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      this.ctx.restore();
    }

    if (this.particles.length > 0) {
      requestAnimationFrame(() => this.loop());
    } else {
      this.running = false;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }
}

const SVGs = {
  clouds: `
    <svg class="ge-clouds" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0,100 L0,55 Q30,25 65,48 Q95,12 145,42 Q185,15 230,45 Q275,18 320,44 Q365,20 400,50 L400,100 Z" fill="rgba(255,255,255,0.68)"/>
      <path d="M0,100 L0,70 Q45,42 90,65 Q140,35 195,62 Q250,38 305,65 Q355,40 400,68 L400,100 Z" fill="rgba(255,255,255,0.9)"/>
    </svg>`,

  padlock: `
    <svg width="78" height="78" viewBox="0 0 80 80" aria-hidden="true">
      <defs>
        <linearGradient id="lockGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ff758f"/>
          <stop offset="100%" stop-color="#c9184a"/>
        </linearGradient>
      </defs>
      <path d="M26 34 V24 a14 14 0 0 1 28 0 V34" fill="none" stroke="#ffd166" stroke-width="5.5" stroke-linecap="round"/>
      <rect x="18" y="33" width="44" height="36" rx="11" fill="url(#lockGrad)"/>
      <circle cx="40" cy="49" r="4.5" fill="#fff0f3"/>
      <rect x="38.2" y="51" width="3.6" height="8" rx="1.8" fill="#fff0f3"/>
      <g transform="translate(49, 20) rotate(-25)">
        <circle cx="14" cy="10" r="6" fill="none" stroke="#ffd166" stroke-width="3.2"/>
        <path d="M8 10 H-6 M-4 10 V15 M0 10 V14" stroke="#ffd166" stroke-width="3" stroke-linecap="round"/>
      </g>
    </svg>`,

  bearAndPanda: `
    <svg width="190" height="135" viewBox="0 0 220 155" aria-hidden="true">
      <!-- Bunting -->
      <path d="M12 18 Q110 38 208 18" fill="none" stroke="#c9184a" stroke-width="1.6"/>
      <polygon points="30,22 42,24 35,34" fill="#ff758f"/>
      <polygon points="62,27 74,28 67,39" fill="#ffd166"/>
      <polygon points="98,30 110,30 104,41" fill="#4cc9f0"/>
      <polygon points="136,28 148,27 142,39" fill="#06d6a0"/>
      <polygon points="170,24 182,22 177,34" fill="#ff4d6d"/>
      <!-- Brown Bear -->
      <circle cx="52" cy="64" r="10" fill="#a46c49"/>
      <circle cx="84" cy="64" r="10" fill="#a46c49"/>
      <ellipse cx="68" cy="84" rx="24" ry="22" fill="#b87d56"/>
      <ellipse cx="68" cy="89" rx="10" ry="8" fill="#f5dcc8"/>
      <circle cx="60" cy="80" r="2.6" fill="#2b1912"/>
      <circle cx="76" cy="80" r="2.6" fill="#2b1912"/>
      <ellipse cx="68" cy="86" rx="3.2" ry="2.2" fill="#2b1912"/>
      <circle cx="56" cy="87" r="3.5" fill="#ff8fa3" opacity="0.65"/>
      <circle cx="80" cy="87" r="3.5" fill="#ff8fa3" opacity="0.65"/>
      <polygon points="59,62 68,42 77,62" fill="#ff4d6d"/>
      <circle cx="68" cy="41" r="3.5" fill="#ffd166"/>
      <!-- Panda -->
      <circle cx="136" cy="64" r="9.5" fill="#2b2d42"/>
      <circle cx="168" cy="64" r="9.5" fill="#2b2d42"/>
      <ellipse cx="152" cy="84" rx="23" ry="21" fill="#ffffff" stroke="#e5dce2" stroke-width="1.5"/>
      <ellipse cx="143" cy="81" rx="5.5" ry="6.5" transform="rotate(-15 143 81)" fill="#2b2d42"/>
      <ellipse cx="161" cy="81" rx="5.5" ry="6.5" transform="rotate(15 161 81)" fill="#2b2d42"/>
      <circle cx="144" cy="80" r="1.8" fill="#ffffff"/>
      <circle cx="160" cy="80" r="1.8" fill="#ffffff"/>
      <ellipse cx="152" cy="88" rx="3" ry="2" fill="#2b2d42"/>
      <polygon points="143,62 152,42 161,62" fill="#4cc9f0"/>
      <circle cx="152" cy="41" r="3.5" fill="#ffd166"/>
      <!-- Shared Cake -->
      <ellipse cx="110" cy="128" rx="36" ry="9" fill="#f3d5de"/>
      <rect x="86" y="106" width="48" height="22" rx="6" fill="#ffccd5"/>
      <path d="M86 112 Q94 119 102 112 Q110 119 118 112 Q126 119 134 112" fill="none" stroke="#ff4d6d" stroke-width="4" stroke-linecap="round"/>
      <rect x="108" y="94" width="4" height="12" rx="2" fill="#ffd166"/>
      <path d="M110 84 Q114 90 110 94 Q106 90 110 84 Z" fill="#ff7b00"/>
    </svg>`,

  balloon(color, highlight) {
    return `
      <svg width="78" height="106" viewBox="0 0 80 110" aria-hidden="true">
        <defs>
          <radialGradient id="b_${color.replace('#','')}" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stop-color="${highlight}"/>
            <stop offset="70%" stop-color="${color}"/>
            <stop offset="100%" stop-color="${color}"/>
          </radialGradient>
        </defs>
        <ellipse cx="40" cy="36" rx="27" ry="33" fill="url(#b_${color.replace('#','')})"/>
        <ellipse cx="30" cy="24" rx="5.5" ry="9" transform="rotate(-20 30 24)" fill="rgba(255,255,255,0.48)"/>
        <polygon points="36,68 44,68 40,74" fill="${color}"/>
        <path d="M40 74 Q34 86 42 96 Q47 102 38 109" fill="none" stroke="#b5838d" stroke-width="1.6"/>
      </svg>`;
  },

  cake(lit = true) {
    return `
      <svg width="175" height="150" viewBox="0 0 180 155" aria-hidden="true">
        <ellipse cx="90" cy="134" rx="68" ry="13" fill="#e5dce2"/>
        <ellipse cx="90" cy="131" rx="64" ry="11" fill="#ffffff"/>
        <rect x="42" y="88" width="96" height="42" rx="12" fill="#6b3e26"/>
        <path d="M42 96 Q54 110 66 96 Q78 110 90 96 Q102 110 114 96 Q126 110 138 96 L138 86 Q138 78 130 78 L50 78 Q42 78 42 86 Z" fill="#fff5eb"/>
        <rect x="86" y="48" width="8" height="32" rx="3" fill="#ff4d6d"/>
        ${lit ? `
          <g class="ge-flame">
            <path d="M90 22 Q98 35 90 46 Q82 35 90 22 Z" fill="#ff9e00"/>
            <path d="M90 30 Q94 38 90 44 Q86 38 90 30 Z" fill="#fff3b0"/>
          </g>
        ` : `
          <path d="M90 44 Q85 34 92 26 Q97 20 90 13" fill="none" stroke="rgba(220,220,220,0.75)" stroke-width="2.5" stroke-linecap="round"/>
        `}
      </svg>`;
  },

  bouquet: `
    <svg width="128" height="155" viewBox="0 0 130 160" aria-hidden="true">
      <polygon points="32,75 98,75 78,142 52,142" fill="#f5ebe0" stroke="#d5bdaf" stroke-width="1.5"/>
      <path d="M52 142 L78 142 L68 156 L62 156 Z" fill="#e3d5ca"/>
      <path d="M46 110 Q65 120 84 110" fill="none" stroke="#c9184a" stroke-width="5" stroke-linecap="round"/>
      <!-- Leaves -->
      <ellipse cx="34" cy="68" rx="14" ry="7" transform="rotate(-30 34 68)" fill="#2d6a4f"/>
      <ellipse cx="96" cy="68" rx="14" ry="7" transform="rotate(30 96 68)" fill="#2d6a4f"/>
      <!-- Roses -->
      <circle cx="48" cy="56" r="15" fill="#c9184a"/>
      <circle cx="82" cy="56" r="15" fill="#d90429"/>
      <circle cx="65" cy="40" r="17" fill="#a4133c"/>
      <circle cx="40" cy="42" r="12" fill="#ff4d6d"/>
      <circle cx="90" cy="42" r="12" fill="#ff4d6d"/>
      <circle cx="65" cy="64" r="15" fill="#e01e37"/>
      <path d="M59 38 Q65 32 71 38 Q68 45 62 42" fill="none" stroke="#ffccd5" stroke-width="1.5"/>
      <path d="M43 54 Q48 49 53 54" fill="none" stroke="#ffccd5" stroke-width="1.4"/>
      <path d="M77 54 Q82 49 87 54" fill="none" stroke="#ffccd5" stroke-width="1.4"/>
    </svg>`,

  cherryTree: `
    <svg width="70" height="90" viewBox="0 0 80 100" aria-hidden="true">
      <path d="M40 96 L40 52 M40 68 L26 54 M40 62 L54 48" stroke="#6c464e" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="40" cy="34" r="18" fill="#ffb3c6"/>
      <circle cx="24" cy="46" r="14" fill="#ffc2d1"/>
      <circle cx="56" cy="46" r="14" fill="#ff8fab"/>
      <circle cx="40" cy="48" r="12" fill="#ffe5ec"/>
    </svg>`,

  envelope: `
    <svg width="160" height="118" viewBox="0 0 160 118" aria-hidden="true">
      <rect x="8" y="14" width="144" height="92" rx="12" fill="#fff9eb" stroke="#e6c79c" stroke-width="2"/>
      <path d="M10 18 L80 68 L150 18" fill="#f9e3ea" stroke="#e6c79c" stroke-width="2"/>
      <path d="M10 102 L58 60 M150 102 L102 60" stroke="#e6c79c" stroke-width="1.6"/>
      <circle cx="80" cy="65" r="11" fill="#c9184a"/>
      <path d="M80 71 C74 66 74 60 77 59 C79 58 80 60 80 60 C80 60 81 58 83 59 C86 60 86 66 80 71 Z" fill="#fff"/>
    </svg>`,

  giftBox: `
    <svg width="112" height="112" viewBox="0 0 120 120" aria-hidden="true">
      <rect x="22" y="48" width="76" height="54" rx="8" fill="#ffccd5" stroke="#c9184a" stroke-width="2.5"/>
      <rect x="16" y="34" width="88" height="18" rx="6" fill="#ff8fa3" stroke="#c9184a" stroke-width="2.5"/>
      <rect x="54" y="34" width="12" height="68" fill="#c9184a"/>
      <path d="M60 34 C45 14 28 24 44 34 M60 34 C75 14 92 24 76 34" fill="none" stroke="#c9184a" stroke-width="4" stroke-linecap="round"/>
    </svg>`,

  wishingJar: `
    <svg width="136" height="164" viewBox="0 0 140 170" aria-hidden="true">
      <rect x="38" y="14" width="64" height="16" rx="5" fill="#d4a373" stroke="#8c5a3c" stroke-width="2"/>
      <path d="M36 32 L104 32 L114 54 L114 148 Q114 160 100 160 L40 160 Q26 160 26 148 L26 54 Z" fill="rgba(255, 255, 255, 0.42)" stroke="rgba(255, 255, 255, 0.85)" stroke-width="2.5"/>
      <path d="M36 56 L36 144" stroke="rgba(255,255,255,0.65)" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M34 38 Q70 46 106 38" fill="none" stroke="#ff4d6d" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`,

  polaroidPair: `
    <svg width="170" height="135" viewBox="0 0 180 140" aria-hidden="true">
      <rect x="6" y="6" width="168" height="128" rx="10" fill="#fff5f8"/>
      <!-- HBD Text -->
      <text x="90" y="27" text-anchor="middle" font-family="Dancing Script, cursive" font-size="18" font-weight="700" fill="#c9184a">H B D</text>
      <!-- Bunny -->
      <ellipse cx="48" cy="48" rx="6" ry="16" fill="#ffffff" stroke="#d8c3cc" stroke-width="1.5"/>
      <ellipse cx="64" cy="48" rx="6" ry="16" fill="#ffffff" stroke="#d8c3cc" stroke-width="1.5"/>
      <circle cx="56" cy="76" r="21" fill="#ffffff" stroke="#d8c3cc" stroke-width="1.5"/>
      <circle cx="49" cy="74" r="2.2" fill="#2b1912"/>
      <circle cx="63" cy="74" r="2.2" fill="#2b1912"/>
      <circle cx="45" cy="80" r="3" fill="#ff8fa3" opacity="0.6"/>
      <circle cx="67" cy="80" r="3" fill="#ff8fa3" opacity="0.6"/>
      <rect x="44" y="96" width="24" height="24" rx="8" fill="#ffffff" stroke="#d8c3cc" stroke-width="1.5"/>
      <!-- Bear -->
      <circle cx="108" cy="57" r="7.5" fill="#a46c49"/>
      <circle cx="138" cy="57" r="7.5" fill="#a46c49"/>
      <circle cx="123" cy="76" r="21" fill="#b87d56"/>
      <ellipse cx="123" cy="81" rx="8" ry="6" fill="#f5dcc8"/>
      <circle cx="116" cy="73" r="2.2" fill="#2b1912"/>
      <circle cx="130" cy="73" r="2.2" fill="#2b1912"/>
      <rect x="110" y="96" width="26" height="24" rx="8" fill="#b87d56"/>
      <!-- Mini Heart -->
      <path d="M90 88 C82 81 82 74 86 73 C88 72 90 75 90 75 C90 75 92 72 94 73 C98 74 98 81 90 88 Z" fill="#ff4d6d"/>
    </svg>`
};

export class GiftExperience {
  constructor(container, giftData, options = {}) {
    this.container = container;
    this.data = { ...giftData };
    this.options = options;
    this.stage = 1;
    this.pinInput = '';
    this.poppedBalloons = [false, false, false, false];
    this.candleLit = true;
    this.letterOpened = false;
    this.giftTapsLeft = this.data.giftTapsRequired || 2;
    this.giftOpened = false;
    this.qrDataUrl = options.qrDataUrl || '';
    this.countdownTimer = null;
    this.micStream = null;
    this.autoPlaying = false;
    this.autoTimer = null;
    this.stageTimers = [];
    this.typingTimer = null;
    this.sketchAnimFrame = null;
    this.folderPhotos = options.folderPhotos || [];
    this.polaroidIdx = 0;
    this.wishAudio = null;

    this.sound = new SoundEngine();
    this.root = document.createElement('div');
    this.root.className = 'ge-stage-root';
    this.root.dataset.theme = this.data.theme || 'cute-sweet';

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'ge-confetti-canvas';
    this.confetti = new ConfettiSystem(this.canvas);

    this.ambient = document.createElement('div');
    this.ambient.className = 'ge-ambient-layer';
    this.buildAmbient();

    this.screenHost = document.createElement('div');
    this.screenHost.style.width = '100%';
    this.screenHost.style.height = '100%';

    this.root.append(this.ambient, this.screenHost, this.canvas);
    this.container.innerHTML = '';
    this.container.appendChild(this.root);

    this.remainingSeconds = (this.data.countdownMinutes || 217) * 60 + 25;
    this.render();
  }

  buildAmbient() {
    this.ambient.innerHTML = '';
    for (let i = 0; i < 8; i++) {
      const h = document.createElement('div');
      h.className = 'ge-float-heart';
      h.style.left = `${8 + i * 12}%`;
      h.style.animationDelay = `${i * 0.9}s`;
      h.style.animationDuration = `${6 + (i % 4)}s`;
      h.innerHTML = `<svg width="14" height="14" viewBox="0 0 20 20"><path d="M10 17 C3 11 2 6 6 4 C8 3 10 5 10 5 C10 5 12 3 14 4 C18 6 17 11 10 17 Z" fill="var(--ge-accent-soft)"/></svg>`;
      this.ambient.appendChild(h);
    }
  }

  setTheme(theme) {
    this.data.theme = theme;
    this.root.dataset.theme = theme;
  }

  setMuted(muted) {
    this.sound.setMuted(muted);
    if (muted && this.wishAudio) {
      this.wishAudio.pause();
    }
  }

  setQrDataUrl(url) {
    this.qrDataUrl = url;
    if (this.stage === 1) this.render();
  }

  updateData(newData) {
    this.data = { ...this.data, ...newData };
    this.root.dataset.theme = this.data.theme || 'cute-sweet';
    this.giftTapsLeft = this.data.giftTapsRequired || 2;
    this.render();
  }

  goToStage(stageNum) {
    this.cleanupStage();
    this.stage = Math.max(1, Math.min(13, stageNum));
    if (this.stage === 2) this.pinInput = '';
    if (this.stage === 5) this.poppedBalloons = [false, false, false, false];
    if (this.stage === 6) this.candleLit = true;
    if (this.stage === 11) this.letterOpened = false;
    if (this.stage === 12) this.polaroidIdx = 0;
    if (this.stage === 13) {
      this.giftTapsLeft = this.data.giftTapsRequired || 2;
      this.giftOpened = false;
    }
    this.render();
    if (typeof this.options.onStageChange === 'function') {
      this.options.onStageChange(this.stage);
    }
  }

  toggleAutoPlay() {
    this.autoPlaying = !this.autoPlaying;
    if (this.autoPlaying) {
      this.scheduleNextAuto();
    } else if (this.autoTimer) {
      clearTimeout(this.autoTimer);
      this.autoTimer = null;
    }
    return this.autoPlaying;
  }

  scheduleNextAuto() {
    if (!this.autoPlaying) return;
    this.autoTimer = setTimeout(() => {
      if (!this.autoPlaying) return;
      const next = this.stage >= 13 ? 1 : this.stage + 1;
      this.goToStage(next);
      this.scheduleNextAuto();
    }, 3400);
  }

  cleanupStage() {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
    if (this.typingTimer) {
      clearInterval(this.typingTimer);
      this.typingTimer = null;
    }
    if (this.sketchAnimFrame) {
      cancelAnimationFrame(this.sketchAnimFrame);
      this.sketchAnimFrame = null;
    }
    if (this.stageTimers && this.stageTimers.length) {
      this.stageTimers.forEach((t) => clearTimeout(t));
      this.stageTimers = [];
    }
    if (this.micStream) {
      this.micStream.getTracks().forEach((t) => t.stop());
      this.micStream = null;
    }
    if (this.wishAudio) {
      this.wishAudio.pause();
      this.wishAudio.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    const strayYes = this.root?.querySelector('#ge-yes-btn');
    if (strayYes) strayYes.remove();
  }

  destroy() {
    this.cleanupStage();
    this.sound.stopMusic();
    if (this.autoTimer) clearTimeout(this.autoTimer);
  }

  render() {
    this.cleanupStage();
    switch (this.stage) {
      case 1: return this.renderStage1QR();
      case 2: return this.renderStage2Passcode();
      case 3: return this.renderStage3Countdown();
      case 4: return this.renderStage4Greeting();
      case 5: return this.renderStage5Balloons();
      case 6: return this.renderStage6Candle();
      case 7: return this.renderStage7Bouquet();
      case 8: return this.renderStage8WishJar();
      case 9: return this.renderStage9Scratch();
      case 10: return this.renderStage10Sketch();
      case 11: return this.renderStage11Letter();
      case 12: return this.renderStage12Polaroids();
      case 13: return this.renderStage13Gift();
    }
  }

  renderStage1QR() {
    const qrImg = this.qrDataUrl
      ? `<img src="${this.qrDataUrl}" alt="Gift QR Code" />`
      : `<svg viewBox="0 0 36 36" width="70" height="70"><rect width="36" height="36" fill="#fff"/><path d="M4 4h10v10H4zM6 6v6h6V6zM8 8h2v2H8zM22 4h10v10H22zM24 6v6h6V6zM26 8h2v2h-2zM4 22h10v10H4zM6 24v6h6v-6zM8 26h2v2H8zM17 6h2v6h-2zM17 15h6v2h-6zM15 19h4v4h-4zM22 22h4v4h-4zM28 22h4v10h-4zM20 28h6v4h-6z" fill="#8b1236"/></svg>`;

    this.screenHost.innerHTML = `
      <div class="ge-screen">
        <div class="ge-qr-card" id="ge-open-card" role="button" tabindex="0">
          <div style="font-family: var(--ge-font-script); font-size: 1.35rem; font-weight: 700; color: #c9184a;">${this.escape(this.data.recipientName)}</div>
          <div class="ge-heart-qr-wrap">
            <svg viewBox="0 0 200 185" width="185" height="170" style="position:absolute;inset:0;" aria-hidden="true">
              <defs>
                <radialGradient id="heartBg" cx="45%" cy="35%" r="65%">
                  <stop offset="0%" stop-color="#ff4d6d"/>
                  <stop offset="100%" stop-color="#a4133c"/>
                </radialGradient>
              </defs>
              <path d="M100 172 C25 118 8 72 22 40 C34 12 72 10 100 38 C128 10 166 12 178 40 C192 72 175 118 100 172 Z" fill="url(#heartBg)"/>
            </svg>
            <div class="ge-heart-qr-code">${qrImg}</div>
          </div>
          <div class="ge-tap-hint" id="ge-opening-lbl">Tap to open</div>
        </div>
      </div>`;

    const card = this.screenHost.querySelector('#ge-open-card');
    const openFn = () => {
      this.sound.sfxTap();
      if (this.data.musicEnabled) this.sound.startMusic();
      const lbl = this.screenHost.querySelector('#ge-opening-lbl');
      if (lbl) lbl.textContent = 'Opening...';
      setTimeout(() => this.goToStage(2), 550);
    };
    card.addEventListener('click', openFn);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') openFn(); });
  }

  renderStage2Passcode() {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'x'];
    this.screenHost.innerHTML = `
      <div class="ge-screen">
        ${SVGs.padlock}
        <div class="ge-subtitle" style="margin-top:8px;">ENTER PASSCODE</div>
        <div class="ge-pin-dots" id="ge-pin-dots">
          ${[0, 1, 2, 3].map((i) => `<div class="ge-pin-box ${this.pinInput[i] ? 'filled' : ''}">${this.pinInput[i] || ''}</div>`).join('')}
        </div>
        <div style="font-size:0.75rem; color: var(--ge-ink-muted);">Something special is waiting for you</div>
        <div class="ge-keypad">
          ${keys.map((k) => {
            if (!k) return `<div class="ge-key-empty"></div>`;
            return `<button type="button" class="ge-key-btn" data-key="${k}">${k === 'x' ? '&times;' : k}</button>`;
          }).join('')}
        </div>
        <button type="button" id="ge-hint-pin" style="margin-top:10px;background:none;border:none;color:var(--ge-ink-muted);font-size:0.7rem;cursor:pointer;text-decoration:underline;">Hint: ${this.escape(this.data.passcode)}</button>
        ${SVGs.clouds}
      </div>`;

    this.screenHost.querySelectorAll('.ge-key-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.key;
        if (k === 'x') {
          this.sound.sfxTap();
          this.pinInput = this.pinInput.slice(0, -1);
          this.updatePinBoxes();
          return;
        }
        if (this.pinInput.length < 4) {
          this.sound.sfxTap();
          this.pinInput += k;
          this.updatePinBoxes();
          if (this.pinInput.length === 4) {
            if (this.pinInput === this.data.passcode) {
              this.sound.sfxUnlock();
              this.confetti.burst(50);
              setTimeout(() => this.goToStage(3), 480);
            } else {
              this.sound.sfxError();
              const dots = this.screenHost.querySelector('#ge-pin-dots');
              dots.classList.add('shake');
              setTimeout(() => {
                this.pinInput = '';
                this.updatePinBoxes();
                dots.classList.remove('shake');
              }, 450);
            }
          }
        }
      });
    });

    this.screenHost.querySelector('#ge-hint-pin').addEventListener('click', () => {
      this.pinInput = this.data.passcode;
      this.updatePinBoxes();
      this.sound.sfxUnlock();
      this.confetti.burst(40);
      setTimeout(() => this.goToStage(3), 420);
    });
  }

  updatePinBoxes() {
    const boxes = this.screenHost.querySelectorAll('.ge-pin-box');
    boxes.forEach((box, i) => {
      const ch = this.pinInput[i] || '';
      box.textContent = ch;
      box.classList.toggle('filled', Boolean(ch));
    });
  }

  renderStage3Countdown() {
    this.screenHost.innerHTML = `
      <div class="ge-screen">
        <div class="ge-subtitle">SOMEONE CRAFTED SOMETHING MAGICAL FOR</div>
        <h2 class="ge-script-title" style="font-size:2.4rem;">${this.escape(this.data.recipientName)}</h2>
        <div class="ge-subtitle" style="margin-top:8px;">COUNTDOWN TO MIDNIGHT (12:00 AM)</div>
        <div class="ge-countdown-grid">
          <div class="ge-time-unit"><span class="ge-time-val" id="ge-hrs">00</span><span class="ge-time-lbl">HRS</span></div>
          <span class="ge-time-sep">:</span>
          <div class="ge-time-unit"><span class="ge-time-val" id="ge-min">00</span><span class="ge-time-lbl">MIN</span></div>
          <span class="ge-time-sep">:</span>
          <div class="ge-time-unit"><span class="ge-time-val" id="ge-sec">00</span><span class="ge-time-lbl">SEC</span></div>
        </div>
        <button type="button" class="ge-btn-primary" id="ge-peek-btn">Can't wait? Peek now</button>
        ${SVGs.clouds}
      </div>`;

    const updateTimer = () => {
      const now = new Date();
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
      const diffSec = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
      const h = Math.floor(diffSec / 3600);
      const m = Math.floor((diffSec % 3600) / 60);
      const s = diffSec % 60;
      const hEl = this.screenHost.querySelector('#ge-hrs');
      const mEl = this.screenHost.querySelector('#ge-min');
      const sEl = this.screenHost.querySelector('#ge-sec');
      if (hEl) hEl.textContent = String(h).padStart(2, '0');
      if (mEl) mEl.textContent = String(m).padStart(2, '0');
      if (sEl) sEl.textContent = String(s).padStart(2, '0');
    };
    updateTimer();
    this.countdownTimer = setInterval(updateTimer, 1000);

    this.screenHost.querySelector('#ge-peek-btn').addEventListener('click', () => {
      this.sound.sfxTap();
      this.goToStage(4);
    });
  }

  renderStage4Greeting() {
    this.screenHost.innerHTML = `
      <div class="ge-screen" id="ge-greeting-screen" style="position:relative;overflow:hidden;">
        <h2 class="ge-script-title">${this.escape(this.data.occasionTitle)}</h2>
        ${SVGs.bearAndPanda}
        <p style="font-size:0.88rem;font-weight:600;margin:6px 0 2px;">${this.escape(this.data.questionText)}</p>
        <div id="ge-tease-hint" style="font-size:0.74rem;color:var(--ge-ink-muted);min-height:18px;"></div>
        <div class="ge-yesno-area" id="ge-yesno-area">
          <button type="button" class="ge-btn-primary" id="ge-yes-btn" style="transition:left 0.22s cubic-bezier(0.34,1.56,0.64,1),top 0.22s cubic-bezier(0.34,1.56,0.64,1),transform 0.18s ease;">Yes</button>
          <button type="button" class="ge-btn-secondary ge-no-btn" id="ge-no-btn">No</button>
        </div>
      </div>`;

    const screen = this.screenHost.querySelector('#ge-greeting-screen');
    const yesBtn = this.screenHost.querySelector('#ge-yes-btn');
    const noBtn = this.screenHost.querySelector('#ge-no-btn');
    const teaseHint = this.screenHost.querySelector('#ge-tease-hint');

    let yesDodges = 0;
    const maxDodges = 7;
    const teaseLines = [
      'Oops, missed!',
      'Too slow! Try again',
      'Catch me if you can!',
      'Not so fast!',
      'Haha, over here!',
      'Almost had it!',
      'Okay, okay... one last tap!'
    ];

    const moveYesAnywhere = () => {
      if (yesBtn.parentElement !== this.root) {
        this.root.appendChild(yesBtn);
      }
      const rootRect = this.root.getBoundingClientRect();
      const visLeft = Math.max(0, rootRect.left);
      const visTop = Math.max(0, rootRect.top);
      const visRight = Math.min(window.innerWidth, rootRect.right);
      const visBottom = Math.min(window.innerHeight, rootRect.bottom);

      const visW = Math.max(200, visRight - visLeft);
      const visH = Math.max(260, visBottom - visTop);
      const btnW = yesBtn.offsetWidth || 88;
      const btnH = yesBtn.offsetHeight || 42;

      const offsetX = visLeft - rootRect.left;
      const offsetY = visTop - rootRect.top;

      const minX = offsetX + Math.round(visW * 0.12);
      const maxX = Math.max(minX, offsetX + Math.round(visW * 0.88) - btnW);
      const minY = offsetY + Math.max(72, Math.round(visH * 0.18));
      const maxY = Math.max(minY, offsetY + Math.round(visH * 0.82) - btnH);

      const nextX = Math.min(maxX, Math.max(minX, minX + Math.random() * (maxX - minX)));
      const nextY = Math.min(maxY, Math.max(minY, minY + Math.random() * (maxY - minY)));

      yesBtn.style.position = 'absolute';
      yesBtn.style.zIndex = '35';
      yesBtn.style.margin = '0';
      yesBtn.style.right = 'auto';
      yesBtn.style.bottom = 'auto';
      yesBtn.style.transform = 'none';
      yesBtn.style.left = `${Math.round(nextX)}px`;
      yesBtn.style.top = `${Math.round(nextY)}px`;
      teaseHint.textContent = teaseLines[Math.min(yesDodges, teaseLines.length - 1)];
      yesDodges++;
      this.sound.sfxTap();
    };

    yesBtn.addEventListener('mouseenter', () => {
      if (yesDodges < maxDodges) moveYesAnywhere();
    });

    yesBtn.addEventListener('click', (e) => {
      if (yesDodges < maxDodges) {
        e.preventDefault();
        moveYesAnywhere();
        return;
      }
      this.sound.sfxPop();
      if (yesBtn.parentElement === this.root) yesBtn.remove();
      this.confetti.burst(35);
      this.goToStage(5);
    });

    const dodgeNo = () => {
      this.sound.sfxTap();
      const dx = (Math.random() - 0.5) * 140;
      const dy = (Math.random() - 0.5) * 80;
      noBtn.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    noBtn.addEventListener('mouseenter', dodgeNo);
    noBtn.addEventListener('click', dodgeNo);
  }

  renderStage5Balloons() {
    const palette = [
      { c: '#ff4d6d', h: '#ffccd5' },
      { c: '#38b000', h: '#ccff33' },
      { c: '#3a86ff', h: '#bde0fe' },
      { c: '#8338ec', h: '#e0aaff' }
    ];
    const allPopped = this.poppedBalloons.every(Boolean);

    this.screenHost.innerHTML = `
      <div class="ge-screen">
        <h2 class="ge-script-title" style="font-size:1.75rem;">Pop all 4 balloons</h2>
        <div class="ge-balloons-grid">
          ${[0, 1, 2, 3].map((i) => `
            <div class="ge-balloon-slot">
              ${this.poppedBalloons[i]
                ? `<span class="ge-revealed-word">${this.escape(this.data.balloonWords[i])}</span>`
                : `<button type="button" class="ge-balloon-btn" data-idx="${i}">${SVGs.balloon(palette[i].c, palette[i].h)}</button>`
              }
            </div>
          `).join('')}
        </div>
        ${allPopped ? `<div style="margin-top:14px;"><button type="button" class="ge-btn-primary" id="ge-balloon-next">Continue</button></div>` : ''}
      </div>`;

    this.screenHost.querySelectorAll('.ge-balloon-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        this.poppedBalloons[idx] = true;
        this.sound.sfxPop();
        this.confetti.burst(28);
        this.renderStage5Balloons();
      });
    });

    const nextBtn = this.screenHost.querySelector('#ge-balloon-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        this.sound.sfxTap();
        this.goToStage(6);
      });
    }
  }

  renderStage6Candle() {
    this.screenHost.innerHTML = `
      <div class="ge-candle-dim ${this.candleLit ? '' : 'active'}"></div>
      <div class="ge-screen" style="z-index:11;">
        <h2 class="ge-script-title" style="font-size:1.8rem; color:${this.candleLit ? 'var(--ge-accent)' : '#ffccd5'};">Blow the candle</h2>
        <div class="ge-cake-wrap" id="ge-cake-tap" title="Tap or blow into mic">
          ${SVGs.cake(this.candleLit)}
        </div>
        ${this.candleLit
          ? `<div style="display:flex;align-items:center;gap:6px;font-size:0.78rem;color:var(--ge-ink-muted);">
               <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 19v3"/></svg>
               <span>Blow into the mic or tap the candle</span>
             </div>`
          : `<div class="ge-wish-text">Close your eyes &amp; make a wish</div>
             <button type="button" class="ge-btn-primary" id="ge-candle-next" style="margin-top:16px;">Next Surprise</button>`
        }
      </div>`;

    if (this.candleLit) {
      this.screenHost.querySelector('#ge-cake-tap').addEventListener('click', () => this.extinguishCandle());
      this.startMicBlowDetection();
    } else {
      this.screenHost.querySelector('#ge-candle-next').addEventListener('click', () => {
        this.sound.sfxTap();
        this.goToStage(7);
      });
    }
  }

  extinguishCandle() {
    if (!this.candleLit) return;
    this.candleLit = false;
    this.cleanupStage();
    this.sound.sfxUnlock();
    this.confetti.burst(55);
    this.renderStage6Candle();
  }

  async startMicBlowDetection() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!this.candleLit || this.stage !== 6) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      this.micStream = stream;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const buf = new Uint8Array(analyser.frequencyBinCount);

      const check = () => {
        if (!this.candleLit || this.stage !== 6 || !this.micStream) return;
        analyser.getByteFrequencyData(buf);
        const avg = buf.reduce((a, b) => a + b, 0) / buf.length;
        if (avg > 58) {
          this.extinguishCandle();
          return;
        }
        requestAnimationFrame(check);
      };
      check();
    } catch {
      // Mic permission denied or unavailable; tap fallback remains active
    }
  }

  renderStage7Bouquet() {
    const notes = this.data.bouquetNotes || [];
    const animClasses = ['anim-left', 'anim-right', 'anim-pop', 'anim-flip', 'anim-drop', 'anim-zoom'];
    this.screenHost.innerHTML = `
      <div class="ge-screen" style="padding:16px 10px;">
        <div class="ge-bouquet-stage">
          <h2 class="ge-script-title" style="font-size:1.65rem;margin-bottom:4px;">${this.escape(this.data.bouquetTitle)}</h2>
          <div class="ge-bouquet-grid">
            <div class="ge-note-card" data-note="0">${this.escape(notes[0] || '')}</div>
            <div class="ge-bouquet-center ge-bouquet-bloom">${SVGs.bouquet}</div>
            <div class="ge-note-card" data-note="1">${this.escape(notes[1] || '')}</div>
            <div class="ge-note-card" data-note="2">${this.escape(notes[2] || '')}</div>
            <div class="ge-note-card" data-note="3">${this.escape(notes[3] || '')}</div>
            <div class="ge-note-card" data-note="4">${this.escape(notes[4] || '')}</div>
            <div class="ge-note-card" data-note="5">${this.escape(notes[5] || '')}</div>
          </div>
          <button type="button" class="ge-btn-primary" id="ge-bouquet-next" style="z-index:5;opacity:0;transition:opacity 0.4s ease;">Make a Wish</button>
          <div class="ge-trees-row">${SVGs.cherryTree}${SVGs.cherryTree}</div>
        </div>
      </div>`;

    const noteEls = this.screenHost.querySelectorAll('.ge-note-card');
    noteEls.forEach((el, idx) => {
      const t = setTimeout(() => {
        el.classList.add(animClasses[idx % animClasses.length]);
        this.sound.sfxTap();
      }, 450 + idx * 550);
      this.stageTimers.push(t);
    });

    const nextBtn = this.screenHost.querySelector('#ge-bouquet-next');
    const btnTimer = setTimeout(() => {
      nextBtn.style.opacity = '1';
    }, 450 + noteEls.length * 550);
    this.stageTimers.push(btnTimer);

    nextBtn.addEventListener('click', () => {
      this.sound.sfxTap();
      this.goToStage(8);
    });
  }

  getSamplePortraitDataUrl() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="352" viewBox="0 0 320 352">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f5e6ea"/><stop offset="100%" stop-color="#e3c5cf"/></linearGradient>
      </defs>
      <rect width="320" height="352" fill="url(#bg)"/>
      <circle cx="160" cy="140" r="64" fill="#6b3e3e"/>
      <ellipse cx="160" cy="152" rx="46" ry="56" fill="#f2cbb8"/>
      <path d="M114 142 Q128 96 164 102 Q200 106 206 144 Q190 118 160 122 Q130 122 114 142 Z" fill="#4a2828"/>
      <circle cx="142" cy="148" r="4.5" fill="#2d1919"/>
      <circle cx="178" cy="148" r="4.5" fill="#2d1919"/>
      <path d="M148 175 Q160 185 172 175" fill="none" stroke="#a64b56" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M92 352 Q100 250 160 245 Q220 250 228 352 Z" fill="#b5446e"/>
      <path d="M160 225 C144 210 144 198 151 196 C156 194 160 200 160 200 C160 200 164 194 169 196 C176 198 176 210 160 225 Z" fill="#c9184a"/>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  renderStage8WishJar() {
    this.screenHost.innerHTML = `
      <div class="ge-screen">
        <h2 class="ge-script-title" style="font-size:1.75rem;">The Wishing Jar</h2>
        <p style="font-size:0.8rem;color:var(--ge-ink-muted);margin:0 0 6px;">Write a secret birthday wish and seal it inside</p>
        <div class="ge-jar-wrap" id="ge-jar-wrap">
          ${SVGs.wishingJar}
          <div class="ge-jar-firefly" style="top:68px;left:52px;"></div>
          <div class="ge-jar-firefly" style="top:96px;right:48px;animation-delay:0.8s;"></div>
          <div class="ge-jar-firefly" style="bottom:36px;left:66px;animation-delay:1.4s;"></div>
        </div>
        <form class="ge-wish-input-row" id="ge-wish-form">
          <input type="text" class="ge-wish-input" id="ge-wish-input" maxlength="160" placeholder="Type your wish..." required />
          <button type="submit" class="ge-btn-primary" style="padding:9px 16px;font-size:0.8rem;">Seal</button>
        </form>
        <div id="ge-wish-status" style="font-size:0.78rem;color:var(--ge-accent);margin-top:8px;min-height:18px;font-weight:600;"></div>
        <button type="button" class="ge-btn-secondary" id="ge-jar-next" style="margin-top:10px;padding:7px 18px;font-size:0.8rem;">Next Surprise</button>
      </div>`;

    const form = this.screenHost.querySelector('#ge-wish-form');
    const input = this.screenHost.querySelector('#ge-wish-input');
    const status = this.screenHost.querySelector('#ge-wish-status');
    const jarWrap = this.screenHost.querySelector('#ge-jar-wrap');
    const nextBtn = this.screenHost.querySelector('#ge-jar-next');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const wishText = input.value.trim();
      if (!wishText) return;
      this.sound.sfxUnlock();
      this.confetti.burst(40);
      const star = document.createElement('div');
      star.className = 'ge-jar-firefly';
      star.style.top = `${55 + Math.random() * 65}px`;
      star.style.left = `${45 + Math.random() * 50}px`;
      jarWrap.appendChild(star);

      status.textContent = 'Your wish is sealed in the jar!';
      input.value = '';
      nextBtn.className = 'ge-btn-primary';

      if (this.data.id) {
        try {
          await fetch(`/api/gifts/${encodeURIComponent(this.data.id)}/wish`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ wish: wishText })
          });
        } catch { /* ignore */ }
      }
    });

    nextBtn.addEventListener('click', () => {
      this.sound.sfxTap();
      this.goToStage(9);
    });
  }

  renderStage9Scratch() {
    const secret = this.data.scratchMessage || 'Your smile lights up my whole world — and you forever hold my heart!';
    this.screenHost.innerHTML = `
      <div class="ge-screen">
        <h2 class="ge-script-title" style="font-size:1.7rem;">Reasons I Love You</h2>
        <p style="font-size:0.8rem;color:var(--ge-ink-muted);margin:0;">Rub the foil below to reveal your secret card</p>
        <div class="ge-scratch-card">
          <div class="ge-scratch-secret">${this.escape(secret)}</div>
          <canvas class="ge-scratch-canvas" id="ge-scratch-canvas" width="295" height="168"></canvas>
        </div>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
          <button type="button" class="ge-btn-secondary" id="ge-reveal-all" style="padding:7px 15px;font-size:0.78rem;">Reveal All</button>
          <button type="button" class="ge-btn-primary" id="ge-scratch-next" style="padding:8px 18px;font-size:0.82rem;opacity:0;pointer-events:none;transition:opacity 0.35s ease;">See Your Sketch</button>
        </div>
      </div>`;

    const canvas = this.screenHost.querySelector('#ge-scratch-canvas');
    const ctx = canvas.getContext('2d');
    const revealBtn = this.screenHost.querySelector('#ge-reveal-all');
    const nextBtn = this.screenHost.querySelector('#ge-scratch-next');

    // Paint metallic rose-gold scratch foil
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#f4a2b8');
    grad.addColorStop(0.5, '#ffd166');
    grad.addColorStop(1, '#e57a99');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = 'bold 15px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCRATCH HERE', canvas.width / 2, canvas.height / 2 + 5);

    let scratching = false;
    let revealed = false;

    const unlockNext = () => {
      if (revealed) return;
      revealed = true;
      canvas.style.opacity = '0';
      canvas.style.pointerEvents = 'none';
      revealBtn.style.display = 'none';
      nextBtn.style.opacity = '1';
      nextBtn.style.pointerEvents = 'auto';
      this.sound.sfxUnlock();
      this.confetti.burst(45);
    };

    const scratchAt = (clientX, clientY) => {
      if (revealed) return;
      const rect = canvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * canvas.width;
      const y = ((clientY - rect.top) / rect.height) * canvas.height;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();

      // Check cleared ratio
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      for (let i = 3; i < pixels.length; i += 16) {
        if (pixels[i] === 0) cleared++;
      }
      if (cleared / (pixels.length / 16) > 0.42) {
        unlockNext();
      }
    };

    canvas.addEventListener('pointerdown', (e) => {
      scratching = true;
      canvas.setPointerCapture(e.pointerId);
      scratchAt(e.clientX, e.clientY);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (scratching) scratchAt(e.clientX, e.clientY);
    });
    canvas.addEventListener('pointerup', () => { scratching = false; });

    revealBtn.addEventListener('click', unlockNext);
    nextBtn.addEventListener('click', () => {
      this.sound.sfxTap();
      this.goToStage(10);
    });
  }

  renderStage10Sketch() {
    const imgSrc = this.data.sketchImage || '/sketch.jpg';
    const caption = this.data.sketchCaption || 'A little sketch of my favorite smile';

    this.screenHost.innerHTML = `
      <div class="ge-screen" style="padding:14px 12px;">
        <h2 class="ge-script-title" style="font-size:1.65rem;margin-bottom:8px;">A Sketch For You</h2>
        <div class="ge-sketch-frame">
          <div class="ge-sketch-canvas-wrap" id="ge-sketch-wrap">
            <canvas id="ge-sketch-canvas" width="320" height="352"></canvas>
            <img id="ge-orig-img" src="${imgSrc}" alt="Original photo" style="position:absolute;inset:0;opacity:0;transition:opacity 0.45s ease;pointer-events:none;" />
            <div class="ge-pencil-tip" id="ge-pencil-tip" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4a2c2a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" fill="#ffd166"/>
              </svg>
            </div>
          </div>
          <div style="font-family:var(--ge-font-script);font-size:1.12rem;color:#590d22;font-weight:700;">${this.escape(caption)}</div>
        </div>
        <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;justify-content:center;">
          <button type="button" class="ge-btn-secondary" id="ge-toggle-orig" style="padding:7px 14px;font-size:0.78rem;display:none;">Show Original</button>
          <button type="button" class="ge-btn-primary" id="ge-sketch-next" style="padding:8px 18px;font-size:0.82rem;opacity:0;transition:opacity 0.4s ease;">Open Heartfelt Letter</button>
        </div>
      </div>`;

    const canvas = this.screenHost.querySelector('#ge-sketch-canvas');
    const ctx = canvas.getContext('2d');
    const pencil = this.screenHost.querySelector('#ge-pencil-tip');
    const nextBtn = this.screenHost.querySelector('#ge-sketch-next');
    const toggleBtn = this.screenHost.querySelector('#ge-toggle-orig');
    const origImg = this.screenHost.querySelector('#ge-orig-img');

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => {
      if (img.src !== this.getSamplePortraitDataUrl()) {
        img.src = this.getSamplePortraitDataUrl();
      }
    };
    img.onload = () => {
      const w = canvas.width;
      const h = canvas.height;

      // Draw contained image to offscreen canvas so the whole photo is visible
      const srcCanvas = document.createElement('canvas');
      srcCanvas.width = w;
      srcCanvas.height = h;
      const sCtx = srcCanvas.getContext('2d');
      sCtx.fillStyle = '#f9f4e8';
      sCtx.fillRect(0, 0, w, h);

      const scale = Math.min(w / img.width, h / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      sCtx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);

      const srcData = sCtx.getImageData(0, 0, w, h);
      const d = srcData.data;

      // Grayscale
      const gray = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) {
        gray[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
      }

      // Fast box blur on inverted grayscale for pencil dodge effect
      const invBlur = new Float32Array(w * h);
      const radius = 4;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          let sum = 0;
          let cnt = 0;
          for (let dy = -radius; dy <= radius; dy += 2) {
            const yy = Math.min(h - 1, Math.max(0, y + dy));
            for (let dx = -radius; dx <= radius; dx += 2) {
              const xx = Math.min(w - 1, Math.max(0, x + dx));
              sum += 255 - gray[yy * w + xx];
              cnt++;
            }
          }
          invBlur[y * w + x] = sum / cnt;
        }
      }

      // Color Dodge + warm paper tint
      const sketchCanvas = document.createElement('canvas');
      sketchCanvas.width = w;
      sketchCanvas.height = h;
      const skCtx = sketchCanvas.getContext('2d');
      const outData = skCtx.createImageData(w, h);
      const od = outData.data;

      for (let i = 0; i < w * h; i++) {
        const g = gray[i];
        const b = invBlur[i];
        let val = b >= 255 ? 255 : Math.min(255, (g * 255) / (255 - b));
        // Contrast boost for crisp pencil lines
        val = val < 225 ? Math.max(24, val * 0.84) : 250;
        od[i * 4] = Math.min(255, val * 0.99);
        od[i * 4 + 1] = Math.min(255, val * 0.96);
        od[i * 4 + 2] = Math.min(255, val * 0.91);
        od[i * 4 + 3] = 255;
      }
      skCtx.putImageData(outData, 0, 0);

      // Progressive stroke reveal animation
      ctx.fillStyle = '#f9f4e8';
      ctx.fillRect(0, 0, w, h);

      let row = 0;
      const stepRows = 4;
      const drawStep = () => {
        if (this.stage !== 10) return;
        ctx.drawImage(sketchCanvas, 0, row, w, stepRows, 0, row, w, stepRows);
        row += stepRows;

        const pctY = Math.min(100, (row / h) * 100);
        const pctX = 20 + ((Math.sin(row * 0.14) + 1) * 0.5) * 60;
        if (pencil) {
          pencil.style.left = `${pctX}%`;
          pencil.style.top = `${pctY}%`;
        }

        if (row < h) {
          this.sketchAnimFrame = requestAnimationFrame(drawStep);
        } else {
          if (pencil) pencil.style.display = 'none';
          nextBtn.style.opacity = '1';
          toggleBtn.style.display = 'inline-block';
          this.sound.sfxUnlock();
        }
      };
      this.sketchAnimFrame = requestAnimationFrame(drawStep);
    };
    img.src = imgSrc;

    let showingOrig = false;
    toggleBtn.addEventListener('click', () => {
      showingOrig = !showingOrig;
      origImg.style.opacity = showingOrig ? '1' : '0';
      toggleBtn.textContent = showingOrig ? 'Show Sketch' : 'Show Original';
      this.sound.sfxTap();
    });

    nextBtn.addEventListener('click', () => {
      this.sound.sfxTap();
      this.goToStage(11);
    });
  }

  renderStage11Letter() {
    if (!this.letterOpened) {
      this.screenHost.innerHTML = `
        <div class="ge-screen">
          <h2 class="ge-script-title" style="font-size:1.7rem;">${this.escape(this.data.letterHeading)}</h2>
          <button type="button" class="ge-envelope-btn" id="ge-open-env" aria-label="Open envelope">
            ${SVGs.envelope}
          </button>
          <div class="ge-tap-hint">Tap to open</div>
        </div>`;

      this.screenHost.querySelector('#ge-open-env').addEventListener('click', () => {
        this.sound.sfxUnlock();
        this.letterOpened = true;
        this.renderStage11Letter();
      });
      return;
    }

    this.screenHost.innerHTML = `
      <div class="ge-screen" style="padding:18px 14px;">
        <div class="ge-letter-card">
          <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #f2d7df;padding-bottom:8px;">
            <span style="font-family:var(--ge-font-script);font-size:1.25rem;font-weight:700;color:#c9184a;">${this.escape(this.data.letterHeading)}</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#c9184a"><path d="M12 21 C4 14 2 8 6 5 C8.5 3.2 11 5 12 7 C13 5 15.5 3.2 18 5 C22 8 20 14 12 21 Z"/></svg>
          </div>
          <div class="ge-letter-scroll" id="ge-letter-body" title="Tap to reveal full text"><span id="ge-typed-text"></span><span class="ge-typing-cursor" id="ge-cursor"></span></div>
          <div style="padding-top:10px;display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:0.7rem;color:#9d6b7a;" id="ge-typing-hint">Typing... (tap text to skip)</span>
            <button type="button" class="ge-btn-primary" id="ge-letter-next" style="padding:7px 16px;font-size:0.78rem;">Our Memories</button>
          </div>
        </div>
      </div>`;

    const fullText = String(this.data.letterBody || '');
    const typedEl = this.screenHost.querySelector('#ge-typed-text');
    const scrollBox = this.screenHost.querySelector('#ge-letter-body');
    const cursorEl = this.screenHost.querySelector('#ge-cursor');
    const hintEl = this.screenHost.querySelector('#ge-typing-hint');
    let pos = 0;

    const finishTyping = () => {
      if (this.typingTimer) {
        clearInterval(this.typingTimer);
        this.typingTimer = null;
      }
      typedEl.textContent = fullText;
      if (cursorEl) cursorEl.style.display = 'none';
      if (hintEl) hintEl.textContent = '';
    };

    this.typingTimer = setInterval(() => {
      if (pos >= fullText.length) {
        finishTyping();
        return;
      }
      pos += 2;
      typedEl.textContent = fullText.slice(0, pos);
      scrollBox.scrollTop = scrollBox.scrollHeight;
    }, 32);

    scrollBox.addEventListener('click', finishTyping);

    this.screenHost.querySelector('#ge-letter-next').addEventListener('click', () => {
      this.sound.sfxTap();
      this.goToStage(12);
    });
  }

  getPolaroidItems() {
    const captions = (this.data.polaroidCaptions && this.data.polaroidCaptions.length >= 11)
      ? this.data.polaroidCaptions
      : [
          'My favorite moment with you',
          'Every smile of yours is my treasure',
          'Forever grateful for this memory',
          'You make ordinary days magical',
          'Always & forever, my favorite person',
          'The kind of happiness I never want to lose',
          'With you, every place feels like home',
          'Still my favorite person in the whole world',
          'Holding onto this memory forever',
          'You are my sunshine on every cloudy day',
          'Here is to a lifetime of more smiles together'
        ];
    const dates = (this.data.polaroidDates && this.data.polaroidDates.length >= 11)
      ? this.data.polaroidDates
      : [
          'Special Day',
          'Unforgettable',
          'Pure Magic',
          'Together',
          'Always',
          'My Heart',
          'Best Time',
          'Forever',
          'Cherished',
          'Sunshine',
          'Us'
        ];

    const custom = Array.isArray(this.data.polaroidPhotos) ? this.data.polaroidPhotos : [];
    const folder = Array.isArray(this.folderPhotos) ? this.folderPhotos : [];
    const urls = custom.length ? custom : folder;

    if (urls.length > 0) {
      return urls.slice(0, 11).map((url, i) => ({
        url,
        caption: captions[i] || captions[0],
        date: dates[i] || ''
      }));
    }

    // Fallback illustrated memory cards until photos are placed in /photos
    const fallbackPalettes = [
      ['#ffe5ec', '#ff4d6d', 'Together'],
      ['#fff0d4', '#ff9f1c', 'Smiles'],
      ['#e8f4ff', '#4c3b9c', 'Forever'],
      ['#e9fbe8', '#2d6a4f', 'Us']
    ];
    return fallbackPalettes.map(([bg, fg, lbl], i) => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="220" viewBox="0 0 240 220">
        <rect width="240" height="220" fill="${bg}"/>
        <path d="M120 148 C72 112 64 76 86 60 C102 48 116 60 120 68 C124 60 138 48 154 60 C176 76 168 112 120 148 Z" fill="${fg}" opacity="0.88"/>
        <text x="120" y="182" text-anchor="middle" font-family="Dancing Script, cursive" font-size="22" font-weight="700" fill="${fg}">${lbl}</text>
      </svg>`;
      return {
        url: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
        caption: captions[i] || captions[0],
        date: dates[i] || ''
      };
    });
  }

  async renderStage12Polaroids() {
    if (!this.folderPhotos.length && (!this.data.polaroidPhotos || !this.data.polaroidPhotos.length)) {
      try {
        const res = await fetch('/api/photos');
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json.photos)) this.folderPhotos = json.photos;
        }
      } catch { /* ignore */ }
    }

    if (this.stage !== 12) return;
    const items = this.getPolaroidItems();
    const total = items.length;

    this.screenHost.innerHTML = `
      <div class="ge-screen" style="padding:14px 12px;">
        <h2 class="ge-script-title" style="font-size:1.65rem;margin-bottom:2px;">Our Polaroid Memories</h2>
        <p style="font-size:0.74rem;color:var(--ge-ink-muted);margin:0 0 6px;">Swipe or tap a photo to flip through</p>
        <div class="ge-stack-stage" id="ge-stack-stage">
          ${items.map((item, idx) => {
            const rel = (idx - this.polaroidIdx + total) % total;
            const rot = rel === 0 ? 0 : (rel % 2 === 0 ? 4 : -4) * Math.min(rel, 2);
            const scale = Math.max(0.88, 1 - rel * 0.04);
            const z = total - rel;
            const opacity = rel > 3 ? 0 : 1;
            return `
              <div class="ge-stack-card" data-idx="${idx}" style="z-index:${z};transform:translateY(${rel * 5}px) rotate(${rot}deg) scale(${scale});opacity:${opacity};">
                <div class="ge-stack-photo">
                  <img src="${item.url}" alt="${this.escape(item.caption)}" />
                </div>
                <div class="ge-stack-meta">
                  <div class="ge-stack-caption">${this.escape(item.caption)}</div>
                  ${item.date ? `<div class="ge-stack-date">${this.escape(item.date)}</div>` : ''}
                </div>
              </div>`;
          }).join('')}
        </div>
        <div class="ge-stack-nav">
          <button type="button" class="ge-btn-secondary" id="ge-prev-photo" style="padding:6px 14px;font-size:0.76rem;">Prev</button>
          <span style="font-size:0.78rem;font-weight:700;color:var(--ge-ink-muted);">${this.polaroidIdx + 1} / ${total}</span>
          <button type="button" class="ge-btn-secondary" id="ge-next-photo" style="padding:6px 14px;font-size:0.76rem;">Next</button>
        </div>
        <button type="button" class="ge-btn-primary" id="ge-stack-done" style="padding:8px 20px;font-size:0.82rem;">One Last Thing</button>
      </div>`;

    const advance = (dir = 1) => {
      this.sound.sfxTap();
      this.polaroidIdx = (this.polaroidIdx + dir + total) % total;
      this.renderStage12Polaroids();
    };

    const stageEl = this.screenHost.querySelector('#ge-stack-stage');
    let startX = 0;
    stageEl.addEventListener('pointerdown', (e) => { startX = e.clientX; });
    stageEl.addEventListener('pointerup', (e) => {
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 35) {
        advance(dx < 0 ? 1 : -1);
      } else {
        advance(1);
      }
    });

    this.screenHost.querySelector('#ge-prev-photo').addEventListener('click', () => advance(-1));
    this.screenHost.querySelector('#ge-next-photo').addEventListener('click', () => advance(1));
    this.screenHost.querySelector('#ge-stack-done').addEventListener('click', () => {
      this.sound.sfxTap();
      this.goToStage(13);
    });
  }

  speakBirthdayWish() {
    if (this.sound.muted) return;
    if (typeof Audio === 'undefined') return;

    if (!this.wishAudio) {
      const audio = new Audio();
      const canOpus = audio.canPlayType('audio/ogg; codecs="opus"');
      audio.src = canOpus ? '/birthday-wish.opus' : '/birthday-wish.mp3';
      audio.preload = 'auto';
      audio.addEventListener('error', () => {
        if (!audio.src.endsWith('/birthday-wish.mp3')) {
          audio.src = '/birthday-wish.mp3';
          audio.play().catch(() => {});
        }
      });
      audio.addEventListener('ended', () => {
        if (this.data.musicEnabled && !this.sound.muted) {
          this.sound.startMusic();
        }
      });
      this.wishAudio = audio;
    }

    this.sound.stopMusic();
    this.wishAudio.currentTime = 0;
    this.wishAudio.play().catch(() => {});
  }

  renderStage13Gift() {
    if (!this.giftOpened) {
      this.screenHost.innerHTML = `
        <div class="ge-screen">
          <h2 class="ge-script-title" style="font-size:1.8rem;">${this.escape(this.data.giftTitle)}</h2>
          <div class="ge-tap-hint" style="margin-top:0;margin-bottom:10px;">Tap the gift</div>
          <button type="button" class="ge-gift-btn" id="ge-unwrap-btn">
            ${SVGs.giftBox}
            <span class="ge-tap-badge">${this.giftTapsLeft}</span>
          </button>
        </div>`;

      this.screenHost.querySelector('#ge-unwrap-btn').addEventListener('click', () => {
        this.sound.sfxPop();
        this.giftTapsLeft--;
        if (this.giftTapsLeft <= 0) {
          this.giftOpened = true;
          this.sound.sfxUnlock();
          this.confetti.burst(75);
          this.speakBirthdayWish();
        }
        this.renderStage13Gift();
      });
      return;
    }

    this.screenHost.innerHTML = `
      <div class="ge-screen">
        <div class="ge-polaroid">
          ${SVGs.polaroidPair}
        </div>
        <div style="font-family:var(--ge-font-script);font-size:1.25rem;color:var(--ge-accent);margin-top:14px;font-weight:700;">${this.escape(this.data.finalCaption)}</div>
        <div style="font-size:0.78rem;color:var(--ge-ink-muted);margin-top:4px;max-width:250px;">${this.escape(this.data.finalSubcaption)}</div>
        <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap;justify-content:center;">
          <button type="button" class="ge-btn-primary" id="ge-speak-btn" style="padding:8px 18px;font-size:0.8rem;">Play Voice Wish</button>
          <button type="button" class="ge-btn-secondary" id="ge-replay-btn" style="padding:8px 18px;font-size:0.8rem;">Replay Experience</button>
        </div>
      </div>`;

    this.screenHost.querySelector('#ge-speak-btn').addEventListener('click', () => {
      this.speakBirthdayWish();
    });

    this.screenHost.querySelector('#ge-replay-btn').addEventListener('click', () => {
      this.sound.sfxTap();
      this.goToStage(1);
    });
  }

  escape(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
