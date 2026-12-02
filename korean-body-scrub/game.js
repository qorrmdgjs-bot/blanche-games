import { Sound } from "./audio.js";
import * as A from "./art.js";
import { TEXT, GUEST_TEXT, pickLang } from "./i18n.js";
import { drawShareCard, grimeGrams, GAME_URL } from "./share.js";
import { PAIN, nextPace, painLoss } from "./pace.js";

const W = 340,
  H = 390,
  S = 2,
  CELL = 2,
  GW = W / CELL,
  GH = H / CELL;
const FINISH = 92; // % clean needed before the rinse button unlocks
// 0.4.6: the guest reacts at these clean marks (a sigh, a line, a bubble on the board)
const BEATS = [33, 66, FINISH];
const OUTER_CUE = 0.9; // share of the outer grime gone before the "ppodeuk" cue
const BRUSH = 19,
  EGG_BRUSH = 17,
  RATE = 0.15,
  EGG_RATE = 0.2;
const KEY_META = "sonmat-meta-v1",
  KEY_RUN = "sonmat-run-v3";
const VERSION = "0.4.6";

// One day: six guest visits (Sol returns in the evening) and two breaks.
const ROUTE = [
  { kind: "guest", id: "sol", parts: ["back"] },
  { kind: "guest", id: "yun", parts: ["arm", "back"] }, // arm first so a new player's 2nd guest is not another back
  { kind: "egg" },
  { kind: "guest", id: "haru", parts: ["back"] },
  { kind: "guest", id: "bori", parts: ["arm", "back"] },
  { kind: "tea" },
  { kind: "guest", id: "garam", parts: ["back"] },
  { kind: "guest", id: "sol", parts: ["back", "arm"], evening: true },
];
const DAY_PARTS = ROUTE.reduce((n, r) => n + (r.kind === "guest" ? r.parts.length : 0), 0);
const DAY_GUESTS = ROUTE.filter((r) => r.kind === "guest").length;
const MAX_STARS = ROUTE.reduce((n, r) => n + (r.kind === "guest" ? r.parts.length * 3 : 0), 0);
const RANK_AT = [0, 10, 25, 45];
const GUEST_IDS = ["sol", "yun", "haru", "bori", "garam"];

// 0.4: regulars' requests. Weighted per guest; "order" swaps a two-part visit.
const REQ_WEIGHTS = {
  sol: { lower: 3, spine: 2, upper: 2, order: 1 },
  yun: { shoulders: 3, lower: 1, fore: 3, order: 1 },
  haru: { shoulders: 3, spine: 2 },
  bori: { upper: 3, shoulders: 2, order: 2 },
  garam: { spine: 2, shoulders: 1, lower: 1 },
};
const ZONE_PART = { shoulders: "back", lower: "back", spine: "back", upper: "arm", fore: "arm" };
// board-unit regions, always intersected with the body mask
const ZONES = {
  shoulders: (x, y) => y < 172,
  lower: (x, y) => y > 250,
  spine: (x, y) => Math.abs(x - 170) < 38,
  upper: (x, y) => y < 178,
  fore: (x, y) => y > 198,
};
const ZONE_DONE = 0.97;
const REQ_CHANCE = 0.5;
// 0.4: a regular shares a one-line story on these visits
const STORY_AT = [3, 7, 12];

const $ = (id) => document.getElementById(id);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sound = new Sound();
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- persistent data ----------
let storageOK = true;
let notice = "";
function readJSON(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    if (e instanceof SyntaxError) return { corrupt: true };
    storageOK = false;
    return null;
  }
}
function writeJSON(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    storageOK = false;
    return false;
  }
}

function defaultMeta() {
  return { v: 1, lang: pickLang(), sfx: true, bgm: true, totalStars: 0, daysDone: 0, journal: {}, stories: {}, shareFmt: "tall" };
}
function loadMeta() {
  const m = readJSON(KEY_META),
    d = defaultMeta();
  if (!m || m.corrupt || m.v !== 1) return d;
  const journal = {};
  if (m.journal && typeof m.journal === "object")
    for (const id of GUEST_IDS) {
      const j = m.journal[id];
      if (j && Number.isInteger(j.visits) && j.visits >= 0 && j.visits < 1e5)
        journal[id] = { visits: j.visits, best: Number.isInteger(j.best) ? clamp(j.best, 0, 3) : 0 };
    }
  return {
    v: 1,
    lang: m.lang === "ko" || m.lang === "en" ? m.lang : d.lang,
    sfx: m.sfx !== false,
    bgm: m.bgm !== false,
    totalStars: Number.isInteger(m.totalStars) && m.totalStars >= 0 ? m.totalStars : 0,
    daysDone: Number.isInteger(m.daysDone) && m.daysDone >= 0 ? m.daysDone : 0,
    journal,
    stories: loadStories(m.stories),
    shareFmt: m.shareFmt === "square" ? "square" : "tall",
  };
}
function loadStories(raw) {
  const out = {};
  if (!raw || typeof raw !== "object") return out;
  for (const id of GUEST_IDS)
    if (Array.isArray(raw[id])) {
      const seen = STORY_AT.filter((n) => raw[id].includes(n));
      if (seen.length) out[id] = seen;
    }
  return out;
}

function newRun(day) {
  return { v: 3, day, stage: 0, part: 0, results: [], work: null, comfort: 100, seconds: 0, tea: { cup: 0 }, plan: makePlan(day) };
}

// Decide today's requests when the day opens, from who has visited before.
// Stored with the run so a reload keeps the same requests.
function makePlan(day) {
  const visits = {};
  for (const id of GUEST_IDS) visits[id] = meta.journal[id]?.visits || 0;
  return ROUTE.map((r, stage) => {
    if (r.kind !== "guest") return 0;
    const returning = visits[r.id] > 0;
    visits[r.id]++;
    // the first day always shows one request, so new players meet the idea
    if (day === 1 && r.evening) return "back:lower";
    if (!returning) return 0;
    const rnd = A.rng(day * 7919 + stage * 31 + 5);
    if (rnd() >= REQ_CHANCE) return 0;
    const opts = Object.entries(REQ_WEIGHTS[r.id]).filter(([z]) => (z === "order" ? r.parts.length > 1 : r.parts.includes(ZONE_PART[z])));
    let pick = rnd() * opts.reduce((a, [, w]) => a + w, 0);
    for (const [z, w] of opts) {
      if ((pick -= w) < 0) return z === "order" ? "order" : `${ZONE_PART[z]}:${z}`;
    }
    return 0;
  });
}
function validPlan(plan) {
  return (
    Array.isArray(plan) &&
    plan.length === ROUTE.length &&
    plan.every((e, i) => {
      if (e === 0) return true;
      const r = ROUTE[i];
      if (r.kind !== "guest") return false;
      if (e === "order") return r.parts.length > 1;
      const [part, zone] = String(e).split(":");
      return ZONE_PART[zone] === part && r.parts.includes(part);
    })
  );
}
function partsOf(stage, rn = run) {
  const r = ROUTE[stage];
  if (r.kind !== "guest") return [];
  return rn?.plan?.[stage] === "order" ? r.parts.slice().reverse() : r.parts;
}
function requestOf(stage, rn = run) {
  const e = rn?.plan?.[stage];
  if (!e) return null;
  if (e === "order") return { kind: "order" };
  const [part, zone] = e.split(":");
  return { kind: "zone", part, zone };
}
function validResult(r) {
  return (
    r &&
    GUEST_IDS.includes(r.id) &&
    (r.part === "back" || r.part === "arm") &&
    (r.req === undefined || (typeof r.req === "string" && ZONE_PART[r.req] === r.part && typeof r.reqDone === "boolean")) &&
    Number.isFinite(r.clean) &&
    r.clean >= 0 &&
    r.clean <= 100 &&
    Number.isFinite(r.comfort) &&
    Number.isInteger(r.stars) &&
    r.stars >= 1 &&
    r.stars <= 3
  );
}
function loadRun() {
  const r = readJSON(KEY_RUN);
  if (!r) return null;
  const ok =
    !r.corrupt &&
    r.v === 3 &&
    Number.isInteger(r.day) &&
    r.day >= 1 &&
    Number.isInteger(r.stage) &&
    r.stage >= 0 &&
    r.stage < ROUTE.length &&
    Number.isInteger(r.part) &&
    r.part >= 0 &&
    (ROUTE[r.stage].kind !== "guest" ? r.part === 0 : r.part < ROUTE[r.stage].parts.length) &&
    Array.isArray(r.results) &&
    r.results.length <= 20 &&
    r.results.every(validResult);
  if (!ok) {
    notice = "saveBroken";
    writeJSON(KEY_RUN, null);
    return null;
  }
  return {
    v: 3,
    day: r.day,
    stage: r.stage,
    part: r.part,
    results: r.results,
    work: typeof r.work === "string" && r.work.length < 400000 ? r.work : null,
    workKind: typeof r.workKind === "string" ? r.workKind : null, // body part the saved work belongs to (0.4.1+)
    comfort: Number.isFinite(r.comfort) ? clamp(r.comfort, 0, 100) : 100,
    seconds: Number.isFinite(r.seconds) ? Math.max(0, r.seconds) : 0,
    tea: { cup: r.tea && (r.tea.cup === 1 || r.tea.cup === 0) ? r.tea.cup : 0 },
    // 0.3.0 saves have no plan: they simply play without requests
    plan: validPlan(r.plan) ? r.plan : ROUTE.map(() => 0),
  };
}

