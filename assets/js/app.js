/* AEM-25 互動爆炸圖
 * 模型是示意比例：各層厚度、流道和零件大小都為了看清楚調整過，不是設計尺寸。
 * z 為堆疊軸（陰極側朝 +z）。依賴：index.html 的 importmap（three、three/addons）、content.js（零件文字）。 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PARTS, UI } from './content.js?v=20261228a';

const $ = id => document.getElementById(id);
const ZK = /Mac|iPhone|iPad/.test((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '') ? '⌘' : 'Ctrl';
const keyNames = root => root.querySelectorAll('.zk').forEach(k => { k.textContent = ZK; });
const doc = document.documentElement;
const lang = () => (doc.lang === 'en' ? 'en' : 'zh');
const tr = o => (o == null ? '' : typeof o === 'string' ? o : (o[lang()] ?? o.zh));
const ui = () => UI[lang()];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isDark = () => {
  const t = doc.dataset.theme;
  if (t === 'dark') return true; if (t === 'light') return false;
  return matchMedia('(prefers-color-scheme: dark)').matches;
};
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const ease = k => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

const vp = $('viewport'), canvas = $('gl');
let renderer = null;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { renderer = null; }
if (!renderer) document.body.classList.add('no-gl');
else init();

function init(){
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  /* ═══ 示意幾何 ═══
   * 這些數字只決定畫面比例（端板邊長 = 100 個模型單位），不能拿來量測或加工。場景單位 = 模型單位 × S。 */
  const GEO = {
    ep: 100, ep_t: 20, ep_r: 9, fp: 70, fp_t: 11.5, ins_t: 1,
    gasket: 1, mem: .4, mea: 57, active: 42,
    win_a: 43, win_c: 45, ptl_a: 42, ptl_c: 44,
    /* 極耳在上緣一端，兩片相同；陰極板轉 180° 裝上後，兩支極耳一左一右 */
    tab: { x0: -31, x1: -9, top: 65.5, r: 2, t: 4.5 },
    lug: [-25.5, 57.5, 2.9], sense: [-13.5, 57.5, 1.7],
    port_y: 19, tc_y: -8,
    pin: { r: 1.8, len: 8, at: 31.5, bore: 1.9, shim: 2.1 },
    base: [140, 96, 12], bolt: 42.5,
  };
  /* 拉桿：四角加四邊中點，上方中間那支從兩支極耳之間穿過 */
  const BOLTS = [];
  for (const j of [-1, 0, 1]) for (const i of [-1, 0, 1]) if (i || j) BOLTS.push([i * GEO.bolt, j * GEO.bolt]);
  const MEAZ = 2 * GEO.gasket + GEO.mem, T1 = GEO.fp_t, T2 = T1 + GEO.ins_t, T3 = T2 + GEO.ep_t;
  const Z = {
    fp_a: [-T1, 0], ins_a: [-T2, -T1], ep_a: [-T3, -T2],
    fp_c: [MEAZ, MEAZ + T1], ins_c: [MEAZ + T1, MEAZ + T2], ep_c: [MEAZ + T2, MEAZ + T3],
  };
  const S = 1.5 / GEO.ep, su = v => v * S;

  const PAL = {
    light: { blue:0x1C39A0, nickel:0xBDB6A6, peek:0xC9B183, ptfe:0xF2F1EC, felt:0x6C6862, mem:0xD9C27C,
             steel:0xB2B9C2, tube:0xE8EBF0, nut:0xC2A877, base:0xC9B183, hi:0x3355CC },
    dark:  { blue:0x1B3AA4, nickel:0xC9C2B2, peek:0xC9AE7C, ptfe:0xE6E4DE, felt:0x77726A, mem:0xD8C07A,
             steel:0xB4BCC5, tube:0xD6DCE4, nut:0xC4A773, base:0xC9AE7C, hi:0x6E8DF5 },
  };
  const BASE_MAT = {
    blue:   { metalness: .30, roughness: .40 }, nickel: { metalness: .85, roughness: .30 },
    peek:   { metalness: .02, roughness: .58 }, ptfe:   { metalness: .00, roughness: .70 },
    felt:   { metalness: .35, roughness: .92 }, mem:    { metalness: .05, roughness: .20, opacity: .8 },
    steel:  { metalness: .82, roughness: .28 }, tube:   { metalness: .02, roughness: .35, opacity: .72 },
    nut:    { metalness: .02, roughness: .55 }, base:   { metalness: .02, roughness: .62 },
  };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, .05, 100);
  const world = new THREE.Group(); scene.add(world);

  const hemi = new THREE.HemisphereLight(0xffffff, 0xaeb6c4, .5);
  const key = new THREE.DirectionalLight(0xffffff, 2.0); key.position.set(3.4, 4.8, 5.4);
  const fill = new THREE.DirectionalLight(0xdde3ee, .7); fill.position.set(-4.6, 1.4, 2.2);
  const rim = new THREE.DirectionalLight(0xffffff, .85); rim.position.set(-1.2, 2.2, -5);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { near: 1, far: 18, left: -3.2, right: 3.2, top: 3.2, bottom: -3.2 });
  key.shadow.camera.updateProjectionMatrix(); key.shadow.bias = -.0012; key.shadow.normalBias = .02; key.shadow.radius = 2;
  scene.add(hemi, key, fill, rim);

  function buildEnv(){
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const g = c.getContext('2d'), dark = isDark(), lg = g.createLinearGradient(0, 0, 0, 256);
    if (dark){ lg.addColorStop(0,'#77839a'); lg.addColorStop(.45,'#2b323f'); lg.addColorStop(1,'#0a0d12'); }
    else     { lg.addColorStop(0,'#ffffff'); lg.addColorStop(.42,'#dee3ee'); lg.addColorStop(1,'#7c8492'); }
    g.fillStyle = lg; g.fillRect(0, 0, 512, 256);
    [[120,50,92],[356,70,124]].forEach(([x,y,r]) => {
      const rg = g.createRadialGradient(x,y,2,x,y,r);
      rg.addColorStop(0,'rgba(255,255,255,'+(dark?.62:.95)+')'); rg.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle = rg; g.beginPath(); g.arc(x,y,r,0,6.283); g.fill();
    });
    const t = new THREE.CanvasTexture(c);
    t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
    const pm = new THREE.PMREMGenerator(renderer), env = pm.fromEquirectangular(t).texture;
    pm.dispose(); t.dispose(); return env;
  }

  /* ── 幾何工具（輸入模型單位） ── */
  function rrect(w, h, r){
    const x = w/2, y = h/2, s = new THREE.Shape();
    s.moveTo(-x+r,-y); s.lineTo(x-r,-y); s.quadraticCurveTo(x,-y,x,-y+r);
    s.lineTo(x,y-r); s.quadraticCurveTo(x,y,x-r,y); s.lineTo(-x+r,y); s.quadraticCurveTo(-x,y,-x,y-r);
    s.lineTo(-x,-y+r); s.quadraticCurveTo(-x,-y,-x+r,-y); return s;
  }
  const hole = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, Math.PI*2, true); return p; };
  function extrude(shape, depth, bevel){
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: !!bevel, bevelThickness: .5,
      bevelSize: .5, bevelSegments: 2, curveSegments: 8 });
    g.translate(0, 0, -depth/2); g.scale(S, S, S); return g;
  }
  const CYL = new THREE.CylinderGeometry(1, 1, 1, 24, 1), HEX = new THREE.CylinderGeometry(1, 1, 1, 6, 1);

  /* ── 零件登錄：每個零件有自己的材質副本，才能單獨淡出與高亮 ── */
  const P = {}, pickables = [];
  PARTS.forEach((d, i) => { P[d.id] = { id: d.id, idx: i, d, group: new THREE.Group(), cache: {}, mats: [], op: 1, opT: 1, hl: 0, hlT: 0, dirty: true }; });
  function matOf(p, name){
    if (!p.cache[name]){
      const m = new THREE.MeshStandardMaterial(Object.assign({ transparent: true }, BASE_MAT[name]));
      m.userData = { pal: name, op0: BASE_MAT[name].opacity ?? 1 };
      p.cache[name] = m; p.mats.push(m);
    }
    return p.cache[name];
  }
  function add(p, mesh, parent){
    mesh.userData.pid = p.id; mesh.castShadow = mesh.receiveShadow = true;
    (parent || p.group).add(mesh); pickables.push(mesh); return mesh;
  }
  const rodZ = (p, geo, name, r, len, x, y, z, parent) => {
    const m = new THREE.Mesh(geo, matOf(p, name)); m.scale.set(su(r), su(len), su(r)); m.rotation.x = Math.PI/2;
    m.position.set(su(x), su(y), su(z)); return add(p, m, parent);
  };
  /* 軸線在 XY 平面、方向 (dx, dy) 的圓柱（CylinderGeometry 的軸是 +Y） */
  const rodXY = (p, geo, name, r, len, x, y, z, dx, dy) => {
    const m = new THREE.Mesh(geo, matOf(p, name)); m.scale.set(su(r), su(len), su(r)); m.rotation.z = Math.atan2(-dx, dy);
    m.position.set(su(x), su(y), su(z)); return add(p, m);
  };
  const decal = (p, tex, size, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(su(size), su(size)),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    m.material.userData = { op0: 1 }; p.mats.push(m.material);
    m.position.z = su(z); m.userData.pid = p.id; p.group.add(m); return m;
  };

  /* ── 貼圖 ── */
  const faceCv = document.createElement('canvas'); faceCv.width = faceCv.height = 1024;
  const faceTex = new THREE.CanvasTexture(faceCv);
  /* 兩片流道板的流道互為鏡像，各用一張貼圖：A = 陽極，C = 陰極 */
  const chCv = { A: document.createElement('canvas'), C: document.createElement('canvas') };
  const chTex = {};
  for (const h of ['A', 'C']){ chCv[h].width = chCv[h].height = 1024; chTex[h] = new THREE.CanvasTexture(chCv[h]); }
  [faceTex, chTex.A, chTex.C].forEach(t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; });
  /* 流道是示意圖，只表達走向：下方進，蛇形往上，對角的上方出。條數和寬度不是設計值。
     m = +1 陽極、−1 陰極（鏡像）；座標為零件自身座標 */
  const chRects = (m) => {
    const r = [], np = 3, npass = 5, n = np * npass, Pt = 2.8, w = .8, y0 = -Pt * (n - 1) / 2, hs = GEO.active / 2, xs = hs - 1.8;
    for (let k = 0; k < n; k++) r.push([-xs, y0 + Pt*k - w, xs, y0 + Pt*k + w]);
    const bun = []; for (let j = 0; j < npass; j++) bun.push([y0 + Pt*np*j, y0 + Pt*(np*j + np - 1)]);
    const hdr = (side, lo, hi, d) => side < 0 ? [-hs, lo, -hs + d, hi] : [hs - d, lo, hs, hi];
    r.push(hdr(-m, bun[0][0] - w, bun[0][1] + w, 3.6));                                    // 入口集流槽
    for (let j = 0; j < npass - 1; j++) r.push(hdr(m * (j % 2 === 0 ? 1 : -1), bun[j][0] - w, bun[j+1][1] + w, 1.8));
    r.push(hdr(m * (npass % 2 ? 1 : -1), bun[npass-1][0] - w, bun[npass-1][1] + w, 3.6));  // 出口集流槽
    return r;
  };
  const CH = { A: chRects(1), C: chRects(-1) };
  function drawDecals(){
    const dark = isDark();
    let g = faceCv.getContext('2d'); g.clearRect(0, 0, 1024, 1024);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(226,232,255,.88)'; g.font = '700 150px Archivo, "Noto Sans TC", sans-serif';
    if ('letterSpacing' in g) g.letterSpacing = '22px';
    g.fillText('NCUT', 512, 470);
    if ('letterSpacing' in g) g.letterSpacing = '6px';
    g.fillStyle = 'rgba(226,232,255,.62)'; g.font = '500 34px "IBM Plex Mono", monospace';
    g.fillText('AEM-25 · REV D · CATHODE', 512, 590);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    faceTex.needsUpdate = true;
    const F = GEO.fp, k = 1024 / F, px = v => (v + F / 2) * k, py = v => (F / 2 - v) * k, A = GEO.active;
    for (const h of ['A', 'C']){
      g = chCv[h].getContext('2d'); g.clearRect(0, 0, 1024, 1024);
      g.fillStyle = dark ? 'rgba(10,12,16,.62)' : 'rgba(40,36,30,.5)';
      g.beginPath();
      for (const [x0, y0, x1, y1] of CH[h]) g.rect(px(x0), py(y1), (x1 - x0) * k, (y1 - y0) * k);
      for (const sx of [-1, 1]) for (const sy of [-1, 1]){                       // 四角的定位銷孔
        const cx = px(sx * GEO.pin.at), cy = py(sy * GEO.pin.at), cr = GEO.pin.bore * k;
        g.moveTo(cx + cr, cy); g.arc(cx, cy, cr, 0, Math.PI * 2);
      }
      g.fill();
      g.setLineDash([10, 8]); g.lineWidth = 3; g.strokeStyle = 'rgba(14,143,114,.75)';
      g.strokeRect(px(-A / 2), py(A / 2), A * k, A * k); g.setLineDash([]);
      chTex[h].needsUpdate = true;
    }
  }

  /* ── 建模 ── */
  const anchor = (p, x, y, z, parent) => { const o = new THREE.Object3D(); o.position.set(su(x), su(y), su(z)); (parent || p.group).add(o); p.anchor = o; };
  const plate = (id, z) => { const p = P[id]; p.base = (z[0] + z[1]) / 2; p.group.position.z = su(p.base); world.add(p.group); return p; };

  for (const id of ['ep_c', 'ep_a']){
    const p = plate(id, Z[id]);
    const sh = rrect(GEO.ep, GEO.ep, GEO.ep_r); BOLTS.forEach(([x,y]) => sh.holes.push(hole(x, y, 3)));
    add(p, new THREE.Mesh(extrude(sh, GEO.ep_t - 1, true), matOf(p, 'blue')));
    if (id === 'ep_c') decal(p, faceTex, 94, GEO.ep_t/2 + .8);
    anchor(p, id === 'ep_c' ? -34.5 : 34.5, 56.5, 0);
  }
  for (const id of ['ins_c', 'ins_a']){
    const p = plate(id, Z[id]);
    const sh = rrect(GEO.ep - .4, GEO.ep - .4, GEO.ep_r); BOLTS.forEach(([x,y]) => sh.holes.push(hole(x, y, 3.2)));
    add(p, new THREE.Mesh(extrude(sh, GEO.ins_t), matOf(p, 'peek')));
    anchor(p, id === 'ins_c' ? -34.5 : 34.5, 56.5, 0);
  }
  /* 極耳輪廓（零件自身座標，兩片相同），上方兩角倒圓 */
  function tabShape(){
    const T = GEO.tab, s = new THREE.Shape(), y0 = GEO.fp / 2 - 1;      // 伸進板身一點，避免接縫
    s.moveTo(T.x0, y0); s.lineTo(T.x1, y0);
    s.lineTo(T.x1, T.top - T.r); s.quadraticCurveTo(T.x1, T.top, T.x1 - T.r, T.top);
    s.lineTo(T.x0 + T.r, T.top); s.quadraticCurveTo(T.x0, T.top, T.x0, T.top - T.r);
    s.lineTo(T.x0, y0);
    s.holes.push(hole(...GEO.lug), hole(...GEO.sense));
    return s;
  }
  function buildFlow(p, m){                                              // m = +1 陽極、−1 陰極
    add(p, new THREE.Mesh(extrude(rrect(GEO.fp, GEO.fp, 1), GEO.fp_t), matOf(p, 'nickel')));
    add(p, new THREE.Mesh(extrude(tabShape(), GEO.tab.t), matOf(p, 'nickel')));
    decal(p, m > 0 ? chTex.A : chTex.C, GEO.fp, GEO.fp_t/2 + .06);
    for (const [side, ys] of [[-m, -1], [m, 1]]){                       // 入口（下）、出口（上），從側面直出
      const fx = side * GEO.fp / 2, fy = ys * GEO.port_y;
      rodXY(p, CYL, 'nut', 4.2, 11, fx + side * 5.5, fy, 0, side, 0);                // 接頭螺帽
      rodXY(p, CYL, 'tube', 1.5, 42, fx + side * 32, fy, 0, side, 0);                 // 軟管
    }
    rodXY(p, CYL, 'steel', 1.5, 31, m * (GEO.fp / 2 + 15.5), GEO.tc_y, 0, m, 0);        // 板身熱偶
    anchor(p, (GEO.tab.x0 + GEO.tab.x1) / 2, GEO.tab.top + 5.5, 0);     // 圖釘放在自己的極耳上方
  }
  const fpa = plate('fp_a', Z.fp_a); buildFlow(fpa, 1);
  const fpc = plate('fp_c', Z.fp_c); buildFlow(fpc, -1); fpc.group.rotation.y = Math.PI;
  /* 定位銷先裝在陽極板，所以拆開時跟著陽極板走 */
  for (const s of [1, -1]) rodZ(fpa, CYL, 'peek', GEO.pin.r, GEO.pin.len, s * GEO.pin.at, s * GEO.pin.at, MEAZ / 2 - fpa.base);

  /* MEA 夾層：拆開時再加厚一點，才看得見 */
  const windowed = (w) => () => {
    const s = rrect(GEO.fp - .6, GEO.fp - .6, 1); s.holes.push(new THREE.Path(rrect(w, w, .5).getPoints(8)));
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) s.holes.push(hole(sx * GEO.pin.at, sy * GEO.pin.at, GEO.pin.shim));
    return s;
  };
  const MEA = [
    { id: 'gk_c', mat: 'ptfe', z: [MEAZ - GEO.gasket, MEAZ], vis: 1.4, j:  2, shape: windowed(GEO.win_c), a: [-31, 42] },
    { id: 'pt_c', mat: 'felt', z: [MEAZ - GEO.gasket, MEAZ], vis: 1.7, j:  1, shape: () => rrect(GEO.ptl_c, GEO.ptl_c, .4), a: [-11, 18] },
    { id: 'mem',  mat: 'mem',  z: [GEO.gasket, GEO.gasket + GEO.mem], vis: .8, j: 0, shape: () => rrect(GEO.mea, GEO.mea, .6), a: [-18, 36] },
    { id: 'pt_a', mat: 'felt', z: [0, GEO.gasket], vis: 1.7, j: -1, shape: () => rrect(GEO.ptl_a, GEO.ptl_a, .4), a: [11, 18] },
    { id: 'gk_a', mat: 'ptfe', z: [0, GEO.gasket], vis: 1.4, j: -2, shape: windowed(GEO.win_a), a: [31, 42] },
  ];
  for (const L of MEA){
    const p = P[L.id]; Object.assign(p, { base: (L.z[0] + L.z[1]) / 2, real: L.z[1] - L.z[0], vis: L.vis, j: L.j });
    p.mesh = add(p, new THREE.Mesh(extrude(L.shape(), 1), matOf(p, L.mat)));
    world.add(p.group); anchor(p, L.a[0], L.a[1], 0);
  }

  /* 夾持組：螺栓頭跟著陽極端板，碟簧與螺帽跟著陰極端板 */
  const B = P.bolts; world.add(B.group);
  const heads = new THREE.Group(), nuts = new THREE.Group(); B.group.add(heads, nuts);
  const disc = (() => {
    const pts = [[5.6, 0], [5.6, .7], [2.9, 1.1], [2.9, .4], [5.6, 0]].map(([r, y]) => new THREE.Vector2(r, y));
    const g = new THREE.LatheGeometry(pts, 36); g.scale(S, S, S); g.rotateX(Math.PI/2); return g;
  })();
  /* 螺栓頭側（外→內）：螺栓頭｜鋼墊圈｜PEEK 墊圈｜陽極端板
     螺帽側（內→外）：陰極端板｜PEEK 墊圈｜鋼墊圈｜碟簧｜螺帽；兩片絕緣片之間套 PTFE 套管 */
  const zH = Z.ep_a[0], zN = Z.ep_c[1], sleeveZ = (Z.ins_a[1] + Z.ins_c[0]) / 2, sleeveL = Z.ins_c[0] - Z.ins_a[1] - .4;
  const rodA = zH - 3, rodB = zN + 14;
  for (const [x, y] of BOLTS){
    rodZ(B, CYL, 'steel', 2.6, rodB - rodA, x, y, (rodA + rodB) / 2, heads);
    rodZ(B, CYL, 'peek', 5.3, 1.5, x, y, zH - .75, heads);
    rodZ(B, CYL, 'steel', 5.3, 1.5, x, y, zH - 2.25, heads);
    rodZ(B, CYL, 'steel', 4.6, 5.5, x, y, zH - 5.75, heads);
    rodZ(B, CYL, 'ptfe', 3.5, sleeveL, x, y, sleeveZ, heads);
    rodZ(B, CYL, 'peek', 5.3, 1.5, x, y, zN + .75, nuts);
    rodZ(B, CYL, 'steel', 5.3, 1.5, x, y, zN + 2.25, nuts);
    for (let k = 0; k < 2; k++){
      const d = new THREE.Mesh(disc, matOf(B, 'steel')); d.position.set(su(x), su(y), su(zN + 3 + k * .8)); add(B, d, nuts);
    }
    rodZ(B, HEX, 'steel', 5.2, 5.5, x, y, zN + 7.9, nuts);
  }
  anchor(B, GEO.bolt, -GEO.bolt, zN + 8.5, nuts);

  const baseY = -GEO.ep/2 - GEO.base[2]/2, BS = P.base; world.add(BS.group);
  { const m = add(BS, new THREE.Mesh(extrude(rrect(GEO.base[0], GEO.base[1], 6), GEO.base[2]), matOf(BS, 'base')));
    m.rotation.x = -Math.PI/2; m.position.set(0, su(baseY), su(.3)); m.castShadow = false; }
  anchor(BS, 65, baseY + 2, 44);

  const shTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), rg = g.createRadialGradient(64,64,4,64,64,62);
    rg.addColorStop(0,'rgba(0,0,0,.55)'); rg.addColorStop(.6,'rgba(0,0,0,.18)'); rg.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0,0,128,128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.4),
    new THREE.MeshBasicMaterial({ color: 0x000000, map: shTex, transparent: true, depthWrite: false, opacity: .3 }));
  shadow.rotation.x = -Math.PI/2; shadow.position.set(0, su(-GEO.ep/2 - GEO.base[2] - .3), 0); world.add(shadow);

  /* ═══ 爆炸量 E（0 組立 → 1 全拆） ═══ */
  let E = 0;
  const SIDE = { ep_c: [1, 2], ins_c: [1, 1], fp_c: [1, 0], fp_a: [-1, 0], ins_a: [-1, 1], ep_a: [-1, 2] };
  function applyExplode(){
    const open = sm(0, .45, E), all = sm(.3, 1, E);
    const off = id => { const [sg, k] = SIDE[id]; return sg * (open * 31 + all * k * 27); };
    for (const id in SIDE){ const p = P[id]; p.group.position.z = su(p.base + off(id)); }
    for (const L of MEA){
      const p = P[L.id]; p.mesh.scale.z = p.real + (p.vis - p.real) * open;
      p.group.position.z = su(p.base + p.j * 9 * open);
    }
    heads.position.z = su(off('ep_a'));
    nuts.position.z = su(off('ep_c') + all * 14.5);
    BS.group.position.y = su(-9 * all);
  }

  /* ═══ 色彩 ═══ */
  function paint(){
    const pal = isDark() ? PAL.dark : PAL.light;
    for (const id in P) for (const m of P[id].mats){
      if (m.userData.pal){
        const c0 = m.userData.c0 = new THREE.Color(pal[m.userData.pal]); m.userData.c1 = new THREE.Color(pal.hi);
        m.userData.tw = sm(.5, .85, .2126 * c0.r + .7152 * c0.g + .0722 * c0.b);   // 線性亮度：只有白色系（PTFE、管）會偏色
        m.color.copy(c0); m.emissive.setHex(pal.hi);
      }
    }
    if (scene.environment) scene.environment.dispose();
    scene.environment = buildEnv();
    for (const id in P) for (const m of P[id].mats) if (m.isMeshStandardMaterial){ m.envMapIntensity = isDark() ? .95 : 1; m.needsUpdate = true; }
    shadow.material.opacity = isDark() ? .36 : .26;
    for (const id in P) P[id].dirty = true;
    drawDecals(); needs = true;
  }

  /* ═══ 相機 ═══ */
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: .08, enablePan: false, rotateSpeed: .7,
    zoomSpeed: .8, minDistance: 2.2, maxDistance: 16, minPolarAngle: .15, maxPolarAngle: Math.PI - .25 });
  const T0 = new THREE.Vector3(0, .06, 0), DIR = new THREE.Vector3(.82, .34, .56).normalize();
  controls.target.copy(T0);
  const fitDist = () => {
    const v = THREE.MathUtils.degToRad(camera.fov), h = 2 * Math.atan(Math.tan(v / 2) * camera.aspect);
    return (camera.aspect < 1 ? 2.05 : 2.25) / Math.sin(Math.min(v, h) / 2);
  };
  let userMoved = false, camTw = null;
  const homePos = () => T0.clone().addScaledVector(DIR, fitDist());
  camera.position.copy(homePos());
  controls.addEventListener('start', () => { userMoved = true; camTw = null; hideHint(); });

  /* 滾輪留給頁面捲動：按住 Ctrl（Mac 為 ⌘）才縮放。觸控板雙指會帶 ctrlKey，照常縮放 */
  const wheelHint = $('wheelhint');
  let wheelT = 0;
  vp.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey) return;
    e.stopPropagation();
    if (!wheelHint) return;
    wheelHint.classList.add('on'); clearTimeout(wheelT);
    wheelT = setTimeout(() => wheelHint.classList.remove('on'), 1400);
  }, { capture: true, passive: true });

  const sph = new THREE.Spherical(), off3 = new THREE.Vector3();
  function orbitBy(dTheta, dPhi, kR){
    off3.copy(camera.position).sub(controls.target); sph.setFromVector3(off3);
    sph.theta += dTheta; sph.phi = THREE.MathUtils.clamp(sph.phi + dPhi, controls.minPolarAngle, controls.maxPolarAngle);
    sph.radius = THREE.MathUtils.clamp(sph.radius * kR, controls.minDistance, controls.maxDistance);
    off3.setFromSpherical(sph); camera.position.copy(controls.target).add(off3); userMoved = true; needs = true;
  }
  function resetView(){
    userMoved = false;
    camTw = { t0: performance.now(), d: reduce ? 1 : 700, p0: camera.position.clone(), p1: homePos(), q0: controls.target.clone(), q1: T0.clone() };
  }

  /* ═══ 選取、高亮、淡出 ═══ */
  let sel = null, hov = null;
  const DIM = .14;
  function refreshTargets(){
    for (const id in P){
      const p = P[id];
      p.opT = !sel || id === sel ? 1 : DIM;
      p.hlT = id === sel ? 1 : id === hov ? .55 : 0;
    }
  }
  function stepParts(){
    let moving = false;
    /* 淺色背景上，白色的墊片和管子光靠 emissive 看不出被選中：選中時底色往強調色偏 50 %
       （只對白色系，見 paint() 的 tw；鎳、PEEK、鋼維持原色；深色模式不偏） */
    const tint = isDark() ? 0 : .5;
    for (const id in P){
      const p = P[id];
      const dOp = p.opT - p.op, dHl = p.hlT - p.hl;
      if (Math.abs(dOp) < .004 && Math.abs(dHl) < .004){ if (p.op !== p.opT || p.hl !== p.hlT){ p.op = p.opT; p.hl = p.hlT; p.dirty = true; } }
      else { p.op += dOp * (reduce ? 1 : .2); p.hl += dHl * (reduce ? 1 : .25); p.dirty = true; moving = true; }
      if (p.dirty){
        p.dirty = false;
        for (const m of p.mats){
          m.opacity = m.userData.op0 * p.op; m.depthWrite = p.op > .6 && !m.map;
          if (m.emissive) m.emissiveIntensity = p.hl * .1;
          if (m.userData.c0) m.color.copy(m.userData.c0).lerp(m.userData.c1, p.hl * tint * m.userData.tw);
        }
        p.group.traverse(o => { if (o.isMesh) o.castShadow = p.op > .6 && o.material.isMeshStandardMaterial && p.id !== 'base'; });
        moving = true;
      }
    }
    return moving;
  }

  /* ── 清單、圖釘、資訊面板 ── */
  const list = $('plist'), pinsHost = $('pins'), info = $('info'), hoverTip = $('hovertip');
  const SW = { ep_c:'blue', ep_a:'blue', ins_c:'peek', ins_a:'peek', fp_c:'nickel', fp_a:'nickel', gk_c:'ptfe', gk_a:'ptfe',
               pt_c:'felt', pt_a:'felt', mem:'mem', bolts:'steel', base:'base' };
  const hex = n => '#' + n.toString(16).padStart(6, '0');
  const pins = {};
  PARTS.forEach((d, i) => {
    const li = document.createElement('li');
    li.innerHTML = '<button type="button" data-id="' + d.id + '" aria-pressed="false"><b>' + String(i + 1).padStart(2, '0') +
      '</b><i class="sw" aria-hidden="true"></i><span></span></button>';
    list.appendChild(li);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pin'; b.dataset.id = d.id; b.textContent = i + 1;
    pinsHost.appendChild(b); pins[d.id] = b;
  });
  const listBtns = [...list.querySelectorAll('button')];
  function texts(){
    const pal = isDark() ? PAL.dark : PAL.light;
    listBtns.forEach((b, i) => {
      const d = PARTS[i];
      b.querySelector('span').textContent = tr(d.name);
      b.querySelector('.sw').style.background = hex(pal[SW[d.id]]);
      pins[d.id].setAttribute('aria-label', ui().pin(i + 1, tr(d.name)));
    });
    renderInfo(); aria();
    if (sel){ const c = $('selchip'); c.textContent = String(P[sel].idx + 1).padStart(2, '0') + '  ' + tr(P[sel].d.name) + (lang() === 'en' ? '  · details ↓' : '  · 看說明 ↓'); }
  }
  function renderInfo(){
    const u = ui();
    if (!sel){
      info.innerHTML = '<p class="kick">AEM-25 · 13</p><h3>' + u.introH + '</h3><p>' + u.introP + '</p><p class="muted">' + u.layers + '</p>';
      keyNames(info);
      return;
    }
    const p = P[sel], d = p.d, i = p.idx;
    const facts = d.facts.map(x => '<div><dt>' + tr(x.k) + '</dt><dd>' + tr(x.v) + '</dd></div>').join('');
    info.innerHTML =
      '<p class="kick">' + u.count(i + 1, PARTS.length) + '</p>' +
      '<h3 id="info-h" tabindex="-1">' + tr(d.name) + '</h3>' +
      '<p class="mat"><span>' + u.material + '</span>' + tr(d.mat) + '</p>' +
      '<dl class="facts">' + facts + '</dl>' +
      '<p>' + tr(d.desc) + '</p>' +
      (d.note ? '<p class="note">' + tr(d.note) + '</p>' : '') +
      '<div class="nav"><button type="button" data-step="-1">← ' + u.prev + '</button>' +
      '<button type="button" data-step="0" class="clear">' + u.clear + '</button>' +
      '<button type="button" data-step="1">' + u.next + ' →</button></div>';
  }
  info.addEventListener('click', e => {
    const b = e.target.closest('button[data-step]'); if (!b) return;
    const s = +b.dataset.step;
    if (s === 0) select(null);
    else { const n = PARTS.length, i = (P[sel].idx + s + n) % n; select(PARTS[i].id, { focusInfo: false }); }
  });
  let ariaT = 0;
  function aria(){
    clearTimeout(ariaT);
    ariaT = setTimeout(() => canvas.setAttribute('aria-label', ui().canvas(sel ? tr(P[sel].d.name) : '', E)), 120);
  }

  const INNER = new Set(['ins_c','fp_c','gk_c','pt_c','mem','pt_a','gk_a','fp_a','ins_a']);
  function select(id, opt = {}){
    sel = id && P[id] ? id : null;
    refreshTargets();
    listBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === sel)));
    for (const k in pins) pins[k].classList.toggle('on', k === sel);
    if (sel && INNER.has(sel) && E < .45) tweenTo(.72);
    renderInfo(); aria(); hideHint();
    const chip = $('selchip');
    if (sel){ chip.hidden = false; chip.textContent = String(P[sel].idx + 1).padStart(2, '0') + '  ' + tr(P[sel].d.name) + (lang() === 'en' ? '  · details ↓' : '  · 看說明 ↓'); }
    else chip.hidden = true;
    try { history.replaceState(null, '', sel ? '#p=' + sel : location.pathname + location.search); } catch (e) {}
    if (opt.focusInfo && sel){ const h = $('info-h'); if (h) h.focus({ preventScroll: true }); }
    needs = true;
  }
  list.addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (b) select(b.dataset.id === sel ? null : b.dataset.id); });
  pinsHost.addEventListener('click', e => { const b = e.target.closest('.pin'); if (b) select(b.dataset.id === sel ? null : b.dataset.id); });

  /* ── 點選與滑過 ── */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(cx, cy){
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    for (const h of ray.intersectObjects(pickables, false)){
      const p = P[h.object.userData.pid];
      if (p && p.op > .05) return p.id;
    }
    return null;
  }
  let down = null;
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; hideHint(); });
  canvas.addEventListener('pointerup', e => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t; down = null;
    if (moved > 6 || dt > 600) return;
    const id = pick(e.clientX, e.clientY);
    select(id === sel ? null : id);
  });
  let hovQ = null;
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || e.buttons) { hoverTip.classList.remove('on'); return; }
    hovQ = { x: e.clientX, y: e.clientY };
  }, { passive: true });
  canvas.addEventListener('pointerleave', () => { hovQ = null; setHover(null); });
  function setHover(id, x, y){
    if (id !== hov){ hov = id; refreshTargets(); canvas.style.cursor = id ? 'pointer' : 'grab'; }
    if (id){
      const r = vp.getBoundingClientRect();
      hoverTip.textContent = String(P[id].idx + 1).padStart(2, '0') + '  ' + tr(P[id].d.name);
      hoverTip.style.transform = 'translate(' + (x - r.left + 14) + 'px,' + (y - r.top + 14) + 'px)';
      hoverTip.classList.add('on');
    } else hoverTip.classList.remove('on');
  }

  /* ── 工具列 ── */
  const slider = $('explode'), out = $('explodeVal');
  let tw = null;
  function setE(v){
    E = Math.min(1, Math.max(0, v)); slider.value = Math.round(E * 100);
    out.textContent = ui().explodeVal(E); slider.setAttribute('aria-valuetext', ui().explodeVal(E));
    needs = true; aria();
  }
  function tweenTo(b, d){ tw = { a: E, b, t0: performance.now(), d: reduce ? 1 : (d || 900) }; }
  slider.addEventListener('input', () => { tw = null; setE(slider.value / 100); hideHint(); });
  $('btnAssemble').addEventListener('click', () => tweenTo(0));
  $('btnExplode').addEventListener('click', () => tweenTo(1));
  $('btnReset').addEventListener('click', () => { resetView(); select(null); tweenTo(.72); });

  vp.addEventListener('keydown', e => {
    if (e.target !== vp) return;
    const k = e.key; let used = true;
    if (k === 'ArrowLeft') orbitBy(.12, 0, 1); else if (k === 'ArrowRight') orbitBy(-.12, 0, 1);
    else if (k === 'ArrowUp') orbitBy(0, -.08, 1); else if (k === 'ArrowDown') orbitBy(0, .08, 1);
    else if (k === '+' || k === '=') orbitBy(0, 0, .9); else if (k === '-' || k === '_') orbitBy(0, 0, 1.1);
    else if (k === 'Escape') select(null); else used = false;
    if (used){ e.preventDefault(); hideHint(); }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && sel && vp.contains(document.activeElement)) select(null); });

  const hint = $('hint');
  function hideHint(){ if (hint) hint.classList.add('off'); }

  /* ── 圖釘位置 ── */
  const v3 = new THREE.Vector3();
  let W = 1, H = 1;
  /* 圖釘互相重疊時（手機上常見），選中的優先，其次照編號；後來的那顆先藏起來，清單仍可點 */
  const pinOrder = () => Object.keys(P).sort((a, b) => (b === sel) - (a === sel) || P[a].idx - P[b].idx);
  function updatePins(){
    const innerOp = sm(.22, .42, E), placed = [], gap = W < 600 ? 32 : 26;
    for (const id of pinOrder()){
      const p = P[id], b = pins[id];
      let op = INNER.has(id) ? innerOp : 1;
      if (sel && id !== sel) op *= .45;
      p.anchor.getWorldPosition(v3); v3.project(camera);
      const x = (v3.x * .5 + .5) * W, y = (-v3.y * .5 + .5) * H;
      if (op >= .05 && placed.some(([qx, qy]) => Math.hypot(qx - x, qy - y) < gap)) op = 0;
      if (v3.z > 1 || op < .05){ b.style.opacity = 0; b.style.pointerEvents = 'none'; b.tabIndex = -1; continue; }
      placed.push([x, y]);
      b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%)';
      b.style.opacity = op; b.style.pointerEvents = op > .3 ? 'auto' : 'none'; b.tabIndex = op > .3 ? 0 : -1;
    }
  }

  /* ── 尺寸、可見度 ── */
  function resize(){
    W = Math.max(1, vp.clientWidth); H = Math.max(1, vp.clientHeight);
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    if (!userMoved && !camTw) camera.position.copy(homePos());
    needs = true;
  }
  new ResizeObserver(resize).observe(vp);
  let visible = true, introDone = false;
  new IntersectionObserver(es => {
    visible = es[0].isIntersecting; if (visible) needs = true;
    if (visible && !introDone){ introDone = true; if (!sel) setTimeout(() => { if (!tw && E === 0) tweenTo(.72, 1800); }, 350); }
  }, { threshold: .25 }).observe(vp);

  /* ── 主迴圈：有變化才重繪 ── */
  let needs = true;
  function loop(now){
    requestAnimationFrame(loop);
    if (!visible) return;
    let ch = false;
    if (tw){ const k = Math.min(1, (now - tw.t0) / tw.d); setE(tw.a + (tw.b - tw.a) * ease(k)); if (k >= 1) tw = null; ch = true; }
    if (camTw){
      const k = ease(Math.min(1, (now - camTw.t0) / camTw.d));
      camera.position.lerpVectors(camTw.p0, camTw.p1, k); controls.target.lerpVectors(camTw.q0, camTw.q1, k);
      if (k >= 1) camTw = null; ch = true;
    }
    if (controls.update()) ch = true;
    if (stepParts()) ch = true;
    if (hovQ){ const q = hovQ; hovQ = null; setHover(pick(q.x, q.y), q.x, q.y); }
    if (ch || needs){
      needs = false; applyExplode(); scene.updateMatrixWorld(); camera.updateMatrixWorld();
      renderer.render(scene, camera); updatePins();
    }
  }

  /* ── 啟動 ── */
  addEventListener('themechange', () => { paint(); texts(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { paint(); texts(); });
  addEventListener('langchange', texts);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { drawDecals(); needs = true; });
  keyNames(document);
  paint(); texts(); resize(); setE(0);
  const m = /^#p=([a-z_]+)$/.exec(location.hash);
  if (m && P[m[1]]){ introDone = true; setE(INNER.has(m[1]) ? .72 : 0); select(m[1]); requestAnimationFrame(() => document.getElementById('explore').scrollIntoView()); }
  document.body.classList.add('gl-ready');
  requestAnimationFrame(loop);
  window.AEM = { select, setExplode: v => { tw = null; setE(v); }, parts: () => Object.keys(P),
    setView: (pos, tgt) => { userMoved = true; camTw = null; camera.position.set(...pos); controls.target.set(...tgt); needs = true; },
    /* 重新產生首圖、分享圖用：以目前視角輸出 w × h 的透明背景圖，e 是拆開程度 */
    snap: (w, h, e = E, type = 'image/png') => {
      const pr = renderer.getPixelRatio(), keepE = E, keepPos = camera.position.clone();
      tw = null; setE(e); renderer.setPixelRatio(1); renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix(); if (!userMoved) camera.position.copy(homePos());
      controls.update(); applyExplode(); scene.updateMatrixWorld(); renderer.render(scene, camera);
      const url = renderer.domElement.toDataURL(type, .92);
      setE(keepE); camera.position.copy(keepPos); renderer.setPixelRatio(pr); resize(); return url;
    } };
}
