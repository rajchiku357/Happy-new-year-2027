const { useState, useEffect, useRef } = React;
const { motion, AnimatePresence, MotionConfig, useScroll, useTransform, useReducedMotion, useMotionValue, useSpring } = Motion;
const { ArrowRight, ArrowDown, Sparkles, Gift, Sun, Feather, Heart, RotateCcw, UserRound } = LucideReact;
const html = htm.bind(React.createElement);

const music = createMusic('welcome-to-2027.mp3');
const EASE = [.22, 1, .36, 1];
const STORE = 'aurora-name';
const readName = () => { try { return sessionStorage.getItem(STORE) || ''; } catch { return ''; } };
const saveName = n => { try { sessionStorage.setItem(STORE, n); } catch {} };

/* Visible-at-rest entrance used by every chapter */
const Reveal = ({ children, delay = 0, className }) => html`
  <${motion.div} className=${className} initial=${{ opacity: .12, y: 40 }} whileInView=${{ opacity: 1, y: 0 }}
    viewport=${{ once: true, amount: .25 }} transition=${{ duration: 1, delay, ease: EASE }}>${children}<//>`;

const Rise = ({ children, delay, as = 'div', ...rest }) => html`
  <${motion[as]} initial=${{ opacity: 0, y: 24 }} animate=${{ opacity: 1, y: 0 }} transition=${{ duration: 1.1, delay, ease: EASE }} ...${rest}>${children}<//>`;

const Screen = ({ children, className = '', ...rest }) => html`
  <${motion.section} className=${'screen ' + className} initial=${{ opacity: 0 }} animate=${{ opacity: 1 }}
    exit=${{ opacity: 0, scale: 1.04, filter: 'blur(12px)' }} transition=${{ duration: .8, ease: EASE }} ...${rest}>${children}<//>`;

function Welcome({ onBegin, season }) {
  const [name, setName] = useState(readName);
  const [error, setError] = useState('');
  const input = useRef(null);
  const submit = e => {
    e.preventDefault();
    const clean = name.trim().replace(/\s+/g, ' ');
    if (!clean) { setError('Please enter your name to begin.'); input.current.focus(); return; }
    onBegin(clean);
  };
  return html`
    <${Screen} className="welcome">
      <${Rise} delay=${.1} className="kicker">${SEASONS[season][0]} wishes · 2027<//>
      <${Rise} as="h1" delay=${.25}><span>Every beautiful story</span> <span>begins with a name.</span><//>
      <${Rise} as="p" delay=${.55} className="lede">Tonight, something special is waiting for you.<//>
      <${Rise} as="form" delay=${.8} onSubmit=${submit} noValidate>
        <${motion.div} className=${'field' + (error ? ' bad' : '')} animate=${error ? { x: [0, -8, 8, -4, 0] } : { x: 0 }}>
          <input id="name" ref=${input} value=${name} maxLength="30" placeholder=" " autoComplete="given-name"
            aria-invalid=${!!error} aria-describedby="name-error"
            onChange=${e => { setName(e.target.value); setError(''); }} />
          <label htmlFor="name">Your name</label>
        <//>
        <div id="name-error" className="error" role="alert">${error}</div>
        <button className="btn" type="submit">Begin your experience <${ArrowRight} size=${18} aria-hidden="true" /></button>
        <${SongPicker} id="song-start" />
      <//>
    <//>`;
}

