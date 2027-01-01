/* Canvas engine: a still-to-drifting starfield, plus sparse fireworks and gift bursts. */
window.createSky = function (starCanvas, fxCanvas, calm) {
  const s = starCanvas.getContext('2d'), f = fxCanvas.getContext('2d');
  let W, H, season = 'winter', falling = [], stars = [], sparks = [], rockets = [], mode = 'welcome', next = 0, last = 0, lit = 0, raf;
  const colours = ['#e9c982', '#fff1cc', '#c6b8f5', '#9f86ec', '#f2b8c6'];
  const pick = () => colours[Math.random() * colours.length | 0];

  function resize() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    for (const c of [starCanvas, fxCanvas]) { c.width = W * d; c.height = H * d; c.getContext('2d').setTransform(d, 0, 0, d, 0, 0); }
    const n = Math.min(220, W * H / 6000 | 0);
    stars = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random(), p: Math.random() * 6 }));
    falling = Array.from({ length: Math.min(90, W / 12 | 0) }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random(), p: Math.random() * 6 }));
    if (calm) drawStars(0, 0);
  }
  function drawSeason(t, dt) {
    for (const a of falling) {
      const up = season === 'summer';
      a.y += (up ? -.25 : .4 + a.z) * dt; a.x += Math.sin(t / 900 + a.p) * .5 * dt;
      if (a.y > H + 20) { a.y = -20; a.x = Math.random() * W; }
      if (a.y < -20) { a.y = H + 20; a.x = Math.random() * W; }
      const r = 1.5 + a.z * 3;
      s.save(); s.translate(a.x, a.y); s.globalAlpha = .35 + a.z * .5;
      if (season === 'winter') { s.fillStyle = '#eef6ff'; s.beginPath(); s.arc(0, 0, r * .8, 0, 7); s.fill(); }
      else if (season === 'spring') { s.rotate(a.p + t / 900); s.fillStyle = '#ffb7cd'; s.beginPath(); s.ellipse(0, 0, r * 1.8, r, 0, 0, 7); s.fill(); }
      else if (season === 'summer') { s.globalAlpha *= Math.abs(Math.sin(t / 600 + a.p)); s.fillStyle = '#ffe58a'; s.shadowColor = '#ffd24a'; s.shadowBlur = 12; s.beginPath(); s.arc(0, 0, r * .7, 0, 7); s.fill(); }
      else { s.rotate(a.p + t / 700); s.fillStyle = a.p > 3 ? '#e8772e' : '#c8452c'; s.beginPath(); s.moveTo(-r * 2.4, 0); s.quadraticCurveTo(0, -r * 1.8, r * 2.4, 0); s.quadraticCurveTo(0, r * 1.8, -r * 2.4, 0); s.fill(); }
      s.restore();
    }
  }
  function drawStars(t, dt) {
    s.clearRect(0, 0, W, H);
    const speed = mode === 'interlude' ? 14 : 1;
    for (const a of stars) {
      a.y -= (.04 + a.z * .12) * speed * dt; if (a.y < -20) { a.y = H + 10; a.x = Math.random() * W; }
      s.globalAlpha = .25 + .6 * a.z * Math.abs(Math.sin(t / 1400 + a.p));
      s.fillStyle = a.z > .85 ? '#e9c982' : '#dcd5ff';
      if (mode === 'interlude') s.fillRect(a.x, a.y, a.z + .5, 4 + a.z * 22);
      else { s.beginPath(); s.arc(a.x, a.y, .4 + a.z * 1.3, 0, 7); s.fill(); }
    }
    s.globalAlpha = 1;
    drawSeason(t, dt);
  }
  function burst(x, y, count = 80, power = 4) {
    if (calm) return;
    const colour = pick();
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, v = power * (.35 + Math.random() * .65);
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, decay: .009 + Math.random() * .012, colour: Math.random() < .25 ? '#fff6dc' : colour });
    }
  }
  function loop(t) {
    const dt = Math.min((t - last) / 16.7, 3) || 1; last = t;
    drawStars(t, dt);
    f.globalCompositeOperation = 'destination-out'; f.fillStyle = 'rgba(0,0,0,.24)'; f.fillRect(0, 0, W, H);
    f.globalCompositeOperation = 'lighter';
    if (mode === 'world' && scrollY < H * .6 && t > next) {
      const side = Math.random() < .5;
      rockets.push({ x: W * (side ? .08 + Math.random() * .22 : .7 + Math.random() * .22), y: H, to: H * (.12 + Math.random() * .28) });
      next = t + 1300 + Math.random() * 1500;
    }
    rockets = rockets.filter(r => {
      r.y -= 11 * dt; f.fillStyle = '#ffe9b0'; f.fillRect(r.x, r.y, 1.5, 8);
      if (r.y > r.to) return true; burst(r.x, r.y, 70, Math.min(W / 200, 4.2)); return false;
    });
    sparks = sparks.filter(p => p.life > 0);
    for (const p of sparks) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .972; p.vy = p.vy * .972 + .035 * dt; p.life -= p.decay * dt;
      f.globalAlpha = Math.max(p.life, 0); f.fillStyle = p.colour; f.beginPath(); f.arc(p.x, p.y, 1.6, 0, 7); f.fill();
    }
    f.globalAlpha = 1;
    // 8-bit alpha never fades fully to zero, so wipe the trails once the sky is quiet
    if (!sparks.length && !rockets.length && t - lit > 500) f.clearRect(0, 0, W, H);
    else if (sparks.length || rockets.length) lit = t;
    raf = requestAnimationFrame(loop);
  }
  addEventListener('resize', resize); resize();
  if (!calm) raf = requestAnimationFrame(loop);
  return {
    burst,
    setSeason(v) { season = v; if (calm) drawStars(0, 0); },
    setMode(m) { mode = m; if (m === 'world') next = performance.now() + 500; },
    destroy() { cancelAnimationFrame(raf); removeEventListener('resize', resize); }
  };
};