let meta = loadMeta();
let run = loadRun();
let lastDay = null;
let T = TEXT[meta.lang],
  G = GUEST_TEXT[meta.lang];

function saveMeta() {
  writeJSON(KEY_META, meta);
}
function saveRun() {
  if (!run) return writeJSON(KEY_RUN, null);
  if (sc && !sc.finished) {
    run.work = encodeWork();
    run.comfort = Math.round(sc.comfort * 10) / 10;
    run.seconds = Math.round(sc.seconds);
  }
  if (tea) run.tea = { cup: tea.cup };
  writeJSON(KEY_RUN, run);
  dirtySave = false;
}

// ---------- board canvases ----------
const board = $("board"),
  bg = board.getContext("2d");
board.width = W * S;
board.height = H * S;
function layer() {
  const c = A.makeCanvas(W * S, H * S),
    g = c.getContext("2d");
  return [c, g];
}
const [base, baseG] = layer(),
  [tex1, tex1G] = layer(),
  [tex2, tex2G] = layer(),
  [comp, compG] = layer(),
  [tmp, tmpG] = layer();
const m1 = A.makeCanvas(GW, GH),
  m1G = m1.getContext("2d"),
  m2 = A.makeCanvas(GW, GH),
  m2G = m2.getContext("2d");
let m1img = m1G.createImageData(GW, GH),
  m2img = m2G.createImageData(GW, GH);
const probe = A.makeCanvas(4, 4).getContext("2d");

// ---------- runtime state ----------
let screen = "title",
  paused = false,
  engaged = false, // first stroke since entering play; the rest overlay waits for it

  busy = false,
  sc = null, // scrub stage (back, arm, egg)
  tea = null, // sikhye stage
  pointer = null,
  hover = null,
  particles = [],
  hints = [],
  hintClock = 0,
  anim = null,
  clock = 0,
  dirtySave = false,
  saveClock = 0,
  lastScrubSound = 0,
  mood = "calm",
  moodUntil = 0,
  lineOverride = null,
  lineOverrideUntil = 0;

function guestText(id) {
  return G[id];
}
let activeRoute = null, // the route step on screen (stays put while the done card shows)
  activePos = null;
function currentRoute() {
  return activeRoute;
}

// ---------- scrub stages ----------
function regionFor(kind) {
  if (kind === "egg") return { path: A.eggPath, extra: A.eggDirt };
  if (kind === "arm") return { path: A.armPath, extra: A.armDirt };
  return { path: A.backTorso, extra: A.backDirt };
}

function setupScrub(kind, guestId, seed, saved, req) {
  tea = null;
  const { path, extra } = regionFor(kind);
  const mask = new Uint8Array(GW * GH);
  const zoneTest = req && req.kind === "zone" && req.part === kind ? ZONES[req.zone] : null;
  const zone = zoneTest ? new Uint8Array(GW * GH) : null;
  let total = 0,
    zoneTotal = 0;
  for (let gy = 0; gy < GH; gy++)
    for (let gx = 0; gx < GW; gx++) {
      const x = gx * CELL + 1,
        y = gy * CELL + 1;
      if (extra(x, y) && probe.isPointInPath(path, x, y)) {
        mask[gy * GW + gx] = 1;
        total++;
        if (zoneTest && zoneTest(x, y)) {
          zone[gy * GW + gx] = 1;
          zoneTotal++;
        }
      }
    }
  const layers = kind === "egg" ? 1 : 2;
  sc = {
    kind,
    guestId,
    layers,
    maxW: layers,
    cleanAt: layers - 0.08,
    mask,
    total,
    work: new Float32Array(GW * GH),
    clean: 0,
    comfort: 100,
    seconds: 0,
    rollAcc: 0,
    sparkAcc: 0,
    milestone: 0,
    touched: false,
    lastInput: -1e9,
    finished: false,
    dirty: true,
    zone,
    zoneName: zoneTest ? req.zone : null,
    zoneTest,
    zoneTotal,
    zoneClean: 0,
    reqDone: false,
    story: null,
    beat: 0,
    outerOff: 0,
    outerCue: false,
    sighAt: -1e9,
  };
  for (const [c, g] of [
    [base, baseG],
    [tex1, tex1G],
    [tex2, tex2G],
  ]) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, c.width, c.height);
    g.setTransform(S, 0, 0, S, 0, 0);
  }
  if (kind === "egg") {
    A.drawEggScene(baseG, 0);
    A.eggShellTexture(tex1G, seed);
  } else {
    if (kind === "arm") A.drawArmScene(baseG, guestId);
    else A.drawBackScene(baseG, guestId);
    A.grimeTexture(tex1G, path, extra, seed, 1);
    A.grimeTexture(tex2G, path, extra, seed + 7, 2);
    // the requested area carries a little more grime, so it reads as "the spot"
    if (zoneTest) {
      tex1G.save();
      tex1G.globalCompositeOperation = "source-atop";
      tex1G.fillStyle = "rgba(86,70,48,0.28)";
      tex1G.beginPath();
      for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (zoneTest(x + 1, y + 1)) tex1G.rect(x, y, 2, 2);
      tex1G.fill();
      tex1G.restore();
    }
  }
  if (saved) decodeWork(saved.work, saved.comfort, saved.seconds);
  if (zone) {
    for (let i = 0; i < GW * GH; i++) if (zone[i] && sc.work[i] >= sc.cleanAt) sc.zoneClean++;
    sc.reqDone = sc.zoneClean >= sc.zoneTotal * ZONE_DONE;
  }
  m1img = m1G.createImageData(GW, GH);
  m2img = m2G.createImageData(GW, GH);
  for (let i = 0; i < GW * GH; i++) if (mask[i]) writeCell(i);
  m1G.putImageData(m1img, 0, 0);
  m2G.putImageData(m2img, 0, 0);
  sc.milestone = Math.floor(percent() / 25);
  // a restored part does not replay reactions it already had
  sc.beat = BEATS.filter((b) => percent() >= b).length;
  for (let i = 0; i < GW * GH; i++) if (mask[i] && sc.work[i] >= 1) sc.outerOff++;
  sc.outerCue = layers === 1 || sc.outerOff >= total * OUTER_CUE;
  hideSigh();
  particles = [];
  hints = [];
}

function writeCell(i) {
  const w = sc.work[i];
  let a1, a2;
  if (sc.layers === 1) {
    a1 = w >= sc.cleanAt ? 0 : clamp((1 - w) / 0.5);
    a2 = 0;
  } else {
    a1 = clamp((1 - w) / 0.6);
    a2 = w >= sc.cleanAt ? 0 : clamp((2 - w) / 0.7);
  }
  m1img.data[i * 4 + 3] = Math.round(a1 * 255);
  m2img.data[i * 4 + 3] = Math.round(a2 * 255);
}

function percent() {
  if (!sc) return 0;
  return Math.min(100, Math.floor((sc.clean / Math.max(1, sc.total)) * 100));
}

function encodeWork() {
  if (!sc) return null;
  const maxQ = sc.layers * 10;
  let out = [],
    prev = -1,
    n = 0;
  for (let i = 0; i < GW * GH; i++) {
    const w = sc.work[i],
      q = !sc.mask[i] ? 0 : w >= sc.cleanAt ? maxQ : Math.min(maxQ - 1, Math.floor(w * 10));
    if (q === prev) n++;
    else {
      if (n) out.push(String.fromCharCode(97 + prev) + n.toString(36));
      prev = q;
      n = 1;
    }
  }
  out.push(String.fromCharCode(97 + prev) + n.toString(36));
  return out.join(".");
}

function decodeWork(str, comfort, seconds) {
  if (typeof str !== "string") return;
  const maxQ = sc.layers * 10,
    vals = new Float32Array(GW * GH);
  let i = 0;
  for (const seg of str.split(".")) {
    const q = seg.charCodeAt(0) - 97,
      n = parseInt(seg.slice(1), 36);
    if (!(q >= 0 && q <= maxQ) || !(n > 0) || i + n > vals.length) return;
    vals.fill(q === maxQ ? sc.maxW : q / 10, i, i + n);
    i += n;
  }
  if (i !== vals.length) return;
  let clean = 0;
  for (let k = 0; k < vals.length; k++) {
    if (!sc.mask[k]) continue;
    sc.work[k] = vals[k];
    if (vals[k] >= sc.cleanAt) clean++;
  }
  sc.clean = clean;
  sc.comfort = clamp(comfort ?? 100, 0, 100);
  sc.seconds = seconds || 0;
  sc.touched = clean > 0;
}

