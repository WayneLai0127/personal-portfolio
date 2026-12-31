/* EventBadges: the lanyard bunch that hangs under the lifted E cap.
   Self-contained: init(container, data) -> instance, destroy(container).
   It injects its own styles, listens on the container (plus one document keydown for E / Esc) and removes all of it on destroy. */

  const CSS = `
.eb-root { --ink:#171614; --ink-soft:#55524c; --paper:#fbfaf6; --line:#dedbd2;
  --head:"Helvetica Neue",Helvetica,Arial,"PingFang TC",sans-serif;
  --text:-apple-system,BlinkMacSystemFont,"Helvetica Neue","PingFang TC","Noto Sans TC",system-ui,sans-serif;
  position:absolute; inset:0; min-height:520px; overflow:hidden; color:var(--ink); font:17px/1.45 var(--text);
  -webkit-font-smoothing:antialiased; -webkit-user-select:none; user-select:none; -webkit-tap-highlight-color:transparent;
  background:
    linear-gradient(112deg, rgba(255,238,206,0) 18%, rgba(255,238,206,.5) 27%, rgba(255,238,206,0) 37%, rgba(255,238,206,0) 46%, rgba(255,238,206,.34) 53%, rgba(255,238,206,0) 62%),
    radial-gradient(120% 95% at 4% -12%, #fff4e0 0%, rgba(255,244,224,0) 58%),
    linear-gradient(180deg, #ebe6dc 0%, #e3ded2 62%, #d6d1c4 100%); }
.eb-root *, .eb-root *::before, .eb-root *::after { box-sizing:border-box; }
.eb-root button { font:inherit; color:inherit; }
.eb-straps { position:absolute; inset:0; width:100%; height:100%; z-index:1; pointer-events:none; }

/* the row the E cap was lifted from, out of focus at the bottom */
.eb-board { position:absolute; left:0; right:0; bottom:0; z-index:0; overflow:hidden; pointer-events:none;
  background:linear-gradient(180deg,#a09c93,#8f8c84); box-shadow:0 -1px 0 #77746c, 0 -18px 30px -14px rgba(60,45,20,.35); }
.eb-board i { position:absolute; top:12%; height:160%; border-radius:13%/11%; filter:blur(.7px);
  background:linear-gradient(180deg,#fbfaf5,#eceae2 60%); box-shadow:0 0 0 1px #c9c5ba, inset 0 -8px 0 0 #dcd9cf, 6px 8px 10px rgba(50,35,10,.35);
  font:700 normal 1em/1 var(--head); color:#141414; padding:.34em 0 0 .42em; }
.eb-board i.eb-hole { background:radial-gradient(60% 55% at 50% 30%, #ffd9a3 0%, #ffad4d 38%, #c96a1a 70%, #6d5a44 100%); box-shadow:inset 0 6px 12px rgba(60,30,0,.5), 0 0 34px 6px rgba(255,160,70,.55); filter:none; }

.eb-head { position:absolute; z-index:3; left:40px; top:30px; max-width:290px; }
.eb-head h2 { font:700 clamp(40px,5vw,68px)/.95 var(--head); letter-spacing:-.04em; margin:0 0 .22em -.03em; }
.eb-head p { margin:0 0 .5em; font-size:16px; color:#33312d; }
.eb-head ul { list-style:none; margin:.7em 0 .8em; padding:0; font-size:16px; }
.eb-head li { padding:5px 0; border-top:1px solid rgba(23,22,20,.16); display:flex; gap:.7em; }
.eb-head li span { color:var(--ink-soft); font-variant-numeric:tabular-nums; flex:none; }
.eb-head kbd, .eb-bar kbd { display:inline-block; min-width:1.55em; padding:.24em .42em .3em; font:700 .8em/1 var(--head); text-align:center;
  background:#fff; color:#111; border-radius:.5em; corner-shape:squircle; box-shadow:0 0 0 1px #c9c5ba, 0 2px 0 #c9c5ba; }

.eb-cap { position:absolute; left:0; top:0; z-index:2; padding:0; border:0; background:none; cursor:grab; touch-action:none; transform-origin:50% 100%; }
.eb-cap:active { cursor:grabbing; }
.eb-cap svg { display:block; width:100%; height:100%; overflow:visible; filter:drop-shadow(9px 13px 9px rgba(60,40,10,.28)); }
.eb-cap:focus-visible { outline:3px solid var(--ink); outline-offset:5px; border-radius:14px; }

.eb-list { position:absolute; inset:0; pointer-events:none; } /* no z-index: badges stack against the veil directly */
.eb-badge { position:absolute; left:0; top:0; transform-origin:50% 0; pointer-events:auto; touch-action:none; cursor:grab; }
.eb-badge.eb-grab { cursor:grabbing; }
.eb-flip { position:absolute; inset:0; transform-style:preserve-3d; transform:perspective(1500px) rotateY(0deg); transition:transform .55s cubic-bezier(.3,1.25,.45,1); }
.eb-flipped .eb-flip { transform:perspective(1500px) rotateY(180deg); }
.eb-front, .eb-back { position:absolute; inset:0; width:100%; height:100%; margin:0; padding:0; border:0; border-radius:4.6%/3%; corner-shape:squircle; overflow:hidden;
  -webkit-backface-visibility:hidden; backface-visibility:hidden; background:var(--paper);
  box-shadow:0 0 0 1px rgba(20,20,18,.16), 14px 20px 26px -8px rgba(60,40,12,.42); }
.eb-front { display:block; cursor:inherit; text-align:left; }
.eb-front img { display:block; width:100%; height:100%; object-fit:cover; pointer-events:none; -webkit-user-drag:none; }
/* low sun from the back left, only while hanging */
.eb-front::after { content:""; position:absolute; inset:0; pointer-events:none; transition:opacity .3s;
  background:linear-gradient(118deg, rgba(255,226,180,.26) 0%, rgba(255,226,180,0) 38%, rgba(40,25,5,0) 62%, rgba(40,25,5,.16) 100%); }
.eb-picked-one .eb-front::after { opacity:0; }
.eb-front:focus-visible, .eb-back:focus-visible { outline:calc(4px / var(--s,1)) solid var(--ink); outline-offset:calc(4px / var(--s,1));
  box-shadow:0 0 0 calc(4px / var(--s,1)) #fff, 14px 20px 26px -8px rgba(60,40,12,.42); }
.eb-back { transform:rotateY(180deg); cursor:pointer; -webkit-user-select:text; user-select:text; padding:17% 9% 8%; overflow:auto; }
.eb-back::before { content:""; position:absolute; left:0; right:0; top:0; height:9%; background:var(--strap); }
.eb-back h3 { font:700 clamp(22px,7.6cqw,30px)/1.08 var(--head); letter-spacing:-.025em; margin:0 0 .7em; }
.eb-back dl { margin:0 0 1.1em; }
.eb-back dl div { display:flex; gap:.8em; padding:.5em 0; border-top:1px solid var(--line); font-size:17px; line-height:1.3; }
.eb-back dt { flex:none; width:3.6em; color:var(--ink-soft); }
.eb-back dd { margin:0; font-weight:600; }
.eb-back .eb-nh { margin:0 0 .2em; color:var(--ink-soft); font-size:17px; }
.eb-back ul { list-style:none; margin:0; padding:0; }
.eb-back li a { display:block; padding:.55em 0; border-top:1px solid var(--line); color:var(--ink); font-weight:600; font-size:17px; text-underline-offset:3px; }
.eb-back li a::after { content:" \\2192"; }
.eb-back li a:hover { color:#a04a0c; }
.eb-back li a:focus-visible { outline:3px solid var(--ink); outline-offset:2px; border-radius:4px; }
.eb-back p { margin:0 0 .8em; font-size:17px; }
.eb-badge { container-type:inline-size; }

/* metal clip: covers the stub of the real clip left in the photo */
.eb-clip { position:absolute; left:50%; top:-3.6%; width:19%; height:11.8%; margin-left:-9.5%; z-index:2; pointer-events:none; border-radius:14%/12%;
  background:linear-gradient(98deg,#f6f4ee 0%,#c3c0b7 34%,#f1efe9 52%,#a9a69d 78%,#8d8a82 100%);
  box-shadow:inset 0 0 0 1px rgba(40,36,28,.34), inset 0 -6px 8px -4px rgba(40,30,10,.4), 3px 5px 6px rgba(50,35,10,.34); }
.eb-clip::before { content:""; position:absolute; left:16%; right:16%; top:30%; height:26%; border-radius:30%; box-shadow:inset 0 2px 3px rgba(40,30,10,.45), 0 1px 0 rgba(255,255,255,.7); }
.eb-clip::after { content:""; position:absolute; left:28%; right:28%; top:-16%; height:22%; border-radius:40% 40% 0 0; background:linear-gradient(98deg,#e9e6df,#9a978f); box-shadow:inset 0 0 0 1px rgba(40,36,28,.34); }

/* printed badge (no photo) and empty slot */
.eb-print { position:absolute; inset:0; display:flex; flex-direction:column; padding:0 9% 9%; color:var(--ink); }
.eb-print::before { content:""; flex:none; height:21%; margin:0 -10% 9%; background:var(--strap); }
.eb-print b { font:700 12.5cqw/1.02 var(--head); letter-spacing:-.03em; }
.eb-print span { margin-top:auto; font:600 6.4cqw/1.25 var(--text); color:#33312d; }
.eb-empty { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; color:#4a4741;
  background:repeating-linear-gradient(135deg, #fbfaf6 0 5.2cqw, #f3f1ea 5.2cqw 5.6cqw); }
.eb-empty::before { content:""; position:absolute; inset:4.5%; border:.9cqw dashed #a39e92; border-radius:3cqw; }
.eb-empty b { font:700 13cqw/1 var(--head); letter-spacing:-.035em; }
.eb-empty span { margin-top:.5em; font:600 7.4cqw/1.2 var(--text); }

.eb-veil { position:absolute; inset:0; z-index:50; background:rgba(226,221,209,.78); -webkit-backdrop-filter:blur(2px); backdrop-filter:blur(2px);
  opacity:0; pointer-events:none; transition:opacity .3s; }
.eb-has-pick .eb-veil { opacity:1; pointer-events:auto; }
.eb-bar { position:absolute; z-index:61; left:0; right:0; display:none; justify-content:center; gap:10px; }
.eb-has-pick .eb-bar { display:flex; }
.eb-bar button { min-height:44px; border:0; cursor:pointer; border-radius:999px; padding:8px 18px; font-size:16px; font-weight:600;
  background:#fbfaf6; color:var(--ink); box-shadow:0 0 0 1px rgba(20,20,18,.2), 0 8px 18px -10px rgba(20,20,18,.55); }
.eb-bar button:hover { background:#fff; }
.eb-bar button:focus-visible { outline:3px solid var(--ink); outline-offset:3px; }
.eb-bar kbd { margin-left:6px; }
.eb-caption { position:absolute; z-index:45; left:50%; transform:translateX(-50%); max-width:calc(100% - 24px); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
  background:var(--ink); color:#fff; font:600 15px/1.2 var(--head); padding:8px 13px; border-radius:8px; pointer-events:none; opacity:0; transition:opacity .15s; }
.eb-caption.eb-on { opacity:1; }
.eb-has-pick .eb-caption { opacity:0; }
.eb-live { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }

.eb-narrow .eb-head { left:16px; top:12px; max-width:none; right:16px; display:flex; align-items:baseline; gap:10px; }
.eb-narrow .eb-head h2 { font-size:30px; margin:0; }
.eb-narrow .eb-head p { font-size:15px; margin:0; }
.eb-narrow .eb-head ul, .eb-narrow .eb-head .eb-hint { display:none; }
.eb-narrow .eb-bar kbd { display:none; }

/* reduced motion: nothing swings, flipping is a cut */
.eb-still .eb-flip, .eb-still .eb-veil, .eb-still .eb-front::after, .eb-still .eb-caption { transition:none; }
.eb-still .eb-flip, .eb-still .eb-flipped .eb-flip, .eb-still .eb-back { transform:none; }
.eb-still .eb-back { display:none; }
.eb-still .eb-flipped .eb-back { display:block; }
.eb-still .eb-flipped .eb-front { display:none; }
.eb-still .eb-badge, .eb-still .eb-cap { cursor:pointer; }
`;

  const RATIO = 0.65;                 // badge width / height (both real badges measure about this)
  const G = 2300, KX = 10, DRAG = 1.05, KS = 620, KP = 260, KC = 70;
  const FALLBACK_STRAPS = ['#d6cfbe', '#6d8f82', '#d98a2b', '#3a3936', '#5b7089', '#a5533a'];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = c => Math.round(clamp(k < 0 ? c * (1 + k) : c + (255 - c) * k, 0, 255));
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  const fmtDate = (iso, long) => { if (!iso) return ''; const d = new Date(iso + 'T00:00:00'); return isNaN(d) ? iso : d.toLocaleDateString('en-GB', { day: 'numeric', month: long ? 'long' : 'short', year: 'numeric' }); };

  const instances = new Map();
  let styleEl = null;

  function init(container, data, opts = {}) {
    if (instances.has(container)) destroy(container);
    if (!styleEl) { styleEl = document.createElement('style'); styleEl.id = 'eb-style'; styleEl.textContent = CSS; document.head.append(styleEl); }
    const shakeKey = (opts.shakeKey || 'e').toLowerCase();
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    let still = mq.matches;

    const root = document.createElement('section');
    root.className = 'eb-root'; root.setAttribute('aria-label', 'Events: conference badges');
    const real = data.filter(d => !d.empty), emptyN = data.length - real.length;
    root.innerHTML = `
      <div class="eb-board" aria-hidden="true"></div>
      <canvas class="eb-straps" aria-hidden="true"></canvas>
      <div class="eb-head">
        <h2>Events</h2>
        <p>${real.length} badge${real.length === 1 ? '' : 's'} so far${emptyN ? `, ${emptyN} hook${emptyN === 1 ? '' : 's'} waiting` : ''}.</p>
        <ul>${real.map(d => `<li><span>${esc((d.date || '').slice(0, 4))}</span>${esc(d.name)}</li>`).join('')}</ul>
        <p class="eb-hint"></p>
      </div>
      <button class="eb-cap" type="button" aria-label="Shake the E key to shuffle the badges">
        <svg viewBox="0 0 200 150" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="eb-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset=".55" stop-color="#f3f1ea"/><stop offset="1" stop-color="#e6e3da"/></linearGradient>
            <linearGradient id="eb-skirt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ebe7dc"/><stop offset="1" stop-color="#c2beb2"/></linearGradient>
            <radialGradient id="eb-dish" cx=".42" cy=".4" r=".7"><stop offset="0" stop-color="#fffefa" stop-opacity=".9"/><stop offset="1" stop-color="#e9e6dd" stop-opacity="0"/></radialGradient>
          </defs>
          <path d="M26 132 H174 L170 146 Q100 151 30 146 Z" fill="#4b463d"/>
          <path d="M22 60 H178 L197 128 Q198 138 187 138 H13 Q2 138 3 128 Z" fill="url(#eb-skirt)" stroke="#b9b5a9" stroke-width="1"/>
          <rect x="21" y="6" width="158" height="98" rx="15" fill="url(#eb-top)" stroke="#cfcbc0" stroke-width="1"/>
          <rect x="29" y="12" width="142" height="84" rx="12" fill="url(#eb-dish)"/>
          <text x="38" y="62" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-weight="700" font-size="52" fill="#141414">E</text>
          <text x="39" y="88" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-weight="700" font-size="18" fill="#2b2a28">Events</text>
        </svg>
      </button>
      <div class="eb-list" role="list"></div>
      <div class="eb-veil"></div>
      <div class="eb-bar"><button type="button" class="eb-do-flip">Flip<kbd>F</kbd></button><button type="button" class="eb-do-back">Put back<kbd>Esc</kbd></button></div>
      <div class="eb-caption" aria-hidden="true"></div>
      <div class="eb-live" aria-live="polite"></div>`;
    container.append(root);
    const $ = s => root.querySelector(s);
    const canvas = $('.eb-straps'), ctx = canvas.getContext('2d'), list = $('.eb-list'), capEl = $('.eb-cap'), board = $('.eb-board');
    const veil = $('.eb-veil'), bar = $('.eb-bar'), caption = $('.eb-caption'), live = $('.eb-live'), hint = $('.eb-hint');
    const say = t => { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 30); };

    // ---- badges -------------------------------------------------------------------------------
    let fb = 0;
    const badges = data.map((d, i) => {
      const strap = d.strap || FALLBACK_STRAPS[fb++ % FALLBACK_STRAPS.length];
      const el = document.createElement('div'); el.className = 'eb-badge'; el.setAttribute('role', 'listitem'); el.style.setProperty('--strap', strap);
      const name = d.empty ? 'Empty slot' : d.name;
      const where = [d.place, d.city].filter(Boolean).join(', ');
      const front = d.empty ? '<span class="eb-empty"><b>next badge</b><span>empty slot</span></span>'
        : d.photo ? `<img src="${esc((opts.assetBase || '') + d.photo)}" alt="" draggable="false">`
        : `<span class="eb-print"><b>${esc(d.name)}</b><span>${esc(fmtDate(d.date))}${d.city ? '<br>' + esc(d.city) : ''}</span></span>`;
      const back = d.empty ? '<h3>Next badge</h3><p>This slot is empty.</p><p>Wayne has been to more events since 2023. Their badges will hang here once the photos are in.</p>'
        : `<h3>${esc(d.name)}</h3><dl>${d.date ? `<div><dt>When</dt><dd><time datetime="${esc(d.date)}">${esc(fmtDate(d.date, true))}</time></dd></div>` : ''}${where ? `<div><dt>Where</dt><dd>${esc(where)}</dd></div>` : ''}</dl>`
          + (d.notes && d.notes.length ? `<p class="eb-nh">Notes</p><ul>${d.notes.map(n => `<li><a href="${esc(n.href)}">${esc(n.label)}</a></li>`).join('')}</ul>` : '');
      el.innerHTML = `<div class="eb-flip"><button type="button" class="eb-front">${front}</button>
        <div class="eb-back" tabindex="-1" role="group" aria-label="Back of badge: ${esc(name)}" inert>${back}</div></div><span class="eb-clip"></span>`;
      list.append(el);
      const b = { d, i, el, btn: el.querySelector('.eb-front'), back: el.querySelector('.eb-back'), strap, strapEdge: shade(strap, -0.3), stripe: d.stripe || null,
        name, cap: d.empty ? 'Empty slot · next badge' : [d.name, fmtDate(d.date), d.city].filter(Boolean).join(' · '),
        label: d.empty ? 'Empty slot, next badge' : [d.name, fmtDate(d.date, true), d.city].filter(Boolean).join(', '),
        x: 0, y: 0, vx: 0, vy: 0, phi: 0, vphi: 0, s: 0.4, mx: 0, my: 0, mvx: 0, mvy: 0, slot: i, anc: i, tier: 0, hx: 0, hy: 0, tx: 0, L: 30, Lt: 30,
        picked: false, flipped: false, returning: false, hover: false };
      b.btn.setAttribute('aria-label', b.label + '. Open badge');
      return b;
    });
    const N = badges.length;

    // ---- layout -------------------------------------------------------------------------------
    let W = 0, H = 0, narrow = false, capW = 150, capH = 112, capY = 26, ancY = 0, W0 = 340, H0 = 523, bw = 150, bh = 230, s0 = 0.44, rows = 1, pitch = 100, stageY = 40;
    const cap = { x: 0, y: 0, vx: 0, vy: 0, drag: false };
    let picked = null, grab = null, suppressClick = false, lastShuffle = 0;
    const shuffled = n => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const anchor = b => { const span = Math.min(capW * 0.56, (N - 1) * 15); return { x: W / 2 + cap.x + (N > 1 ? (b.anc / (N - 1) - 0.5) * span : 0), y: ancY + cap.y }; };
    const restAnchor = b => { const span = Math.min(capW * 0.56, (N - 1) * 15); return { x: W / 2 + (N > 1 ? (b.anc / (N - 1) - 0.5) * span : 0), y: ancY }; };

    function layout() {
      W = root.clientWidth; H = root.clientHeight; narrow = W < 620;
      root.classList.toggle('eb-narrow', narrow); root.classList.toggle('eb-still', still);
      hint.innerHTML = still ? 'Pick a badge to look closer.' : 'Pull one, pick it to look closer, or shake the <kbd>E</kbd>.';
      const dpr = Math.min(2, devicePixelRatio || 1); canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      capW = clamp(W * 0.125, 108, 176); capH = capW * 0.75; capY = narrow ? 56 : 22; ancY = capY + capH * 0.9;
      capEl.style.width = capW + 'px'; capEl.style.height = capH + 'px';
      const boardH = Math.round(capW * 0.4);
      board.style.height = boardH + 'px'; board.style.fontSize = capW * 0.2 + 'px';
      const u = capW * 1.06, keys = ['', '⇥', 'Q', 'W', null, 'R', 'T', 'Y', 'U', 'I', 'O', 'P'];
      board.innerHTML = keys.map((k, i) => { const x = W / 2 + (i - 4) * u - (k === '⇥' ? u * 0.5 : 0), w = (k === '⇥' ? 1.5 : 1) * u - u * 0.1;
        return `<i ${k === null ? 'class="eb-hole"' : ''} style="left:${(x - (u - u * 0.1) / 2).toFixed(1)}px;width:${w.toFixed(1)}px">${k || ''}</i>`; }).join('');
      W0 = Math.round(Math.min(340, W - 56, (H - 130) * RATIO)); H0 = Math.round(W0 / RATIO);
      stageY = Math.max(18, (H - H0 - 78) / 2 + 6);
      bar.style.top = Math.min(H - 54, stageY + H0 + 18) + 'px';
      caption.style.bottom = boardH + 14 + 'px';
      const top0 = ancY, bot = H - boardH - 22, availH = bot - top0, m = narrow ? 30 : still && W > 1100 ? 350 : 40;   // the still grid keeps clear of the heading
      const bwMax = Math.min(narrow ? 104 : 158, W0);
      const fits = (w, overlap) => {                   // can N badges of width w hang here? sets homes when they can
        bw = w; bh = w / RATIO; const strapMin = Math.max(54, bh * 0.4);
        if (still) {                                   // tidy rows, nothing overlaps
          const g = bw * 0.14, cols = Math.max(1, Math.min(N, Math.floor((W - 2 * m + g) / (bw + g)))), r = Math.ceil(N / cols), g2 = bh * 0.2;
          const slack = availH - (strapMin + r * bh + (r - 1) * g2); if (slack < 0) return false;
          badges.forEach(b => { const row = Math.floor(b.slot / cols), inRow = Math.min(cols, N - row * cols), col = b.slot - row * cols;
            b.tier = row; b.hx = W / 2 + (col - (inRow - 1) / 2) * (bw + g); b.hy = top0 + strapMin + slack * 0.3 + row * (bh + g2); });
          rows = r; pitch = bw + g; return true;
        }
        // a fanned bunch: neighbours alternate strap length, longer straps hang in front
        const rmax = Math.min(4, Math.floor((availH - strapMin - bh) / (bh * 0.5)) + 1);
        for (let r = 1; r <= rmax; r++) {
          const spare = availH - strapMin - (r - 1) * bh * 0.5 - bh, vp = r > 1 ? Math.min(bh * 0.76, bh * 0.5 + 0.5 * spare / (r - 1)) : 0;   // show more of each badge when there is room
          const slack = availH - strapMin - (r - 1) * vp - bh, top = strapMin + slack * 0.42;
          const maxSpan = Math.min(W - 2 * m - bw, 2.5 * (top + 0.3 * bh) + capW);
          const dx = N > 1 ? Math.min(bw * 1.07, maxSpan / (N - 1)) : 0, need = N > 1 ? Math.ceil(bw * overlap / dx - 0.02) : 1;
          if (need > r) continue;
          rows = r; pitch = dx;
          badges.forEach(b => { b.tier = b.slot % r; b.hx = W / 2 + (b.slot - (N - 1) / 2) * dx; b.hy = top0 + top + b.tier * vp; });
          return true;
        }
        return false;
      };
      let done = false;
      if (!still) for (let w = bwMax; w > bwMax * 0.74 && !done; w *= 0.96) done = fits(w, 0.9);   // first try: badges on one layer barely overlap
      for (let w = bwMax; w > 24 && !done; w *= 0.95) done = fits(w, 0.66);
      s0 = bw / W0;
      badges.forEach(b => { b.el.style.width = W0 + 'px'; b.el.style.height = H0 + 'px'; home(b); });
    }
    function home(b) {                                 // strap length and the sideways lean that keeps the fan open
      const a = restAnchor(b), dx = b.hx - a.x, dy = Math.max(20, b.hy - a.y);
      b.Lt = Math.hypot(dx, dy); b.tx = b.hx + G * (dx / dy) / KX;
      b.el.style.zIndex = b === picked ? 60 : b.hover ? 40 : 10 + b.tier;
    }
    function settleNow() { badges.forEach(b => { b.L = b.Lt; b.vx = b.vy = b.vphi = b.mvx = b.mvy = 0; b.phi = 0;
      if (b.picked) { b.x = W / 2; b.y = stageY; b.s = 1; } else { b.x = b.hx; b.y = b.hy; b.s = s0; }
      const a = anchor(b); b.mx = (a.x + b.x) / 2; b.my = (a.y + b.y) / 2; }); cap.x = cap.y = cap.vx = cap.vy = 0; }

    // ---- physics ------------------------------------------------------------------------------
    function step(dt) {
      if (!cap.drag) { cap.vx += (-150 * cap.x - 9 * cap.vx) * dt; cap.vy += (-150 * cap.y - 9 * cap.vy) * dt; cap.x += cap.vx * dt; cap.y += cap.vy * dt; }
      const minD = Math.min(pitch * rows * 0.92, bw * 0.95);
      for (const b of badges) { b.fx = 0; b.fy = 0; }
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {      // badges on the same layer bump
        const p = badges[i], q = badges[j]; if (p.tier !== q.tier || p.picked || q.picked) continue;
        const dx = q.x - p.x, dy = q.y - p.y; if (dx * (q.hx - p.hx) < 0) continue;   // crossing over: let them pass
        if (Math.abs(dx) >= minD || Math.abs(dy) > bh * 0.75) continue;
        const f = (KC * (minD - Math.abs(dx)) - 3 * (q.vx - p.vx) * Math.sign(dx || 1)) * Math.sign(dx || 1);
        p.fx -= f; q.fx += f; p.vphi += f * dt * 0.004; q.vphi += f * dt * 0.004;
      }
      for (const b of badges) {
        b.L += (b.Lt - b.L) * Math.min(1, dt * 5);
        if (b.picked) {                                // carried to the middle; the strap just pays out
          const k = 130, c = 21;
          b.vx += (k * (W / 2 - b.x) - c * b.vx) * dt; b.vy += (k * (stageY - b.y) - c * b.vy) * dt; b.x += b.vx * dt; b.y += b.vy * dt;
          b.s += (1 - b.s) * Math.min(1, dt * 11); b.vphi += (-160 * b.phi - 22 * b.vphi) * dt; b.phi += b.vphi * dt;
        } else {
          const a = anchor(b); let dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 1;
          let fx = b.fx + KX * (b.tx - b.x), fy = b.fy + G;
          if (dist > b.L) { const over = b.returning ? Math.min(dist - b.L, 70) : dist - b.L, vr = (b.vx * dx + b.vy * dy) / dist, f = KS * over + 14 * vr; fx -= f * dx / dist; fy -= f * dy / dist; }
          if (b.returning && dist < b.L * 1.08) b.returning = false;
          let drag = DRAG + 5 / (1 + Math.hypot(b.vx, b.vy) / 28);   // fabric friction: small swings die quickly
          if (grab && grab.b === b) { fx += KP * (grab.px - grab.ox - b.x); fy += KP * (grab.py - grab.oy - b.y); drag = 13; }
          fx -= drag * b.vx; fy -= drag * b.vy;
          b.vx += fx * dt; b.vy += fy * dt; b.x += b.vx * dt; b.y += b.vy * dt;
          if (grab && grab.b === b) {                  // a strap only stretches so far
            dx = b.x - a.x; dy = b.y - a.y; dist = Math.hypot(dx, dy) || 1; const max = b.L * 1.16;
            if (dist > max) { b.x = a.x + dx / dist * max; b.y = a.y + dy / dist * max; const vr = (b.vx * dx + b.vy * dy) / dist; if (vr > 0) { b.vx -= vr * dx / dist; b.vy -= vr * dy / dist; } }
          }
          const lean = -Math.atan2(b.x - a.x, Math.max(1, b.y - a.y)) * 0.22;
          b.vphi += (-46 * (b.phi - lean) - 2.1 * b.vphi + clamp(fx, -7000, 7000) / (bh * 1.1)) * dt; b.phi = clamp(b.phi + b.vphi * dt, -1.3, 1.3);
          b.s += (s0 - b.s) * Math.min(1, dt * 9);
        }
        // the strap's belly lags behind and sags when it goes slack
        const a = anchor(b), d = Math.hypot(b.x - a.x, b.y - a.y), sag = b.picked ? 0 : Math.sqrt(Math.max(0, b.L * b.L - d * d)) * 0.42;
        const gx = (a.x + b.x) / 2, gy = (a.y + b.y) / 2 + sag;
        b.mvx += (110 * (gx - b.mx) - 7 * b.mvx) * dt; b.mvy += (110 * (gy - b.my) - 7 * b.mvy) * dt; b.mx += b.mvx * dt; b.my += b.mvy * dt;
      }
    }
    function energy() {
      let e = Math.abs(cap.vx) + Math.abs(cap.vy) + Math.abs(cap.x) + Math.abs(cap.y);
      for (const b of badges) e = Math.max(e, Math.abs(b.vx) + Math.abs(b.vy), Math.abs(b.vphi) * 60, Math.abs(b.mvx) + Math.abs(b.mvy), Math.abs(b.Lt - b.L) * 4, Math.abs((b.picked ? 1 : s0) - b.s) * 800);
      return e;
    }

    // ---- drawing ------------------------------------------------------------------------------
    function render() {
      capEl.style.transform = `translate(${(W / 2 + cap.x - capW / 2).toFixed(2)}px,${(capY + cap.y).toFixed(2)}px) rotate(${clamp(cap.vx * 0.00016, -0.22, 0.22).toFixed(4)}rad)`;
      ctx.clearRect(0, 0, W, H);
      const order = badges.slice().sort((p, q) => (p.picked - q.picked) || (p.tier - q.tier));
      const sw = clamp(bw * 0.105, 7, 17);
      for (const b of order) {
        b.el.style.transform = `translate(${(b.x - W0 / 2).toFixed(2)}px,${b.y.toFixed(2)}px) rotate(${b.phi.toFixed(4)}rad) scale(${b.s.toFixed(4)})`;
        const a = anchor(b), ex = b.x, ey = b.y + 1, cx = 2 * b.mx - (a.x + ex) / 2, cy = 2 * b.my - (a.y + ey) / 2;
        const path = (ox, oy) => { ctx.beginPath(); ctx.moveTo(a.x + ox, a.y - 6 + oy); ctx.quadraticCurveTo(cx + ox, cy + oy, ex + ox, ey + oy); };
        ctx.lineCap = 'butt'; ctx.setLineDash([]);
        path(sw * 0.45, sw * 0.6); ctx.strokeStyle = 'rgba(70,45,12,.13)'; ctx.lineWidth = sw; ctx.stroke();
        path(0, 0); ctx.strokeStyle = b.strapEdge; ctx.lineWidth = sw; ctx.stroke();
        ctx.strokeStyle = b.strap; ctx.lineWidth = sw - 2.4; ctx.stroke();
        ctx.setLineDash([1.4, 2.2]); ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.stroke();           // weave
        ctx.setLineDash([]); ctx.strokeStyle = 'rgba(255,240,210,.2)'; ctx.lineWidth = 1; path(-sw * 0.28, 0); ctx.stroke(); // lit edge
        if (b.stripe) { path(0, 0); ctx.strokeStyle = b.stripe; ctx.lineWidth = sw * 0.2; ctx.stroke(); }
      }
    }

    // ---- loop: runs only while something is moving and the tab is visible --------------------------
    let raf = 0, last = 0, calm = 0, dead = false;
    function frame(t) {
      raf = 0; if (dead) return;
      let dt = Math.min(0.034, (t - last) / 1000 || 0.016); last = t;
      for (let n = Math.ceil(dt / 0.006), h = dt / n; n > 0; n--) step(h);
      render();
      calm = energy() < 6 && !grab && !cap.drag ? calm + dt : 0;
      if (calm < 0.35) raf = requestAnimationFrame(frame);
    }
    function wake() { if (dead) return; if (still) { settleNow(); render(); return; } calm = 0; if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    const onVis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else wake(); };

    // ---- actions ------------------------------------------------------------------------------
    function shake(quiet) {
      if (picked) return;
      if (N > 1) { let p, tries = 0; do { p = shuffled(N); } while (tries++ < 8 && p.every((v, i) => v === badges[i].slot)); badges.forEach((b, i) => { b.slot = p[i]; }); }
      lastShuffle = performance.now();
      layoutSlots();
      if (!still) { badges.forEach(b => { b.vx += (Math.random() - 0.5) * 900; b.vy -= 250 + Math.random() * 450; b.vphi += (Math.random() - 0.5) * 9; });
        if (!quiet) { cap.vx += (Math.random() < 0.5 ? -1 : 1) * 1500; cap.vy -= 380; } }
      say('Badges shuffled.'); wake();
    }
    function layoutSlots() { const keep = badges.map(b => [b.x, b.y]); layout(); if (!still) badges.forEach((b, i) => { [b.x, b.y] = keep[i]; }); }
    function setLabel(b) { b.btn.setAttribute('aria-label', b.picked ? b.label + '. Front of badge. Press to flip' : b.label + '. Open badge'); }
    function pick(b) {
      if (picked) return;
      picked = b; b.picked = true; b.flipped = false; b.hover = false; grab = null;
      root.classList.add('eb-has-pick'); b.el.classList.add('eb-picked-one'); b.el.style.setProperty('--s', 1); home(b);
      badges.forEach(o => { if (o !== b) o.el.inert = true; }); capEl.inert = true; setLabel(b);
      b.btn.focus({ preventScroll: true });
      say(b.name + '. Front of badge. F flips it, Escape puts it back.'); wake();
    }
    function flip() {
      const b = picked; if (!b) return;
      b.flipped = !b.flipped; b.el.classList.toggle('eb-flipped', b.flipped); b.btn.inert = b.flipped; b.back.inert = !b.flipped;
      (b.flipped ? b.back : b.btn).focus({ preventScroll: true });
      say(b.flipped ? 'Back of badge: ' + b.back.innerText.replace(/\s*\n+\s*/g, ', ') : b.name + ', front of badge.');
    }
    function putBack() {
      const b = picked; if (!b) return;
      picked = null; b.picked = false; b.flipped = false; b.returning = true;
      b.el.classList.remove('eb-flipped', 'eb-picked-one'); b.btn.inert = false; b.back.inert = true; b.back.scrollTop = 0;
      root.classList.remove('eb-has-pick'); b.el.style.setProperty('--s', s0);
      badges.forEach(o => { o.el.inert = false; }); capEl.inert = false; setLabel(b); home(b);
      b.btn.focus({ preventScroll: true }); b.vx += (Math.random() - 0.5) * 300;
      say(b.name + ' is back on its strap.'); wake();
    }
    function showCaption(b) { badges.forEach(o => { if (o.hover !== (o === b)) { o.hover = o === b; home(o); } }); caption.textContent = b ? b.cap : ''; caption.classList.toggle('eb-on', !!b); }

    // ---- input --------------------------------------------------------------------------------
    const pt = e => { const r = root.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const on = (el, ev, fn, o) => el.addEventListener(ev, fn, o);
    badges.forEach(b => {
      on(b.el, 'pointerdown', e => {
        if (picked || still || e.button > 0) return;
        const [px, py] = pt(e); grab = { b, id: e.pointerId, px, py, ox: px - b.x, oy: py - b.y, sx: px, sy: py, moved: false };
        try { b.el.setPointerCapture(e.pointerId); } catch (_) {} wake();
      });
      on(b.el, 'pointermove', e => { if (!grab || grab.b !== b || grab.id !== e.pointerId) return; [grab.px, grab.py] = pt(e);
        if (!grab.moved && Math.hypot(grab.px - grab.sx, grab.py - grab.sy) > 7) { grab.moved = true; b.el.classList.add('eb-grab'); } wake(); });
      const end = () => { if (!grab || grab.b !== b) return; if (grab.moved) { suppressClick = true; setTimeout(() => { suppressClick = false; }, 60); } b.el.classList.remove('eb-grab'); grab = null; wake(); };
      on(b.el, 'pointerup', end); on(b.el, 'pointercancel', end);
      on(b.el, 'click', e => { if (e.target.closest('a')) return; if (suppressClick) return; if (!picked) pick(b); else if (picked === b) flip(); });
      on(b.el, 'pointerenter', e => { if (!picked && e.pointerType === 'mouse') showCaption(b); });
      on(b.el, 'pointerleave', () => { if (b.hover && document.activeElement !== b.btn) showCaption(null); });
      on(b.btn, 'focus', () => { if (!picked) showCaption(b); });
      on(b.btn, 'blur', () => { if (b.hover) showCaption(null); });
    });
    let capDrag = null;
    on(capEl, 'pointerdown', e => { if (still || picked || e.button > 0) return; const [px, py] = pt(e); capDrag = { id: e.pointerId, sx: px - cap.x, sy: py - cap.y, lx: px, ly: py, lt: performance.now(), moved: false };
      cap.drag = true; try { capEl.setPointerCapture(e.pointerId); } catch (_) {} wake(); });
    on(capEl, 'pointermove', e => { if (!capDrag || capDrag.id !== e.pointerId) return; const [px, py] = pt(e), now = performance.now(), dt = Math.max(4, now - capDrag.lt) / 1000;
      const nx = clamp(px - capDrag.sx, -W * 0.3, W * 0.3), ny = clamp(py - capDrag.sy, -capY + 2, 90);
      cap.vx = cap.vx * 0.5 + (nx - cap.x) / dt * 0.5; cap.vy = cap.vy * 0.5 + (ny - cap.y) / dt * 0.5; cap.x = nx; cap.y = ny; capDrag.lt = now;
      if (Math.abs(nx) + Math.abs(ny) > 7) capDrag.moved = true;
      if (Math.abs(cap.vx) + Math.abs(cap.vy) > 1500 && now - lastShuffle > 650) shake(true);
      wake(); });
    const capEnd = () => { if (!capDrag) return; if (capDrag.moved) { suppressClick = true; setTimeout(() => { suppressClick = false; }, 60); } capDrag = null; cap.drag = false; wake(); };
    on(capEl, 'pointerup', capEnd); on(capEl, 'pointercancel', capEnd);
    on(capEl, 'click', () => { if (!suppressClick) shake(); });
    on(veil, 'click', putBack);
    on($('.eb-do-flip'), 'click', flip); on($('.eb-do-back'), 'click', putBack);

    const onKey = e => {
      if (dead || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if (typing) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (picked) {
        if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); putBack(); }
        else if (k === 'f') { e.preventDefault(); flip(); }
        return;
      }
      if (k === shakeKey && !e.repeat) { e.preventDefault(); shake(); return; }
      const cur = badges.find(b => b.btn === document.activeElement);
      const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[k];
      if (dir || k === 'Home' || k === 'End') {
        if (!cur && !root.contains(document.activeElement) && document.activeElement !== document.body) return;
        e.preventDefault();
        const slot = k === 'Home' ? 0 : k === 'End' ? N - 1 : cur ? (cur.slot + dir + N) % N : dir > 0 ? 0 : N - 1;
        badges.find(b => b.slot === slot).btn.focus({ preventScroll: true });
      }
    };
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('visibilitychange', onVis);
    const onMq = () => { still = mq.matches; layout(); settleNow(); render(); wake(); };
    mq.addEventListener('change', onMq);
    let first = true;
    const ro = new ResizeObserver(() => {
      if (!root.clientWidth) return;
      layout(); badges.forEach(b => b.el.style.setProperty('--s', b.picked ? 1 : s0));
      if (first) { first = false;
        if (still) settleNow();
        else { shuffled(N).forEach((v, i) => { badges[i].anc = v; }); badges.forEach(home); badges.forEach(b => { const a = anchor(b); b.x = a.x + (Math.random() - 0.5) * 30; b.y = a.y + 24; b.mx = b.x; b.my = a.y + 10; b.L = 26; b.s = s0 * 0.7; b.vx = (Math.random() - 0.5) * 500; }); } // tangled straps; the badges drop out from under the cap
      }
      render(); wake();
    });
    ro.observe(root);

    const inst = {
      shake: () => shake(), putBack, root,
      debug: () => ({ awake: !!raf, still, picked: picked ? picked.i : null, flipped: !!(picked && picked.flipped), rows, bw: Math.round(bw),
        order: badges.slice().sort((p, q) => p.slot - q.slot).map(b => b.i), pos: badges.map(b => [Math.round(b.x), Math.round(b.y), +b.phi.toFixed(3), +b.s.toFixed(3)]) }),
      destroy() { if (dead) return; dead = true; cancelAnimationFrame(raf); ro.disconnect(); mq.removeEventListener('change', onMq);
        document.removeEventListener('keydown', onKey, true); document.removeEventListener('visibilitychange', onVis); root.remove(); instances.delete(container);
        if (!instances.size && styleEl) { styleEl.remove(); styleEl = null; } },
    };
    instances.set(container, inst);
    return inst;
  }
  function destroy(container) { const i = instances.get(container); if (i) i.destroy(); }
export { init, destroy };
