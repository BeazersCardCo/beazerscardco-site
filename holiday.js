/* Seasonal decorations. Each theme turns itself on and off by date (visitor's local time, inclusive).
   Preview any theme with ?holiday=christmas or ?holiday=newyear, or hide with ?holiday=off. Nothing runs for visitors who ask for reduced motion. */
(() => {
  const THEMES = [{ id: 'christmas', from: [12, 1], to: [12, 26], run: christmas }, { id: 'newyear', from: [12, 31], to: [1, 7], run: newyear }];
  const asked = new URLSearchParams(location.search).get('holiday');
  const now = new Date(), day = (now.getMonth() + 1) * 100 + now.getDate();
  const theme = asked ? THEMES.find(t => t.id === asked)
    : THEMES.find(t => { const a = t.from[0] * 100 + t.from[1], z = t.to[0] * 100 + t.to[1]; return a <= z ? day >= a && day <= z : day >= a || day <= z; });
  if (!theme) return;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  theme.run(calm);

  /* Runs fn once the opening intro is gone. */
  function afterIntro(fn) {
    if (!document.getElementById('intro')) return fn();
    const t = setInterval(() => { if (!document.getElementById('intro')) { clearInterval(t); fn(); } }, 200);
  }
  function css(text) { const s = document.createElement('style'); s.textContent = text; document.head.append(s); }

  /* One gently waving string just above the shop name, bulbs alternating up and down like a greeting card. */
  function lights(brand, b) {
    brand.querySelector('.wire')?.remove();
    const o = brand.getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(b.firstChild);
    const n = r.getBoundingClientRect(), x0 = n.left - o.left - 4, len = n.width + 8, y0 = n.top - o.top - 12;
    const COL = ['#e8302a', '#f5c518', '#2fbf5b', '#2d8cf0', '#e8302a', '#f5c518', '#2fbf5b', '#2d8cf0'];
    const at = u => [x0 + len * u, y0 + 2.6 * Math.sin(u * 6.2832 * 2.2)];
    let d = '';
    for (let i = 0; i <= 80; i++) { const [x, y] = at(i / 80); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
    const N = Math.max(6, Math.round(len / 21)); let bulbs = '';
    for (let i = 0; i < N; i++) {
      const u = (i + .5) / N, [x, y] = at(u), up = i % 2 === 0, c = COL[i % COL.length], rot = (up ? 180 : 0) + (i % 3 - 1) * 14;
      bulbs += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})"><rect x="-1.6" y="-.6" width="3.2" height="3" rx=".6" fill="#1f4a30"/><path class="glow" d="M0 2.3C-2.4 2.3-3 5.6-2.6 7.8-2.2 10.1-1 11.6 0 11.6S2.2 10.1 2.6 7.8C3 5.6 2.4 2.3 0 2.3Z" style="filter:drop-shadow(0 0 2.5px ${c});animation-delay:-${(i * .61 % 3.2).toFixed(2)}s" fill="${c}" style="animation-delay:-${(i * .61 % 3.2).toFixed(2)}s"/><path d="M-1.1 4.4C-1.6 5.6-1.6 7-1.3 8.2" stroke="#fff" stroke-opacity=".6" stroke-width=".8" fill="none" stroke-linecap="round"/></g>`;
    }
    brand.insertAdjacentHTML('beforeend', `<svg class="wire" width="${o.width}" height="${o.height}" aria-hidden="true"><path d="${d}" fill="none" stroke="#1f4a30" stroke-width="1.5" stroke-linecap="round"/>${bulbs}</svg>`);
  }

  function christmas(calm) {
    css(`#snow{position:fixed;inset:0;width:100%;height:100%;z-index:30;pointer-events:none}
    .brand{position:relative}
    .top{padding-top:28px!important}
    .brand .wire{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
    .brand .wire .glow{animation:twinkle 1.6s ease-in-out infinite alternate}
    @keyframes twinkle{0%,30%{opacity:.4}80%,100%{opacity:1}}
    .brand .hat{position:absolute;left:-7px;top:-9px;width:32px;transform:rotate(-14deg);pointer-events:none}
    #santa{position:fixed;left:0;top:15vh;width:min(345px,88vw);aspect-ratio:500/112;z-index:31;pointer-events:none;visibility:hidden;will-change:transform}
    #santa.fly{visibility:visible}
    #santa .lift,#santa .tilt{position:absolute;inset:0;will-change:transform}
    #santa .lift{animation:lift 2.6s ease-in-out infinite alternate}
    #santa .tilt{animation:tilt 2.6s -1.3s ease-in-out infinite alternate;transform-origin:45% 60%}
    #santa .ly{position:absolute;will-change:transform}
    #santa .ly svg{display:block;width:100%;overflow:visible}
    #santa .deer{animation:gallop .62s ease-in-out infinite alternate;transform-origin:45% 60%}
    #santa .sled{animation:sway 1.5s ease-in-out infinite alternate;transform-origin:50% 90%}
    #santa .arm{transform-origin:86% 88%}
    #santa .nose{animation:glow .7s ease-in-out infinite alternate;border-radius:50%;background:#ff3b30;box-shadow:0 0 7px 3px #ff4a3daa}
    #santa .spark{animation:glow .9s ease-in-out infinite alternate;border-radius:50%;background:#fff3c4}
    .deal summary{position:relative}
    .pile{position:absolute;right:42px;bottom:5px;width:60px;height:54px;pointer-events:none;z-index:2}
    .pile svg{position:absolute;width:19px}
    @media(max-width:385px){.pile{transform:scale(.72);transform-origin:100% 100%;right:38px}}
    .gift{position:absolute;left:0;top:0;z-index:31;pointer-events:none;will-change:transform}
    .gift svg{display:block;will-change:transform}
    @keyframes lift{from{transform:translateY(15px)}to{transform:translateY(-15px)}}
    @keyframes tilt{from{transform:rotate(3deg)}to{transform:rotate(-5deg)}}
    @keyframes gallop{from{transform:translateY(-6%) rotate(3.5deg)}to{transform:translateY(6%) rotate(-3.5deg)}}
    @keyframes sway{from{transform:translateY(-1.5%) rotate(1deg)}to{transform:translateY(1.5%) rotate(-1deg)}}
    @keyframes glow{from{opacity:.25}to{opacity:1}}`);

    const brand = document.querySelector('.brand');
    if (brand) brand.insertAdjacentHTML('beforeend', `<svg class="hat" viewBox="0 0 60 46" aria-hidden="true"><path d="M9 34C11 16 24 5 38 7c7 1 13 7 16 17-6-5-11-5-13-2 3 4 5 8 6 12z" fill="#c8202b"/><path d="M41 22c-3-4-8-7-13-6" fill="none" stroke="#8f131c" stroke-width="2" stroke-linecap="round"/><rect x="4" y="31" width="47" height="11" rx="5.5" fill="#f7f4ec"/><circle cx="54" cy="27" r="6" fill="#f7f4ec"/></svg>`);
    if (brand) { const b = brand.querySelector('b'); lights(brand, b); if (document.fonts) document.fonts.ready.then(() => lights(brand, b)); addEventListener('resize', () => lights(brand, b)); }
    if (calm) return;

    const G = 'url(#sg)';
    /* Every moving piece is its own layer, so the phone's graphics chip does the work and the flight stays smooth. */
    const ly = (cls, x, y, w, vb, art, style = '') => `<div class="ly ${cls}" style="left:${x / 5}%;top:${(y + 12) / 1.12}%;width:${w / 5}%;${style}">${art ? `<svg viewBox="${vb}">${art}</svg>` : ''}</div>`;
    const dot = (cls, x, y, r, style) => ly(cls, x - r, y - r, r * 2, '', '', 'aspect-ratio:1;' + style);
    const deerArt = `<g fill="none" stroke="${G}" stroke-linecap="round" stroke-linejoin="round">
      <path d="M27 48 15 52 5 62M31 50 22 59 14 67" stroke-width="3.4"/><path d="M60 46 74 49 81 43M57 48 69 57 79 55" stroke-width="3.4"/>
      <path d="M25 43C35 37 47 39 60 41" stroke-width="15"/><path d="M60 39 71 24" stroke-width="9.5"/><path d="M71 22 82 27" stroke-width="7.5"/>
      <path d="M69 20 63 18M17 40 11 35" stroke-width="3.4"/><path d="M71 18C66 12 69 7 65 1M68 10 61 8M67 6 72 2M74 18C74 12 79 9 78 2M76 11 83 8" stroke-width="2"/>
      <path d="M56 33 64 45" stroke="#c8202b" stroke-width="3"/></g>`;
    const deer = (x, y, d, nose = '') => `<div class="ly deer" style="left:${x / 5}%;top:${(y + 12) / 1.12}%;width:18%;animation-delay:-${d}s"><svg viewBox="0 0 90 70">${deerArt}</svg>${nose}</div>`;
    const santa = document.createElement('div');
    santa.id = 'santa'; santa.setAttribute('aria-hidden', 'true');
    santa.innerHTML = `<div class="lift"><div class="tilt">
      ${[[56, 68, 2], [40, 56, 1.6], [28, 76, 1.8], [16, 62, 1.3], [46, 86, 1.4], [6, 78, 1.4]].map(([x, y, r], k) => dot('spark', x, y, r, `animation-delay:-${k * .31}s`)).join('')}
      ${ly('', 0, 0, 500, '0 0 500 100', `<defs><linearGradient id="sg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="70"><stop stop-color="#f9e3a0"/><stop offset="1" stop-color="#b98a2c"/></linearGradient></defs><path d="M150 46C190 58 220 50 262 48S360 46 452 40" fill="none" stroke="#e8d9b0" stroke-width="1.3" opacity=".7"/>`)}
      <div class="ly sled" id="sled" style="left:10%;top:10.7%;width:26%"><svg viewBox="0 0 130 82">
        <ellipse cx="34" cy="27" rx="21" ry="22" fill="#7d5a2b"/><path d="M27 8c5 4 10 4 15 0" stroke="#f2d27a" stroke-width="3" fill="none"/>
        <rect x="46" y="18" width="14" height="22" rx="2" fill="#1f7a43"/><path d="M53 18v22" stroke="#f2d27a" stroke-width="2.5"/></svg>
        <div class="ly arm" style="left:33.8%;top:-8%;width:20%"><svg viewBox="0 0 26 40"><path d="M22 35 9 13" stroke="#a9141e" stroke-width="8" stroke-linecap="round"/><path d="M11 17 7 10" stroke="#f7f4ec" stroke-width="9"/><circle cx="6" cy="7" r="4.6" fill="#1f5a34"/></svg></div>
        <div class="ly" style="left:0;top:0;width:100%"><svg viewBox="0 0 130 82">
        <path d="M58 48c-1-17 5-26 15-26s16 9 16 26z" fill="#c8202b"/><path d="M78 30 96 37" stroke="#c8202b" stroke-width="8" stroke-linecap="round"/><circle cx="99" cy="38" r="4.4" fill="#f7f4ec"/>
        <circle cx="75" cy="13" r="8.5" fill="#efc19c"/><path d="M67 14c0 12 5 17 11 17 5 0 8-6 7-13-4 2-7 1-9-1-3 2-6 1-9-3z" fill="#f7f4ec"/>
        <path d="M65 9C65-4 74-8 80-3c4 3 5 8 5 12z" fill="#c8202b"/><path d="M72-5C64-8 56-4 53 3" stroke="#c8202b" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="52" cy="5" r="4.2" fill="#f7f4ec"/><rect x="63" y="5" width="24" height="5.6" rx="2.8" fill="#f7f4ec"/><circle cx="81" cy="13" r="1.2" fill="#222"/>
        <path d="M6 24c-4 22 4 40 24 40h66c15 0 24-10 22-27-7 8-16 8-27 8H50C36 45 30 22 16 18c-6-1-9 1-10 6z" fill="#a5161f"/><path d="M6 24c3-8 12-7 18 2 7 10 12 19 26 19h41c11 0 20 0 27-8" fill="none" stroke="#f2d27a" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M36 64 32 79M90 64l4 15M6 79h98c17 0 24-9 19-19-3-5-10-4-11 1" fill="none" stroke="#e0b64e" stroke-width="3.6" stroke-linecap="round"/></svg></div></div>
      ${deer(176, 18, 0)}${deer(246, 15, .31)}${deer(316, 13, .62)}${deer(388, 10, .93, '<div class="ly nose" style="left:92%;top:35%;width:7.5%;aspect-ratio:1"></div>')}
    </div></div>`;
    document.body.append(santa);

    const WRAPS = [['#c8202b', '#f2d27a'], ['#1f7a43', '#f7f4ec'], ['#f2d27a', '#a5161f'], ['#2a2a30', '#f2d27a'], ['#f7f4ec', '#c8202b']];
    /* Presents land in a little stack at the right end of the Bundle & save bar: [left, bottom, tilt]. */
    const SLOTS = [[0, 0, -3], [20, 0, 2], [40, 0, -2], [10, 17, 4], [30, 17, -4], [20, 34, 2]];
    const bar = document.querySelector('.deal summary'); let pile, taken = 0;
    if (bar) { pile = document.createElement('div'); pile.className = 'pile'; pile.setAttribute('aria-hidden', 'true'); bar.append(pile); }
    let wrap = 0, flying = false;
    function toss(speed) {
      const arm = santa.querySelector('.arm'), s = santa.querySelector('#sled').getBoundingClientRect();
      if (s.left < 4 || s.left + s.width * .5 > innerWidth) return;
      arm.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(38deg)', offset: .3 }, { transform: 'rotate(-62deg)', offset: .6 }, { transform: 'rotate(0)' }], { duration: 620, easing: 'ease-in-out' });
      setTimeout(() => {
        const r = santa.querySelector('#sled').getBoundingClientRect(), [a, b] = WRAPS[wrap++ % WRAPS.length];
        const sx = scrollX, sy = scrollY, x = r.left + r.width * .34 + sx, y0 = r.top + sy, w = 19, y = y0 - 5;
        const art = `<svg width="${w}" viewBox="0 0 30 32"><path d="M15 9C9-2 1 5 15 9 29 5 21-2 15 9z" fill="none" stroke="${b}" stroke-width="2.6" stroke-linejoin="round"/><rect x="3" y="13" width="24" height="18" rx="1.5" fill="${a}"/><rect x="1" y="9" width="28" height="7" rx="1.5" fill="${a}"/><path d="M1 16h28" stroke="#0004" stroke-width="1.2"/><path d="M15 9v22" stroke="${b}" stroke-width="4.6"/></svg>`;
        const g = document.createElement('div'); g.className = 'gift'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = art;
        document.body.append(g);
        const p = pile && pile.getBoundingClientRect(), slot = p && p.top > r.bottom && p.bottom < innerHeight && taken < SLOTS.length ? SLOTS[taken++] : null;
        const spin = (Math.random() < .5 ? -1 : 1) * 360, hop = y0 - w * 1.4;
        const up = { transform: `translateY(${hop - y}px) rotate(${spin * .15}deg) scale(1)`, offset: .17, easing: 'cubic-bezier(.45,.02,.75,.6)' }, start = { transform: 'translateY(0) rotate(0) scale(.5)', easing: 'cubic-bezier(.2,.6,.5,1)' };
        let tx, ms, frames;
        if (slot) {
          const k = p.width / 60, ty = p.bottom + sy - slot[1] * k - w * 32 / 30 - y + (1 - k) * 8; tx = p.left + sx + slot[0] * k; ms = 1300 + ty * 1.9;
          const at = (dy, r2, e) => ({ transform: `translateY(${ty + dy}px) rotate(${r2}deg) scale(1)`, easing: e });
          frames = [start, up, { ...at(0, spin + slot[2], 'ease-out'), offset: .78 }, { ...at(-9, spin + slot[2] + 5, 'ease-in'), offset: .88 }, at(0, spin + slot[2], 'linear')];
        } else {
          const drop = Math.max(60, Math.min(innerHeight + sy, document.documentElement.scrollHeight - 30) - y); tx = x + speed * .7 - 26; ms = 1500 + drop * 2.1;
          frames = [start, up, { transform: `translateY(${drop}px) rotate(${spin}deg) scale(1)`, opacity: 1, offset: .95 }, { transform: `translateY(${drop}px) rotate(${spin}deg) scale(1)`, opacity: 0 }];
        }
        g.animate([{ transform: `translate3d(${x}px,${y}px,0)` }, { transform: `translate3d(${tx}px,${y}px,0)`, offset: slot ? .8 : 1 }, { transform: `translate3d(${tx}px,${y}px,0)` }], { duration: ms, fill: 'both' });
        g.firstChild.animate(frames, { duration: ms, fill: 'both' }).onfinish = () => {
          g.remove();
          if (slot) { pile.insertAdjacentHTML('beforeend', art); const s2 = pile.lastElementChild; s2.style.cssText = `left:${slot[0]}px;bottom:${slot[1]}px;transform:rotate(${slot[2]}deg)`; }
        };
      }, 330);
    }
    function fly() {
      if (document.hidden || flying) return;
      flying = true; santa.classList.add('fly');
      const w = santa.offsetWidth, from = -w - 30, to = innerWidth + 30, ms = Math.min(19000, Math.max(11000, (to - from) / 72 * 1000)), speed = (to - from) / (ms / 1000);
      const t = setInterval(() => toss(speed), 780);
      santa.animate([{ transform: `translate3d(${from}px,0,0)` }, { transform: `translate3d(${to}px,0,0)` }], { duration: ms, easing: 'linear', fill: 'both' }).onfinish = e => { clearInterval(t); santa.classList.remove('fly'); e.target.cancel(); flying = false; };
    }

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

  /* New Year: a gold party hat on the logo, a greeting bar, a confetti pop, and fireworks over the page. */
  function newyear(calm) {
    const yr = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
    css(`#fw{position:fixed;inset:0;width:100%;height:100%;z-index:30;pointer-events:none}
    .brand{position:relative}
    .brand .phat{position:absolute;left:-4px;top:-17px;width:24px;transform:rotate(-16deg);pointer-events:none;filter:drop-shadow(0 1px 2px #0008)}
    .nybar{display:block;text-align:center;padding:7px 12px;font:600 13px/1.3 Inter,system-ui,sans-serif;letter-spacing:.04em;color:#1a1405;text-decoration:none;
      background:linear-gradient(90deg,#a87a22,#f2d27a 25%,#d4a73c 50%,#f2d27a 75%,#a87a22);background-size:200% 100%;animation:shine 6s linear infinite}
    .nybar b{font-family:Cinzel,serif;font-weight:700;letter-spacing:.06em}
    @keyframes shine{to{background-position:-200% 0}}
    .conf{position:fixed;top:-12px;z-index:31;pointer-events:none;width:7px;height:11px;border-radius:1px;will-change:transform}
    @media(prefers-reduced-motion:reduce){.nybar{animation:none}}`);

    const top = document.querySelector('.top');
    if (top) top.insertAdjacentHTML('beforebegin', `<a class="nybar" href="#deal">✨ <b>Happy New Year ${yr}!</b> Bundle and save ✨</a>`);
    document.querySelectorAll('.nybar').forEach(a => a.addEventListener('click', e => { const d = document.querySelector('.deal'); if (d) { e.preventDefault(); d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }));
    const brand = document.querySelector('.brand');
    if (brand) brand.insertAdjacentHTML('beforeend', `<svg class="phat" viewBox="0 0 40 52" aria-hidden="true"><defs><linearGradient id="ph" x1="0" x2="1"><stop stop-color="#a87a22"/><stop offset=".5" stop-color="#f2d27a"/><stop offset="1" stop-color="#b98a2c"/></linearGradient></defs><path d="M20 6 4 46h32z" fill="url(#ph)"/><path d="M15 18.5 25 16M11 29l18-4M8 39.5l24-5" stroke="#1a1405" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="20" cy="46" rx="17" ry="4" fill="#f7f4ec"/><circle cx="20" cy="6" r="5" fill="#f7f4ec"/></svg>`);
    if (calm) return;

    const COL = ['#f2d27a', '#d4a73c', '#ffffff', '#c9ccd2', '#e8302a', '#2d8cf0', '#2fbf5b', '#c86bff'];
    function confetti() {
      for (let i = 0; i < 60; i++) {
        const el = document.createElement('div'); el.className = 'conf'; el.setAttribute('aria-hidden', 'true');
        el.style.left = Math.random() * 100 + 'vw'; el.style.background = COL[i % COL.length];
        document.body.append(el);
        const fall = innerHeight + 40, drift = (Math.random() - .5) * 160, ms = 2600 + Math.random() * 2400, spin = (Math.random() < .5 ? -1 : 1) * (360 + Math.random() * 720);
        el.animate([{ transform: 'translate3d(0,0,0) rotate(0)' }, { transform: `translate3d(${drift}px,${fall}px,0) rotate(${spin}deg)` }], { duration: ms, delay: Math.random() * 900, easing: 'cubic-bezier(.3,.5,.6,1)', fill: 'both' }).onfinish = () => el.remove();
      }
    }

    const cv = document.createElement('canvas'); cv.id = 'fw'; cv.setAttribute('aria-hidden', 'true');
    const c = cv.getContext('2d'); let W, H, rockets = [], sparks = [], last = 0, next = 0, running = false;
    function size() { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); }
    function launch(x, y) {
      x = x ?? W * (.15 + Math.random() * .7); const ty = y ?? H * (.12 + Math.random() * .3);
      rockets.push({ x, y: H + 6, px: x, py: H + 6, vx: (Math.random() - .5) * 30, vy: -Math.sqrt(2 * 380 * (H - ty)), ty, col: COL[Math.floor(Math.random() * COL.length)], col2: Math.random() < .4 ? COL[Math.floor(Math.random() * COL.length)] : null });
    }
    function boom(r) {
      const n = Math.min(90, Math.max(46, Math.round(W / 9))), kind = Math.random(), power = 110 + Math.random() * 90;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.2832 + Math.random() * .1, v = kind < .3 ? power : power * (.35 + Math.random() * .65);
        sparks.push({ x: r.x, y: r.y, px: r.x, py: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, fade: .45 + Math.random() * .35, col: r.col2 && i % 2 ? r.col2 : r.col, tw: kind > .75 });
      }
    }
    function draw(t) {
      if (!running) return;
      requestAnimationFrame(draw);
      const dt = Math.min((t - last) / 1000, .05); last = t;
      if (t > next && !document.hidden) { launch(); if (Math.random() < .3) launch(); next = t + 1400 + Math.random() * 2200; }
      c.clearRect(0, 0, W, H); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      rockets = rockets.filter(r => {
        r.px = r.x; r.py = r.y; r.vy += 380 * dt; r.x += r.vx * dt; r.y += r.vy * dt;
        c.globalAlpha = .9; c.strokeStyle = '#f7e3a8'; c.lineWidth = 2; c.beginPath(); c.moveTo(r.px, r.py + 6); c.lineTo(r.x, r.y); c.stroke();
        if (r.vy >= 0 || r.y <= r.ty) { boom(r); return false; } return true;
      });
      sparks = sparks.filter(s => {
        s.px = s.x; s.py = s.y; s.vx *= 1 - 1.6 * dt; s.vy = s.vy * (1 - 1.6 * dt) + 70 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= s.fade * dt;
        if (s.life <= 0) return false;
        c.globalAlpha = Math.max(0, s.life) * (s.tw && Math.random() < .5 ? .3 : 1); c.strokeStyle = s.col; c.lineWidth = 2.8;
        c.beginPath(); c.moveTo(s.px - (s.x - s.px) * 1.5, s.py - (s.y - s.py) * 1.5); c.lineTo(s.x, s.y); c.stroke(); return true;
      });
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
    afterIntro(() => {
      document.body.append(cv); size(); addEventListener('resize', size);
      running = true; requestAnimationFrame(t => { last = t; next = t + 2600; draw(t); });
      confetti();
      /* Opening volley, then a firework now and then. Tap the top of the page to launch one. */
      [0, 350, 700, 1100].forEach((ms, i) => setTimeout(() => launch(W * (.2 + i * .2)), ms));
      const hero = document.querySelector('.hero');
      if (hero) hero.addEventListener('pointerdown', e => { if (!e.target.closest('a,button,input,select,summary,img')) launch(e.clientX, Math.min(e.clientY, H * .5)); });
    });
  }
})();