function stamp(x, y, out) {
  const r = sc.kind === "egg" ? EGG_BRUSH : BRUSH,
    r2 = r * r,
    rate = sc.kind === "egg" ? EGG_RATE : RATE;
  const gx0 = Math.max(0, Math.floor((x - r) / CELL)),
    gx1 = Math.min(GW - 1, Math.floor((x + r) / CELL)),
    gy0 = Math.max(0, Math.floor((y - r) / CELL)),
    gy1 = Math.min(GH - 1, Math.floor((y + r) / CELL));
  for (let gy = gy0; gy <= gy1; gy++)
    for (let gx = gx0; gx <= gx1; gx++) {
      const i = gy * GW + gx;
      if (!sc.mask[i]) continue;
      const w = sc.work[i];
      if (w >= sc.maxW) continue;
      const dx = gx * CELL + 1 - x,
        dy = gy * CELL + 1 - y,
        d2 = dx * dx + dy * dy;
      if (d2 > r2) continue;
      const nw = Math.min(sc.maxW, w + rate * (sc.zone && sc.zone[i] ? 0.85 : 1) * (0.35 + 0.65 * (1 - d2 / r2)));
      sc.work[i] = nw;
      if (w < 1) out.l1++;
      else out.l2++;
      if (w < 1 && nw >= 1) {
        out.crossed++;
        sc.outerOff++;
      }
      if (w < sc.cleanAt && nw >= sc.cleanAt) {
        out.cleaned++;
        sc.clean++;
        if (sc.zone && sc.zone[i]) sc.zoneClean++;
      }
      writeCell(i);
    }
  out.x0 = Math.min(out.x0, gx0);
  out.x1 = Math.max(out.x1, gx1);
  out.y0 = Math.min(out.y0, gy0);
  out.y1 = Math.max(out.y1, gy1);
}

function scrubLine(a, b, includeStart, speed, dt, pace = 0) {
  const dist = Math.hypot(b.x - a.x, b.y - a.y),
    steps = Math.max(1, Math.ceil(dist / 3));
  const out = { l1: 0, l2: 0, crossed: 0, cleaned: 0, x0: GW, x1: -1, y0: GH, y1: -1 };
  for (let i = includeStart ? 0 : 1; i <= steps; i++) {
    const t = i / steps;
    stamp(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, out);
  }
  if (out.x1 >= 0) {
    const w = out.x1 - out.x0 + 1,
      h = out.y1 - out.y0 + 1;
    m1G.putImageData(m1img, 0, 0, out.x0, out.y0, w, h);
    m2G.putImageData(m2img, 0, 0, out.x0, out.y0, w, h);
    sc.dirty = true;
  }
  const touched = out.l1 + out.l2 > 0;
  if (touched) {
    sc.touched = true;
    sc.lastInput = clock;
    dirtySave = true;
    lastScrubSound = clock;
    const intensity = includeStart ? 0.25 : clamp(0.18 + speed / 1.5, 0.18, 1);
    sound.setScrub(intensity, sc.kind === "egg" ? 3 : out.l1 >= out.l2 ? 1 : 2);
    if (pace > PAIN && sc.kind !== "egg") hurt(pace, dt);
  }
  // falling grime rolls, shell flakes and glints
  sc.rollAcc += out.crossed;
  const per = sc.kind === "egg" ? 14 : 11;
  while (sc.rollAcc >= per) {
    sc.rollAcc -= per;
    spawnBit(b.x, b.y, a);
  }
  sc.sparkAcc += out.cleaned;
  while (sc.sparkAcc >= 40) {
    sc.sparkAcc -= 40;
    particles.push({ type: "spark", x: b.x + rand(-14, 14), y: b.y + rand(-14, 14), life: 1, r: rand(3, 6) });
  }
  if (particles.length > 70) particles.splice(0, particles.length - 70);
  progressChanged();
}

function rand(a, b) {
  return a + Math.random() * (b - a);
}

function spawnBit(x, y, from) {
  const dirX = x - from.x,
    egg = sc.kind === "egg";
  particles.push({
    type: egg ? "flake" : "roll",
    x: x + rand(-12, 12),
    y: y + rand(-6, 10),
    vx: clamp(dirX * 2, -60, 60) + rand(-25, 25),
    vy: rand(-50, 10),
    rot: rand(0, Math.PI),
    vr: rand(-8, 8),
    len: egg ? rand(4, 8) : rand(4, 9),
    life: 1,
    shade: Math.random(),
  });
  if (egg) sound.crack();
  else sound.pop();
}

function hurt(pace, dt) {
  sc.comfort = Math.max(0, sc.comfort - painLoss(pace, dt));
  if (clock > moodUntil) {
    // each flinch costs at least a couple of points, so the meter visibly answers
    sc.comfort = Math.max(0, sc.comfort - 2);
    setMood("ouch", 1.1);
    sayLine(guestText(sc.guestId).ouch, 1.6, true);
    sound.ouch();
    buzz(25);
  }
}

function buzz(ms) {
  try {
    navigator.vibrate?.(ms);
  } catch {}
}

function progressChanged() {
  const p = percent();
  const m = Math.floor(p / 25);
  if (m > sc.milestone) {
    sc.milestone = m;
    // the egg break keeps its quarter ticks; guests answer at BEATS instead
    if (m < 4 && sc.kind === "egg") {
      sound.tick();
      buzz(8);
    }
    if (m === 1 && $("story").dataset.guest === "open") hideStory();
    if (m === 1) maybeStory();
  }
  if (sc.kind !== "egg") {
    while (sc.beat < BEATS.length && p >= BEATS[sc.beat]) guestBeat(sc.beat++);
    if (!sc.outerCue && sc.outerOff >= sc.total * OUTER_CUE) {
      sc.outerCue = true;
      // let a sigh that just played finish first
      setTimeout(() => sound.squeak(), clock - sc.sighAt < 0.6 ? 450 : 0);
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI * 2;
        particles.push({ type: "spark", x: (pointer?.x ?? 170) + Math.cos(a) * 18, y: (pointer?.y ?? 200) + Math.sin(a) * 18, life: 1, r: rand(4, 7) });
      }
      buzz(10);
    }
  }
  if (sc.zone && !sc.reqDone && sc.zoneClean >= sc.zoneTotal * ZONE_DONE) {
    sc.reqDone = true;
    setMood("happy", 2);
    sayLine(T.reqThanks, 2.6);
    sound.chime();
    buzz(12);
    renderCard();
  }
  renderPanel();
}

// 0.4.6: the guest's reaction beats. 0 = first relief, 1 = their own "mid" line, 2 = ready to rinse.
function guestBeat(i) {
  const gt = guestText(sc.guestId),
    k = (activePos.part + (meta.journal[sc.guestId]?.visits || 0)) % 2,
    text = i === 0 ? gt.sigh[k] : i === 1 ? gt.mid : gt.ready[k];
  sc.sighAt = clock;
  setMood(i === 2 ? "happy" : "relaxed", 2);
  sayLine(text, 2.6);
  showSigh(text);
  sound.sigh(i === 2);
  if (i < 2) sound.tick();
  buzz(i === 2 ? 14 : 8);
  // two breath wisps rising off the guest
  const head = sc.kind === "arm" ? { x: 248, y: 96 } : { x: 170, y: 64 };
  for (let n = 0; n < 2; n++) particles.push({ type: "puff", x: head.x + (n ? 12 : -10), y: head.y, vy: -26, life: 1, delay: n * 0.18, r: 5 + n });
}

let sighTimer = 0;
function showSigh(text) {
  const el = $("sigh");
  el.textContent = text;
  // sit under a story card that is still showing
  const story = $("story");
  el.style.top = story.classList.contains("show") ? story.offsetTop + story.offsetHeight + 8 + "px" : "";
  el.classList.toggle("arm", sc.kind === "arm");
  el.classList.toggle("small", $("stage").clientWidth < 300);
  el.classList.remove("show");
  void el.offsetWidth;
  el.classList.add("show");
  clearTimeout(sighTimer);
  sighTimer = setTimeout(hideSigh, 2400);
}
function hideSigh() {
  clearTimeout(sighTimer);
  $("sigh").classList.remove("show");
}

// ---------- regulars' stories ----------
function maybeStory() {
  const r = currentRoute();
  if (!r || r.kind !== "guest" || activePos.part !== 0 || sc.story) return;
  const n = (meta.journal[r.id]?.visits || 0) + 1,
    k = STORY_AT.indexOf(n);
  if (k < 0 || meta.stories[r.id]?.includes(n)) return;
  sc.story = n;
  meta.stories[r.id] = [...(meta.stories[r.id] || []), n];
  saveMeta();
  showStory(r.id, n, k);
}
let storyTimer = 0;
function showStory(id, n, k) {
  $("storyLabel").textContent = T.storyLabel(n);
  $("storyText").textContent = "“" + guestText(id).stories[k] + "”";
  $("storySub").textContent = "";
  const el = $("story");
  el.classList.remove("open");
  el.dataset.guest = id;
  el.dataset.n = n;
  el.classList.add("show");
  sound.star(1);
  clearTimeout(storyTimer);
  storyTimer = setTimeout(hideStory, 7000);
}
function hideStory() {
  clearTimeout(storyTimer);
  $("story").classList.remove("show");
}
// 0.4: before the first guest of a day, the scrubber says what today is about
function showOpening(day) {
  const el = $("story");
  el.classList.add("open");
  el.dataset.guest = "open";
  el.dataset.n = 0;
  $("storyLabel").textContent = T.openLabel;
  $("storyText").textContent = "“" + T.openLine(day) + "”";
  $("storySub").textContent = T.openSub(DAY_GUESTS, DAY_PARTS);
  el.classList.add("show");
  clearTimeout(storyTimer);
  storyTimer = setTimeout(hideStory, 6500);
}

