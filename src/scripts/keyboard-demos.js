import { ITEMS, nameOf } from '../data/keyboard';

export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const isTouch = matchMedia('(hover: none), (pointer: coarse)').matches;
export const visits = [];                                         // what this visitor opened, for the Quick History demo
const clock = (d) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });

/* ------------------------------------------------------------------ HOW CONTENT IS MOUNTED FOR A KEY
   ITEMS[code] (src/data/keyboard.ts) holds the text. If ITEMS[code].demo names an entry in DEMOS, that entry is mounted in the right-hand
   column of the sheet each time the key opens:
     html            markup for the section
     init(root, api) runs after the markup is in the page; may return a cleanup function, called when the key closes
   api.open(code) flies to another key, api.thock() plays the key sound, api.keyOnScreen() gives the lifted cap's
   [x, y] in CSS pixels (for something that should hang from or sit around the cap).
   The lifted cap always floats beside the sheet, never over it, and the sheet's first ~1u next to the cap is padding.
   ITEMS[code].from copies sections of the plain page into the sheet; ITEMS[code].goto leaves for another page. */

/* ------------------------------------------------------------------ demos: the annoyance first, then the switch.
   All data in them is made up, except the Quick History list, which is this visit. */
const sw = (id, label) => `<label class="sw-row"><button type="button" class="sw" role="switch" aria-checked="false" id="${id}"></button><span>${label}</span></label>`;
export const DEMOS = {
  pp: {
    html: `<p class="dq">Something is still holding port 3000.</p>
      <div class="frame"><div class="pp-bar"><span class="pp-icon"><i></i><span id="ppCount"></span></span><span>Port Pulse</span></div><div id="ppRows"></div></div>
      <p class="dn">Example rows, not this machine. The first one has been up for eight hours. Stop it. <button type="button" class="linkish" id="ppReset">Reset</button></p>`,
    init(root, api) {
      const ROWS = [{ port: 3000, proc: 'node', base: 8 * 3600 + 2 * 60 + 11 }, { port: 5173, proc: 'vite', base: 41 * 60 + 5 }, { port: 8000, proc: 'python', base: 6 * 60 + 40 }];
      let stopped = new Set(), t0 = performance.now();
      const fmt = (s) => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + 'h ' : '') + String(m).padStart(h ? 2 : 1, '0') + 'm ' + String(s % 60).padStart(2, '0') + 's'; };
      const el = () => Math.floor((performance.now() - t0) / 1000);
      const render = () => {
        root.querySelector('#ppRows').innerHTML = ROWS.map((r) => stopped.has(r.port)
          ? `<div class="pp-row stopped"><span class="port">:${r.port}</span><span><span class="proc">${r.proc}</span><span class="up">Stopped. Port ${r.port} is free.</span></span><span></span></div>`
          : `<div class="pp-row"><span class="port">:${r.port}</span><span><span class="proc">${r.proc}</span><span class="up" data-up="${r.port}">up ${fmt(r.base + el())}</span></span><button type="button" data-stop="${r.port}">Stop</button></div>`).join('');
        const n = ROWS.length - stopped.size; root.querySelector('#ppCount').textContent = n + (n === 1 ? ' port' : ' ports');
      };
      root.addEventListener('click', (e) => { const b = e.target.closest('[data-stop]');
        if (b) { stopped.add(+b.dataset.stop); render(); api.thock(0.7); }
        else if (e.target.id === 'ppReset') { stopped = new Set(); t0 = performance.now(); render(); } });
      render();
      const timer = setInterval(() => { for (const r of ROWS) { const n = root.querySelector(`[data-up="${r.port}"]`); if (n) n.textContent = 'up ' + fmt(r.base + el()); } }, 1000);
      return () => clearInterval(timer);
    },
  },
  line: {
    html: `<p class="dq">A group chat gets busy. Try to read it.</p>
      <div class="frame ln"><div class="ln-top"><i></i><span>LINE</span><span id="lnCount"></span></div><div class="ln-chat">Weekend hike</div><div id="lnBody"></div></div>
      ${sw('lnSw', 'Better Line Notification')}
      <p class="dn" id="lnNote"></p>`,
    init(root) {
      const MSGS = [['Mei', 'Are we still on for Saturday?'], ['Jun', 'Yes. Trailhead at seven?'], ['Aki', 'Seven is early. Half past?'], ['Mei', 'Half past is fine, bring a rain jacket'],
        ['Jun', 'I can drive, three seats left'], ['Ray', 'Count me in. Who has the map?'], ['Aki', 'I do. Lunch at the top or after?'], ['Mei', 'At the top. I will bring rice balls']];
      const body = root.querySelector('#lnBody'), note = root.querySelector('#lnNote'), count = root.querySelector('#lnCount'), s = root.querySelector('#lnSw');
      let i = 0, on = false, recent = [], left = 0, timer = 0;
      const tick = () => {
        const m = MSGS[i++ % MSGS.length]; recent.push(m); if (recent.length > 5) recent.shift();
        count.textContent = i + (i === 1 ? ' message' : ' messages');
        body.innerHTML = on
          ? recent.map((r, j) => `<div class="ln-msg${j === recent.length - 1 ? ' in' : ''}"><b>${r[0]}</b> ${r[1]}</div>`).join('') + '<div class="ln-ft">No read receipt sent</div>'
          : `<div class="ln-msg in"><b>${m[0]}</b> ${m[1]}</div>`;
      };
      const label = () => { note.textContent = on ? 'The recent messages stay in one notification, and reading them there sends no read receipt. Made-up chat.' : 'Each new message replaces the one before it. Made-up chat.'; };
      s.addEventListener('click', () => { on = !on; s.setAttribute('aria-checked', on); label(); i--; recent.pop(); play(); });
      // Five messages, then quiet. The switch starts the next five.
      const play = () => { clearInterval(timer); left = 5; tick(); timer = setInterval(() => { if (--left) tick(); else clearInterval(timer); }, 900); };
      label(); play();
      return () => clearInterval(timer);
    },
  },
  chat: {
    html: `<p class="dq">Find <u>Release notes</u> in this list.</p>
      <div class="frame"><div class="cj-jump" id="cjJump" hidden><input id="cjIn" type="text" placeholder="Jump to a conversation" autocomplete="off" spellcheck="false"></div><ul class="cj-list" id="cjList"></ul></div>
      <div class="cj-act"><button type="button" class="btn" id="cjBtn">Open the jump box</button><span class="dn" id="cjNote" style="margin:0">Made-up conversations.</span></div>
      <p class="dn">In the app the jump box is <kbd>⌘</kbd><kbd>T</kbd>. Browsers keep that for new tabs, so here it is a button.</p>`,
    init(root) {
      const NAMES = ['General', 'Lunch orders', 'Mei Lin', 'Design review', 'Server alerts', 'Book club', 'Jun Park', 'Standup notes', 'Random', 'Office plants', 'Aki Tan', 'Travel plans', 'Bug triage', 'Coffee run',
        'Weekend hike', 'Photo sharing', 'Ray Chen', 'Music picks', 'Reading list', 'Hardware help', 'Release notes', 'Onboarding', 'Board games', 'Pet photos', 'Quiet room', 'Kitchen duty', 'Parking', 'Announcements'];
      const list = root.querySelector('#cjList'), jump = root.querySelector('#cjJump'), input = root.querySelector('#cjIn'), note = root.querySelector('#cjNote'), btn = root.querySelector('#cjBtn');
      let shown = NAMES, hit = null;
      const render = () => { const s = input.value.trim().toLowerCase(); shown = NAMES.filter((n) => !s || n.toLowerCase().includes(s));
        list.innerHTML = shown.length ? shown.map((n, j) => { const u = (NAMES.indexOf(n) * 7) % 13; return `<li data-n="${n}" class="${n === hit ? 'hit' : s && j === 0 ? 'first' : ''}"><i></i><span>${n}</span>${u > 3 ? `<em>${u}</em>` : ''}</li>`; }).join('') : '<li class="none">No conversation matches.</li>'; };
      const go = (n, how) => { hit = n; render(); const el = list.querySelector('.hit'); if (el) el.scrollIntoView({ block: 'nearest' });
        note.textContent = n !== 'Release notes' ? `Opened ${n}. The task was Release notes.` : how === 'jump' ? 'Jumped straight to Release notes.' : 'Found it the slow way. Now try the jump box.'; };
      btn.addEventListener('click', () => { jump.hidden = false; btn.textContent = 'Jump box is open'; input.focus({ preventScroll: true }); note.textContent = 'Type a few letters, then press return.'; });
      input.addEventListener('input', () => { hit = null; render(); });
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && shown[0]) { e.preventDefault(); go(shown[0], 'jump'); } else if (e.key === 'Escape') { e.stopPropagation(); input.blur(); } });
      list.addEventListener('click', (e) => { const li = e.target.closest('li[data-n]'); if (li) go(li.dataset.n, jump.hidden || !input.value ? 'scroll' : 'jump'); });
      render();
    },
  },
  hist: {
    html: `<p class="dq">“What was that page I had open?”</p>
      <button type="button" class="btn" id="hBtn">Show this visit <kbd>⌥</kbd><kbd>1</kbd></button>
      <div class="frame" id="hFrame" hidden style="margin-top:12px"><ul class="hl" id="hList" style="margin:0"></ul></div>
      <p class="dn">This one is not made up: it lists the keys you have opened on this page, this visit.</p>`,
    init(root, api) {
      const frame = root.querySelector('#hFrame'), list = root.querySelector('#hList');
      const render = () => { const rows = visits.slice().reverse();
        list.innerHTML = rows.map((v, j) => { const row = `<kbd>${ITEMS[v.code].k}</kbd><span>${nameOf(ITEMS[v.code])}${j ? '' : ' (you are here)'}</span><span>${clock(v.t)}</span>`; return j ? `<li data-code="${v.code}"><button type="button">${row}</button></li>` : `<li class="now">${row}</li>`; }).join(''); };
      const toggle = () => { frame.hidden = !frame.hidden; if (!frame.hidden) render(); };
      root.querySelector('#hBtn').addEventListener('click', toggle);
      list.addEventListener('click', (e) => { const li = e.target.closest('li[data-code]'); if (li) api.open(li.dataset.code); });
      api.onOptionOne = toggle;
      return () => { api.onOptionOne = null; };
    },
  },
  zen: {
    html: `<p class="dq">A browser window, mid-afternoon.</p>
      <div class="frame zb" id="zb">
        <div class="zb-tabs">${['Inbox (41)', 'Docs', 'Article', 'Video', 'Shop', 'News', 'Map', 'Forum', 'Wiki', 'Cart', 'Mail', 'Chart', 'Notes', 'Music', 'Feed', 'Build'].map((t) => `<span>${t}</span>`).join('')}</div>
        <div class="zb-tools"><i></i><i></i><i></i><span class="zb-url">example.com/article?ref=feed&amp;session=…</span>${['#e3a08f', '#9cc3e0', '#e6c77a', '#a8d1a5', '#c9aee0', '#e0a8c4', '#9ad0c9', '#d0b79a'].map((c) => `<b style="background:${c}"></b>`).join('')}</div>
        <div class="zb-bm">${['Mail', 'Calendar', 'Docs', 'Bank', 'News', 'Maps', 'Later', 'Recipes', 'Other'].map((t) => `<span>${t}</span>`).join('')}</div>
        <div class="zb-main"><div class="zb-side"><span class="zb-url">example.com</span><span class="cur">Article</span><span>Docs</span><span>Mail</span><span>Notes</span></div>
          <div class="zb-page"><div class="zb-ad">Sign up · Notify me · Open in app</div><h4>The article you came to read</h4><u></u><u></u><u style="width:82%"></u><u></u><u style="width:60%"></u></div></div>
      </div>
      ${sw('zSw', 'zenrc')}
      <p class="dn">A sketch of the idea with made-up tabs, not a screenshot.</p>`,
    init(root) { const s = root.querySelector('#zSw'), zb = root.querySelector('#zb');
      s.addEventListener('click', () => { const on = s.getAttribute('aria-checked') !== 'true'; s.setAttribute('aria-checked', on); zb.classList.toggle('quiet', on); }); },
  },
};
