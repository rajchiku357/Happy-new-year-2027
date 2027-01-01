/* Background music: one Web Audio loop that lives above the page stages, so it never restarts.
   Web Audio (not <audio>) gives a gapless loop and working volume on iPhones. */
window.createMusic = function (url) {
  let ctx, gain, mute, analyser, data, loading, stopTimer, bed, own, linked, wishing = false;
  const START = 70; // 1:10
  const bytes = () => fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
  let file = bytes(); file.catch(() => {});
  const state = { started: false, playing: false, muted: false, volume: .35, error: false, song: '', own: false };
  const listeners = new Set();
  const emit = patch => { Object.assign(state, patch); listeners.forEach(f => f({ ...state })); };
  const level = (node, v, secs) => {
    const t = ctx.currentTime;
    node.gain.cancelScheduledValues(t); node.gain.setValueAtTime(node.gain.value, t); node.gain.linearRampToValueAtTime(v, t + secs);
  };
  function play() {
    clearTimeout(stopTimer);
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return emit({ error: true });
      ctx = new AC(); gain = ctx.createGain(); mute = ctx.createGain(); analyser = ctx.createAnalyser();
      gain.gain.value = 0; analyser.fftSize = 64; data = new Uint8Array(analyser.frequencyBinCount);
      bed = ctx.createGain(); bed.connect(gain);
      gain.connect(analyser); analyser.connect(mute); mute.connect(ctx.destination);
    }
    ctx.resume();
    if (state.own) own.play().catch(() => emit({ playing: false }));
    emit({ started: true, playing: true, error: false });
    if (!loading) {
      loading = file.then(b => ctx.decodeAudioData(b)).then(buffer => {
        const src = ctx.createBufferSource();
        src.buffer = buffer; src.loop = true;
        src.connect(bed); src.start(0);
        if (state.playing) level(gain, state.volume, 3);
      }).catch(() => { loading = null; file = bytes(); file.catch(() => {}); emit({ playing: false, error: true }); });
    } else level(gain, state.volume, .6);
  }
  /* The visitor's own file plays from their device. It is never uploaded. */
  function playSong() {
    if (!own) return;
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
        own.onerror = () => { level(bed, 1, .5); emit({ own: false, song: '' }); };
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
      else if (!isOpen && state.own) { own.pause(); level(bed, 1, .8); emit({ own: false }); }
    },
    toggle() { state.playing ? pause() : play(); },
    toggleMute() { emit({ muted: !state.muted }); if (ctx) level(mute, state.muted ? 0 : 1, .2); },
    setVolume(v) {
      emit({ volume: v });
      if (state.muted && v > 0) this.toggleMute();
      if (ctx && state.playing) level(gain, v, .1);
    },
    spectrum() { if (!analyser) return null; analyser.getByteFrequencyData(data); return data; }
  };
};