// ---------- tea stage ----------
const TEA_BANDS = [
  [0.64, 0.78],
  [0.46, 0.6],
];
function setupTea(cup) {
  sc = null;
  tea = { cup, pour: 0, holding: false, spill: 0, lockUntil: 0, msg: null, band: TEA_BANDS[cup] };
  particles = [];
  hints = [];
}

function teaRelease(cancel) {
  if (!tea || !tea.holding) return;
  tea.holding = false;
  sound.pourOff();
  if (cancel) return;
  const [a, b] = tea.band;
  if (tea.pour >= a && tea.pour <= b) {
    sound.chime();
    buzz(15);
    tea.cup++;
    tea.msg = T.teaGood(tea.cup - 1);
    tea.lockUntil = clock + 0.9;
    dirtySave = true;
    if (tea.cup >= 2) {
      busy = true;
      setTimeout(() => showDone({ type: "tea" }), 700);
    } else
      setTimeout(() => {
        if (tea && tea.cup === 1) {
          tea.pour = 0;
          tea.band = TEA_BANDS[1];
          renderPanel();
        }
      }, 900);
  } else if (tea.pour < a) {
    tea.msg = T.teaLow;
  } else {
    tea.msg = T.teaHigh;
    tea.lockUntil = clock + 0.7;
    setTimeout(() => {
      if (tea && !tea.holding) tea.pour = 0;
      renderPanel();
    }, 650);
  }
  renderPanel();
  saveRun();
}

// ---------- input ----------
function toBoard(e) {
  const r = board.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
}

board.addEventListener("pointerdown", (e) => {
  if (screen !== "play" || paused || busy || pointer) return;
  e.preventDefault();
  sound.ensure();
  engaged = true;
  try {
    board.setPointerCapture(e.pointerId);
  } catch {}
  const p = toBoard(e);
  pointer = { id: e.pointerId, x: p.x, y: p.y, t: e.timeStamp, cx: e.clientX, cy: e.clientY, ema: 0, pace: 0, ang: -0.3, squash: 0, type: e.pointerType };
  if (sc && !sc.finished) scrubLine(p, p, true, 0, 16);
  if (tea && clock >= tea.lockUntil && tea.pour < 1) {
    tea.holding = true;
    tea.msg = null;
    renderPanel();
  }
});

board.addEventListener("pointermove", (e) => {
  if (!pointer) {
    if (e.pointerType === "mouse" && screen === "play" && sc) hover = toBoard(e);
    return;
  }
  if (e.pointerId !== pointer.id || paused || busy) return;
  const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
  for (const ev of list.length ? list : [e]) moveTo(ev);
});

function moveTo(ev) {
  const p = toBoard(ev),
    dt = Math.max(1, ev.timeStamp - pointer.t),
    dcss = Math.hypot(ev.clientX - pointer.cx, ev.clientY - pointer.cy),
    speed = dt > 250 ? 0 : dcss / dt;
  pointer.ema = dt > 250 ? 0 : pointer.ema * 0.7 + speed * 0.3;
  const dist = Math.hypot(p.x - pointer.x, p.y - pointer.y);
  pointer.pace = nextPace(pointer.pace, dist, dt);
  if (dcss > 0.8) {
    const target = Math.atan2(p.y - pointer.y, p.x - pointer.x) * 0.25 - 0.3;
    pointer.ang += (target - pointer.ang) * 0.3;
  }
  pointer.squash = clamp(pointer.ema / 2);
  const prev = { x: pointer.x, y: pointer.y };
  pointer.x = p.x;
  pointer.y = p.y;
  pointer.t = ev.timeStamp;
  pointer.cx = ev.clientX;
  pointer.cy = ev.clientY;
  if (sc && !sc.finished) scrubLine(prev, p, false, pointer.ema, dt, pointer.pace);
}

function endStroke(e) {
  if (!pointer || (e && e.pointerId !== pointer.id)) return;
  const cancel = !e || e.type !== "pointerup";
  pointer = null;
  sound.scrubOff();
  if (tea) teaRelease(cancel);
  if (dirtySave) saveRun();
}
board.addEventListener("pointerup", endStroke);
board.addEventListener("pointercancel", endStroke);
board.addEventListener("lostpointercapture", endStroke);
board.addEventListener("pointerleave", (e) => {
  if (e.pointerType === "mouse") hover = null;
});
board.addEventListener("contextmenu", (e) => e.preventDefault());

// ---------- flow ----------
function enterStage(restore) {
  busy = false;
  anim = null;
  $("done").classList.remove("show");
  hideStory();
  hideSigh();
  const base = ROUTE[run.stage];
  activeRoute = base.kind === "guest" ? { ...base, parts: partsOf(run.stage), req: requestOf(run.stage) } : base;
  activePos = { day: run.day, stage: run.stage, part: run.part, results: run.results };
  const r = activeRoute;
  const kind = r.kind === "guest" ? r.parts[run.part] : r.kind;
  // 0.4.1 swapped Yun's parts: a half-scrub saved for the other body part starts fresh.
  if (restore && r.kind === "guest" && (run.workKind ? run.workKind !== kind : r.id === "yun")) restore = false;
  run.workKind = kind;
  const saved = restore ? { work: run.work, comfort: run.comfort, seconds: run.seconds } : null;
  if (!restore) {
    run.work = null;
    run.comfort = 100;
    run.seconds = 0;
  }
  const seed = run.day * 97 + run.stage * 13 + run.part * 5;
  if (r.kind === "guest") setupScrub(r.parts[run.part], r.id, seed, saved, r.req);
  else if (r.kind === "egg") setupScrub("egg", null, seed, saved);
  else setupTea(restore ? run.tea.cup : 0);
  if (!restore && run.stage === 0 && run.part === 0) showOpening(run.day);
  lineOverride = null;
  setMood("calm", 0);
  renderCard();
  renderPanel();
  saveRun();
}

function starsFor(clean, comfort) {
  let s = clean >= 99 ? 3 : clean >= 96 ? 2 : 1;
  if (comfort < 70) s = Math.min(s, 2);
  if (comfort < 40) s = 1;
  return s;
}

function finishScrub() {
  if (!sc || busy || percent() < FINISH) return;
  busy = true;
  endStroke();
  sound.scrubOff();
  sc.finished = true;
  if (sc.kind === "egg") {
    sound.chime();
    anim = { type: "egg", t: 0 };
    for (let i = 0; i < 12; i++) particles.push({ type: "spark", x: rand(100, 240), y: rand(100, 310), life: 1 + Math.random(), r: rand(3, 7) });
    setTimeout(() => showDone({ type: "egg" }), 650);
    return;
  }
  sound.splash();
  buzz(30);
  anim = { type: "rinse", t: 0 };
  for (let i = 0; i < 26; i++)
    particles.push({ type: "drop", x: rand(70, 270), y: rand(-40, 10), vx: rand(-10, 10), vy: rand(160, 260), life: 1.4, r: rand(2, 4) });
  const r = currentRoute(),
    clean = percent(),
    comfort = Math.round(sc.comfort),
    stars = starsFor(clean, comfort);
  const result = { id: r.id, part: sc.kind, clean, comfort, stars };
  if (sc.zoneName) {
    result.req = sc.zoneName;
    result.reqDone = sc.reqDone;
  }
  run.results.push(result);
  meta.totalStars += stars;
  const last = run.part === r.parts.length - 1;
  if (last) {
    const mine = run.results.slice(-r.parts.length),
      guestStars = Math.round(mine.reduce((a, x) => a + x.stars, 0) / mine.length);
    const j = meta.journal[r.id] || { visits: 0, best: 0 };
    meta.journal[r.id] = { visits: j.visits + 1, best: Math.max(j.best, guestStars) };
  }
  // the finished part is final now: save the next step so a reload cannot repeat it
  const next = nextPosition();
  run.stage = next.stage;
  run.part = next.part;
  run.work = null;
  run.comfort = 100;
  run.seconds = 0;
  run.tea = { cup: 0 };
  if (run.stage >= ROUTE.length) completeDayData();
  saveMeta();
  writeJSON(KEY_RUN, run);
  setTimeout(() => {
    setMood("happy", 99);
    showDone({ type: "guest", result, last, route: r });
  }, 1050);
}

function nextPosition() {
  const r = ROUTE[run.stage];
  if (r.kind === "guest" && run.part < partsOf(run.stage).length - 1) return { stage: run.stage, part: run.part + 1 };
  return { stage: run.stage + 1, part: 0 };
}

function completeDayData() {
  meta.daysDone = Math.max(meta.daysDone, run.day);
  lastDay = run;
  run = null;
}