function Interlude({ name, onDone, calm }) {
  useEffect(() => { const t = setTimeout(onDone, calm ? 2500 : 5500); return () => clearTimeout(t); }, []);
  const longest = Math.max(...name.split(' ').map(w => w.length));
  return html`
    <${Screen} aria-live="polite">
      <${Rise} delay=${.3} className="kicker">This night is yours<//>
      <div className="heartframe">
        <svg viewBox="0 0 200 180" aria-hidden="true">
          <defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff3cf"/><stop offset=".5" stopColor="#e9c982"/><stop offset="1" stopColor="#c6b8f5"/></linearGradient></defs>
          <${motion.path} d="M100 172C60 140 6 108 6 58C6 28 28 8 55 8C75 8 91 20 100 38C109 20 125 8 145 8C172 8 194 28 194 58C194 108 140 140 100 172Z"
            fill="#8f6fe01f" stroke="url(#gold)" strokeWidth="1.6" strokeLinecap="round"
            initial=${{ pathLength: 0, fillOpacity: 0 }} animate=${{ pathLength: 1, fillOpacity: 1 }}
            transition=${{ pathLength: { duration: 2, ease: 'easeInOut' }, fillOpacity: { duration: 1.5, delay: 1.4 } }} />
        </svg>
        <${motion.h2} className="name" style=${{ fontSize: `min(19cqw, ${(120 / Math.max(longest, 4)).toFixed(1)}cqw)` }}
          initial=${{ opacity: 0, scale: .8 }} animate=${{ opacity: 1, scale: 1 }} transition=${{ duration: 1.4, delay: 1, ease: EASE }}><span>${name}</span><//>
      </div>
      <${Rise} delay=${2.4} className="rule"><${Sparkles} size=${18} aria-hidden="true" /><//>
      <${Rise} as="p" delay=${2.8} className="lede">A new year is about to begin.<//>
      <button className="skip" onClick=${onDone}>Skip intro</button>
    <//>`;
}

function Hero({ name, calm }) {
  const { scrollY } = useScroll();
  const drift = useTransform(scrollY, [0, 800], [0, calm ? 0 : 140]);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 50, damping: 20 }), sy = useSpring(my, { stiffness: 50, damping: 20 });
  const move = e => {
    if (calm || e.pointerType !== 'mouse') return;
    mx.set((e.clientX / innerWidth - .5) * 24); my.set((e.clientY / innerHeight - .5) * 16);
  };
  return html`
    <section className="screen hero" onPointerMove=${move}>
      <${Rise} delay=${.2} className="kicker">For ${name}<//>
      <${motion.div} style=${{ y: drift }}>
        <h1 aria-label="Happy New Year 2027">
          <${Rise} as="span" delay=${.5} className="hny" aria-hidden="true">Happy New Year<//>
          <${motion.span} className="year" aria-hidden="true" style=${{ x: sx, y: sy }}
            initial=${{ opacity: 0, scale: .86, filter: 'blur(24px)' }} animate=${{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition=${{ duration: 2, delay: .9, ease: EASE }}><i>2027</i><b>2027</b><//>
        </h1>
      <//>
      <${Rise} as="p" delay=${2} className="lede">Tonight, this little magical world has been created just for you.<//>
      <${Rise} delay=${2.4} className="cue">
        <button className="btn ghost" onClick=${() => document.getElementById('letter').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })}>
          Read your letter <${ArrowDown} size=${18} aria-hidden="true" /></button>
      <//>
    </section>`;
}

const Letter = ({ name }) => html`
  <section className="chapter" id="letter">
    <${Reveal} className="intro">
      <span className="kicker">A letter for the first day</span>
      <h2>Written for the year ahead of you.</h2>
      <p className="lede">Take a quiet minute with it before the celebrations carry on.</p>
    <//>
    <${Reveal} className="stagearea" delay=${.15}>
      <article className="letter">
        <h2>Dear ${name},</h2>
        <div className="rule"><${Sparkles} size=${16} aria-hidden="true" /></div>
        <p>A new year has opened, and I hope its first pages are kind to you.</p>
        <p>May you find courage for the thing you keep putting off, rest without guilt, and people who make ordinary evenings feel like celebrations.</p>
        <p>Whatever last year asked of you, you are here. That deserves some light.</p>
        <p className="sign">With warmth, for 2027</p>
      </article>
    <//>
  </section>`;

