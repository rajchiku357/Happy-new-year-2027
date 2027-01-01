(() => {
const { motion, AnimatePresence } = Motion;
const { Snowflake, Flower2, Sun, Leaf } = LucideReact;
const html = htm.bind(React.createElement);

window.SEASONS = { winter: ['Winter', Snowflake], spring: ['Spring', Flower2], summer: ['Summer', Sun], autumn: ['Autumn', Leaf] };

window.SeasonPicker = ({ season, onPick }) => html`
  <nav className="seasons" aria-label="Choose a season">
    ${Object.entries(SEASONS).map(([key, [label, Icon]]) => html`
      <button key=${key} aria-pressed=${key === season} onClick=${() => onPick(key)}>
        <${Icon} size=${16} aria-hidden="true" /><span>${label}</span></button>`)}
  </nav>`;

const pine = (x, y, s) => html`<path key=${x} className="tree" transform=${`translate(${x} ${y}) scale(${s})`} d="M0-90L22-52H10L32-22H16L42 12H6V26H-6V12H-42L-16-22H-32L-10-52H-22Z"/>`;
const crown = (x, y, s) => html`<g key=${x} transform=${`translate(${x} ${y}) scale(${s})`}>
  <path className="trunk" d="M-5 26L-3-30H3L5 26Z"/>
  ${[[0,-58,30],[-24,-40,23],[24,-40,23],[0,-32,24]].map(([cx, cy, r], i) => html`<circle key=${i} className="tree" cx=${cx} cy=${cy} r=${r}/>`)}</g>`;
const palm = (x, y, s) => html`<g key=${x} transform=${`translate(${x} ${y}) scale(${s})`}>
  <path className="trunk" d="M-5 26Q6-30 0-74L7-74Q16-30 7 26Z"/>
  <path className="tree" d="M3-74Q-30-100-52-70Q-24-82 3-74Q-20-116 6-112Q14-96 3-74Q28-112 48-92Q20-94 3-74Q38-82 52-52Q28-72 3-74Z"/></g>`;
const shapes = { winter: pine, spring: crown, summer: palm, autumn: crown };
const sides = { left: [[60,120,1.1],[130,136,.75],[200,146,.55]], right: [[60,138,.6],[130,120,.95],[200,132,1.2]] };

window.Scenery = ({ season }) => html`
  <div className="scenery" aria-hidden="true">
    <span className="orb"></span>
    <${AnimatePresence}>
      <${motion.div} key=${season} className="land" initial=${{ opacity: 0, y: 40 }} animate=${{ opacity: 1, y: 0 }} exit=${{ opacity: 0 }} transition=${{ duration: 1.2 }}>
        <svg className="hills" viewBox="0 0 1200 260" preserveAspectRatio="none">
          <path className="hill far" d="M0 170Q180 90 380 160T760 150T1200 120V260H0Z"/>
          <path className="hill near" d="M0 210Q260 160 520 226T1200 190V260H0Z"/>
        </svg>
        ${Object.entries(sides).map(([side, spots]) => html`
          <svg key=${side} className=${'grove ' + side} viewBox="0 0 260 170">${spots.map(([x, y, s]) => shapes[season](x, y, s))}</svg>`)}
      <//>
    <//>
  </div>`;
})();