let pendingAfterDone = null;
function showDone(info) {
  $("mariBench").hidden = !(info.type === "guest" && info.last);
  $("mariLine").textContent = meta.lang === "ko" ? "네 몫이야." : "Saved you some.";
  const st = $("doneStars");
  st.innerHTML = "";
  $("doneNext").disabled = false;
  if (info.type === "guest") {
    const gt = guestText(info.route.id);
    $("doneTitle").textContent = `${gt.name} · ${T.parts[info.result.part]}`;
    for (let i = 0; i < 3; i++) {
      const s = document.createElement("span");
      s.textContent = "★";
      if (i >= info.result.stars) s.className = "off";
      s.style.animationDelay = i * 0.18 + "s";
      st.appendChild(s);
      if (i < info.result.stars) setTimeout(() => sound.star(i), 180 * i);
    }
    st.setAttribute("aria-label", T.cardStars(info.result.stars));
    st.hidden = false;
    $("doneLine").textContent = "“" + (info.last ? gt.done : gt.armAsk || gt.done) + "”";
    let stats = `${T.meterClean(info.result.clean)} · ${T.comfort(info.result.comfort)}`;
    if (info.result.req) stats += "\n" + (info.result.reqDone ? T.doneReqOk : T.doneReqSoft(T.zones[info.result.req]));
    $("doneStats").textContent = stats;
    const nextPart = !info.last ? info.route.parts[info.route.parts.indexOf(info.result.part) + 1] : null;
    $("doneNext").textContent = nextPart ? T.cardNextPart(T.parts[nextPart]) : T.cardNext;
    sayLine(info.last ? gt.done : gt.armAsk || gt.done, 99);
    pendingAfterDone = () => (run ? enterStage(false) : showResult());
  } else {
    st.hidden = true;
    const egg = info.type === "egg";
    $("doneTitle").textContent = egg ? T.eggCardTitle : T.teaCardTitle;
    $("doneLine").textContent = egg ? T.eggCardLine : T.teaCardLine;
    $("doneStats").textContent = "";
    $("doneNext").textContent = T.cardNext;
    const n = nextPosition();
    run.stage = n.stage;
    run.part = n.part;
    run.work = null;
    run.tea = { cup: 0 };
    if (sc) sc.finished = true;
    tea = tea ? { ...tea, holding: false } : null;
    if (run.stage >= ROUTE.length) completeDayData();
    saveMeta();
    writeJSON(KEY_RUN, run);
    pendingAfterDone = () => (run ? enterStage(false) : showResult());
  }
  renderHeader();
  $("done").classList.add("show");
  setTimeout(() => $("doneNext").focus({ preventScroll: true }), 50);
  renderPanel();
}

$("doneNext").onclick = () => {
  if (!pendingAfterDone) return;
  $("doneNext").disabled = true;
  sound.ensure();
  const go = pendingAfterDone;
  pendingAfterDone = null;
  $("done").classList.remove("show");
  go();
};

$("finish").onclick = () => {
  sound.ensure();
  finishScrub();
};

// ---------- screens ----------
function setScreen(name) {
  if (name !== "result" && $("shareSheet").classList.contains("show")) closeShare();
  if (name !== "play") {
    hideStory();
    hideSigh();
  }
  screen = name;
  document.body.className = name;
  $("titlePanel").classList.toggle("show", name === "title");
  $("playPanel").classList.toggle("show", name === "play");
  $("resultPanel").classList.toggle("show", name === "result");
  $("pause").classList.remove("show");
  if (name !== "play") $("done").classList.remove("show");
  paused = false;
  requestAnimationFrame(fit);
}

let newDayArmed = 0;
function showTitle() {
  activeRoute = null;
  sc = null;
  tea = null;
  pointer = null;
  setScreen("title");
  renderAll();
}

function startPlay(restore) {
  engaged = false;
  setScreen("play");
  enterStage(restore);
}

function showResult() {
  activeRoute = null;
  sc = null;
  tea = null;
  setScreen("result");
  renderAll();
}

$("continue").onclick = () => {
  sound.ensure();
  applySound();
  if (run) startPlay(true);
  else {
    run = newRun(meta.daysDone + 1);
    startPlay(false);
  }
};
$("newDay").onclick = () => {
  if (clock < newDayArmed) {
    newDayArmed = 0;
    sound.ensure();
    applySound();
    run = newRun(meta.daysDone + 1);
    startPlay(false);
    return;
  }
  newDayArmed = clock + 3;
  $("newDay").classList.add("armed");
  $("newDay").textContent = T.newDayConfirm;
  setTimeout(() => {
    if (clock >= newDayArmed) renderTitlePanel();
  }, 3100);
};
$("nextDay").onclick = () => {
  sound.ensure();
  run = newRun(meta.daysDone + 1);
  startPlay(false);
};
$("toTitle").onclick = () => showTitle();

// ---------- pause / resume ----------
function pause() {
  endStroke();
  sound.suspend();
  if (screen !== "play") return;
  if (tea) tea.holding = false;
  saveRun();
  // Before the first stroke there is nothing to interrupt: stay quiet and just carry on when back.
  if (!engaged) return;
  paused = true;
  $("pause").classList.add("show");
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
  else if (screen === "play" && !paused) sound.ensure();
});
window.addEventListener("pagehide", () => {
  endStroke();
  if (screen === "play") saveRun();
});
window.addEventListener("blur", () => {
  endStroke();
  sound.scrubOff();
  sound.pourOff();
});
$("resume").onclick = () => {
  paused = false;
  $("pause").classList.remove("show");
  sound.ensure();
};

// ---------- sound & language ----------
function applySound() {
  sound.setSfx(meta.sfx);
  sound.setBgm(meta.bgm);
}
$("sfx").onclick = () => {
  meta.sfx = !meta.sfx;
  sound.ensure();
  applySound();
  saveMeta();
  renderHeader();
};
$("bgm").onclick = () => {
  meta.bgm = !meta.bgm;
  sound.ensure();
  applySound();
  saveMeta();
  renderHeader();
};
$("lang").onclick = () => {
  meta.lang = meta.lang === "ko" ? "en" : "ko";
  T = TEXT[meta.lang];
  G = GUEST_TEXT[meta.lang];
  saveMeta();
  hideStory();
  hideSigh();
  renderAll();
  if ($("shareSheet").classList.contains("show")) buildShare(share?.fmt || meta.shareFmt);
};

// ---------- rendering: DOM ----------
function rankIndex() {
  let i = 0;
  RANK_AT.forEach((v, k) => {
    if (meta.totalStars >= v) i = k;
  });
  return i;
}

function renderHeader() {
  document.documentElement.lang = meta.lang;
  document.title = T.docTitle;
  $("brandName").textContent = T.brand;
  $("rankChip").textContent = `${T.rank[rankIndex()]} · ★${meta.totalStars}`;
  $("lang").textContent = T.langBtn;
  $("lang").setAttribute("aria-label", T.langLabel);
  $("sfx").textContent = meta.sfx ? T.sfxOn : T.sfxOff;
  $("sfx").setAttribute("aria-pressed", String(meta.sfx));
  $("bgm").textContent = meta.bgm ? T.bgmOn : T.bgmOff;
  $("bgm").setAttribute("aria-pressed", String(meta.bgm));
  $("pauseHead").textContent = T.pauseHead;
  $("pauseLine").textContent = T.pauseLine;
  $("resume").textContent = T.resume;
  $("footNote").textContent = T.footer;
  $("saveNote").textContent = storageOK ? T.savedNote : T.saveBlocked;
}

function setMood(m, seconds) {
  mood = m;
  moodUntil = clock + seconds;
  drawCardPortrait();
}

function sayLine(text, seconds, ouch) {
  lineOverride = { text, ouch: !!ouch };
  lineOverrideUntil = clock + seconds;
  $("line").textContent = "“" + text + "”";
  $("line").classList.toggle("ouch", !!ouch);
  const p = $("portrait");
  p.classList.add("bump");
  setTimeout(() => p.classList.remove("bump"), 220);
}

function drawCardPortrait() {
  const g = $("portrait").getContext("2d"),
    r = currentRoute();
  if (screen === "play" && r && r.kind === "guest") A.drawPortrait(g, r.id, mood);
  else if (screen === "play" && r) A.drawBreakPortrait(g, r.kind);
  else A.drawPortrait(g, "sol", "happy");
}

function greetLine(r) {
  const gt = guestText(r.id);
  const req = r.req;
  if (req && req.kind === "zone" && req.part === r.parts[activePos.part]) return gt.req[req.zone];
  if (req && req.kind === "order" && activePos.part === 0) return gt.req.order;
  if (activePos.part > 0) return gt.armAsk || gt.greet;
  if (r.evening) {
    const first = activePos.results.find((x) => x.id === r.id);
    return first && first.stars >= 2 ? gt.evening : gt.eveningSoft;
  }
  return (meta.journal[r.id]?.visits || 0) > 0 ? gt.back : gt.greet;
}

function renderCard() {
  const r = currentRoute();
  $("line").classList.remove("ouch");
  if (screen === "play" && r) {
    $("step").textContent = T.dayLabel(activePos.day);
    renderProgress();
    if (r.kind === "guest") {
      const gt = guestText(r.id),
        visits = meta.journal[r.id]?.visits || 0;
      $("who").textContent = gt.name;
      $("badge").textContent = visits > 0 ? T.regularBadge(visits + 1) : T.firstBadge;
      $("line").textContent = "“" + greetLine(r) + "”";
      $("req").textContent = reqChip(r);
      $("req").classList.toggle("ok", !!(sc && sc.reqDone));
    } else {
      $("who").textContent = T.breakName;
      $("badge").textContent = "";
      $("req").textContent = "";
      $("line").textContent = r.kind === "egg" ? T.breakEgg : T.breakTea;
    }
  } else if (screen === "result" && lastDay) {
    $("req").textContent = "";
    $("who").textContent = T.rank[rankIndex()];
    $("badge").textContent = "★" + meta.totalStars;
    $("step").textContent = "";
    $("line").textContent = T.resultLine;
  } else {
    $("req").textContent = "";
    $("who").textContent = T.titleHead;
    $("badge").textContent = "";
    $("step").textContent = "";
    $("line").textContent = T.titleLine;
  }
  drawCardPortrait();
}

