import { BOARD, GROUP_NAME, ITEMS, LIST_KEY, ORDER, TIME, nameOf } from '../data/keyboard';
import { drawLegend, measureLegend } from './legends.js';
import { DEMOS, isTouch, reduced, visits } from './keyboard-demos.js';

const $ = (s) => document.querySelector(s);
const root = document.documentElement;
let THREE;

// index.astro has already checked for WebGL and set html.kb. Any failure here brings the plain page back.
export async function run() {
  if (isTouch) root.classList.add('kb-touch');
  try {
    THREE = await import('three');
    start();
  } catch (err) {
    console.warn('Showing the plain page:', err);
    root.classList.remove('kb', 'kb-focus');
  }
}

function sheetHTML(code) {
  const it = ITEMS[code];
  let t = `<div class="tag"><kbd>${it.k}</kbd><span>${it.kind}</span></div>`;
  if (!it.from) t += `<h2 class="${it.long ? 'long' : ''}">${it.title}</h2>`;
  for (const p of it.body || []) t += `<p>${p}</p>`;
  if (it.when) t += `<p class="sub">${it.when} · ${it.where}</p>`;
  for (const s of it.from || []) t += $(s).innerHTML;
  if (it.links) t += `<ul class="go">${it.links.map((l, i) => `<li><a href="${l.href}">${l.label}${i ? '' : '<kbd class="key-only">return</kbd>'}</a></li>`).join('')}</ul>`;
  if (it.g === 'time') t += '<ol class="steps">' + TIME.map((c) => `<li><button type="button" data-go="${c}" aria-current="${c === code}"><b>${ITEMS[c].k}</b>${ITEMS[c].short}<br>${ITEMS[c].yr}</button></li>`).join('') + '</ol>';
  t += `<footer><button type="button" data-close>Back to the keyboard</button><span class="key-only">${it.g === 'time' ? 'Press <kbd>1</kbd> to <kbd>4</kbd> to walk the timeline, or <kbd>esc</kbd>.' : 'or press <kbd>esc</kbd>, or any other lit key.'}</span></footer>`;
  return it.demo ? `<div class="pg"><div class="pg-text">${t}</div><div class="demo" id="demo">${DEMOS[it.demo].html}</div></div>` : `<div class="pg solo"><div class="pg-text">${t}</div></div>`;
}