const Faces = () => ['f', 'r', 'l', 'k'].map(c => html`<span key=${c} className=${'face ' + c}></span>`);
const wishes = [
  [Sun, 'Mornings that feel like a fresh start, even in the middle of March.'],
  [Feather, 'A lighter heart, and the ease to set down what is not yours to carry.'],
  [Heart, 'Someone who is glad, truly glad, every time you walk in.']
];

function Surprise({ name, sky, calm }) {
  const [open, setOpen] = useState(false);
  const btn = useRef(null);
  const timers = useRef([]);
  useEffect(() => () => { timers.current.forEach(clearTimeout); music.wishes(false); }, []);
  const toggle = () => {
    timers.current.forEach(clearTimeout);
    if (!open) {
      const r = btn.current.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height * .45;
      timers.current = [0, 220, 520].map((d, i) => setTimeout(() => sky.current?.burst(x, y - i * 40, 110 - i * 20, 7 - i), d + 250));
    }
    music.wishes(!open);
    setOpen(!open);
  };
  return html`
    <section className="chapter" id="gift">
      <${Reveal} className="intro">
        <span className="kicker">One more thing</span>
        <h2>There is a gift with your name on it.</h2>
        <p className="lede">${open ? 'Your message is open. Keep it as long as you like.' : 'Lift the lid when you are ready.'}</p>
      <//>
      <${Reveal} className="stagearea giftwrap">
        <button ref=${btn} className=${'giftbtn' + (open ? ' open' : '')} onClick=${toggle} aria-expanded=${open}
          aria-label=${open ? 'Close the gift box' : 'Open your gift box'}>
          <span className="halo"></span>
          ${open && html`<${motion.span} className="beam" initial=${{ opacity: 0, scaleY: 0 }} animate=${{ opacity: 1, scaleY: 1 }} style=${{ originY: 1 }} transition=${{ duration: .9, delay: .2 }} />`}
          <${motion.span} style=${{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d' }}
            animate=${open || calm ? { y: 0 } : { y: [0, -10, 0] }} transition=${{ duration: 4, repeat: open || calm ? 0 : Infinity, ease: 'easeInOut' }}>
            <span className="cube">
              <span className="box"><${Faces} /><span className="face floor"></span></span>
              <${motion.span} className="lid" initial=${false}
                animate=${open ? { y: -154, x: -40, rotateZ: -18, rotateX: 22 } : { y: -74, x: 0, rotateZ: 0, rotateX: 0 }}
                transition=${{ type: 'spring', stiffness: 90, damping: 13 }}>
                <${Faces} /><span className="face top"></span><span className="bow a"></span><span className="bow b"></span>
              <//>
            </span>
          <//>
        </button>
        <button className=${'btn' + (open ? ' ghost' : '')} onClick=${toggle}>
          <${Gift} size=${18} aria-hidden="true" /> ${open ? 'Wrap it again' : 'Open your gift'}</button>
        <${SongPicker} id="song-gift" />
        <div aria-live="polite" style=${{ width: '100%', display: 'flex', justifyContent: 'center' }}>
          <${AnimatePresence}>
            ${open && html`
              <${motion.div} className="secret" initial=${{ opacity: 0, y: 40, scale: .94 }} animate=${{ opacity: 1, y: 0, scale: 1 }}
                exit=${{ opacity: 0, y: 16 }} transition=${{ duration: .9, delay: .5, ease: EASE }}>
                <h3>${name}, here are three wishes for you.</h3>
                <ul>${wishes.map(([Icon, text], i) => html`
                  <${motion.li} key=${i} initial=${{ opacity: 0, x: -16 }} animate=${{ opacity: 1, x: 0 }} transition=${{ delay: .9 + i * .3 }}>
                    <${Icon} size=${20} aria-hidden="true" /><span>${text}</span><//>`)}</ul>
                <p className="kicker">They never expire</p>
              <//>`}
          <//>
        </div>
      <//>
    </section>`;
}

const Finale = ({ name, onReplay, onRename }) => html`
  <section className="screen finale">
    <${Reveal}>
      <div className="rule"><${Sparkles} size=${18} aria-hidden="true" /></div>
      <h2>Happy New Year, <em>${name}</em>.</h2>
      <p className="lede" style=${{ margin: '0 auto' }}>May 2027 be as generous to you as you are to the people you love.</p>
      <div className="actions">
        <button className="btn" onClick=${onReplay}><${RotateCcw} size=${18} aria-hidden="true" /> Celebrate again</button>
        <button className="btn ghost" onClick=${onRename}><${UserRound} size=${18} aria-hidden="true" /> Use another name</button>
        <${SongLink} className="btn ghost" />
      </div>
    <//>
  </section>`;

function SongPicker({ id }) {
  const [s, set] = useState(music.get);
  useEffect(() => music.subscribe(set), []);
  return html`
    <label className="songlink picker" htmlFor=${id}>
      <input id=${id} type="file" accept="audio/*" onChange=${e => music.chooseSong(e.target.files[0])} />
      <${LucideReact.Upload} size=${16} aria-hidden="true" />
      <span>${s.song ? 'Your song: ' + s.song : 'Add your own song for the wishes (optional)'}</span>
    </label>`;
}

const SongLink = ({ className }) => html`
  <a className=${className} href="https://www.youtube.com/watch?v=7S8wllPmazM&t=70s" target="_blank" rel="noopener noreferrer"
    onClick=${() => music.get().playing && music.toggle()}>
    <${LucideReact.ExternalLink} size=${16} aria-hidden="true" /> Pink Floyd on YouTube, 1:10</a>`;

function App() {
  const calm = !!useReducedMotion();
  const [stage, setStage] = useState('welcome');
  const [name, setName] = useState('');
  const [season, setSeason] = useState('winter');
  const stars = useRef(null), fx = useRef(null), sky = useRef(null);
  const { scrollYProgress } = useScroll();
  const auroraY = useTransform(scrollYProgress, [0, 1], ['0%', calm ? '0%' : '-9%']);

  useEffect(() => { sky.current = createSky(stars.current, fx.current, calm); sky.current.setMode(stage); return () => sky.current.destroy(); }, [calm]);
  useEffect(() => { document.documentElement.dataset.season = season; sky.current?.setSeason(season); }, [season, calm]);
  useEffect(() => { sky.current?.setMode(stage); scrollTo(0, 0); }, [stage]);

  const begin = n => { music.start(); document.activeElement?.blur(); setName(n); saveName(n); setStage('interlude'); };

  return html`
    <${MotionConfig} reducedMotion="user">
      <${motion.div} className="aurora" aria-hidden="true" style=${{ y: auroraY }}><i></i><i></i><i></i><//>
      <${Scenery} season=${season} />
      <${SeasonPicker} season=${season} onPick=${setSeason} />
      <canvas ref=${stars} id="stars" className="layer" aria-hidden="true"></canvas>
      <canvas ref=${fx} id="fx" className="layer" aria-hidden="true"></canvas>
      <${Player} music=${music} extra=${html`<${SongPicker} id="song-player" /><${SongLink} className="songlink" />`} />
      <${AnimatePresence} mode="wait">
        ${stage === 'welcome' && html`<${Welcome} key="w" onBegin=${begin} season=${season} />`}
        ${stage === 'interlude' && html`<${Interlude} key="i" name=${name} calm=${calm} onDone=${() => setStage('world')} />`}
        ${stage === 'world' && html`
          <${motion.main} key="m" initial=${{ opacity: 0 }} animate=${{ opacity: 1 }} exit=${{ opacity: 0 }} transition=${{ duration: 1 }}>
            <${Hero} name=${name} calm=${calm} />
            <${Letter} name=${name} />
            <${Surprise} name=${name} sky=${sky} calm=${calm} />
            <${Finale} name=${name} onReplay=${() => setStage('interlude')} onRename=${() => setStage('welcome')} />
          <//>`}
      <//>
    <//>`;
}

ReactDOM.createRoot(document.getElementById('root')).render(html`<${App} />`);