// 0.4: an always-visible "spot 3/9" strip so the day has a visible end
function renderProgress() {
  const doneParts = activePos.results.length,
    cur = ROUTE[activePos.stage],
    pips = [];
  let k = 0;
  ROUTE.forEach((r, s) => {
    if (r.kind !== "guest") {
      pips.push(`<i class="brk${s < activePos.stage ? " done" : s === activePos.stage ? " now" : ""}"></i>`);
      return;
    }
    for (let p = 0; p < r.parts.length; p++, k++)
      pips.push(`<i class="${k < doneParts ? "done" : k === doneParts && cur?.kind === "guest" ? "now" : ""}"></i>`);
  });
  $("pips").innerHTML = pips.join("");
  $("progText").textContent =
    cur && cur.kind === "guest"
      ? T.progScrub(Math.min(doneParts + 1, DAY_PARTS), DAY_PARTS)
      : T.progBreak(doneParts, DAY_PARTS);
}

function reqChip(r) {
  const req = r.req;
  if (!req) return "";
  if (req.kind === "order") return activePos.part === 0 ? T.reqBadgeOrder(T.parts[r.parts[0]]) : "";
  if (req.part !== r.parts[activePos.part]) return "";
  return sc && sc.reqDone ? T.reqBadgeDone : T.reqBadge(T.zones[req.zone]);
}

function renderTitlePanel() {
  window.sopung.greet($("titlePanel"),meta.lang==="ko");
  $("titleHead").hidden = true;
  $("titleLine").hidden = true;
  $("howTo").textContent = T.howTo;
  const has = !!run;
  $("continue").textContent = has ? T.continueBtn(run.stage + 1, run.day) : T.startBtn;
  $("newDay").hidden = !has;
  $("newDay").classList.remove("armed");
  $("newDay").textContent = T.newDayBtn;
  $("notice").textContent = !storageOK ? T.saveBlocked : notice ? T[notice] : "";
}

function renderPanel() {
  if (screen !== "play") return;
  const r = currentRoute(),
    fin = $("finish");
  $("meterMark").style.display = tea ? "none" : "block";
  if (sc) {
    const p = percent();
    $("meterFill").style.width = p + "%";
    if (sc.kind === "egg") {
      $("task").textContent = T.taskEgg;
      $("percent").textContent = T.meterEgg(p);
      $("comfort").textContent = "";
    } else {
      $("task").textContent = T.taskScrub(T.parts[sc.kind]);
      $("percent").textContent = T.meterClean(p);
      const c = Math.round(sc.comfort);
      $("comfort").textContent = T.comfort(c);
      $("comfort").classList.toggle("low", c < 70);
    }
    $("hint").textContent =
      p >= 100
        ? T.perfect
        : p >= FINISH
          ? T.canFinish
          : hints.length
            ? T.hintFound
            : sc.kind === "egg"
              ? T.hintEgg
              : sc.zoneName && !sc.reqDone
                ? T.hintReq(T.zones[sc.zoneName])
                : T.hintScrub;
    const ready = p >= FINISH && !sc.finished;
    fin.disabled = !ready || busy;
    fin.classList.toggle("ready", ready && !busy);
    fin.textContent = ready || sc.finished ? (sc.kind === "egg" ? T.btnEggDone(p) : T.btnRinse(p)) : T.btnKeep(FINISH);
    board.setAttribute("aria-label", `${$("task").textContent}. ${$("percent").textContent}`);
  } else if (tea) {
    const p = Math.round(tea.pour * 100);
    $("task").textContent = `${T.taskTea} · ${Math.min(2, tea.cup + 1)}/2`;
    $("meterFill").style.width = p + "%";
    $("percent").textContent = T.meterTea(p);
    $("comfort").textContent = "";
    $("hint").textContent = tea.msg || T.hintTea(Math.round(tea.band[0] * 100), Math.round(tea.band[1] * 100));
    fin.disabled = true;
    fin.classList.remove("ready");
    fin.textContent = T.btnTeaWait;
    board.setAttribute("aria-label", `${T.taskTea}. ${T.meterTea(p)}`);
  }
}

function renderResultPanel() {
  const d = lastDay;
  if (!d) return;
  $("resultHead").textContent = T.resultHead(d.day);
  $("resultLine").textContent = T.resultLine;
  const list = $("resultList");
  list.innerHTML = "";
  for (const x of d.results) {
    const li = document.createElement("li"),
      name = document.createElement("span"),
      st = document.createElement("b");
    name.textContent = `${G[x.id].name} · ${T.parts[x.part]} · ${x.clean}%`;
    st.textContent = "★".repeat(x.stars) + "☆".repeat(3 - x.stars);
    li.append(name, st);
    list.appendChild(li);
  }
  const sum = d.results.reduce((a, x) => a + x.stars, 0),
    n = Math.max(1, d.results.length),
    avgClean = Math.round(d.results.reduce((a, x) => a + x.clean, 0) / n),
    avgComfort = Math.round(d.results.reduce((a, x) => a + x.comfort, 0) / n);
  const ri = rankIndex(),
    nextAt = RANK_AT[ri + 1],
    reqs = d.results.filter((x) => x.req),
    reqOk = reqs.filter((x) => x.reqDone).length;
  $("resultSummary").textContent =
    `${T.resultStars(sum, MAX_STARS)} · ${T.resultClean(avgClean)} · ${T.resultComfort(avgComfort)}\n` +
    (reqs.length ? T.resultReq(reqOk, reqs.length) + "\n" : "") +
    T.resultRank(T.rank[ri], meta.totalStars) +
    (nextAt ? ` · ${T.resultNextRank(nextAt - meta.totalStars, T.rank[ri + 1])}` : "");
  $("resultSummary").style.whiteSpace = "pre-line";
  $("journal").textContent =
    T.journalHead +
    ": " +
    GUEST_IDS.filter((id) => meta.journal[id])
      .map(
        (id) =>
          T.journalRow(G[id].name, meta.journal[id].visits, meta.journal[id].best) +
          (meta.stories[id]?.length ? ` · ${T.journalStories(meta.stories[id].length)}` : ""),
      )
      .join(" / ");
  $("nextDay").textContent = T.nextDay;
  $("toTitle").textContent = T.toTitle;
  $("shareOpen").textContent = T.shareOpen;
}

// ---------- share card ----------
let share = null; // { fmt, blob, url, file, grams }
function shareData() {
  const d = lastDay,
    reqs = d.results.filter((x) => x.req);
  return {
    day: d.day,
    results: d.results,
    stars: d.results.reduce((a, x) => a + x.stars, 0),
    maxStars: MAX_STARS,
    rank: T.rank[rankIndex()],
    grams: grimeGrams(d.results, d.day),
    reqDone: reqs.filter((x) => x.reqDone).length,
    reqTotal: reqs.length,
    lang: meta.lang,
  };
}
const coarse = () => {
  try {
    return matchMedia("(pointer: coarse)").matches;
  } catch {
    return false;
  }
};
async function buildShare(fmt) {
  if (!lastDay) return;
  const token = {};
  share = { fmt, token, blob: null, url: null, file: null };
  renderShareSheet();
  $("shareMsg").textContent = T.shareMaking;
  // let the sheet paint before the heavier drawing
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
  const data = shareData(),
    canvas = drawShareCard(data, T, fmt);
  const blob = await new Promise((r) => canvas.toBlob(r, "image/png"));
  if (!share || share.token !== token || !blob) return;
  const name = `korean-body-scrub-day${data.day}-${fmt === "square" ? "1x1" : "9x16"}.png`;
  share.blob = blob;
  share.url = URL.createObjectURL(blob);
  share.grams = data.grams;
  share.size = [canvas.width, canvas.height];
  try {
    share.file = new File([blob], name, { type: "image/png" });
  } catch {
    share.file = null;
  }
  share.name = name;
  $("shareImg").src = share.url;
  $("shareImg").hidden = false;
  $("shareMsg").textContent = coarse() ? T.shareHold : "";
  $("shareGo").disabled = false;
}
function renderShareSheet() {
  $("shareHead").textContent = T.shareHead;
  $("fmtTall").textContent = T.shareTall;
  $("fmtSquare").textContent = T.shareSquare;
  $("fmtTall").setAttribute("aria-pressed", String(share?.fmt !== "square"));
  $("fmtSquare").setAttribute("aria-pressed", String(share?.fmt === "square"));
  $("shareGo").textContent = T.shareGo;
  $("shareClose").textContent = T.shareClose;
  $("shareImg").alt = T.shareHead;
  $("shareSheet").dataset.fmt = share?.fmt || "tall";
}
function dropShareUrl() {
  if (share?.url) URL.revokeObjectURL(share.url);
}
function openShare() {
  sound.ensure();
  $("shareSheet").classList.add("show");
  $("shareImg").hidden = true;
  $("shareGo").disabled = true;
  dropShareUrl();
  buildShare(meta.shareFmt);
  setTimeout(() => $("shareClose").focus({ preventScroll: true }), 50);
}
function closeShare() {
  $("shareSheet").classList.remove("show");
  dropShareUrl();
  share = null;
  $("shareImg").removeAttribute("src");
}
function pickFormat(fmt) {
  if (share && share.fmt === fmt && share.blob) return;
  meta.shareFmt = fmt;
  saveMeta();
  $("shareGo").disabled = true;
  dropShareUrl();
  buildShare(fmt);
}
function downloadShare() {
  const a = document.createElement("a");
  a.href = share.url;
  a.download = share.name;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  shareLog.push({ via: "download", name: share.name });
  $("shareMsg").textContent = T.shareSaved + (coarse() ? " " + T.shareHold : "");
}
const shareLog = [];
async function doShare() {
  if (!share || !share.blob) return;
  sound.chime();
  const text = T.shareText(share.grams, GAME_URL);
  const files = share.file ? [share.file] : null;
  let canFiles = false;
  try {
    canFiles = !!(files && navigator.canShare && navigator.canShare({ files }));
  } catch {}
  // phones get the share sheet (with the picture); computers get a PNG download
  if (coarse() && canFiles && navigator.share) {
    try {
      await navigator.share({ files, text, title: T.shareTitle });
      shareLog.push({ via: "share", name: share.name, text });
      $("shareMsg").textContent = T.shareShared;
      return;
    } catch (e) {
      if (e && e.name === "AbortError") {
        shareLog.push({ via: "share-cancel" });
        $("shareMsg").textContent = T.shareHold;
        return;
      }
      shareLog.push({ via: "share-failed", err: String(e && e.name) });
    }
  }
  try {
    downloadShare();
  } catch {
    $("shareMsg").textContent = T.shareFail;
  }
}
$("shareOpen").onclick = openShare;
$("shareClose").onclick = closeShare;
$("fmtTall").onclick = () => pickFormat("tall");
$("fmtSquare").onclick = () => pickFormat("square");
$("shareGo").onclick = doShare;
$("shareSheet").addEventListener("click", (e) => {
  if (e.target === $("shareSheet")) closeShare();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("shareSheet").classList.contains("show")) closeShare();
});

