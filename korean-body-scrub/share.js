// "Today's scrub card": a shareable PNG drawn entirely in code (no server, no network).
import * as A from "./art.js";

export const GAME_URL = "https://k-gamer.itch.io/sonmat-scrub-house";
export const FORMATS = { tall: [1080, 1920], square: [1080, 1080] };
const FONT = 'ui-rounded, "Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif';
const INK = "#244d43",
  SOFT = "#5d7a68",
  PAPER = "#fff9e9",
  EDGE = "#e6dcc2",
  RED = "#b5432f",
  TOWEL = "#3d8a58",
  GOLD = "#b77d36";

// Grams of grime: a playful, slightly exaggerated figure. Backs give more than arms,
// and it scales with how clean each part got, so a careful day reads heavier.
export function grimeGrams(results, day) {
  let g = 0;
  for (const r of results) g += (r.clean / 100) * (r.part === "back" ? 5.2 : 3.4);
  const wobble = 0.96 + A.rng(day * 131 + 7)() * 0.08;
  return Math.round(g * wobble * 10) / 10;
}

// The guest whose back came out cleanest is the "photo" on the card.
export function featuredGuest(results) {
  let best = null;
  for (const r of results) if (r.part === "back" && (!best || r.clean >= best.clean)) best = r;
  return best ? best.id : "sol";
}

function font(g, weight, px) {
  g.font = `${weight} ${px}px ${FONT}`;
}
// shrink a line until it fits the width
function fit(g, text, maxW, weight, px, min = 18) {
  font(g, weight, px);
  while (px > min && g.measureText(text).width > maxW) font(g, weight, (px -= 2));
  return px;
}
function text(g, s, x, y, weight, px, color, align = "center", maxW = 9999) {
  fit(g, s, maxW, weight, px);
  g.fillStyle = color;
  g.textAlign = align;
  g.textBaseline = "middle";
  g.fillText(s, x, y);
}

