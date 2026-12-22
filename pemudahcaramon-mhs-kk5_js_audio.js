/* =====================================================================
 * js/audio.js — Chiptune Web Audio Sequencer & Retro SFX
 * Pure procedural synthesis (zero external audio files needed).
 * ===================================================================== */

window.PM_AUDIO = (() => {
  let ctx = null;
  let muted = false;
  let currentTrack = null;
  let loopTimer = null;
  let stepIdx = 0;

  // MIDI note helper (A4 = 69)
  const midiToHz = (m) => (m <= 0 ? 0 : 440 * Math.pow(2, (m - 69) / 12));

  // Classic Game Boy-inspired looping tracks (tempo in ms per 8th note)
  const TRACKS = {
    title: {
      stepMs: 185,
      leadType: "square",
      leadGain: 0.042,
      bassType: "triangle",
      bassGain: 0.055,
      lead: [64, 67, 71, 72, 71, 67, 64, 62, 60, 64, 67, 72, 74, 72, 69, 0,
             64, 67, 71, 74, 76, 74, 71, 67, 69, 72, 71, 67, 64, 0, 62, 0],
      bass: [48, 0, 48, 0, 52, 0, 55, 0, 45, 0, 45, 0, 48, 0, 50, 0,
             43, 0, 43, 0, 47, 0, 50, 0, 45, 0, 47, 0, 48, 0, 43, 0]
    },
    overworld: {
      stepMs: 190,
      leadType: "square",
      leadGain: 0.032,
      bassType: "triangle",
      bassGain: 0.048,
      lead: [72, 74, 76, 0, 72, 76, 79, 0, 77, 76, 74, 0, 72, 71, 69, 0,
             67, 72, 74, 0, 76, 74, 72, 0, 74, 76, 77, 74, 72, 0, 0, 0,
             76, 79, 81, 0, 79, 76, 74, 0, 72, 74, 76, 72, 69, 0, 0, 0,
             67, 69, 71, 74, 72, 71, 69, 67, 72, 0, 76, 0, 72, 0, 0, 0],
      bass: [48, 0, 55, 0, 48, 0, 55, 0, 53, 0, 48, 0, 53, 0, 55, 0,
             48, 0, 52, 0, 55, 0, 52, 0, 50, 0, 55, 0, 48, 0, 55, 0,
             45, 0, 52, 0, 48, 0, 52, 0, 53, 0, 48, 0, 50, 0, 55, 0,
             43, 0, 47, 0, 50, 0, 55, 0, 48, 0, 43, 0, 48, 0, 0, 0]
    },
    battle: {
      stepMs: 122,
      leadType: "square",
      leadGain: 0.036,
      bassType: "sawtooth",
      bassGain: 0.025,
      lead: [64, 64, 67, 64, 71, 0, 70, 0, 69, 69, 72, 69, 76, 0, 74, 0,
             64, 67, 71, 76, 74, 71, 69, 67, 66, 69, 71, 74, 71, 0, 69, 0],
      bass: [40, 40, 47, 40, 40, 40, 47, 40, 45, 45, 52, 45, 45, 45, 52, 45,
             40, 40, 47, 40, 43, 43, 50, 43, 42, 42, 49, 42, 47, 47, 45, 43]
    },
    mt: {
      stepMs: 112,
      leadType: "sawtooth",
      leadGain: 0.032,
      bassType: "square",
      bassGain: 0.03,
      lead: [62, 65, 69, 74, 72, 69, 65, 64, 62, 64, 65, 69, 70, 69, 67, 65,
             64, 67, 70, 76, 74, 70, 69, 67, 69, 0, 73, 0, 74, 0, 69, 0],
      bass: [38, 38, 45, 38, 38, 38, 45, 38, 41, 41, 48, 41, 46, 46, 45, 43,
             40, 40, 47, 40, 43, 43, 50, 43, 45, 45, 49, 45, 38, 38, 45, 38]
    },
    boss: {
      stepMs: 102,
      leadType: "sawtooth",
      leadGain: 0.036,
      bassType: "square",
      bassGain: 0.036,
      lead: [60, 63, 67, 72, 71, 67, 63, 62, 60, 63, 67, 75, 74, 72, 71, 67,
             65, 68, 72, 77, 75, 72, 70, 68, 67, 71, 74, 79, 74, 71, 67, 0],
      bass: [36, 36, 43, 36, 36, 36, 43, 36, 36, 36, 43, 36, 41, 41, 43, 43,
             41, 41, 48, 41, 41, 41, 48, 41, 43, 43, 50, 43, 43, 47, 43, 39]
    },
    boss2: {
      stepMs: 88,
      leadType: "sawtooth",
      leadGain: 0.038,
      bassType: "square",
      bassGain: 0.038,
      lead: [72, 75, 79, 80, 79, 75, 72, 71, 74, 77, 80, 79, 77, 74, 71, 67,
             72, 72, 75, 72, 79, 0, 77, 0, 75, 74, 72, 71, 72, 0, 79, 0],
      bass: [36, 48, 36, 48, 36, 48, 36, 48, 41, 53, 41, 53, 43, 55, 43, 55,
             36, 48, 36, 48, 39, 51, 39, 51, 41, 53, 43, 55, 36, 48, 36, 43]
    },
    victory: {
      stepMs: 170,
      leadType: "square",
      leadGain: 0.04,
      bassType: "triangle",
      bassGain: 0.055,
      lead: [72, 76, 79, 84, 0, 84, 83, 81, 79, 76, 72, 74, 76, 0, 79, 0,
             77, 81, 84, 88, 0, 86, 84, 83, 81, 79, 74, 76, 72, 0, 0, 0],
      bass: [48, 0, 52, 0, 55, 0, 48, 0, 53, 0, 57, 0, 55, 0, 50, 0,
             48, 0, 53, 0, 55, 0, 59, 0, 48, 55, 48, 0, 48, 0, 0, 0]
    }
  };

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlock() {
    const c = ensureCtx();
    if (c && currentTrack && !loopTimer && !muted) {
      startLoop(currentTrack);
    }
  }

  function playNote(hz, durSec, type = "square", gain = 0.05, delay = 0, slideToHz = 0) {
    if (muted || hz <= 0) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(hz, now);
    if (slideToHz > 0) {
      osc.frequency.exponentialRampToValueAtTime(slideToHz, now + durSec);
    }
    g.gain.setValueAtTime(Math.max(0.0001, gain), now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + durSec);
    osc.connect(g).connect(c.destination);
    osc.start(now);
    osc.stop(now + durSec + 0.01);
  }

  function noiseBurst(durSec = 0.08, gain = 0.05, delay = 0) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const bufLen = Math.max(1, Math.floor(c.sampleRate * durSec));
    const buf = c.createBuffer(1, bufLen, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const g = c.createGain();
    const now = c.currentTime + delay;
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + durSec);
    src.connect(g).connect(c.destination);
    src.start(now);
  }

  function startLoop(trackName) {
    stopLoop();
    const tr = TRACKS[trackName];
    if (!tr || muted) return;
    stepIdx = 0;
    loopTimer = setInterval(() => {
      if (muted || currentTrack !== trackName) return;
      const n = tr.lead[stepIdx % tr.lead.length];
      const b = tr.bass[stepIdx % tr.bass.length];
      const dur = tr.stepMs / 1000 * 0.9;
      if (n > 0) playNote(midiToHz(n), dur, tr.leadType, tr.leadGain);
      if (b > 0) playNote(midiToHz(b), dur * 1.15, tr.bassType, tr.bassGain);
      stepIdx += 1;
    }, tr.stepMs);
  }

  function stopLoop() {
    if (loopTimer) {
      clearInterval(loopTimer);
      loopTimer = null;
    }
  }

  function playMusic(trackName) {
    if (currentTrack === trackName && (loopTimer || muted)) return;
    currentTrack = trackName;
    if (!muted) startLoop(trackName);
  }

  function setMuted(m) {
    muted = Boolean(m);
    if (muted) stopLoop();
    else if (currentTrack) startLoop(currentTrack);
    try { localStorage.setItem("pm_kk5_muted", muted ? "1" : "0"); } catch {}
    return muted;
  }

  function isMuted() {
    return muted;
  }

  function initFromStorage() {
    try { muted = localStorage.getItem("pm_kk5_muted") === "1"; } catch {}
  }

  initFromStorage();

  return {
    unlock,
    playMusic,
    stopMusic: () => { currentTrack = null; stopLoop(); },
    setMuted,
    toggleMute: () => setMuted(!muted),
    isMuted,
    sfx: {
      cursor: () => playNote(720, 0.04, "square", 0.03),
      select: () => { playNote(587, 0.05, "square", 0.045, 0); playNote(880, 0.08, "square", 0.045, 0.045); },
      back: () => playNote(380, 0.06, "square", 0.035, 0, 260),
      step: () => noiseBurst(0.025, 0.014),
      bump: () => playNote(120, 0.06, "triangle", 0.06, 0, 80),
      alert: () => { playNote(920, 0.08, "square", 0.06, 0); playNote(1180, 0.14, "square", 0.06, 0.08); },
      hit: () => { noiseBurst(0.09, 0.07); playNote(190, 0.11, "sawtooth", 0.06, 0, 75); },
      superHit: () => {
        noiseBurst(0.14, 0.09);
        playNote(280, 0.1, "square", 0.07, 0, 120);
        playNote(560, 0.12, "sawtooth", 0.06, 0.05, 190);
      },
      weakHit: () => { playNote(170, 0.09, "triangle", 0.05, 0, 110); },
      debuff: () => {
        playNote(460, 0.08, "sawtooth", 0.045, 0, 320);
        playNote(340, 0.12, "sawtooth", 0.045, 0.07, 200);
      },
      heal: () => {
        [523, 659, 784, 1046].forEach((hz, i) => playNote(hz, 0.12, "triangle", 0.06, i * 0.07));
      },
      koyak: () => {
        playNote(320, 0.16, "sawtooth", 0.06, 0, 140);
        playNote(220, 0.25, "sawtooth", 0.06, 0.14, 70);
      },
      stamp: () => {
        [523, 659, 784, 988, 1046].forEach((hz, i) => playNote(hz, 0.16, "square", 0.055, i * 0.085));
      },
      bossPhase: () => {
        noiseBurst(0.24, 0.1);
        [220, 207, 196, 185, 146].forEach((hz, i) => playNote(hz, 0.14, "sawtooth", 0.07, i * 0.08));
        playNote(440, 0.35, "square", 0.06, 0.42, 880);
      },
      victory: () => {
        [523, 659, 784, 1046, 988, 1046].forEach((hz, i) => playNote(hz, 0.2, "square", 0.055, i * 0.12));
      },
      cafeHeal: () => {
        [659, 659, 659, 830, 988].forEach((hz, i) => playNote(hz, 0.14, "square", 0.048, i * 0.11));
      }
    }
  };
})();