function renderAll() {
  storageOK = storageOK && probeStorage();
  renderHeader();
  renderCard();
  if (screen === "title") renderTitlePanel();
  if (screen === "play") renderPanel();
  if (screen === "result") renderResultPanel();
}

function probeStorage() {
  try {
    localStorage.setItem("sonmat-probe", "1");
    localStorage.removeItem("sonmat-probe");
    return true;
  } catch {
    return false;
  }
}

// ---------- rendering: board ----------
function composeDirt() {
  compG.setTransform(1, 0, 0, 1, 0, 0);
  compG.clearRect(0, 0, comp.width, comp.height);
  const layersToDraw = sc.layers === 2 ? [[tex2, m2], [tex1, m1]] : [[tex1, m1]];
  for (const [tex, mask] of layersToDraw) {
    tmpG.setTransform(1, 0, 0, 1, 0, 0);
    tmpG.globalCompositeOperation = "source-over";
    tmpG.clearRect(0, 0, tmp.width, tmp.height);
    tmpG.drawImage(tex, 0, 0);
    tmpG.globalCompositeOperation = "destination-in";
    tmpG.imageSmoothingEnabled = true;
    tmpG.drawImage(mask, 0, 0, tmp.width, tmp.height);
    tmpG.globalCompositeOperation = "source-over";
    compG.drawImage(tmp, 0, 0);
  }
  sc.dirty = false;
}

function computeHints() {
  hints = [];
  if (!sc || sc.finished) return;
  const p = percent(),
    idle = clock - sc.lastInput;
  if (!(p >= 88 || (p >= 55 && idle > 1.6))) return;
  const B = 10;
  for (let by = 0; by < GH; by += B)
    for (let bx = 0; bx < GW; bx += B) {
      let m = 0,
        d = 0;
      for (let y = by; y < Math.min(GH, by + B); y++)
        for (let x = bx; x < Math.min(GW, bx + B); x++) {
          const i = y * GW + x;
          if (!sc.mask[i]) continue;
          m++;
          if (sc.work[i] < sc.cleanAt) d++;
        }
      if (d >= 3 && d / Math.max(1, m) > 0.12) hints.push({ x: (bx + B / 2) * CELL, y: (by + B / 2) * CELL, w: d });
    }
  hints.sort((a, b) => b.w - a.w);
  hints = hints.slice(0, 24);
}

