/* Seasonal decorations. Each theme turns itself on and off by date (visitor's local time, inclusive).
   Preview any theme with ?holiday=christmas, or hide with ?holiday=off. Nothing runs for visitors who ask for reduced motion. */
(() => {
  const THEMES = [{ id: 'christmas', from: [12, 1], to: [12, 26], run: christmas }];
  const asked = new URLSearchParams(location.search).get('holiday');
  const now = new Date(), day = (now.getMonth() + 1) * 100 + now.getDate();
  const theme = asked ? THEMES.find(t => t.id === asked)
    : THEMES.find(t => day >= t.from[0] * 100 + t.from[1] && day <= t.to[0] * 100 + t.to[1]);
  if (!theme) return;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  theme.run(calm);

  /* Runs fn once the opening intro is gone. */
  function afterIntro(fn) {
    if (!document.getElementById('intro')) return fn();
    const t = setInterval(() => { if (!document.getElementById('intro')) { clearInterval(t); fn(); } }, 200);
  }
  function css(text) { const s = document.createElement('style'); s.textContent = text; document.head.append(s); }

  function christmas(calm) {
    css(`#snow{position:fixed;inset:0;width:100%;height:100%;z-index:30;pointer-events:none}
    .brand{position:relative}
    .brand .hat{position:absolute;left:-7px;top:-9px;width:32px;transform:rotate(-14deg);pointer-events:none}
    #santa{position:fixed;left:0;top:15vh;width:min(330px,82vw);z-index:31;pointer-events:none;visibility:hidden;filter:drop-shadow(0 2px 3px #000b) drop-shadow(0 0 12px #f2d27a55)}
    #santa.fly{visibility:visible;animation:santaFly 10s linear both}
    #santa .deer{animation:deerBob .7s ease-in-out infinite alternate}
    #santa .sled{animation:deerBob 1.1s ease-in-out infinite alternate}
    #santa .spark{animation:spark .8s ease-in-out infinite alternate}
    #santa .nose{animation:nose .6s ease-in-out infinite alternate}
    @keyframes santaFly{0%{transform:translate(-105%,60px) rotate(-5deg)}35%{transform:translate(8vw,0) rotate(-4deg)}65%{transform:translate(48vw,-14px) rotate(0)}100%{transform:translate(104vw,-70px) rotate(-7deg)}}
    @keyframes deerBob{from{transform:translateY(-2.5px)}to{transform:translateY(3px)}}
    @keyframes spark{from{opacity:.15}to{opacity:1}}
    @keyframes nose{from{filter:none}to{filter:drop-shadow(0 0 5px #ff4a3d)}}`);

    const brand = document.querySelector('.brand');
    if (brand) brand.insertAdjacentHTML('beforeend', `<svg class="hat" viewBox="0 0 60 46" aria-hidden="true"><path d="M9 34C11 16 24 5 38 7c7 1 13 7 16 17-6-5-11-5-13-2 3 4 5 8 6 12z" fill="#c8202b"/><path d="M41 22c-3-4-8-7-13-6" fill="none" stroke="#8f131c" stroke-width="2" stroke-linecap="round"/><rect x="4" y="31" width="47" height="11" rx="5.5" fill="#f7f4ec"/><circle cx="54" cy="27" r="6" fill="#f7f4ec"/></svg>`);
    if (calm) return;

    const G = 'url(#sg)';
    const deer = (x, y, d, lead) => `<g transform="translate(${x} ${y})"><g class="deer" style="animation-delay:-${d}s" fill="none" stroke="${G}" stroke-linecap="round" stroke-linejoin="round">
      <path d="M27 48 15 52 5 62M31 50 22 59 14 67" stroke-width="3.4"/><path d="M60 46 74 49 81 43M57 48 69 57 79 55" stroke-width="3.4"/>
      <path d="M25 43C35 37 47 39 60 41" stroke-width="15"/><path d="M60 39 71 24" stroke-width="9.5"/><path d="M71 22 82 27" stroke-width="7.5"/>
      <path d="M69 20 63 18M17 40 11 35" stroke-width="3.4"/><path d="M71 18C66 12 69 7 65 1M68 10 61 8M67 6 72 2M74 18C74 12 79 9 78 2M76 11 83 8" stroke-width="2"/>
      <path d="M56 33 64 45" stroke="#c8202b" stroke-width="3"/></g>${lead ? `<g class="deer" style="animation-delay:-${d}s"><circle class="nose" cx="86.5" cy="28" r="3.4" fill="#ff3b30"/></g>` : ''}</g>`;
    let sparks = '';
    [[2, 62, 2], [-14, 50, 1.4], [-26, 70, 1.7], [-38, 56, 1], [-8, 80, 1.2], [-48, 72, 1.3]].forEach(([x, y, r], k) => { sparks += `<circle class="spark" style="animation-delay:-${k * .23}s" cx="${x + 54}" cy="${y + 6}" r="${r}" fill="#fff3c4"/>`; });
    const santa = document.createElement('div');
    santa.id = 'santa'; santa.setAttribute('aria-hidden', 'true');
    santa.innerHTML = `<svg viewBox="0 -12 500 112" width="100%" style="display:block;overflow:visible"><defs><linearGradient id="sg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="70"><stop stop-color="#f9e3a0"/><stop offset="1" stop-color="#b98a2c"/></linearGradient></defs>
      ${sparks}<path d="M152 44C190 56 220 48 262 46S360 44 470 36" fill="none" stroke="#e8d9b0" stroke-width="1.3" opacity=".75"/>
      <g transform="translate(50 6)"><g class="sled">
        <ellipse cx="34" cy="27" rx="21" ry="22" fill="#7d5a2b"/><path d="M27 8c5 4 10 4 15 0" stroke="#f2d27a" stroke-width="3" fill="none"/>
        <rect x="46" y="18" width="14" height="22" rx="2" fill="#1f7a43"/><path d="M53 18v22" stroke="#f2d27a" stroke-width="2.5"/>
        <path d="M58 48c-1-17 5-26 15-26s16 9 16 26z" fill="#c8202b"/><path d="M78 30 96 37" stroke="#c8202b" stroke-width="8" stroke-linecap="round"/><circle cx="99" cy="38" r="4.4" fill="#f7f4ec"/>
        <circle cx="75" cy="13" r="8.5" fill="#efc19c"/><path d="M67 14c0 12 5 17 11 17 5 0 8-6 7-13-4 2-7 1-9-1-3 2-6 1-9-3z" fill="#f7f4ec"/>
        <path d="M65 9C65-4 74-8 80-3c4 3 5 8 5 12z" fill="#c8202b"/><path d="M72-5C64-8 56-4 53 3" stroke="#c8202b" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="52" cy="5" r="4.2" fill="#f7f4ec"/><rect x="63" y="5" width="24" height="5.6" rx="2.8" fill="#f7f4ec"/><circle cx="81" cy="13" r="1.2" fill="#222"/>
        <path d="M6 24c-4 22 4 40 24 40h66c15 0 24-10 22-27-7 8-16 8-27 8H50C36 45 30 22 16 18c-6-1-9 1-10 6z" fill="#a5161f"/><path d="M6 24c3-8 12-7 18 2 7 10 12 19 26 19h41c11 0 20 0 27-8" fill="none" stroke="#f2d27a" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M36 64 32 79M90 64l4 15M6 79h98c17 0 24-9 19-19-3-5-10-4-11 1" fill="none" stroke="#e0b64e" stroke-width="3.6" stroke-linecap="round"/></g></g>
      ${deer(176, 18, .1)}${deer(246, 13, .45)}${deer(316, 11, .25)}${deer(388, 8, .6, true)}</svg>`;
    document.body.append(santa);
    santa.addEventListener('animationend', e => { if (e.target === santa) santa.classList.remove('fly'); });
    const fly = () => { if (!document.hidden) santa.classList.add('fly'); };

    const cv = document.createElement('canvas'); cv.id = 'snow'; cv.setAttribute('aria-hidden', 'true');
    const c = cv.getContext('2d'); let W, H, flakes = [], last = 0;
    const flake = y => ({ x: Math.random() * W, y, r: .9 + Math.random() * 2, v: 16 + Math.random() * 26, a: .25 + Math.random() * .45, p: Math.random() * 6.3, s: .4 + Math.random() * .8 });
    function size() {
      const d = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
      if (w === W && Math.abs(h - H) < 120 && flakes.length) return; /* ignore the phone address bar sliding */
      W = w; H = h; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      flakes = Array.from({ length: Math.min(70, Math.round(W / 11)) }, () => flake(Math.random() * H));
    }
    function draw(t) {
      requestAnimationFrame(draw);
      const dt = Math.min((t - last) / 1000, .05); last = t;
      c.clearRect(0, 0, W, H); c.fillStyle = '#fff';
      for (const f of flakes) {
        f.y += f.v * dt; f.p += f.s * dt; f.x += Math.sin(f.p) * 12 * dt;
        if (f.y > H + 4) Object.assign(f, flake(-4));
        c.globalAlpha = f.a; c.beginPath(); c.arc(f.x, f.y, f.r, 0, 6.3); c.fill();
      }
    }
    afterIntro(() => {
      document.body.append(cv); size(); addEventListener('resize', size); requestAnimationFrame(draw);
      setTimeout(fly, 700); setInterval(fly, 45000);
    });
  }
})();