function start() {
  const stage = $('#stage');
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  stage.appendChild(renderer.domElement);
  root.classList.add('kb');

  const HAZE = 0xe9e4da;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(HAZE);
  scene.fog = new THREE.Fog(HAZE, 17, 44);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 400);

  // Low sun from the back left. The caps are white; the light carries the colour.
  const sun = new THREE.DirectionalLight(0xffdcb4, 3.2);
  sun.position.set(-11, 6.4, -6.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 9, bottom: -12, near: 1, far: 50 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 5;
  scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight(0xfaf9f6, 0xb9b5aa, 2.5));
  const front = new THREE.DirectionalLight(0xdfe9ff, 0.4); front.position.set(3, 6, 9); scene.add(front);

  const desk = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: BOARD.deskColor, roughness: 0.96 }));
  desk.rotation.x = -Math.PI / 2; desk.position.y = -0.5; desk.receiveShadow = true; scene.add(desk);

  /* ---- keycap geometry: Cherry-like sculpt, one shape per row ---- */
  const GAP = 0.085, INSET = 0.11, BEV = 0.035, ZSHIFT = -0.03, DISH = 0.034;
  const ROW_H  = [0.58, 0.50, 0.44, 0.48, 0.48];
  const ROW_SL = [-0.15, -0.08, -0.01, 0.09, 0.09];
  const LIT_RAISE = 0.1, LIT_TILT = 0.3;            // lit keys sit higher and tip their face toward you
  const SINK_TOP = 0.26, SHEET_Y = 0.335;           // level the sunken tops settle at, and the sheet resting on them
  function capShape(wu, row) {
    const hw = (wu - GAP) / 2, hd = (1 - GAP) / 2, h = ROW_H[row], sl = ROW_SL[row];
    const hwT = hw - INSET - BEV, hdT = hd - INSET - BEV, dish = wu >= 3 ? -0.012 : DISH;
    const topY = (x, z) => h + sl * z - dish * (1 - Math.min(1, (x / hwT) ** 2));
    const topN = (x) => { const nx = -2 * dish * x / (hwT * hwT), l = Math.hypot(nx, 1, sl); return [nx / l, 1 / l, -sl / l]; };
    return { hw, hd, h, hwT, hdT, topY, topN };
  }
  const geoCache = new Map();
  function capGeo(wu, row) {
    const id = wu + ':' + row; if (geoCache.has(id)) return geoCache.get(id);
    const { hw, hd, hwT, hdT, topY, topN } = capShape(wu, row), CS = 5, N = 4 * (CS + 1);
    const outline = (a, b, r) => { const pts = [], cx = [1, -1, -1, 1], cz = [1, 1, -1, -1];
      for (let c = 0; c < 4; c++) for (let i = 0; i <= CS; i++) { const ang = (c + i / CS) * Math.PI / 2; pts.push([cx[c] * (a - r) + Math.cos(ang) * r, cz[c] * (b - r) + Math.sin(ang) * r]); }
      return pts; };
    const topRing = outline(hwT, hdT, 0.055);
    const rings = [[0, 0], [0.5, INSET * 0.5], [0.93, INSET * 0.93], [0.985, INSET + BEV * 0.5]];
    const pos = [];
    for (const [t, inset] of rings) { const o = outline(hw - inset, hd - inset, 0.13 - inset * 0.55);
      for (let i = 0; i < N; i++) pos.push(o[i][0], t * topY(topRing[i][0], topRing[i][1]), o[i][1] + ZSHIFT * t); }
    for (const s of [1, 0.86, 0.66, 0.42, 0.2, 0.001]) for (let i = 0; i < N; i++) { const x = topRing[i][0] * s, z = topRing[i][1] * s; pos.push(x, topY(x, z), z + ZSHIFT); }
    const idx = [], R = pos.length / 3 / N;
    for (let r = 0; r < R - 1; r++) for (let i = 0; i < N; i++) { const a = r * N + i, b = r * N + (i + 1) % N, c = a + N, d = b + N; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const nr = g.attributes.normal; for (let i = (rings.length + 1) * N; i < pos.length / 3; i++) { const n = topN(pos[i * 3]); nr.setXYZ(i, n[0], n[1], n[2]); }
    geoCache.set(id, g); return g;
  }
  function slab(w, h, d, r) {
    const sh = new THREE.Shape(), hw = w / 2, hd = d / 2, R = 0.35;
    sh.moveTo(-hw + R, -hd); sh.lineTo(hw - R, -hd); sh.absarc(hw - R, -hd + R, R, -Math.PI / 2, 0, false);
    sh.lineTo(hw, hd - R); sh.absarc(hw - R, hd - R, R, 0, Math.PI / 2, false);
    sh.lineTo(-hw + R, hd); sh.absarc(-hw + R, hd - R, R, Math.PI / 2, Math.PI, false);
    sh.lineTo(-hw, -hd + R); sh.absarc(-hw + R, -hd + R, R, Math.PI, Math.PI * 1.5, false);
    const g = new THREE.ExtrudeGeometry(sh, { depth: h - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 4, curveSegments: 10 });
    g.rotateX(-Math.PI / 2); g.translate(0, -h + r, 0); return g;
  }

  const capMat = new THREE.MeshStandardMaterial({ color: BOARD.capColor, roughness: 0.55, side: THREE.DoubleSide });
  const INK = '#141414';
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; return t; };
  function legendTexture(label, ratio, name) {
    const S = 256, FINE = 1.5, w = S * ratio, c = document.createElement('canvas'); c.width = Math.round(w * FINE); c.height = S * FINE;
    const x = c.getContext('2d'); x.strokeStyle = INK; x.scale(FINE, FINE);
    const L = 30, T = 28, draw = (text, y, h) => drawLegend(x, text, L, y, h);
    if (name) {            // a lit key: its letter, then its name, as large as the cap allows
      const lines = name.split('\n'); let h = 46;
      while (h > 24 && lines.some((l) => measureLegend(l, h) > w - L - 10)) h--;
      draw(Array.isArray(label) ? label[1] : label, T, 60);
      lines.forEach((l, i) => draw(l, (lines.length === 1 ? 160 : 118) + i * 60, h));
    }
    else if (Array.isArray(label)) { draw(label[0], T, 56); draw(label[1], 132, 56); }
    else if (label.length > 1) draw(label, T, 52);
    else draw(label, T, 76);
    return tex(c);
  }

  /* ---- layouts: 65%, US ANSI, Mac modifiers ---- */
  const L = (s) => [...s].map((ch) => ['Key' + ch, ch]);
  const NUM = [['Digit1', ['!', '1']], ['Digit2', ['@', '2']], ['Digit3', ['#', '3']], ['Digit4', ['$', '4']], ['Digit5', ['%', '5']], ['Digit6', ['^', '6']], ['Digit7', ['&', '7']], ['Digit8', ['*', '8']], ['Digit9', ['(', '9']], ['Digit0', [')', '0']]];
  const RC = BOARD.rightColumn;
  const DESKTOP = [
    [['Escape', 'esc'], ...NUM, ['Minus', ['_', '-']], ['Equal', ['+', '=']], ['Backspace', '⌫', 2], RC[0]],
    [['Tab', '⇥', 1.5], ...L('QWERTYUIOP'), ['BracketLeft', ['{', '[']], ['BracketRight', ['}', ']']], ['Backslash', ['|', '\\'], 1.5], RC[1]],
    [['CapsLock', '⇪', 1.75], ...L('ASDFGHJKL'), ['Semicolon', [':', ';']], ['Quote', ['"', "'"]], ['Enter', '↩', 2.25], RC[2]],
    [['ShiftLeft', '⇧', 2.25], ...L('ZXCVBNM'), ['Comma', ['<', ',']], ['Period', ['>', '.']], ['Slash', ['?', '/']], ['ShiftRight', '⇧', 1.75], ['ArrowUp', '↑'], RC[3]],
    [['ControlLeft', '⌃', 1.25], ['AltLeft', '⌥', 1.25], ['MetaLeft', '⌘', 1.25], ['Space', '', 6.25], ...BOARD.rightModifiers, ['ArrowLeft', '←'], ['ArrowDown', '↓'], ['ArrowRight', '→']],
  ];
  const PHONE = [   // sixteen keys across are too small to tap, so the phone gets the letter block
    NUM, L('QWERTYUIOP'), L('ASDFGHJKL'), [...L('ZXCVBNM'), ['Slash', ['?', '/']]], [['Escape', 'esc', 2], ['Space', '', 6]],
  ];

  let board = null, keys = new Map(), capMeshes = [], boardW = 16, boardD = 5, phone = false;
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 20, 64, 64, 64); g.addColorStop(0, 'rgba(255,176,92,1)'); g.addColorStop(0.62, 'rgba(255,160,70,.85)'); g.addColorStop(1, 'rgba(255,150,60,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return tex(c); })();
  const glowMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, toneMapped: false });
  const wellMat = new THREE.MeshBasicMaterial({ color: 0xfff6e6, toneMapped: false });
  function buildBoard() {
    if (board) { scene.remove(board); board.traverse((o) => { if (o.userData.own) o.geometry.dispose(); if (o.userData.own && o.material.map) { o.material.map.dispose(); o.material.dispose(); } }); }
    board = new THREE.Group(); keys = new Map(); capMeshes = [];
    const rows = phone ? PHONE : DESKTOP;
    boardW = Math.max(...rows.map((r) => r.reduce((a, k) => a + (k[2] || 1), 0))); boardD = rows.length;
    const caseMesh = new THREE.Mesh(slab(boardW + 0.5, 0.5, boardD + 0.5, 0.08), new THREE.MeshStandardMaterial({ color: BOARD.caseColor, roughness: 0.62 }));
    caseMesh.castShadow = caseMesh.receiveShadow = true; board.add(caseMesh);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(boardW + 0.12, boardD + 0.12), new THREE.MeshStandardMaterial({ color: BOARD.plateColor, roughness: 0.8 }));
    plate.rotation.x = -Math.PI / 2; plate.position.y = 0.004; plate.receiveShadow = true; board.add(plate);
    rows.forEach((row, ri) => {
      const rw = row.reduce((a, k) => a + (k[2] || 1), 0);
      let x = -rw / 2; const z = -boardD / 2 + ri + 0.5;
      for (const [code, label, wu = 1] of row) {
        const item = ITEMS[code], lit = !!item || code === LIST_KEY.code, sh = capShape(wu, ri), g = new THREE.Group();
        const cap = new THREE.Mesh(capGeo(wu, ri), capMat); cap.castShadow = cap.receiveShadow = true; cap.userData.code = code; g.add(cap); capMeshes.push(cap);
        let legMat = null;
        if (label) {
          const pg = new THREE.PlaneGeometry(sh.hwT * 2, sh.hdT * 2, wu >= 3 ? 1 : 12, 2); pg.rotateX(-Math.PI / 2);
          const p = pg.attributes.position; for (let i = 0; i < p.count; i++) { p.setY(i, sh.topY(p.getX(i), p.getZ(i)) + 0.012); p.setZ(i, p.getZ(i) + ZSHIFT); }
          legMat = new THREE.MeshBasicMaterial({ map: legendTexture(label, sh.hwT / sh.hdT, item ? item.cap : lit ? LIST_KEY.cap : null), transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
          const leg = new THREE.Mesh(pg, legMat); leg.userData.own = true; g.add(leg);
        }
        const cx = x + wu / 2, base = 0.07;
        g.position.set(cx, base, z); board.add(g);
        if (lit) {
          const glow = new THREE.Mesh(new THREE.PlaneGeometry(wu + 0.5, 1.5), glowMat); glow.rotation.x = -Math.PI / 2; glow.position.set(cx, 0.012, z); board.add(glow);
          const well = new THREE.Mesh(new THREE.PlaneGeometry(wu - 0.26, 0.74), wellMat); well.rotation.x = -Math.PI / 2; well.position.set(cx, 0.016, z); board.add(well);
          const pl = new THREE.PointLight(0xff9a3c, 0.6, 1.6, 1.6); pl.position.set(cx, 0.14, z - 0.2); board.add(pl);
        }
        keys.set(code, { code, g, x: cx, z, wu, base, h: sh.h, item, lit, legMat, down: false, hover: 0, press: { x: 0, v: 0 }, lift: { x: 0, v: 0 }, liftT: 0, sink: { x: 0, v: 0 }, sinkT: 0, sinkAt: 0 });
        x += wu;
      }
    });
    scene.add(board);
  }

  // The sheet: a thin warm surface resting on the sunken key tops. It takes the same sun and shadows as the board.
  const sheetPivot = new THREE.Group(), sheetMat = new THREE.MeshStandardMaterial({ color: 0xfbf7ee, roughness: 0.92, transparent: true, opacity: 0, emissive: 0xfff1d8, emissiveIntensity: 0.42, depthWrite: false });
  // A rounded panel with continuous corners: each corner is a quarter of a superellipse, like CSS corner-shape: squircle.
  const SHEET_R = 0.36;
  function panel(w, d, r) {
    const sh = new THREE.Shape(), N = 14, pts = [];
    for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) for (let i = 0; i <= N; i++) {
      const t = (sx * sz > 0 ? i : N - i) / N * Math.PI / 2, x = Math.sqrt(Math.cos(t)), z = Math.sqrt(Math.sin(t));
      pts.push([sx * (w / 2 - r + r * x), sz * (d / 2 - r + r * z)]);
    }
    pts.forEach(([x, z], i) => (i ? sh.lineTo(x, z) : sh.moveTo(x, z)));
    return new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2);
  }
  const sheetMesh = new THREE.Mesh(panel(1, 1, 0.1), sheetMat); sheetMesh.receiveShadow = true; sheetMesh.renderOrder = 2;
  sheetPivot.add(sheetMesh); sheetPivot.visible = false; scene.add(sheetPivot);
  const sheetS = { x: 0, v: 0 }; let sheetT = 0, sheetRect = null;

  /* ---- camera ---- */
  let W = 1, H = 1;
  const cur = { pos: new THREE.Vector3(), tgt: new THREE.Vector3(), ox: 0, oy: 0, fov: 36 };
  let tween = null, wide = null;
  const v3 = new THREE.Vector3(), drift = { x: 0, y: 0, tx: 0, ty: 0 };
  function fit(fov, tgt, dir, pts, limX, limYTop, limYBot, d0 = 4) {   // nearest distance at which all points sit inside the limits
    camera.clearViewOffset(); camera.fov = fov; camera.aspect = W / H; camera.updateProjectionMatrix();
    let d = d0;
    for (; d < 120; d += 0.2) {
      camera.position.copy(tgt).addScaledVector(dir, d); camera.lookAt(tgt); camera.updateMatrixWorld();
      if (pts.every((p) => { v3.set(p[0], p[1], p[2]).project(camera); return Math.abs(v3.x) < limX && v3.y < limYTop && v3.y > limYBot; })) break;
    }
    return d;
  }
  function computeWide() {
    const fov = phone ? 46 : 36;
    const lit = [...keys.values()].filter((k) => k.lit), xs = lit.map((k) => k.x), zs = lit.map((k) => k.z);
    const x0 = Math.min(...xs) - 0.75, x1 = Math.max(...xs) + 0.75, zB = -boardD / 2, zF = Math.max(...zs) + 0.6;
    const el = THREE.MathUtils.degToRad(phone ? 60 : 47);
    const tgt = new THREE.Vector3((x0 + x1) / 2 * (phone ? 1 : 0.55), 0.2, 0.1), dir = new THREE.Vector3(0, Math.sin(el), Math.cos(el));
    // Close enough that the board runs off the screen; every lit key stays in frame.
    const d = fit(fov, tgt, dir, [[x0, 0.5, zF], [x1, 0.5, zF], [x0, 0.5, zB], [x1, 0.5, zB]], phone ? 0.98 : 0.93, 2, -2);
    const pos = tgt.clone().addScaledVector(dir, d);
    camera.position.copy(pos); camera.lookAt(tgt); camera.updateMatrixWorld();
    const yBack = v3.set(0, 0.7, zB - 0.3).project(camera).y, yFront = v3.set(0, -0.3, boardD / 2 + 0.3).project(camera).y;
    // Desktop: the front of the case meets the bottom of the screen. Phone: the board sits in the lower half.
    const oy = phone ? (0.0 - yBack) / 2 : (-0.97 - yFront) / 2;
    return { pos, tgt, ox: 0, oy, fov };
  }
  // Where the sheet goes for a given key, and the camera pose that frames key + sheet from above.
  function layoutFor(k) {
    if (phone) {
      const Hd = (boardW + 0.6) / (W / H), zTop = k.z - 0.15 * Hd;
      const rect = { x0: -boardW / 2 + 0.05, x1: boardW / 2 - 0.05, z0: k.z + 0.62, z1: zTop + Hd * 0.985 };
      const tilt = THREE.MathUtils.degToRad(3), tgt = new THREE.Vector3(0, SHEET_Y, zTop + Hd / 2), dir = new THREE.Vector3(0, Math.cos(tilt), Math.sin(tilt));
      const d = (boardW + 0.6) / 2 / (Math.tan(THREE.MathUtils.degToRad(46 / 2)) * (W / H));
      return { rect, right: true, pose: { pos: tgt.clone().addScaledVector(dir, d), tgt, ox: 0, oy: 0, fov: 46 } };
    }
    const half = boardW / 2 + 0.05, kw = k.wu / 2 + 0.42;
    const roomR = half - (k.x + kw), roomL = (k.x - kw) + half, right = roomR >= roomL - 0.01;
    const Sw = Math.min(8.4, right ? roomR : roomL), x0 = right ? k.x + kw : k.x - kw - Sw;
    const rect = { x0, x1: x0 + Sw, z0: -boardD / 2 + 0.03, z1: boardD / 2 - 0.03 };
    const bx0 = Math.min(rect.x0, k.x - 1.0), bx1 = Math.max(rect.x1, k.x + 1.0), bz0 = -boardD / 2 - 0.75, bz1 = boardD / 2 + 0.4;
    const fov = 20, tilt = THREE.MathUtils.degToRad(11), tgt = new THREE.Vector3((bx0 + bx1) / 2, SHEET_Y, (bz0 + bz1) / 2), dir = new THREE.Vector3(0, Math.cos(tilt), Math.sin(tilt));
    const d = fit(fov, tgt, dir, [[bx0, SHEET_Y, bz0], [bx1, SHEET_Y, bz0], [bx0, SHEET_Y, bz1], [bx1, SHEET_Y, bz1]], 0.985, 0.99, -0.99, 8);
    // Look straight down the middle of the sheet so its text is not sheared, and slide the frame sideways to keep the key in view.
    const cx = (rect.x0 + rect.x1) / 2, bc = tgt.x; tgt.x = cx;
    const pos = tgt.clone().addScaledVector(dir, d); camera.position.copy(pos); camera.lookAt(tgt); camera.updateMatrixWorld();
    const ox = v3.set(bc, SHEET_Y, tgt.z).project(camera).x / 2;
    return { rect, right, pose: { pos, tgt, ox, oy: 0, fov } };
  }
  const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function flyTo(pose, dur, arc = 0) {
    if (reduced.matches) dur = 0;
    if (dur <= 0) { cur.pos.copy(pose.pos); cur.tgt.copy(pose.tgt); cur.ox = pose.ox; cur.oy = pose.oy; cur.fov = pose.fov; tween = null; dirty = 3; return; }
    tween = { from: { pos: cur.pos.clone(), tgt: cur.tgt.clone(), ox: cur.ox, oy: cur.oy, fov: cur.fov }, to: pose, t: 0, dur, arc };
  }
  /* ---- pinch to zoom, drag to look around (opening view only) ----
     look is the part of the opening view on screen: z is the zoom, x and y its top left corner in unzoomed pixels. */
  const MAX_ZOOM = 4, HOME = { x: 0, y: 0, z: 1 };
  const look = { ...HOME }, lookT = { ...HOME };
  let area = null;                             // how far the view may move: the screen plus the parts of the board outside it
  function computeArea() {
    const xs = [0, W], ys = [0, H], w = boardW / 2 + 0.6, d = boardD / 2 + 0.6;
    camera.aspect = W / H; camera.fov = wide.fov; camera.position.copy(wide.pos); camera.lookAt(wide.tgt);
    camera.setViewOffset(W, H, wide.ox * W, wide.oy * H, W, H); camera.updateMatrixWorld();
    for (const [x, z] of [[-w, -d], [w, -d], [-w, d], [w, d]]) { v3.set(x, 0, z).project(camera); xs.push((v3.x * 0.5 + 0.5) * W); ys.push((-v3.y * 0.5 + 0.5) * H); }
    area = { x0: Math.min(...xs), x1: Math.max(...xs), y0: 0, y1: Math.max(...ys) };
  }
  function lookAt(x, y, z) {
    lookT.z = THREE.MathUtils.clamp(z, 1, MAX_ZOOM);
    lookT.x = THREE.MathUtils.clamp(x, area.x0, area.x1 - W / lookT.z); lookT.y = THREE.MathUtils.clamp(y, area.y0, area.y1 - H / lookT.z);
    root.classList.toggle('kb-zoomed', lookT.z > 1.02 || Math.abs(lookT.x) > 8 || Math.abs(lookT.y) > 8);
    dirty = 3;
  }
  const zoomAt = (sx, sy, z) => { const nz = THREE.MathUtils.clamp(z, 1, MAX_ZOOM); lookAt(lookT.x + sx / lookT.z - sx / nz, lookT.y + sy / lookT.z - sy / nz, nz); };
  const panBy = (dx, dy) => lookAt(lookT.x + dx / lookT.z, lookT.y + dy / lookT.z, lookT.z);
  const fullView = () => lookAt(0, 0, 1);
  const zoomed = () => root.classList.contains('kb-zoomed');

  let driftAmt = 1;
  function applyCamera() {
    camera.aspect = W / H; camera.fov = cur.fov;
    camera.position.copy(cur.pos); camera.position.x += drift.x * 0.55 * driftAmt; camera.position.y -= drift.y * 0.22 * driftAmt;
    camera.lookAt(cur.tgt);
    camera.setViewOffset(W, H, cur.ox * W + look.x, cur.oy * H + look.y, W / look.z, H / look.z);
    camera.updateMatrixWorld();
    const dist = camera.position.distanceTo(cur.tgt); scene.fog.near = dist * 0.95; scene.fog.far = dist * 2.6;
  }

  /* ---- the sheet's HTML is glued to the 3D sheet with a homography ---- */
  const sheetEl = $('#sheet'), sheetBody = $('#sheetBody'), PX_PER_U = 132;
  function solve8(A, b) {
    for (let i = 0; i < 8; i++) { let m = i; for (let r = i + 1; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
      [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]];
      for (let r = i + 1; r < 8; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < 8; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; } }
    const x = new Array(8); for (let i = 7; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < 8; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; } return x;
  }
  let sheetLw = 1000, sheetLh = 640;
  function sizeSheet() {
    const r = sheetRect; sheetLw = phone ? Math.round(W - 8) : Math.round((r.x1 - r.x0) * PX_PER_U); sheetLh = Math.round(sheetLw * (r.z1 - r.z0) / (r.x1 - r.x0));
    sheetEl.style.width = sheetLw + 'px'; sheetEl.style.height = sheetLh + 'px'; sheetEl.classList.toggle('narrow', phone);
  }
  function placeSheet() {
    const r = sheetRect, src = [[0, 0], [sheetLw, 0], [sheetLw, sheetLh], [0, sheetLh]];
    const dst = [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]].map(([x, z]) => { v3.set(x, SHEET_Y + 0.004, z).project(camera); return [(v3.x * 0.5 + 0.5) * W, (-v3.y * 0.5 + 0.5) * H]; });
    const A = [], b = [];
    for (let i = 0; i < 4; i++) { const [x, y] = src[i], [u, v] = dst[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); }
    const h = solve8(A, b);
    sheetEl.style.transform = `matrix3d(${h[0]},${h[3]},0,${h[6]}, ${h[1]},${h[4]},0,${h[7]}, 0,0,1,0, ${h[2]},${h[5]},0,1)`;
  }

  /* ---- state ---- */
  let openCode = null, openToken = 0, dirty = 3, hoverCode = null, demoCleanup = null;
  // Steps of the reveal are timed on the animation clock, so a slow frame rate cannot show the text before the keys have sunk.
  let animTime = 0, tasks = [];
  const after = (sec, fn) => { if (sec <= 0) fn(); else tasks.push({ at: animTime + sec, fn }); };
  const tip = $('#tip');
  function screenOf(code) { const k = keys.get(code); applyCamera(); k.g.updateMatrixWorld(); const p = k.g.localToWorld(new THREE.Vector3(0, k.h, 0)).project(camera); return [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H]; }
  // What a mounted section gets: see "HOW CONTENT IS MOUNTED" above DEMOS.
  const api = { thock: (s) => thock(s), open: (c) => open(c), onOptionOne: null, keyOnScreen: () => openCode && screenOf(openCode) };

  function clearDemo() { if (demoCleanup) demoCleanup(); demoCleanup = null; api.onOptionOne = null; }
  function open(code) {
    const k = keys.get(code); if (!k || !k.item || leaving) return;
    closePalette(false);
    if (k.item.goto) { leave(k); return; }
    if (openCode === code) return;
    const from = openCode; openCode = code; const token = ++openToken;
    visits.push({ code, t: new Date() });
    root.classList.add('kb-focus'); hideTip(); clearDemo(); fullView();
    sheetEl.classList.remove('on');
    const rm = reduced.matches, dur = rm ? 0 : from ? 1.0 : 1.35, lay = layoutFor(k), now = animTime;
    flyTo(lay.pose, dur, 0);
    // Keys under the sheet sink in a ripple that starts at the lifted key; their legends fade as they go down.
    const r = lay.rect;
    for (const kk of keys.values()) {
      kk.liftT = 0;
      const under = kk !== k && kk.x + kk.wu / 2 > r.x0 + 0.06 && kk.x - kk.wu / 2 < r.x1 - 0.06 && kk.z + 0.5 > r.z0 + 0.06 && kk.z - 0.5 < r.z1 - 0.06;
      kk.sinkT = under ? 1 : 0; kk.sinkAt = rm ? 0 : now + dur * 0.52 + (under ? Math.hypot(kk.x - k.x, kk.z - k.z) * 0.045 : 0);
    }
    sheetT = 0; if (from || rm) { sheetS.x = 0; sheetS.v = 0; }
    after(dur * 0.5, () => { if (token === openToken) { k.liftT = 1; dirty = 3; thock(0.6); } });
    after(dur * 0.86, () => { if (token !== openToken) return;
      sheetRect = r; const Sw = r.x1 - r.x0, Sd = r.z1 - r.z0;
      sheetPivot.position.set(lay.right ? r.x0 : r.x1, SHEET_Y, (r.z0 + r.z1) / 2); sheetMesh.geometry.dispose(); sheetMesh.geometry = panel(Sw, Sd, SHEET_R); sheetMesh.position.x = lay.right ? Sw / 2 : -Sw / 2;
      sheetPivot.visible = true; sheetT = 1; if (rm) sheetS.x = 1; dirty = 3;
    });
    after(rm ? 0 : dur + 0.45, () => { if (token === openToken) showSheet(code, lay); });
  }
  // The key lifts, the camera follows it, and the next page picks up from the lifted key.
  let leaving = false;
  function leave(k) {
    if (openCode) close();
    leaving = true; root.classList.add('kb-focus'); hideTip(); fullView();
    const tgt = new THREE.Vector3(k.x, 0.6, k.z), dur = reduced.matches ? 0 : 0.9;
    flyTo({ pos: tgt.clone().add(new THREE.Vector3(0, 7, 6)), tgt, ox: 0, oy: 0, fov: 30 }, dur);
    k.liftT = 1; dirty = 3; thock(0.6);
    after(dur, () => location.assign(k.item.goto));
  }
  addEventListener('pageshow', (e) => {       // back button: the page returns as it was left
    if (!e.persisted || !leaving) return;
    leaving = false; for (const k of keys.values()) k.liftT = 0;
    root.classList.remove('kb-focus'); flyTo(wide, 0); dirty = 3;
  });
  function showSheet(code, lay) {
    sheetRect = lay.rect; sizeSheet();
    sheetEl.classList.toggle('side-r', lay.right && !phone);
    sheetEl.dataset.code = code; sheetBody.innerHTML = sheetHTML(code); sheetBody.scrollTop = 0;
    const d = ITEMS[code].demo; if (d && DEMOS[d].init) demoCleanup = DEMOS[d].init(sheetBody.querySelector('#demo'), api) || null;
    applyCamera(); placeSheet();
    sheetEl.classList.add('on'); sheetEl.focus({ preventScroll: true });
  }
  function close() {
    if (!openCode) return;
    openCode = null; openToken++; clearDemo();
    sheetEl.classList.remove('on'); sheetT = 0; if (reduced.matches) sheetS.x = 0;
    for (const kk of keys.values()) { kk.liftT = 0; kk.sinkT = 0; kk.sinkAt = animTime; }
    root.classList.remove('kb-focus');
    flyTo(wide, 1.1); dirty = 3;
    if (sheetEl.contains(document.activeElement)) document.activeElement.blur();
  }
  sheetEl.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.close !== undefined) close(); else if (t.dataset.go) open(t.dataset.go);
  });
  $('#back').addEventListener('click', close);
  $('#fullView').addEventListener('click', () => fullView());

  /* ---- sound: off by default; a soft, muted thock ---- */
  let audio = null, soundOn = false;
  $('#sound').addEventListener('click', (e) => {
    soundOn = !soundOn; e.currentTarget.setAttribute('aria-pressed', soundOn); e.currentTarget.textContent = 'Key sounds: ' + (soundOn ? 'on' : 'off');
    if (soundOn) { audio = audio || new AudioContext(); audio.resume(); thock(1); }
  });
  function thock(strength = 1) {
    if (!soundOn || !audio) return;
    const t = audio.currentTime, n = Math.floor(audio.sampleRate * 0.07), buf = audio.createBuffer(1, n, audio.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5);
    const src = audio.createBufferSource(); src.buffer = buf;
    const f = audio.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420 + Math.random() * 120; f.Q.value = 0.6;
    const g = audio.createGain(); g.gain.value = 0.3 * strength;
    src.connect(f).connect(g).connect(audio.destination); src.start(t);
    const o = audio.createOscillator(), og = audio.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(118 + Math.random() * 14, t); o.frequency.exponentialRampToValueAtTime(62, t + 0.09);
    og.gain.setValueAtTime(0.2 * strength, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.11); o.connect(og).connect(audio.destination); o.start(t); o.stop(t + 0.12);
  }

  /* ---- keyboard ---- */
  const isTyping = (el) => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
  const MODS = new Set(['Meta', 'Control', 'Alt', 'Shift']);
  function setDown(code, down) { const k = keys.get(code); if (k && k.down !== down) { k.down = down; dirty = 3; } return k; }
  function releaseAll() { for (const k of keys.values()) k.down = false; dirty = 3; }

  addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.code === 'KeyK') { e.preventDefault(); togglePalette(); return; }
    if (e.altKey && !e.metaKey && !e.ctrlKey && e.code === 'Digit1' && api.onOptionOne && !paletteOpen()) { e.preventDefault(); if (!e.repeat) api.onOptionOne(); return; }   // only inside the Quick History demo
    if (!MODS.has(e.key) && (e.metaKey || e.ctrlKey || e.altKey)) return;      // browser and system shortcuts stay untouched
    if (setDown(e.code, true) && !e.repeat) thock();                           // Meta moves command, Alt moves option
    if (paletteOpen() || isTyping(e.target) || e.repeat) return;               // inputs and the palette handle their own keys
    if (e.code === 'Escape') { if (openCode) close(); else fullView(); return; }
    if (e.code === 'Enter' && openCode && !e.target.closest('a, button')) { const a = sheetEl.querySelector('.go a'); if (a) a.click(); return; }
    if (e.code === 'Slash' && !e.shiftKey) { e.preventDefault(); openPalette(); return; }
    if (ITEMS[e.code] && !MODS.has(e.key) && !e.shiftKey) open(e.code);
  });
  addEventListener('keyup', (e) => { if (e.key === 'Meta') releaseAll(); else setDown(e.code, false); });
  addEventListener('blur', releaseAll);
  document.addEventListener('visibilitychange', releaseAll);

  /* ---- pointer ---- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(e) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    applyCamera(); ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(capMeshes, false)[0];
    return hit ? keys.get(hit.object.userData.code) : null;
  }
  function hideTip() { tip.classList.remove('on'); }
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { drift.tx = (e.clientX / W) * 2 - 1; drift.ty = (e.clientY / H) * 2 - 1; } });
  renderer.domElement.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || fingers.size) return;
    const k = pick(e), code = k && (k.lit || (k.code === 'Escape' && openCode)) ? k.code : null;
    renderer.domElement.style.cursor = code ? 'pointer' : '';
    if (code !== hoverCode) { hoverCode = code; dirty = 3; }
    if (k && k.lit && k.code !== openCode) {
      const p = v3.set(k.x, k.base + k.h + 0.35, k.z - 0.45).project(camera);
      tip.innerHTML = `<b>${k.item ? nameOf(k.item) : LIST_KEY.title}</b>${k.item?.note ? `<span>${k.item.note}</span>` : ''}`;
      tip.style.left = (p.x * 0.5 + 0.5) * W + 'px'; tip.style.top = (-p.y * 0.5 + 0.5) * H - 6 + 'px'; tip.classList.add('on');
    } else hideTip();
  });
  renderer.domElement.addEventListener('pointerleave', () => { hoverCode = null; hideTip(); dirty = 3; });
  let pressed = null, moved = false, grab = null;
  const fingers = new Map();
  const canLook = () => !openCode && !leaving && !paletteOpen();
  const drop = () => { if (pressed) { const k = pressed; pressed = null; k.down = false; dirty = 3; } };
  // Where the hand is: the middle of the fingers, and how far apart they are.
  function hand() { const [a, b] = [...fingers.values()]; return b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) } : { ...a, d: 0 }; }
  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); grab = hand();
    if (fingers.size > 1) { moved = true; drop(); return; }
    moved = false; pressed = pick(e); if (pressed) { pressed.down = true; dirty = 3; thock(); }
  });
  addEventListener('pointermove', (e) => {
    if (!fingers.has(e.pointerId)) return;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const now = hand();
    if (!moved && Math.hypot(now.x - grab.x, now.y - grab.y) < 7) return;
    if (!moved) { moved = true; drop(); hideTip(); }
    if (!canLook()) return;
    if (now.d && grab.d) zoomAt(grab.x, grab.y, lookT.z * now.d / grab.d);
    panBy(grab.x - now.x, grab.y - now.y);
    grab = now; renderer.domElement.style.cursor = 'grabbing';
  });
  const release = (e) => {
    if (!fingers.delete(e.pointerId)) return;
    if (fingers.size) grab = hand(); else renderer.domElement.style.cursor = '';
    if (pressed) { const k = pressed; pressed = null; setTimeout(() => { k.down = false; dirty = 3; }, 90); }
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  // Trackpads: a pinch arrives as a wheel event with ctrlKey, a two-finger scroll as a plain one.
  addEventListener('wheel', (e) => {
    if (!canLook()) return;
    e.preventDefault(); hideTip();
    const unit = e.deltaMode === 1 ? 16 : 1;
    if (e.ctrlKey || e.metaKey) zoomAt(e.clientX, e.clientY, lookT.z * Math.exp(-THREE.MathUtils.clamp(e.deltaY * unit, -50, 50) * 0.01));
    else panBy(e.deltaX * unit, e.deltaY * unit);
  }, { passive: false });
  // Safari on a Mac sends its own pinch events instead. Touch screens are handled by the pointers above.
  let pinchFrom = 1;
  for (const type of ['gesturestart', 'gesturechange']) addEventListener(type, (/** @type {any} */ e) => {
    if (!canLook()) return;
    e.preventDefault(); if (fingers.size) return;
    if (type === 'gesturestart') pinchFrom = lookT.z; else zoomAt(e.clientX, e.clientY, pinchFrom * e.scale);
  }, { passive: false });
  renderer.domElement.addEventListener('click', (e) => {
    if (moved) return;
    const k = pick(e);
    if (!k) { if (openCode) close(); return; }
    if (k.item) open(k.code);
    else if (k.code === LIST_KEY.code) openPalette();
    else if (k.code === 'Escape') close();
  });

  /* ---- palette ---- */
  const pal = $('#palette'), q = $('#q'), results = $('#results');
  const more = JSON.parse($('#kb').dataset.pages).map((p) => ({ title: p.title, href: p.href, kind: 'Page' }));
  const entries = [...ORDER.map((code) => ({ code, ...ITEMS[code] })), ...more];
  let sel = 0, shown = [];
  const paletteOpen = () => pal.classList.contains('on');
  function renderPalette() {
    const s = q.value.trim().toLowerCase();
    shown = entries.filter((it) => !s || `${it.title} ${it.kind} ${GROUP_NAME[it.g] || ''}`.toLowerCase().includes(s));
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    results.innerHTML = shown.length ? shown.map((it, i) => `<li role="option" id="r${i}" data-i="${i}" aria-selected="${i === sel}">${it.k ? `<kbd>${it.k}</kbd>` : '<span class="nokey"></span>'}<span>${nameOf(it)}</span><small>${it.g === 'time' ? it.when : it.kind}</small></li>`).join('')
      : '<li class="empty">Nothing matches.</li>';
    q.setAttribute('aria-activedescendant', shown.length ? 'r' + sel : '');
    const now = results.querySelector('[aria-selected="true"]'); if (now) now.scrollIntoView({ block: 'nearest' });
  }
  function choose(it) { if (it.code) open(it.code); else location.assign(it.href); }
  function openPalette() { if (paletteOpen()) return; pal.classList.add('on'); q.value = ''; sel = 0; renderPalette(); hideTip(); q.focus(); }
  function closePalette(refocus = true) { if (!paletteOpen()) return; pal.classList.remove('on'); q.blur(); if (refocus && openCode) sheetEl.focus({ preventScroll: true }); }
  function togglePalette() { paletteOpen() ? closePalette() : openPalette(); }
  q.addEventListener('input', () => { sel = 0; renderPalette(); });
  q.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') { e.preventDefault(); closePalette(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, shown.length - 1); renderPalette(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); renderPalette(); }
    else if (e.key === 'Enter' && shown[sel]) { e.preventDefault(); choose(shown[sel]); }
  });
  results.addEventListener('click', (e) => { const li = e.target.closest('li[data-i]'); if (li) choose(shown[li.dataset.i]); });
  pal.addEventListener('pointerdown', (e) => { if (e.target === pal) closePalette(); });
  $('#openPalette').addEventListener('click', openPalette);

  /* ---- layout + loop ---- */
  let resizes = 0;
  function resize() {
    if (board && W === innerWidth && H === innerHeight) return;
    resizes++; W = innerWidth; H = innerHeight;
    const wantPhone = W < 720 && H > W;
    if (wantPhone !== phone || !board) { phone = wantPhone; buildBoard(); }
    renderer.setSize(W, H, false);
    wide = computeWide(); computeArea(); fullView(); Object.assign(look, lookT);
    if (openCode && keys.get(openCode)) { const c = openCode; openCode = null; const rm = reduced.matches; flyTo(wide, 0); open(c); visits.pop(); if (!rm) { /* re-run the reveal for the new size */ } }
    else flyTo(wide, 0);
    dirty = 3;
  }
  addEventListener('resize', resize);
  resize();
  if (!reduced.matches) [...keys.values()].filter((k) => k.lit).forEach((k, i) => setTimeout(() => { if (!openCode) k.press.v = 7; }, 700 + i * 70));   // a small roll call of the lit keys

  function spring(s, target, k, c, dt) { s.v += (k * (target - s.x) - c * s.v) * dt; s.x += s.v * dt; return Math.abs(target - s.x) > 0.0008 || Math.abs(s.v) > 0.004; }
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.25, (now - last) / 1000), sub = Math.max(2, Math.ceil(dt / 0.008)); last = now;   // springs are sub-stepped, so slow frames still run in real time
    let active = dirty > 0; if (dirty > 0) dirty--;
    const rm = reduced.matches, time = now / 1000;
    animTime += dt; if (tasks.length) { const due = tasks.filter((t) => t.at <= animTime); tasks = tasks.filter((t) => t.at > animTime); due.forEach((t) => t.fn()); active = true; }
    if (tween) {
      tween.t = Math.min(1, tween.t + dt / tween.dur); const e = ease(tween.t), f = tween.from, t = tween.to;
      cur.pos.lerpVectors(f.pos, t.pos, e); cur.pos.y += Math.sin(Math.PI * e) * tween.arc;
      cur.tgt.lerpVectors(f.tgt, t.tgt, e); cur.ox = f.ox + (t.ox - f.ox) * e; cur.oy = f.oy + (t.oy - f.oy) * e; cur.fov = f.fov + (t.fov - f.fov) * e;
      if (tween.t >= 1) tween = null; active = true;
    }
    if (look.x !== lookT.x || look.y !== lookT.y || look.z !== lookT.z) {
      const near = Math.abs(look.x - lookT.x) + Math.abs(look.y - lookT.y) < 0.2 && Math.abs(look.z - lookT.z) < 0.001;
      const f = rm || near ? 1 : 1 - Math.exp(-dt * (fingers.size ? 40 : 14));
      for (const a of ['x', 'y', 'z']) look[a] = f === 1 ? lookT[a] : look[a] + (lookT[a] - look[a]) * f;
      active = true;
    }
    // slight camera drift with the pointer, wide view only
    const dGoal = openCode || rm || isTouch || zoomed() ? 0 : 1; if (Math.abs(dGoal - driftAmt) > 0.002) { driftAmt += (dGoal - driftAmt) * Math.min(1, dt * 5); active = true; }
    if (!rm && (Math.abs(drift.tx - drift.x) > 0.002 || Math.abs(drift.ty - drift.y) > 0.002)) { drift.x += (drift.tx - drift.x) * Math.min(1, dt * 3); drift.y += (drift.ty - drift.y) * Math.min(1, dt * 3); if (driftAmt > 0.01) active = true; }
    if (rm) { if (sheetS.x !== sheetT) { sheetS.x = sheetT; active = true; } } else for (let i = 0; i < sub; i++) if (spring(sheetS, sheetT, 90, 19, dt / sub)) active = true;
    const s = Math.max(0, Math.min(1, sheetS.x)); sheetPivot.scale.x = Math.max(0.0001, s); sheetMat.opacity = 0.93 * Math.min(1, s * 1.6); if (s < 0.004 && !sheetT) sheetPivot.visible = false;
    for (const k of keys.values()) {
      const pT = k.down ? 1 : 0, sT = animTime >= k.sinkAt ? k.sinkT : k.sink.x > 0.5 ? 1 : 0;
      let a = false;
      if (rm) { a = k.press.x !== pT || k.lift.x !== k.liftT || k.sink.x !== k.sinkT; k.press.x = pT; k.lift.x = k.liftT; k.sink.x = k.sinkT; }
      else for (let i = 0; i < sub; i++) { a = spring(k.press, pT, 1100, 36, dt / sub) | spring(k.lift, k.liftT, 130, 13, dt / sub) | spring(k.sink, sT, 150, 22, dt / sub) | a; }
      if (animTime < k.sinkAt && k.sinkT !== sT) a = true;
      const hT = hoverCode === k.code && !openCode ? 1 : 0; if (Math.abs(hT - k.hover) > 0.01) { k.hover += (hT - k.hover) * Math.min(1, dt * 18); a = true; }
      const lf = k.lift.x, sk = Math.max(0, Math.min(1.05, k.sink.x)), bob = lf > 0.5 && !rm ? Math.sin(time * 1.5) * 0.035 * lf : 0;
      if (lf > 0.5 && !rm) a = true;
      const up = (k.base + (k.lit ? LIT_RAISE : 0)) * (1 - sk) + (SINK_TOP - k.h) * sk;
      k.g.position.set(k.x, up - k.press.x * 0.19 + k.hover * 0.07 + lf * 1.25 + bob, k.z - lf * 0.45);
      k.g.rotation.x = (k.lit ? LIT_TILT * (1 - sk) * (1 - Math.min(1, lf)) : 0) + lf * 0.6; k.g.rotation.z = lf * -0.08;
      if (k.legMat) k.legMat.opacity = 1 - Math.min(1, sk);
      active = active || !!a;
    }
    if (!active) return;
    applyCamera(); renderer.render(scene, camera);
    if (openCode && sheetRect && sheetEl.classList.contains('on')) placeSheet();
  }
  requestAnimationFrame(frame);

  const listFromHash = () => { if (location.hash === '#pages') openPalette(); };
  addEventListener('hashchange', listFromHash); listFromHash();
  if (import.meta.env.DEV) window.__kb = { open, close, keys, look, area: () => area, cam: cur, get openCode() { return openCode; }, get busy() { return !!tween; }, screenOf };
}