function tileBackground(g, w, h) {
  const size = 96;
  g.fillStyle = "#bfd5c9";
  g.fillRect(0, 0, w, h);
  let row = 0;
  for (let y = 0; y < h; y += size, row++)
    for (let x = row % 2 ? -size / 2 : 0, col = 0; x < w; x += size, col++) {
      g.fillStyle = (row + col) % 5 === 0 ? "#e7f2ec" : "#d8e9e0";
      A.rr(g, x + 4, y + 4, size - 8, size - 8, 12);
      g.fill();
      g.strokeStyle = "rgba(255,255,255,0.5)";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x + 16, y + 13);
      g.lineTo(x + size - 26, y + 13);
      g.stroke();
    }
  // soft steam
  for (let i = 0; i < 6; i++) {
    const x = (i * 397) % w,
      y = 120 + ((i * 613) % (h - 240)),
      r = 160 + (i % 3) * 60;
    const gr = g.createRadialGradient(x, y, 4, x, y, r);
    gr.addColorStop(0, "rgba(255,255,255,0.32)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

function woodSign(g, x, y, w, h) {
  g.fillStyle = "#7a5432";
  A.rr(g, x, y, w, h, 28);
  g.fill();
  g.fillStyle = "#f6ead0";
  A.rr(g, x + 16, y + 16, w - 32, h - 32, 18);
  g.fill();
  // nails
  g.fillStyle = "#a9b5ae";
  for (const nx of [x + 34, x + w - 34]) {
    g.beginPath();
    g.arc(nx, y + h / 2, 7, 0, Math.PI * 2);
    g.fill();
  }
}

function stamp(g, x, y, r, label) {
  g.save();
  g.translate(x, y);
  g.rotate(-0.16);
  // a paper disc first, so the photo never shows through the seal
  g.fillStyle = "#fff6e4";
  g.shadowColor = "rgba(36,77,67,0.25)";
  g.shadowBlur = r * 0.18;
  g.shadowOffsetY = r * 0.05;
  g.beginPath();
  g.arc(0, 0, r * 1.06, 0, Math.PI * 2);
  g.fill();
  g.shadowColor = "transparent";
  g.globalAlpha = 0.92;
  g.strokeStyle = RED;
  g.lineWidth = r * 0.09;
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.stroke();
  g.lineWidth = r * 0.035;
  g.beginPath();
  g.arc(0, 0, r * 0.84, 0, Math.PI * 2);
  g.stroke();
  font(g, 800, r * 0.62);
  g.fillStyle = RED;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(label, 0, r * 0.05);
  g.restore();
}

function starIcon(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      rad = i % 2 ? r * 0.45 : r;
    g.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  g.closePath();
  g.fillStyle = "#e6a93a";
  g.fill();
  g.strokeStyle = GOLD;
  g.lineWidth = Math.max(2, r * 0.12);
  g.stroke();
}

// Before / after photo of one guest's back: grime on the left, clean and glowing on the right.
function beforeAfter(g, x, y, w, guestId, seed, T) {
  const k = w / A.W,
    h = A.H * k;
  const make = () => {
    const c = A.makeCanvas(Math.round(w), Math.round(h)),
      cg = c.getContext("2d");
    cg.setTransform(k, 0, 0, k, 0, 0);
    return [c, cg];
  };
  const [clean, cleanG] = make();
  A.drawBackScene(cleanG, guestId);
  const [dirt, dirtG] = make();
  A.grimeTexture(dirtG, A.backTorso, A.backDirt, seed + 7, 2);
  const [dirt1, dirt1G] = make();
  A.grimeTexture(dirt1G, A.backTorso, A.backDirt, seed, 1);
  dirtG.setTransform(1, 0, 0, 1, 0, 0);
  dirtG.drawImage(dirt1, 0, 0);

  g.save();
  A.rr(g, x, y, w, h, 26);
  g.clip();
  g.drawImage(clean, x, y);
  // diagonal split: grime stays on the left part
  const top = x + w * 0.56,
    bot = x + w * 0.44;
  g.save();
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(top, y);
  g.lineTo(bot, y + h);
  g.lineTo(x, y + h);
  g.closePath();
  g.clip();
  g.drawImage(dirt, x, y);
  g.restore();
  // a soft sheen on the clean side
  g.save();
  g.beginPath();
  g.moveTo(top, y);
  g.lineTo(x + w, y);
  g.lineTo(x + w, y + h);
  g.lineTo(bot, y + h);
  g.closePath();
  g.clip();
  g.setTransform(k, 0, 0, k, x, y);
  g.clip(A.backTorso);
  g.setTransform(1, 0, 0, 1, 0, 0);
  const sg = g.createLinearGradient(x + w * 0.5, y, x + w, y + h * 0.6);
  sg.addColorStop(0, "rgba(255,255,255,0)");
  sg.addColorStop(0.5, "rgba(255,255,255,0.22)");
  sg.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = sg;
  g.fillRect(x, y, w, h);
  g.restore();
  // sparkles on the clean side
  const r = A.rng(seed + 3);
  g.strokeStyle = "#fffbe8";
  g.lineWidth = Math.max(2, w * 0.006);
  for (let i = 0; i < 7; i++) {
    const sx = x + w * (0.6 + r() * 0.3),
      sy = y + h * (0.3 + r() * 0.45),
      s = w * (0.014 + r() * 0.016);
    g.beginPath();
    g.moveTo(sx - s, sy);
    g.lineTo(sx + s, sy);
    g.moveTo(sx, sy - s);
    g.lineTo(sx, sy + s);
    g.stroke();
  }
  // divider line with a towel-green edge
  g.strokeStyle = "#fff9e9";
  g.lineWidth = Math.max(5, w * 0.012);
  g.beginPath();
  g.moveTo(top, y - 4);
  g.lineTo(bot, y + h + 4);
  g.stroke();
  g.strokeStyle = TOWEL;
  g.lineWidth = Math.max(2, w * 0.004);
  g.stroke();
  g.restore();
  // labels
  const pill = (label, px, py, fill, color) => {
    const fs = Math.round(w * 0.05);
    font(g, 800, fs);
    const tw = g.measureText(label).width + fs * 1.2;
    g.fillStyle = fill;
    A.rr(g, px, py, tw, fs * 1.7, fs * 0.85);
    g.fill();
    g.fillStyle = color;
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.fillText(label, px + fs * 0.6, py + fs * 0.88);
    return tw;
  };
  const pad = w * 0.035;
  pill(T.cardBefore, x + pad, y + pad, "rgba(98,82,60,0.86)", "#fff9e9");
  font(g, 800, Math.round(w * 0.05));
  const aw = g.measureText(T.cardAfter).width + Math.round(w * 0.05) * 1.2;
  pill(T.cardAfter, x + w - pad - aw, y + pad, "rgba(61,138,88,0.92)", "#fff9e9");
  return h;
}

function frame(g, x, y, w, h) {
  g.fillStyle = EDGE;
  A.rr(g, x, y + 12, w, h, 34);
  g.fill();
  g.fillStyle = PAPER;
  A.rr(g, x, y, w, h, 34);
  g.fill();
}

function challengePill(g, cx, cy, maxW, label, px) {
  fit(g, label, maxW - px * 1.6, 800, px);
  const tw = Math.min(maxW, g.measureText(label).width + px * 1.6),
    h = px * 1.9;
  g.fillStyle = "#2a6340";
  A.rr(g, cx - tw / 2, cy - h / 2 + 8, tw, h, h / 2);
  g.fill();
  g.fillStyle = TOWEL;
  A.rr(g, cx - tw / 2, cy - h / 2, tw, h, h / 2);
  g.fill();
  g.fillStyle = "#fff9e9";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(label, cx, cy + 2);
}

/**
 * data: { day, results, stars, maxStars, rank, grams, reqDone, reqTotal, lang }
 * Returns the canvas.
 */
export function drawShareCard(data, T, format) {
  const [w, h] = FORMATS[format] || FORMATS.tall;
  const c = A.makeCanvas(w, h),
    g = c.getContext("2d");
  tileBackground(g, w, h);
  const guest = featuredGuest(data.results),
    seed = data.day * 97 + 13,
    eggs = (data.grams / 60).toFixed(1),
    brand = data.lang === "ko" ? "목욕탕 때밀이" : "Korean Body Scrub";
  const statBits = [T.cardStarsLine(data.stars, data.maxStars), data.rank];
  if (data.reqTotal) statBits.push(T.cardReq(data.reqDone, data.reqTotal));
  const footer = (data.lang === "ko" ? "목욕탕 때밀이 · " : "") + "Korean Body Scrub · " + GAME_URL.replace("https://", "");

  if (format === "square") {
    woodSign(g, 60, 46, 960, 150);
    text(g, brand, 540, 103, 800, 56, INK, "center", 820);
    text(g, T.cardTitle(data.day), 540, 157, 700, 30, SOFT, "center", 820);
    // photo on the left
    frame(g, 52, 232, 506, 600);
    beforeAfter(g, 72, 252, 466, guest, seed, T);
    stamp(g, 500, 790, 66, T.cardStamp);
    // numbers on the right
    const cx = 800;
    text(g, T.cardGrimeLabel, cx, 300, 700, 36, SOFT, "center", 420);
    font(g, 900, 132);
    text(g, `${data.grams}g`, cx, 410, 900, 132, INK, "center", 430);
    text(g, T.cardEgg(eggs), cx, 500, 700, 30, SOFT, "center", 420);
    g.strokeStyle = "#c9d9cd";
    g.lineWidth = 3;
    g.setLineDash([10, 10]);
    g.beginPath();
    g.moveTo(610, 556);
    g.lineTo(990, 556);
    g.stroke();
    g.setLineDash([]);
    starIcon(g, cx, 626, 40);
    text(g, `${data.stars} / ${data.maxStars}`, cx, 700, 800, 42, GOLD, "center", 420);
    statBits.slice(1).forEach((s, i) => text(g, s, cx, 756 + i * 50, 800, 34, INK, "center", 420));
    challengePill(g, 540, 930, 900, T.cardChallenge, 52);
    text(g, footer, 540, 1030, 600, 26, "#4f6d5c", "center", 980);
    return c;
  }

  // tall 9:16 — everything that matters sits inside y 140..1730, clear of story UI
  woodSign(g, 110, 140, 860, 200);
  text(g, brand, 540, 218, 800, 80, INK, "center", 720);
  text(g, T.cardTitle(data.day), 540, 288, 700, 38, SOFT, "center", 720);
  frame(g, 160, 384, 760, 856);
  const ph = beforeAfter(g, 190, 410, 700, guest, seed, T);
  stamp(g, 850, 410 + ph - 24, 92, T.cardStamp);
  text(g, T.cardGrimeLabel, 540, 1318, 700, 42, SOFT, "center", 900);
  text(g, `${data.grams}g`, 540, 1428, 900, 160, INK, "center", 900);
  text(g, T.cardEgg(eggs), 540, 1522, 700, 36, SOFT, "center", 900);
  text(g, statBits.join("  ·  "), 540, 1588, 800, 38, INK, "center", 920);
  challengePill(g, 540, 1684, 900, T.cardChallenge, 50);
  text(g, footer, 540, 1790, 600, 28, "#4f6d5c", "center", 1000);
  return c;
}
