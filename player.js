(() => {
const { useState, useEffect, useRef } = React;
const { motion, AnimatePresence, useReducedMotion } = Motion;
const { Play, Pause, Volume2, VolumeX, Music2, SlidersHorizontal, X } = LucideReact;
const html = htm.bind(React.createElement);

function Equalizer({ music, live }) {
  const box = useRef(null);
  const calm = useReducedMotion();
  useEffect(() => {
    const bars = [...box.current.children];
    if (!live || calm) { bars.forEach(b => b.style.transform = ''); return; }
    let raf;
    const tick = () => {
      const d = music.spectrum();
      if (d) bars.forEach((b, i) => b.style.transform = `scaleY(${.15 + .85 * d[1 + i * 3] / 255})`);
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [live, calm]);
  return html`<span className="eq" ref=${box} aria-hidden="true">${[0, 1, 2, 3, 4].map(i => html`<i key=${i}></i>`)}</span>`;
}

window.Player = function Player({ music, extra }) {
  const [s, set] = useState(music.get);
  const [open, setOpen] = useState(false);
  useEffect(() => music.subscribe(set), []);
  if (!s.started) return null;
  const live = s.playing && !s.muted && s.volume > 0;
  return html`
    <${motion.aside} className="player" aria-label="Music player" initial=${{ opacity: 0, y: 32 }} animate=${{ opacity: 1, y: 0 }}
      transition=${{ duration: .8, delay: .4 }}>
      <${AnimatePresence}>
        ${open && html`
          <${motion.div} className="panel" initial=${{ opacity: 0, height: 0 }} animate=${{ opacity: 1, height: 'auto' }} exit=${{ opacity: 0, height: 0 }}>
            <p className="track"><strong>${s.own ? s.song : 'Welcome to 2027'}</strong><span>${s.error ? 'Music could not load. Press play to retry.' : s.own ? 'From your device, starts at 1:10' : 'sirequilt29'}</span></p>
            <div className="vol">
              <button className="icon" onClick=${() => music.toggleMute()} aria-label=${s.muted ? 'Unmute' : 'Mute'} aria-pressed=${s.muted}>
                <${s.muted ? VolumeX : Volume2} size=${18} aria-hidden="true" /></button>
              <input id="volume" type="range" min="0" max="100" value=${Math.round(s.volume * 100)} aria-label="Volume"
                onChange=${e => music.setVolume(e.target.value / 100)} />
            </div>
            ${extra}
          <//>`}
      <//>
      <div className="bar">
        <span className=${'disc' + (s.playing ? ' spinning' : '')} aria-hidden="true"><span><${Music2} size=${16} /></span></span>
        <${Equalizer} music=${music} live=${live} />
        <${motion.button} whileTap=${{ scale: .9 }} className="icon main" onClick=${() => music.toggle()} aria-label=${s.playing ? 'Pause music' : 'Play music'}>
          <${s.playing ? Pause : Play} size=${18} aria-hidden="true" /><//>
        <button className="icon" onClick=${() => setOpen(!open)} aria-expanded=${open} aria-label=${open ? 'Hide volume controls' : 'Show volume controls'}>
          <${open ? X : SlidersHorizontal} size=${18} aria-hidden="true" /></button>
      </div>
    <//>`;
};
})();
