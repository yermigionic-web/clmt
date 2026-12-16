/* Crystal chime via Web Audio, plus a BGM slot for ./assets/bgm.mp3.
   A missing music file must not throw. The player simply stays silent. */
const OstraAudio = (() => {
  const BGM_SRC = "./assets/bgm.mp3";
  const NOTES = [1046.5, 1318.51, 1567.98, 1975.53, 2349.32];
  const STEP = 0.028;

  let ctx = null;
  let bus = null;
  let bgm = null;
  let wanted = false;
  let playing = false;
  let fadeToken = 0;
  let onChange = () => {};

  function getCtx() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    const shelf = ctx.createBiquadFilter();
    shelf.type = "highshelf";
    shelf.frequency.value = 2400;
    shelf.gain.value = 5;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 680;
    hp.Q.value = 0.5;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 10;
    comp.ratio.value = 2.4;
    comp.attack.value = 0.003;
    comp.release.value = 0.28;
    const master = ctx.createGain();
    master.gain.value = 0.85;
    shelf.connect(hp);
    hp.connect(comp);
    comp.connect(master);
    master.connect(ctx.destination);
    bus = shelf;
    return ctx;
  }

  function voice(context, freq, time, type, peak, decay, detune) {
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq * 1.008, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.16);
    if (detune) osc.detune.setValueAtTime(detune, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(peak, time + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + decay);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(time);
    osc.stop(time + decay + 0.04);
  }

  function glassTick(context, time) {
    const dur = 0.07;
    const length = Math.max(1, Math.floor(context.sampleRate * dur));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      const env = (1 - i / length) ** 3;
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = context.createBufferSource();
    src.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 6200;
    filter.Q.value = 5;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.05, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.09);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    src.start(time);
    src.stop(time + 0.1);
  }

  function scheduleChime(context) {
    const start = context.currentTime + 0.02;
    glassTick(context, start);
    NOTES.forEach((freq, index) => {
      const time = start + index * STEP;
      const decay = index === 0 ? 2.15 : 1.85;
      voice(context, freq, time, "sine", 0.09, decay, 0);
      voice(context, freq, time, "triangle", 0.04, Math.min(decay, 1.75), 8);
      voice(context, freq * 2.01, time + 0.012, "sine", 0.02, 1.2, 0);
    });
  }

  function playCrystalChime() {
    try {
      const context = getCtx();
      if (!context) return;
      const fire = () => {
        try {
          scheduleChime(context);
        } catch (err) {
          /* synthesis must never block the splash */
        }
      };
      if (context.state === "suspended") context.resume().then(fire).catch(() => {});
      else fire();
    } catch (err) {
      /* no audio device */
    }
  }

  function emit() {
    onChange(getState());
  }

  function armBgm() {
    if (bgm) return bgm;
    try {
      bgm = new Audio();
    } catch (err) {
      return null;
    }
    bgm.preload = "none";
    bgm.loop = true;
    bgm.volume = 0;
    bgm.setAttribute("data-armed", "1");
    bgm.src = BGM_SRC;
    bgm.addEventListener("error", () => {
      playing = false;
      emit();
    });
    bgm.addEventListener("ended", () => {
      playing = false;
      emit();
    });
    return bgm;
  }

  function fadeTo(audio, target) {
    fadeToken += 1;
    const token = fadeToken;
    const from = audio.volume;
    const began = performance.now();
    const dur = 900;
    function tick(now) {
      if (token !== fadeToken) return;
      const t = Math.min(1, (now - began) / dur);
      audio.volume = from + (target - from) * t;
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function startBGM() {
    wanted = true;
    const audio = armBgm();
    if (!audio) {
      playing = false;
      emit();
      return;
    }
    if (!audio.paused && playing) {
      emit();
      return;
    }
    let pending;
    try {
      pending = audio.play();
    } catch (err) {
      playing = false;
      emit();
      return;
    }
    if (pending && typeof pending.then === "function") {
      pending
        .then(() => {
          playing = true;
          fadeTo(audio, 0.36);
          emit();
        })
        .catch(() => {
          playing = false;
          emit();
        });
    } else {
      playing = true;
      emit();
    }
  }

  function stopBGM() {
    wanted = false;
    playing = false;
    fadeToken += 1;
    if (bgm) {
      bgm.pause();
      bgm.volume = 0;
    }
    emit();
  }

  function toggleBGM() {
    if (wanted && playing) stopBGM();
    else startBGM();
  }

  function getState() {
    return { wanted, playing };
  }

  function subscribe(fn) {
    onChange = typeof fn === "function" ? fn : () => {};
  }

  return { playCrystalChime, startBGM, stopBGM, toggleBGM, getState, subscribe };
})();

window.OstraAudio = OstraAudio;
