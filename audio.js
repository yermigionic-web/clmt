/* Crystal chime and a short UI click via Web Audio, plus two looping BGM tracks.
   main: ./bgm/CLMT.mp3 (인물 도감, 연례 재앙 달력)
   generator: ./bgm/persona-maker.mp3 (영애 생성기)
   A missing file or a blocked autoplay must not throw. */
const audioController = (() => {
  const TARGET_VOLUME = 0.35;
  const SOURCES = {
    main: "./bgm/CLMT.mp3",
    generator: "./bgm/persona-maker.mp3",
  };
  const NOTES = [1046.5, 1318.51, 1567.98, 1975.53, 2349.32];
  const STEP = 0.028;

  let ctx = null;
  let bus = null;
  let siteOpen = false;
  let booting = false;
  let isMuted = false;
  let activeTrackKey = "main";
  let bootTimer = 0;
  let rafId = 0;
  let fadeToken = 0;
  let playToken = 0;
  let onChange = () => {};
  const playStamp = { main: 0, generator: 0 };
  const stopStamp = { main: 0, generator: 0 };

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

  function scheduleClick(context) {
    const now = context.currentTime;
    const master = context.createGain();
    master.gain.setValueAtTime(0.18, now);
    master.connect(context.destination);

    const noiseDur = 0.018;
    const noiseLength = Math.max(1, Math.floor(context.sampleRate * noiseDur));
    const buffer = context.createBuffer(1, noiseLength, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < noiseLength; i += 1) data[i] = Math.random() * 2 - 1;
    const noise = context.createBufferSource();
    noise.buffer = buffer;
    const highpass = context.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.setValueAtTime(2600, now);
    const noiseGain = context.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.42, now + 0.003);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
    noise.connect(highpass);
    highpass.connect(noiseGain);
    noiseGain.connect(master);
    noise.start(now);
    noise.stop(now + 0.04);

    const body = context.createOscillator();
    body.type = "triangle";
    body.frequency.setValueAtTime(1200, now);
    body.frequency.exponentialRampToValueAtTime(320, now + 0.025);
    const bodyGain = context.createGain();
    bodyGain.gain.setValueAtTime(0.0001, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.34, now + 0.004);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    body.connect(bodyGain);
    bodyGain.connect(master);
    body.start(now);
    body.stop(now + 0.04);

    noise.onended = () => {
      try {
        noise.disconnect();
        highpass.disconnect();
        noiseGain.disconnect();
        body.disconnect();
        bodyGain.disconnect();
        master.disconnect();
      } catch (err) {
        /* already stopped */
      }
    };
  }

  function playClick() {
    if (isMuted) return;
    try {
      const context = getCtx();
      if (!context) return;
      const fire = () => {
        try {
          scheduleClick(context);
        } catch (err) {
          /* a click must never block the control */
        }
      };
      if (context.state === "suspended") context.resume().then(fire).catch(() => {});
      else fire();
    } catch (err) {
      /* no audio device */
    }
  }

  function makeAudio(src) {
    let audio;
    try {
      audio = new Audio();
    } catch (err) {
      return null;
    }
    audio.preload = "auto";
    audio.loop = true;
    audio.volume = 0;
    audio.src = src;
    audio.addEventListener("error", () => {});
    return audio;
  }

  const tracks = {
    main: makeAudio(SOURCES.main),
    generator: makeAudio(SOURCES.generator),
  };

  function emit() {
    onChange(getState());
  }

  function clampVolume(value) {
    if (Number.isNaN(value)) return 0;
    return Math.min(1, Math.max(0, value));
  }

  function safeSeek(audio, time) {
    if (!audio) return;
    try {
      audio.currentTime = time;
    } catch (err) {
      /* not loaded yet */
    }
  }

  function keyOf(audio) {
    if (audio && audio === tracks.main) return "main";
    if (audio && audio === tracks.generator) return "generator";
    return "";
  }

  function playSafe(audio) {
    if (!audio) return;
    const key = keyOf(audio);
    if (key) playStamp[key] += 1;
    const stamp = key ? playStamp[key] : 0;
    try {
      const pending = audio.play();
      if (pending && typeof pending.then === "function") {
        pending
          .then(() => {
            if (key && stopStamp[key] >= stamp) audio.pause();
          })
          .catch(() => {});
      }
    } catch (err) {
      /* autoplay or a missing file */
    }
  }

  function silence(audio) {
    if (!audio) return;
    const key = keyOf(audio);
    if (key) stopStamp[key] = playStamp[key];
    audio.pause();
    audio.volume = 0;
  }

  function pauseAll() {
    Object.keys(tracks).forEach((key) => silence(tracks[key]));
  }

  function cancelFade() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    fadeToken += 1;
  }

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;
  }

  function fade(steps, duration, onDone) {
    const live = steps.filter((step) => step.audio);
    if (!live.length) {
      if (onDone) onDone();
      return;
    }
    cancelFade();
    const token = fadeToken;
    const from = live.map((step) => step.audio.volume);
    const began = performance.now();
    const tick = (now) => {
      if (token !== fadeToken) return;
      const raw = duration <= 0 ? 1 : Math.min(1, (now - began) / duration);
      const curved = easeInOut(raw);
      live.forEach((step, index) => {
        step.audio.volume = clampVolume(from[index] + (step.to - from[index]) * curved);
      });
      if (raw < 1) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      rafId = 0;
      if (token !== fadeToken) return;
      live.forEach((step) => {
        if (step.pause) silence(step.audio);
      });
      if (onDone) onDone();
      emit();
    };
    rafId = requestAnimationFrame(tick);
  }

  function otherKey(trackKey) {
    return trackKey === "main" ? "generator" : "main";
  }

  function playUp(trackKey, duration, resetGenerator) {
    const incoming = tracks[trackKey];
    const other = tracks[otherKey(trackKey)];
    if (!incoming) return;
    playToken += 1;
    const token = playToken;
    let started = false;
    const begin = () => {
      if (started || token !== playToken) return;
      started = true;
      if (incoming.paused) incoming.volume = 0;
      playSafe(incoming);
      const steps = [{ audio: incoming, to: TARGET_VOLUME }];
      if (other && (!other.paused || other.volume > 0.001)) {
        steps.push({ audio: other, to: 0, pause: true });
      }
      fade(steps, duration);
    };
    const needsReset = resetGenerator && trackKey === "generator" && incoming.volume <= 0.001 && incoming.currentTime > 0.05;
    if (!needsReset) {
      begin();
      return;
    }
    incoming.volume = 0;
    const go = () => {
      incoming.removeEventListener("seeked", go);
      begin();
    };
    incoming.addEventListener("seeked", go);
    safeSeek(incoming, 0);
    window.setTimeout(go, 160);
  }

  function holdPosition(audio, restoreTime) {
    if (!audio) return;
    audio.volume = 0;
    if (restoreTime == null) return;
    if (Math.abs((audio.currentTime || 0) - restoreTime) > 0.05) safeSeek(audio, restoreTime);
  }

  function enterSite() {
    playCrystalChime();
    window.clearTimeout(bootTimer);
    cancelFade();
    siteOpen = true;
    booting = true;
    isMuted = false;
    activeTrackKey = "main";
    const mainAt = tracks.main ? tracks.main.currentTime || 0 : 0;
    pauseAll();
    holdPosition(tracks.main, mainAt);
    holdPosition(tracks.generator, 0);
    bootTimer = window.setTimeout(() => {
      bootTimer = 0;
      booting = false;
      if (!siteOpen || isMuted) {
        pauseAll();
        emit();
        return;
      }
      playUp(activeTrackKey, 1200, true);
      emit();
    }, 250);
    emit();
  }

  function switchBGM(trackKey) {
    if (trackKey !== "main" && trackKey !== "generator") return;
    if (booting) {
      if (trackKey !== activeTrackKey) {
        activeTrackKey = trackKey;
        emit();
      }
      return;
    }
    if (!siteOpen || trackKey === activeTrackKey) return;
    activeTrackKey = trackKey;
    if (isMuted) {
      if (trackKey === "generator") safeSeek(tracks.generator, 0);
      emit();
      return;
    }
    playUp(trackKey, 850, true);
    emit();
  }

  function returnToSplash() {
    window.clearTimeout(bootTimer);
    bootTimer = 0;
    booting = false;
    siteOpen = false;
    playToken += 1;
    const steps = Object.keys(tracks)
      .map((key) => tracks[key])
      .filter((audio) => audio && (!audio.paused || audio.volume > 0.001))
      .map((audio) => ({ audio, to: 0, pause: true }));
    const finish = () => {
      pauseAll();
      activeTrackKey = "main";
      isMuted = false;
      emit();
    };
    if (steps.length) fade(steps, 500, finish);
    else finish();
    emit();
  }

  function toggleMute() {
    if (!siteOpen) return;
    isMuted = !isMuted;
    if (isMuted) {
      playToken += 1;
      const steps = Object.keys(tracks)
        .map((key) => tracks[key])
        .filter((audio) => audio && (!audio.paused || audio.volume > 0.001))
        .map((audio) => ({ audio, to: 0, pause: true }));
      if (steps.length) fade(steps, 250);
      else cancelFade();
    } else if (!booting) {
      playUp(activeTrackKey, 400, false);
    }
    emit();
  }

  function getState() {
    return {
      isMuted,
      activeTrackKey,
      playing: siteOpen && !isMuted,
    };
  }

  function subscribe(fn) {
    onChange = typeof fn === "function" ? fn : () => {};
  }

  return {
    playCrystalChime,
    playClick,
    enterSite,
    switchBGM,
    returnToSplash,
    toggleMute,
    getState,
    subscribe,
  };
})();

window.audioController = audioController;
window.OstraAudio = audioController;
