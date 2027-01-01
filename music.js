/* Background music. Use Web Audio on desktop and native HTMLAudioElement playback
   on touch/mobile browsers, where media playback must begin directly in a user gesture. */
window.createMusic = function (url) {
  let ctx, gain, mute, analyser, data, loading, stopTimer, bed, own, linked, wishing = false;
  let nativeAudio, nativeMode = false;
  const START = 70;
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 1 && window.matchMedia?.('(pointer: coarse)').matches);
  const bytes = () => fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
  let file = isMobile ? null : bytes();
  if (file) file.catch(() => {});
  const state = { started: false, playing: false, muted: false, volume: .35, error: false, song: '', own: false };
  const listeners = new Set();
  const emit = patch => { Object.assign(state, patch); listeners.forEach(f => f({ ...state })); };
  const level = (node, v, secs) => {
    const t = ctx.currentTime;
    node.gain.cancelScheduledValues(t); node.gain.setValueAtTime(node.gain.value, t); node.gain.linearRampToValueAtTime(v, t + secs);
  };
  function getNativeAudio() {
    if (!nativeAudio) {
      nativeAudio = new Audio(url);
      nativeAudio.preload = 'auto';
      nativeAudio.loop = true;
      nativeAudio.playsInline = true;
      nativeAudio.addEventListener('error', () => emit({ playing: false, error: true }));
    }
    nativeAudio.volume = state.volume;
    nativeAudio.muted = state.muted;
    return nativeAudio;
  }
  function playNative(target) {
    target.volume = state.volume;
    target.muted = state.muted;
    const result = target.play();
    emit({ started: true, playing: true, error: false });
    if (result && typeof result.catch === 'function') {
      result.then(() => emit({ playing: true, error: false }))
        .catch(() => emit({ playing: false, error: true }));
    }
  }
  async function play() {
    clearTimeout(stopTimer);
    if (isMobile || nativeMode) {
      playNative(state.own && own ? own : getNativeAudio());
      return;
    }
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) {
        nativeMode = true;
        playNative(state.own && own ? own : getNativeAudio());
        return;
      }
      ctx = new AC(); gain = ctx.createGain(); mute = ctx.createGain(); analyser = ctx.createAnalyser();
      gain.gain.value = 0; analyser.fftSize = 64; data = new Uint8Array(analyser.frequencyBinCount);
      bed = ctx.createGain();
      bed.connect(gain); gain.connect(analyser); analyser.connect(mute); mute.connect(ctx.destination);
    }
    try {
      // resume() is called immediately from the visitor's tap, then awaited before playback.
      await ctx.resume();
      if (ctx.state && ctx.state !== 'running') throw new Error('AudioContext did not resume');
    } catch {
      emit({ started: true, playing: false, error: true });
      return;
    }
    emit({ started: true, playing: true, error: false });
    if (!file) { file = bytes(); file.catch(() => {}); }
    if (!loading) {
      loading = file.then(async b => {
        const buffer = await ctx.decodeAudioData(b);
        if (ctx.state !== 'running') await ctx.resume();
        if (ctx.state && ctx.state !== 'running') throw new Error('AudioContext is suspended');
        const src = ctx.createBufferSource();
        src.buffer = buffer; src.loop = true;
        src.connect(bed); src.start(0);
        if (state.playing) level(gain, state.volume, 3);
      }).catch(() => {
        loading = null; file = bytes(); file.catch(() => {});
        emit({ playing: false, error: true });
      });
    } else {
      level(gain, state.volume, .6);
    }
  }
  /* The visitor's own file plays from their device. It is never uploaded. */
  function playSong() {
    if (!own) return;
    if (isMobile || nativeMode) {
      const background = getNativeAudio();
      background.pause();
      const from = () => own.duration > START ? START : 0;
      const seek = () => { own.currentTime = from(); };
      own.readyState ? seek() : own.addEventListener('loadedmetadata', seek, { once: true });
      own.onended = () => { seek(); own.play().catch(() => emit({ playing: false, error: true })); };
      emit({ own: true });
      playNative(own);
      return;
    }
    play();
    if (!ctx) return;
    if (!linked) { ctx.createMediaElementSource(own).connect(gain); linked = true; }
    const from = () => own.duration > START ? START : 0;
    const seek = () => { own.currentTime = from(); };
    own.readyState ? seek() : own.addEventListener('loadedmetadata', seek, { once: true });
    own.onended = () => { seek(); own.play(); };
    level(bed, 0, .8);
    emit({ own: true });
    own.play().catch(() => emit({ playing: false }));
  }
  function pause() {
    if (isMobile || nativeMode) {
      (state.own && own ? own : nativeAudio)?.pause();
      emit({ playing: false });
      return;
    }
    if (state.own) own.pause();
    level(gain, 0, .35); emit({ playing: false });
    stopTimer = setTimeout(() => ctx.suspend(), 400);
  }
  return {
    get: () => ({ ...state }),
    subscribe(f) { listeners.add(f); return () => listeners.delete(f); },
    /* called from the Begin button; respects a visitor who has already paused */
    start() { if (!state.started) play(); },
    chooseSong(f) {
      if (!f) return;
      if (!own) {
        own = new Audio();
        own.playsInline = true;
        own.onerror = () => {
          if (isMobile || nativeMode) {
            const wasPlaying = state.playing;
            emit({ own: false, song: '', playing: false, error: true });
            if (wasPlaying) playNative(getNativeAudio());
          } else {
            level(bed, 1, .5); emit({ own: false, song: '' });
          }
        };
      }
      if (own.src) URL.revokeObjectURL(own.src);
      own.src = URL.createObjectURL(f);
      emit({ song: f.name.replace(/\.[^.]+$/, '') });
      if (wishing || state.own) playSong();
    },
    /* the gift calls this from its click, which phones require before audio may play */
    wishes(isOpen) {
      wishing = isOpen;
      if (isOpen && own && !state.own) playSong();
      else if (!isOpen && state.own) {
        own.pause();
        if (isMobile || nativeMode) {
          emit({ own: false });
          if (state.playing) playNative(getNativeAudio());
        } else {
          level(bed, 1, .8); emit({ own: false });
        }
      }
    },
    toggle() { state.playing ? pause() : play(); },
    toggleMute() {
      const muted = !state.muted;
      emit({ muted });
      if (isMobile || nativeMode) {
        if (nativeAudio) nativeAudio.muted = muted;
        if (own) own.muted = muted;
      } else if (ctx) {
        level(mute, muted ? 0 : 1, .2);
      }
    },
    setVolume(v) {
      emit({ volume: v });
      if (state.muted && v > 0) this.toggleMute();
      if (isMobile || nativeMode) {
        if (nativeAudio) nativeAudio.volume = v;
        if (own) own.volume = v;
      } else if (ctx && state.playing) {
        level(gain, v, .1);
      }
    },
    spectrum() { if (!analyser) return null; analyser.getByteFrequencyData(data); return data; }
  };
};
