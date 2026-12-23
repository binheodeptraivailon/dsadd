// Procedural Web Audio engine for realistic pencil-on-paper writing SFX, eraser rub,
// page flip, shutter click, and ambient diary music. Zero external dependencies.
(function () {
  let audioCtx = null;
  let graphiteBuffer = null;
  let softNoiseBuffer = null;
  let lastStrokeAt = 0;

  function ensureCtx() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  // Grainy dry noise buffer simulating graphite catching micro-fibers ("tooth") on paper
  function ensureGraphiteBuffer(ctx) {
    if (graphiteBuffer && graphiteBuffer.sampleRate === ctx.sampleRate) {
      return graphiteBuffer;
    }
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let prev = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      // High-passed differential noise for crisp dry graphite grit
      const grit = white - prev * 0.72;
      prev = white;
      // Organic micro-grain modulation simulating uneven paper fiber texture
      const tooth = 0.55 + 0.45 * Math.sin(i * 0.011 + Math.sin(i * 0.0017) * 4.2);
      // Occasional tiny crystalline graphite catch
      const catchSpike = Math.random() > 0.996 ? (Math.random() * 1.45 + 0.55) : 1.0;
      data[i] = Math.max(-1, Math.min(1, grit * 0.48 * tooth * catchSpike));
    }
    graphiteBuffer = buf;
    return buf;
  }

  // Smooth pink-ish buffer for rain, page flip, vinyl, and rubber eraser
  function ensureSoftNoiseBuffer(ctx) {
    if (softNoiseBuffer && softNoiseBuffer.sampleRate === ctx.sampleRate) {
      return softNoiseBuffer;
    }
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.16) * 1.8));
    }
    softNoiseBuffer = buf;
    return buf;
  }

  function playSinglePencilScratch(ctx, startTime, duration, freqStart, freqEnd, peak, qValue) {
    const buf = ensureGraphiteBuffer(ctx);
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const maxOffset = Math.max(0, buf.duration - duration - 0.08);
    const offset = Math.random() * maxOffset;

    // Remove all low rumble/thump so it feels airy and dry like a real HB/2B pencil
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1650, startTime);

    // Main graphite body friction band
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(freqStart, startTime);
    bp.frequency.exponentialRampToValueAtTime(freqEnd, startTime + duration);
    bp.Q.setValueAtTime(qValue, startTime);

    // Subtle crisp upper paper-tooth shimmer
    const shelf = ctx.createBiquadFilter();
    shelf.type = 'highshelf';
    shelf.frequency.setValueAtTime(5600, startTime);
    shelf.gain.setValueAtTime(4.5, startTime);

    // Natural hand-pressure envelope (soft attack, textured mid, clean lift)
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + duration * 0.18);
    gain.gain.linearRampToValueAtTime(peak * 0.72, startTime + duration * 0.52);
    gain.gain.linearRampToValueAtTime(peak * 0.88, startTime + duration * 0.74);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(hp);
    hp.connect(bp);
    bp.connect(shelf);
    shelf.connect(gain);
    gain.connect(ctx.destination);

    src.start(startTime, offset, duration + 0.015);
    src.stop(startTime + duration + 0.02);
  }

  function playEraserRub(ctx, startTime) {
    const buf = ensureSoftNoiseBuffer(ctx);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const dur = 0.095;
    const maxOffset = Math.max(0, buf.duration - dur - 0.05);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1150, startTime);
    bp.frequency.linearRampToValueAtTime(1850, startTime + dur * 0.5);
    bp.frequency.linearRampToValueAtTime(1050, startTime + dur);
    bp.Q.setValueAtTime(1.15, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.11, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.04, startTime + dur * 0.5);
    gain.gain.linearRampToValueAtTime(0.085, startTime + dur * 0.72);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);
    src.start(startTime, Math.random() * maxOffset, dur + 0.01);
    src.stop(startTime + dur + 0.015);
  }

  function playPaperKeystroke(kind = 'char') {
    const nowMs = Date.now();
    if (nowMs - lastStrokeAt < 34) return;
    lastStrokeAt = nowMs;

    const ctx = ensureCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;

      if (kind === 'backspace') {
        playEraserRub(ctx, now);
        return;
      }

      if (kind === 'space') {
        // Very light brush lift when moving the pencil tip to the next word
        playSinglePencilScratch(ctx, now, 0.036, 2600, 3200, 0.055, 1.2);
        return;
      }

      if (kind === 'enter') {
        // Longer crisp sweep moving down to a new line
        playSinglePencilScratch(ctx, now, 0.145, 3400, 2250, 0.145, 1.85);
        playSinglePencilScratch(ctx, now + 0.08, 0.065, 2900, 3900, 0.075, 2.1);
        return;
      }

      // Regular letter: dry organic graphite stroke (occasionally 2 quick strokes like curving a letter)
      const f1 = 2900 + Math.random() * 1400;
      const f2 = f1 * (0.76 + Math.random() * 0.48);
      const dur = 0.058 + Math.random() * 0.038;
      const peak = 0.12 + Math.random() * 0.055;
      playSinglePencilScratch(ctx, now, dur, f1, f2, peak, 1.7 + Math.random() * 1.1);

      if (Math.random() > 0.58) {
        const subDelay = dur * (0.55 + Math.random() * 0.25);
        const f3 = 3300 + Math.random() * 1600;
        playSinglePencilScratch(ctx, now + subDelay, 0.042 + Math.random() * 0.025, f3, f3 * 0.82, peak * 0.62, 2.2);
      }
    } catch {
      // ignore Web Audio failure
    }
  }

  function playPageFlip() {
    const ctx = ensureCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const buf = ensureSoftNoiseBuffer(ctx);
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(680, now);
      bp.frequency.exponentialRampToValueAtTime(2600, now + 0.16);
      bp.frequency.exponentialRampToValueAtTime(860, now + 0.34);
      bp.Q.setValueAtTime(1.15, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

      src.connect(bp);
      bp.connect(gain);
      gain.connect(ctx.destination);
      src.start(now, Math.random() * 1.2, 0.38);
      src.stop(now + 0.39);
    } catch {
      // ignore
    }
  }

  function playShutter() {
    const ctx = ensureCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const buf = ensureGraphiteBuffer(ctx);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(1800, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      src.connect(hp);
      hp.connect(gain);
      gain.connect(ctx.destination);
      src.start(now, 0, 0.06);
      src.stop(now + 0.065);
    } catch {
      // ignore
    }
  }

  const PRESET_TRACKS = [
    { key: 'none', emoji: '🔇', label: 'Không nhạc' },
    { key: 'musicbox', emoji: '🎵', label: 'Hộp nhạc đêm' },
    { key: 'rain', emoji: '🌧️', label: 'Mưa hiên nhà' },
    { key: 'piano', emoji: '🎹', label: 'Piano dịu êm' },
    { key: 'lofi', emoji: '☕', label: 'Lo-fi chiều' },
  ];

  let activeKey = null;
  let activeTimer = null;
  let activeAudioEl = null;
  let activeNodes = [];
  let onStateChangeCb = null;

  function stopMusic(silent = false) {
    if (activeTimer) {
      clearInterval(activeTimer);
      activeTimer = null;
    }
    if (activeNodes.length > 0) {
      for (const n of activeNodes) {
        try {
          if (typeof n.stop === 'function') n.stop();
          if (typeof n.disconnect === 'function') n.disconnect();
        } catch {
          // ignore
        }
      }
      activeNodes = [];
    }
    if (activeAudioEl) {
      try {
        activeAudioEl.pause();
        activeAudioEl.src = '';
      } catch {
        // ignore
      }
      activeAudioEl = null;
    }
    activeKey = null;
    if (!silent && typeof onStateChangeCb === 'function') {
      onStateChangeCb(null);
    }
  }

  function playNote(ctx, freq, startTime, duration, volume, type = 'sine') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  function startPresetLoop(preset) {
    const ctx = ensureCtx();
    if (!ctx) return;

    if (preset === 'rain') {
      const buf = ensureSoftNoiseBuffer(ctx);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1150, ctx.currentTime);

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(220, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.11, ctx.currentTime);

      src.connect(lp);
      lp.connect(hp);
      hp.connect(gain);
      gain.connect(ctx.destination);
      src.start();
      activeNodes.push(src, lp, hp, gain);

      const dropNotes = [523.25, 659.25, 783.99, 987.77];
      activeTimer = setInterval(() => {
        if (Math.random() > 0.45) {
          const f = dropNotes[Math.floor(Math.random() * dropNotes.length)];
          playNote(ctx, f, ctx.currentTime, 0.55, 0.015, 'sine');
        }
      }, 1100);
      return;
    }

    if (preset === 'musicbox') {
      const seq = [
        523.25, 659.25, 783.99, 1046.5, 783.99, 659.25,
        440.0, 523.25, 659.25, 880.0, 659.25, 523.25,
        349.23, 440.0, 523.25, 698.46, 523.25, 440.0,
        392.0, 493.88, 587.33, 783.99, 587.33, 493.88,
      ];
      let step = 0;
      const tick = () => {
        const f = seq[step % seq.length];
        playNote(ctx, f, ctx.currentTime, 1.35, 0.042, 'sine');
        playNote(ctx, f * 2, ctx.currentTime, 0.65, 0.012, 'triangle');
        step++;
      };
      tick();
      activeTimer = setInterval(tick, 440);
      return;
    }

    if (preset === 'piano') {
      const chords = [
        [261.63, 329.63, 392.0, 493.88],
        [220.0, 261.63, 329.63, 392.0],
        [174.61, 220.0, 261.63, 329.63],
        [196.0, 246.94, 293.66, 392.0],
      ];
      let idx = 0;
      const tick = () => {
        const chord = chords[idx % chords.length];
        chord.forEach((f, i) => {
          playNote(ctx, f, ctx.currentTime + i * 0.14, 2.7, 0.028, 'triangle');
        });
        idx++;
      };
      tick();
      activeTimer = setInterval(tick, 2600);
      return;
    }

    if (preset === 'lofi') {
      const buf = ensureSoftNoiseBuffer(ctx);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1600, ctx.currentTime);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.016, ctx.currentTime);
      src.connect(bp);
      bp.connect(nGain);
      nGain.connect(ctx.destination);
      src.start();
      activeNodes.push(src, bp, nGain);

      const chords = [
        [293.66, 349.23, 440.0, 523.25],
        [196.0, 246.94, 329.63, 349.23],
        [261.63, 329.63, 392.0, 493.88],
        [220.0, 261.63, 329.63, 440.0],
      ];
      let idx = 0;
      const tick = () => {
        const chord = chords[idx % chords.length];
        chord.forEach((f, i) => {
          playNote(ctx, f, ctx.currentTime + i * 0.08, 2.3, 0.024, 'sine');
        });
        playNote(ctx, chord[0] * 2, ctx.currentTime + 0.85, 0.8, 0.016, 'triangle');
        idx++;
      };
      tick();
      activeTimer = setInterval(tick, 2200);
    }
  }

  function toggleMusic(playerId, music) {
    if (!music || !music.type || music.type === 'none') return;
    if (activeKey === playerId) {
      stopMusic();
      return;
    }
    stopMusic(true);
    activeKey = playerId;
    if (typeof onStateChangeCb === 'function') {
      onStateChangeCb(activeKey);
    }

    if (music.type === 'preset') {
      startPresetLoop(music.preset || 'musicbox');
      return;
    }

    if ((music.type === 'upload' || music.type === 'url') && music.url) {
      const audio = new Audio(music.url);
      audio.loop = true;
      audio.volume = 0.7;
      activeAudioEl = audio;
      audio.play().catch(() => {
        stopMusic();
        if (typeof window.showDiaryToast === 'function') {
          window.showDiaryToast('Không phát được bài nhạc này. Kiểm tra lại đường dẫn nhé.');
        }
      });
    }
  }

  window.DiaryAudio = {
    PRESET_TRACKS,
    playPaperKeystroke,
    playPageFlip,
    playShutter,
    toggleMusic,
    stopMusic,
    getActivePlayerId: () => activeKey,
    onStateChange: (cb) => {
      onStateChangeCb = cb;
    },
  };
})();