function drawParticles(g) {
  for (const p of particles) {
    g.globalAlpha = clamp(p.life);
    if (p.type === "roll") {
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.fillStyle = p.shade < 0.5 ? "#8f826a" : "#a69a7e";
      A.rr(g, -p.len / 2, -1.6, p.len, 3.2, 1.6);
      g.fill();
      g.fillStyle = "rgba(255,250,235,0.35)";
      g.fillRect(-p.len / 2 + 1, -1.2, p.len - 2, 0.8);
      g.restore();
    } else if (p.type === "flake") {
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.fillStyle = p.shade < 0.5 ? "#a86c3f" : "#c98d5a";
      g.beginPath();
      g.moveTo(-p.len / 2, -p.len / 3);
      g.lineTo(p.len / 2, -p.len / 4);
      g.lineTo(p.len / 3, p.len / 3);
      g.lineTo(-p.len / 3, p.len / 2.5);
      g.closePath();
      g.fill();
      g.fillStyle = "#f6eadc";
      g.fillRect(-p.len / 4, -1, p.len / 2, 1.4);
      g.restore();
    } else if (p.type === "spark") {
      const s = p.r * (0.6 + 0.4 * Math.sin(p.life * 9));
      g.strokeStyle = "#fffbe8";
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(p.x - s, p.y);
      g.lineTo(p.x + s, p.y);
      g.moveTo(p.x, p.y - s);
      g.lineTo(p.x, p.y + s);
      g.stroke();
    } else if (p.type === "puff") {
      if (p.delay > 0) continue;
      // a soft "haa~" wisp: an S-curve that widens as it fades
      const k = 1 - p.life,
        s = p.r * (1 + k * 1.6);
      g.globalAlpha = clamp(p.life) * 0.85;
      g.strokeStyle = "#fffdf4";
      g.lineWidth = 2.4;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(p.x, p.y + s);
      g.quadraticCurveTo(p.x + s, p.y + s * 0.4, p.x, p.y);
      g.quadraticCurveTo(p.x - s, p.y - s * 0.4, p.x, p.y - s);
      g.stroke();
    } else if (p.type === "drop") {
      g.fillStyle = "rgba(200,232,240,0.85)";
      g.beginPath();
      g.ellipse(p.x, p.y, p.r * 0.7, p.r * 1.4, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.globalAlpha = 1;
}

function drawScrub(g) {
  // with each sigh the guest's body sinks a little and comes back, like shoulders letting go
  const since = clock - sc.sighAt,
    sink = !REDUCED && since < 0.9 ? Math.sin((since / 0.9) * Math.PI) * 3 : 0;
  g.save();
  if (sink) {
    g.translate(W / 2, H);
    g.scale(1 + sink * 0.002, 1 - sink * 0.006);
    g.translate(-W / 2, -H);
  }
  g.drawImage(base, 0, 0, W, H);
  if (sc.dirty) composeDirt();
  if (anim && anim.type === "rinse") {
    const k = clamp(anim.t / 0.95),
      front = -30 + k * (H + 60);
    g.save();
    g.beginPath();
    g.rect(0, front, W, H);
    g.clip();
    g.drawImage(comp, 0, 0, W, H);
    g.restore();
    const wg = g.createLinearGradient(0, front - 70, 0, front + 6);
    wg.addColorStop(0, "rgba(190,228,238,0)");
    wg.addColorStop(1, "rgba(190,228,238,0.6)");
    g.fillStyle = wg;
    g.beginPath();
    g.moveTo(0, front - 70);
    g.lineTo(W, front - 70);
    for (let x = W; x >= 0; x -= 10) g.lineTo(x, front + Math.sin(x * 0.07 + anim.t * 12) * 4);
    g.closePath();
    g.fill();
  } else if (!(anim && anim.type === "shine")) {
    g.drawImage(comp, 0, 0, W, H);
  }
  g.restore();
  if (sc.finished && sc.kind !== "egg" && anim && anim.type !== "rinse") {
    const { path } = regionFor(sc.kind);
    g.save();
    g.clip(path);
    const sx = ((clock * 90) % (W + 200)) - 100;
    const sg = g.createLinearGradient(sx - 40, 0, sx + 40, 0);
    sg.addColorStop(0, "rgba(255,255,255,0)");
    sg.addColorStop(0.5, "rgba(255,255,255,0.22)");
    sg.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = sg;
    g.fillRect(0, 0, W, H);
    g.restore();
  }
  if (anim && anim.type === "egg") {
    A.drawEggScene(g, clamp(anim.t * 2));
  }
  // the requested area: warm tint and a dotted edge until it is done
  if (sc.zoneTest && !sc.reqDone && !sc.finished) drawZone(g);
  // remaining-spot rings
  if (hints.length && !pointer) {
    const pulse = 0.5 + 0.5 * Math.sin(clock * 5);
    for (const h of hints) {
      g.strokeStyle = `rgba(255,248,196,${0.55 + 0.35 * pulse})`;
      g.lineWidth = 2.2;
      g.beginPath();
      g.arc(h.x, h.y, 8 + pulse * 3, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = "rgba(61,138,88,0.5)";
      g.lineWidth = 1;
      g.stroke();
    }
  }
  drawParticles(g);
  // tutorial ghost before the very first stroke of a part
  if (!sc.touched && !pointer && !sc.finished) {
    const gx = 170 + Math.sin(clock * 2.6) * 60,
      gy = sc.kind === "arm" ? 170 : 210;
    g.globalAlpha = 0.6;
    if (sc.kind === "egg") A.drawFingertip(g, gx, gy);
    else A.drawMitt(g, gx, gy, -0.3 + Math.cos(clock * 2.6) * 0.15, 0.3, false);
    g.globalAlpha = 1;
  }
  if (pointer && !sc.finished) {
    if (sc.kind === "egg") A.drawFingertip(g, pointer.x, pointer.y);
    else A.drawMitt(g, pointer.x, pointer.y, pointer.ang, pointer.squash, clock < moodUntil && mood === "ouch");
  } else if (hover && !sc.finished && sc.kind !== "egg") {
    g.globalAlpha = 0.55;
    A.drawMitt(g, hover.x, hover.y, -0.3, 0, false);
    g.globalAlpha = 1;
  }
}

// Each zone is a simple band, so it is drawn as a tinted band with dashed edges.
const ZONE_BAND = {
  shoulders: { y0: 0, y1: 172 },
  lower: { y0: 250, y1: H },
  spine: { x0: 132, x1: 208 },
  upper: { y0: 0, y1: 178 },
  fore: { y0: 198, y1: H },
};
function drawZone(g) {
  const { path } = regionFor(sc.kind),
    b = ZONE_BAND[sc.zoneName],
    dirtTop = sc.kind === "arm" ? 46 : 106,
    dirtBot = sc.kind === "arm" ? 314 : 318;
  const x0 = b.x0 ?? 0,
    x1 = b.x1 ?? W,
    y0 = Math.max(b.y0 ?? 0, dirtTop),
    y1 = Math.min(b.y1 ?? H, dirtBot);
  const pulse = 0.5 + 0.5 * Math.sin(clock * 3);
  g.save();
  g.clip(path);
  g.globalAlpha = 0.16 + 0.1 * pulse;
  g.fillStyle = "#ffd88a";
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.globalAlpha = 0.6 + 0.3 * pulse;
  g.strokeStyle = "#fff2c8";
  g.lineWidth = 2;
  g.setLineDash([6, 5]);
  g.lineDashOffset = -clock * 8;
  g.beginPath();
  if (b.x0 !== undefined) {
    for (const x of [x0, x1]) {
      g.moveTo(x, y0);
      g.lineTo(x, y1);
    }
  } else {
    for (const y of [y0, y1]) {
      if (y <= dirtTop || y >= dirtBot) continue;
      g.moveTo(0, y);
      g.lineTo(W, y);
    }
  }
  g.stroke();
  g.restore();
}

function render() {
  bg.setTransform(S, 0, 0, S, 0, 0);
  bg.clearRect(0, 0, W, H);
  if (screen === "title") A.drawTitleScene(bg, clock, T.brand);
  else if (screen === "result") {
    const sum = lastDay ? lastDay.results.reduce((a, x) => a + x.stars, 0) : 0;
    A.drawResultScene(bg, clock, sum, MAX_STARS);
  } else if (sc) drawScrub(bg);
  else if (tea) A.drawTeaScene(bg, tea, clock);
}

// ---------- main loop ----------
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!paused) {
    clock += dt;
    update(dt);
  }
  render();
  requestAnimationFrame(frame);
}

function update(dt) {
  for (const p of particles) {
    if (p.type === "roll" || p.type === "flake") {
      p.vy += 520 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.life -= dt / 1.15;
    } else if (p.type === "drop") {
      p.y += p.vy * dt;
      p.x += p.vx * dt;
      p.life -= dt / 1.2;
    } else if (p.type === "puff") {
      if (p.delay > 0) p.delay -= dt;
      else {
        p.y += p.vy * dt;
        p.life -= dt / 1.3;
      }
    } else p.life -= dt / 0.7;
  }
  particles = particles.filter((p) => p.life > 0 && p.y < H + 20);
  if (anim) {
    anim.t += dt;
    if (anim.type === "rinse" && anim.t > 1.0) anim = { type: "shine", t: 0 };
  }
  if (screen !== "play") return;
  if (sc && !sc.finished) {
    sc.seconds += dt;
    if (pointer && clock - lastScrubSound > 0.09) sound.scrubOff();
    hintClock -= dt;
    if (hintClock <= 0) {
      hintClock = 0.35;
      const had = hints.length;
      computeHints();
      if (!!had !== !!hints.length) renderPanel();
    }
  }
  if (tea) {
    if (tea.holding && !paused) {
      tea.pour = Math.min(1, tea.pour + dt / 4.2);
      sound.pour(tea.pour);
      if (tea.pour >= 1) {
        tea.holding = false;
        sound.pourOff();
        pointer = null;
        tea.spill = 1;
        tea.msg = T.teaSpill;
        tea.lockUntil = clock + 0.9;
        buzz(40);
        setTimeout(() => {
          if (tea) {
            tea.pour = 0;
            renderPanel();
          }
        }, 850);
      }
      renderPanel();
    }
    if (tea.spill > 0) tea.spill = Math.max(0, tea.spill - dt / 0.9);
  }
  if (lineOverride && clock > lineOverrideUntil) {
    lineOverride = null;
    $("line").classList.remove("ouch");
    const r = currentRoute();
    if (r && r.kind === "guest" && sc && !sc.finished) $("line").textContent = "“" + greetLine(r) + "”";
  }
  if (mood !== "calm" && clock > moodUntil) setMood("calm", 0);
  saveClock += dt;
  if (dirtySave && saveClock > 2.5 && !pointer) {
    saveClock = 0;
    saveRun();
  }
}

// ---------- layout ----------
function fit() {
  const wrap = $("stageWrap"),
    stage = $("stage");
  const aw = wrap.clientWidth - 12,
    ah = wrap.clientHeight - 12;
  let w = Math.min(aw, (ah * W) / H, 420);
  w = Math.max(100, Math.floor(w));
  stage.style.width = w + "px";
  stage.style.height = Math.round((w * H) / W) + "px";
}
new ResizeObserver(fit).observe($("stageWrap"));
window.addEventListener("resize", fit);

// read-only status for automated checks
window.__sonmat = {
  version: VERSION,
  status: () => ({
    screen,
    paused,
    busy,
    day: run?.day ?? lastDay?.day ?? null,
    stage: run?.stage ?? null,
    part: run?.part ?? null,
    kind: sc ? sc.kind : tea ? "tea" : null,
    guest: sc?.guestId ?? null,
    percent: percent(),
    total: sc?.total ?? 0,
    comfort: sc ? Math.round(sc.comfort) : null,
    finished: sc?.finished ?? null,
    beat: sc?.beat ?? null,
    outerCue: sc?.outerCue ?? null,
    doneShown: $("done").classList.contains("show"),
    finishEnabled: !$("finish").disabled,
    tea: tea ? { cup: tea.cup, pour: tea.pour, band: tea.band, holding: tea.holding } : null,
    results: (run || lastDay)?.results?.slice() ?? [],
    meta: JSON.parse(JSON.stringify(meta)),
    audio: sound.state,
    storageOK,
    hints: hints.length,
    seconds: sc ? Math.round(sc.seconds) : null,
    plan: run?.plan ?? null,
    req: sc?.zoneName ? { zone: sc.zoneName, clean: sc.zoneClean, total: sc.zoneTotal, done: sc.reqDone } : null,
    parts: activeRoute?.parts ?? null,
    prog: $("progText").textContent,
    story: $("story").classList.contains("show") ? { guest: $("story").dataset.guest, n: +$("story").dataset.n, text: $("storyText").textContent } : null,
    share: share ? { fmt: share.fmt, ready: !!share.blob, size: share.size ?? null, name: share.name ?? null, grams: share.grams ?? null } : null,
    shareLog: shareLog.slice(),
  }),
  // centres (board units) of 6x6-cell blocks that still hold grime
  spots: () => {
    const out = [];
    if (!sc) return out;
    for (let by = 0; by < GH; by += 6)
      for (let bx = 0; bx < GW; bx += 6) {
        let d = 0;
        for (let y = by; y < Math.min(GH, by + 6); y++)
          for (let x = bx; x < Math.min(GW, bx + 6); x++) {
            const i = y * GW + x;
            if (sc.mask[i] && sc.work[i] < sc.cleanAt) d++;
          }
        if (d) out.push([(bx + 3) * CELL, (by + 3) * CELL, d]);
      }
    return out;
  },
};

storageOK = probeStorage();
applySound();
showTitle();
requestAnimationFrame(frame);
