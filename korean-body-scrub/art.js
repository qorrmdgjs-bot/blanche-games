// All illustrations are drawn in code on a 340x390 logical board.
export const W = 340,
  H = 390;

export const GUESTS = {
  sol: { skin: "#efc9a4", shade: "#d6a983", hair: "#d4d0c8", hairDark: "#a9a49b", style: "bun", accent: "#6c8b74" },
  yun: { skin: "#dba67d", shade: "#bd8860", hair: "#2b2523", hairDark: "#120f0e", style: "short", accent: "#c4733f" },
  haru: { skin: "#f4d5b6", shade: "#dcb18c", hair: "#6e4a32", hairDark: "#47301f", style: "clip", accent: "#7a86b8" },
  bori: { skin: "#c98f67", shade: "#a9704d", hair: "#3a2c22", hairDark: "#1f1610", style: "buzz", accent: "#3f8fa3" },
  garam: { skin: "#91603f", shade: "#70472c", hair: "#211815", hairDark: "#0c0807", style: "curly", accent: "#b5655c" },
};

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

export function rr(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function ell(g, x, y, rx, ry, rot = 0) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
}

function tiles(g, base, light, grout, size, y0 = 0, y1 = H) {
  g.fillStyle = grout;
  g.fillRect(0, y0, W, y1 - y0);
  let row = 0;
  for (let y = y0; y < y1; y += size, row++)
    for (let x = row % 2 ? -size / 2 : 0, col = 0; x < W; x += size, col++) {
      g.fillStyle = (row + col) % 5 === 0 ? light : base;
      rr(g, x + 1.5, y + 1.5, size - 3, size - 3, 4);
      g.fill();
      g.strokeStyle = "rgba(255,255,255,0.45)";
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(x + 5, y + 4);
      g.lineTo(x + size - 9, y + 4);
      g.stroke();
    }
}

function steam(g, t, alpha = 0.22) {
  for (let i = 0; i < 4; i++) {
    const x = 40 + i * 85 + Math.sin(t * 0.4 + i) * 12,
      y = 70 + ((i * 53 + t * 9) % 60),
      r = 30 + (i % 2) * 14;
    const gr = g.createRadialGradient(x, y, 2, x, y, r);
    gr.addColorStop(0, `rgba(255,255,255,${alpha})`);
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    ell(g, x, y, r, r * 0.7);
    g.fill();
  }
}

function wood(g) {
  const cols = ["#cf9f6c", "#c79563", "#d3a674"];
  for (let i = 0, x = 0; x < W; i++, x += 38) {
    g.fillStyle = cols[i % 3];
    g.fillRect(x, 0, 38, H);
    g.strokeStyle = "rgba(120,72,36,0.35)";
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x + 0.5, 0);
    g.lineTo(x + 0.5, H);
    g.stroke();
    g.strokeStyle = "rgba(140,90,46,0.18)";
    g.lineWidth = 1;
    for (let k = 0; k < 4; k++) {
      g.beginPath();
      const ox = x + 7 + k * 8;
      g.moveTo(ox, 0);
      g.bezierCurveTo(ox + 5, 120, ox - 4, 260, ox + 3, H);
      g.stroke();
    }
  }
}

// ---------- Back (seated, seen from behind) ----------
export const backTorso = new Path2D(
  "M170 102 C140 102 100 108 78 122 C64 130 60 150 64 176 C68 214 76 258 84 296 L86 336 L254 336 L256 296 C264 258 272 214 276 176 C280 150 276 130 262 122 C240 108 200 102 170 102 Z",
);
const leftArm = new Path2D("M76 126 C54 138 44 170 42 214 C40 256 42 292 48 324 L78 326 C74 292 72 254 74 216 C76 186 84 152 92 132 Z");
const rightArm = new Path2D("M264 126 C286 138 296 170 298 214 C300 256 298 292 292 324 L262 326 C266 292 268 254 266 216 C264 186 256 152 248 132 Z");

export function backDirt(x, y) {
  return y >= 106 && y <= 318;
}

function hairBack(g, c) {
  const style = c.style;
  g.fillStyle = c.skin;
  ell(g, 131, 62, 7, 11);
  g.fill();
  ell(g, 209, 62, 7, 11);
  g.fill();
  if (style === "buzz") {
    g.fillStyle = c.skin;
    ell(g, 170, 58, 38, 42);
    g.fill();
    g.globalAlpha = 0.82;
    g.fillStyle = c.hair;
    ell(g, 170, 54, 39, 39);
    g.fill();
    g.globalAlpha = 1;
    const r = rng(7);
    g.fillStyle = c.hairDark;
    for (let i = 0; i < 140; i++) {
      const a = r() * Math.PI * 2,
        d = Math.sqrt(r());
      g.fillRect(170 + Math.cos(a) * d * 36, 54 + Math.sin(a) * d * 36, 1.2, 1.2);
    }
    return;
  }
  if (style === "curly") {
    g.fillStyle = c.hair;
    ell(g, 170, 54, 42, 44);
    g.fill();
    for (let i = 0; i < 22; i++) {
      const a = Math.PI * 0.9 + (i / 21) * Math.PI * 1.2 - 0.05;
      ell(g, 170 + Math.cos(a) * 41, 52 + Math.sin(a) * 41, 10, 10);
      g.fill();
    }
    for (let i = 0; i < 6; i++) {
      ell(g, 140 + i * 12, 86 + (i % 2) * 3, 9, 8);
      g.fill();
    }
    g.strokeStyle = c.hairDark;
    g.lineWidth = 1.6;
    const r = rng(11);
    for (let i = 0; i < 26; i++) {
      g.beginPath();
      g.arc(140 + r() * 60, 25 + r() * 60, 4 + r() * 3, r() * 6, r() * 6 + 3);
      g.stroke();
    }
    return;
  }
  g.fillStyle = c.hair;
  g.beginPath();
  g.ellipse(170, 54, 40, 42, 0, Math.PI * 0.92, Math.PI * 2.08);
  g.lineTo(204, 82);
  g.quadraticCurveTo(170, style === "short" ? 98 : 92, 136, 82);
  g.closePath();
  g.fill();
  g.strokeStyle = c.hairDark;
  g.globalAlpha = 0.45;
  g.lineWidth = 1.4;
  const top = style === "bun" ? 20 : style === "clip" ? 36 : 14;
  for (let i = -5; i <= 5; i++) {
    g.beginPath();
    g.moveTo(170 + i * 6.5, 88 - Math.abs(i) * 0.6);
    g.quadraticCurveTo(170 + i * 5, 55, 170 + i * 1.6, top + 10);
    g.stroke();
  }
  g.globalAlpha = 1;
  if (style === "bun") {
    g.fillStyle = c.hair;
    ell(g, 170, 18, 17, 15);
    g.fill();
    g.strokeStyle = c.hairDark;
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(170, 18, 9, 0.3, 5.3);
    g.stroke();
    g.fillStyle = c.accent;
    rr(g, 158, 29, 24, 5, 2.5);
    g.fill();
  }
  if (style === "clip") {
    g.fillStyle = c.hair;
    ell(g, 170, 34, 26, 13);
    g.fill();
    g.fillStyle = c.accent;
    rr(g, 150, 26, 40, 12, 5);
    g.fill();
    g.fillStyle = "rgba(255,255,255,0.35)";
    for (let i = 0; i < 6; i++) g.fillRect(154 + i * 6, 36, 3, 6);
  }
}

export function drawBackScene(g, id) {
  const c = GUESTS[id];
  tiles(g, "#d8e9e0", "#e7f2ec", "#bfd5c9", 30);
  steam(g, 2, 0.28);
  // brass basin by the stool
  g.fillStyle = "#c08b2e";
  ell(g, 312, 374, 44, 18);
  g.fill();
  g.fillStyle = "#e5b450";
  ell(g, 312, 368, 42, 15);
  g.fill();
  g.fillStyle = "#bfe0e4";
  ell(g, 312, 368, 33, 10);
  g.fill();
  // arms behind the torso
  for (const arm of [leftArm, rightArm]) {
    g.fillStyle = c.shade;
    g.fill(arm);
  }
  g.save();
  g.clip(backTorso);
  const lg = g.createLinearGradient(60, 0, 280, 0);
  lg.addColorStop(0, c.shade);
  lg.addColorStop(0.22, c.skin);
  lg.addColorStop(0.78, c.skin);
  lg.addColorStop(1, c.shade);
  g.fillStyle = lg;
  g.fillRect(0, 0, W, H);
  const hl = g.createRadialGradient(150, 170, 10, 150, 170, 120);
  hl.addColorStop(0, "rgba(255,255,255,0.16)");
  hl.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = hl;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(120,70,40,0.16)";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(170, 118);
  g.bezierCurveTo(168, 180, 172, 240, 170, 304);
  g.stroke();
  g.beginPath();
  g.moveTo(112, 142);
  g.quadraticCurveTo(140, 182, 134, 212);
  g.moveTo(228, 142);
  g.quadraticCurveTo(200, 182, 206, 212);
  g.stroke();
  g.restore();
  // neck and head
  const ng = g.createLinearGradient(150, 0, 190, 0);
  ng.addColorStop(0, c.shade);
  ng.addColorStop(0.5, c.skin);
  ng.addColorStop(1, c.shade);
  g.fillStyle = ng;
  rr(g, 151, 82, 38, 30, 10);
  g.fill();
  hairBack(g, c);
  // towel round the waist
  g.fillStyle = "#f7f0de";
  g.beginPath();
  g.moveTo(58, 322);
  g.quadraticCurveTo(170, 304, 282, 322);
  g.lineTo(290, 392);
  g.lineTo(50, 392);
  g.closePath();
  g.fill();
  g.strokeStyle = c.accent;
  g.lineWidth = 5;
  for (const dy of [22, 32]) {
    g.beginPath();
    g.moveTo(56, 322 + dy);
    g.quadraticCurveTo(170, 304 + dy, 284, 322 + dy);
    g.stroke();
  }
  g.strokeStyle = "rgba(170,150,110,0.45)";
  g.lineWidth = 1.5;
  for (const x of [110, 170, 232]) {
    g.beginPath();
    g.moveTo(x, 320);
    g.quadraticCurveTo(x + 6, 352, x - 2, 392);
    g.stroke();
  }
}

// ---------- Arm (resting on the scrub bed) ----------
export const armPath = new Path2D(
  "M108 28 C150 18 198 18 234 30 C226 90 222 140 216 180 C212 214 206 262 202 320 L140 320 C136 262 130 214 126 180 C120 140 114 90 108 28 Z",
);

export function armDirt(x, y) {
  return y >= 46 && y <= 314;
}

export function drawArmScene(g, id) {
  const c = GUESTS[id];
  g.fillStyle = "#cfe3df";
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(90,140,130,0.18)";
  g.lineWidth = 1.2;
  for (let k = -H; k < W + H; k += 34) {
    g.beginPath();
    g.moveTo(k, 0);
    g.lineTo(k + H, H);
    g.moveTo(k + H, 0);
    g.lineTo(k, H);
    g.stroke();
  }
  g.fillStyle = "rgba(255,255,255,0.4)";
  for (let y = 17; y < H; y += 34)
    for (let x = (y / 34) % 2 ? 0 : 17; x < W; x += 34) {
      ell(g, x, y, 2, 2);
      g.fill();
    }
  g.setLineDash([5, 5]);
  g.strokeStyle = "rgba(255,255,255,0.75)";
  g.lineWidth = 2;
  rr(g, 10, 10, W - 20, H - 20, 18);
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = "rgba(40,80,70,0.12)";
  g.fill(new Path2D("M116 36 C154 26 204 26 242 38 C234 98 230 148 224 188 C220 222 214 270 210 328 L148 328 Z"));
  g.save();
  g.clip(armPath);
  const lg = g.createLinearGradient(104, 0, 236, 0);
  lg.addColorStop(0, c.shade);
  lg.addColorStop(0.3, c.skin);
  lg.addColorStop(0.7, c.skin);
  lg.addColorStop(1, c.shade);
  g.fillStyle = lg;
  g.fillRect(0, 0, W, H);
  const hl = g.createRadialGradient(158, 120, 6, 158, 120, 90);
  hl.addColorStop(0, "rgba(255,255,255,0.18)");
  hl.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = hl;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(120,70,40,0.2)";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(150, 184);
  g.quadraticCurveTo(170, 192, 190, 184);
  g.stroke();
  g.restore();
  // hand, palm down
  g.fillStyle = c.skin;
  for (const [x, len] of [
    [148, 30],
    [163, 36],
    [178, 35],
    [192, 28],
  ]) {
    rr(g, x - 7, 356, 14, len, 7);
    g.fill();
  }
  g.save();
  g.translate(132, 340);
  g.rotate(0.55);
  rr(g, -8, -6, 16, 38, 8);
  g.fill();
  g.restore();
  const hg = g.createLinearGradient(136, 0, 206, 0);
  hg.addColorStop(0, c.shade);
  hg.addColorStop(0.4, c.skin);
  hg.addColorStop(1, c.shade);
  g.fillStyle = hg;
  g.beginPath();
  g.moveTo(140, 314);
  g.bezierCurveTo(128, 336, 134, 360, 142, 370);
  g.lineTo(200, 370);
  g.bezierCurveTo(210, 352, 212, 334, 202, 314);
  g.closePath();
  g.fill();
  g.strokeStyle = "rgba(120,70,40,0.18)";
  g.lineWidth = 1.5;
  for (const x of [156, 171, 186]) {
    g.beginPath();
    g.moveTo(x, 362);
    g.lineTo(x, 368);
    g.stroke();
  }
  // folded towel over the shoulder
  g.fillStyle = "#f7f0de";
  rr(g, 86, -8, 170, 44, 12);
  g.fill();
  g.fillStyle = c.accent;
  g.fillRect(86, 14, 170, 5);
  g.strokeStyle = "rgba(170,150,110,0.45)";
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(96, 30);
  g.quadraticCurveTo(170, 38, 246, 30);
  g.stroke();
}

// ---------- Egg ----------
export const eggPath = new Path2D(
  "M170 84 C234 84 264 194 262 238 C260 298 220 328 170 328 C120 328 80 298 78 238 C76 194 106 84 170 84 Z",
);

export function eggDirt() {
  return true;
}

export function drawEggScene(g, peeled = 0) {
  wood(g);
  steam(g, 4, 0.18);
  // bamboo mat
  g.fillStyle = "#e3c98f";
  rr(g, 40, 300, 260, 70, 16);
  g.fill();
  g.strokeStyle = "rgba(150,110,50,0.35)";
  g.lineWidth = 1.3;
  for (let x = 52; x < 300; x += 9) {
    g.beginPath();
    g.moveTo(x, 302);
    g.lineTo(x, 368);
    g.stroke();
  }
  g.fillStyle = "rgba(80,40,20,0.25)";
  ell(g, 170, 330, 92, 16);
  g.fill();
  g.save();
  g.clip(eggPath);
  const eg = g.createRadialGradient(140, 150, 10, 170, 210, 150);
  eg.addColorStop(0, "#f3dcbb");
  eg.addColorStop(0.6, "#e2b888");
  eg.addColorStop(1, "#c8925e");
  g.fillStyle = eg;
  g.fillRect(0, 0, W, H);
  g.fillStyle = "rgba(255,255,255,0.45)";
  ell(g, 136, 150, 18, 34, -0.3);
  g.fill();
  if (peeled > 0) {
    g.fillStyle = `rgba(255,255,255,${0.25 * peeled})`;
    ell(g, 205, 250, 10, 20, -0.4);
    g.fill();
  }
  g.restore();
}

export function eggShellTexture(g, seed) {
  const r = rng(seed);
  g.save();
  g.clip(eggPath);
  const sg = g.createRadialGradient(140, 150, 10, 170, 210, 150);
  sg.addColorStop(0, "#c98d5a");
  sg.addColorStop(0.7, "#a86c3f");
  sg.addColorStop(1, "#874f2b");
  g.fillStyle = sg;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(110,62,32,0.45)" : "rgba(230,170,110,0.35)";
    ell(g, 80 + r() * 180, 84 + r() * 244, 0.8 + r() * 2.2, 0.8 + r() * 1.6, r() * 3);
    g.fill();
  }
  g.strokeStyle = "rgba(80,42,20,0.55)";
  g.lineWidth = 1.1;
  for (let i = 0; i < 16; i++) {
    let x = 90 + r() * 160,
      y = 96 + r() * 220;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 5; k++) {
      x += r() * 26 - 13;
      y += r() * 26 - 13;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  g.fillStyle = "rgba(255,240,220,0.25)";
  ell(g, 132, 140, 14, 30, -0.3);
  g.fill();
  g.restore();
}

// ---------- Grime textures ----------
export function grimeTexture(g, clipPath, inRegion, seed, layer) {
  const r = rng(seed);
  g.save();
  g.clip(clipPath);
  g.beginPath();
  g.rect(0, 0, W, H);
  g.clip();
  if (layer === 1) {
    // dull, uneven grime: the skin still shows through, darker in creases
    g.fillStyle = "rgba(128,110,84,0.58)";
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) {
      const x = r() * W,
        y = r() * H,
        rad = 14 + r() * 34,
        dark = r() < 0.6;
      const rg = g.createRadialGradient(x, y, 0, x, y, rad);
      rg.addColorStop(0, dark ? "rgba(98,82,60,0.32)" : "rgba(186,168,136,0.3)");
      rg.addColorStop(1, dark ? "rgba(98,82,60,0)" : "rgba(186,168,136,0)");
      g.fillStyle = rg;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (let i = 0; i < 520; i++) {
      const x = r() * W,
        y = r() * H;
      g.fillStyle = ["rgba(104,90,68,0.35)", "rgba(170,154,124,0.32)", "rgba(132,116,90,0.3)"][i % 3];
      ell(g, x, y, 1 + r() * 3.2, 0.6 + r() * 1.4, r() * Math.PI);
      g.fill();
    }
    g.strokeStyle = "rgba(90,78,58,0.22)";
    g.lineWidth = 0.8;
    g.lineCap = "round";
    for (let i = 0; i < 120; i++) {
      const x = r() * W,
        y = r() * H,
        a = r() * Math.PI,
        l = 4 + r() * 6;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 2, y + Math.sin(a) * l * 0.5 - 2, x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
  } else {
    g.fillStyle = "rgba(236,222,186,0.62)";
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(255,250,236,0.55)" : "rgba(196,178,138,0.4)";
      g.fillRect(r() * W, r() * H, 1 + r() * 1.5, 1 + r() * 1.5);
    }
  }
  g.restore();
  // keep grime off the areas the player is not asked to clean
  g.save();
  g.globalCompositeOperation = "destination-in";
  g.fillStyle = "#000";
  // one combined path: destination-in clears everything outside each draw call
  g.beginPath();
  for (let y = 0; y < H; y += 2) {
    let start = -1;
    for (let x = 0; x <= W; x += 2) {
      const ok = x < W && inRegion(x + 1, y + 1);
      if (ok && start < 0) start = x;
      if (!ok && start >= 0) {
        g.rect(start, y, x - start, 2);
        start = -1;
      }
    }
  }
  g.fill();
  g.restore();
}

// ---------- Italy towel mitt ----------
export function drawMitt(g, x, y, ang, squash, warn) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  g.scale(1 + squash * 0.14, 1 - squash * 0.1);
  g.shadowColor = "rgba(30,60,40,0.35)";
  g.shadowBlur = 8;
  g.shadowOffsetY = 3;
  g.fillStyle = warn ? "#c4675a" : "#3d8a58";
  rr(g, -27, -20, 54, 40, 10);
  g.fill();
  g.shadowColor = "transparent";
  g.save();
  rr(g, -27, -20, 54, 40, 10);
  g.clip();
  g.strokeStyle = warn ? "rgba(255,200,190,0.55)" : "rgba(140,210,160,0.6)";
  g.lineWidth = 1;
  for (let k = -60; k < 60; k += 4) {
    g.beginPath();
    g.moveTo(k, -22);
    g.lineTo(k + 40, 22);
    g.moveTo(k + 40, -22);
    g.lineTo(k, 22);
    g.stroke();
  }
  g.fillStyle = warn ? "#9e4b40" : "#2c6c43";
  g.fillRect(-27, -20, 11, 40);
  g.restore();
  g.setLineDash([3, 3]);
  g.strokeStyle = "rgba(240,250,236,0.75)";
  g.lineWidth = 1.2;
  rr(g, -23, -16, 46, 32, 7);
  g.stroke();
  g.setLineDash([]);
  g.restore();
}

export function drawFingertip(g, x, y) {
  g.fillStyle = "rgba(255,248,230,0.55)";
  ell(g, x, y, 16, 16);
  g.fill();
  g.strokeStyle = "rgba(90,60,30,0.45)";
  g.lineWidth = 2;
  g.stroke();
}

// ---------- Sikhye ----------
const BOWL_TOP = 178,
  BOWL_BOT = 322,
  BOWL_HW = 96;
export function bowlHalfWidth(y) {
  const k = (y - BOWL_TOP) / (BOWL_BOT - BOWL_TOP + 8);
  return BOWL_HW * Math.sqrt(Math.max(0, 1 - k * k));
}
export function levelY(p) {
  return BOWL_BOT - 4 - p * (BOWL_BOT - BOWL_TOP - 10);
}
function bowlPath() {
  const p = new Path2D();
  p.moveTo(170 - BOWL_HW, BOWL_TOP);
  for (let y = BOWL_TOP; y <= BOWL_BOT; y += 4) p.lineTo(170 - bowlHalfWidth(y), y);
  for (let y = BOWL_BOT; y >= BOWL_TOP; y -= 4) p.lineTo(170 + bowlHalfWidth(y), y);
  p.closePath();
  return p;
}
const BOWL = bowlPath();

export function drawTeaScene(g, s, t) {
  wood(g);
  steam(g, t, 0.12);
  g.fillStyle = "#8a5a35";
  rr(g, 20, 326, 300, 40, 10);
  g.fill();
  g.fillStyle = "#a36d43";
  rr(g, 20, 318, 300, 18, 8);
  g.fill();
  // bowl body
  g.fillStyle = "#f4efe4";
  g.fill(BOWL);
  const ly = levelY(s.pour);
  if (s.pour > 0.001) {
    g.save();
    g.clip(BOWL);
    const lg = g.createLinearGradient(0, ly, 0, BOWL_BOT);
    lg.addColorStop(0, "#efd9a3");
    lg.addColorStop(1, "#d9b878");
    g.fillStyle = lg;
    g.fillRect(0, ly, W, H);
    g.restore();
    const hw = bowlHalfWidth(ly);
    g.fillStyle = "#f6e6bd";
    ell(g, 170, ly, hw, Math.max(3, hw * 0.16));
    g.fill();
    const r = rng(5);
    g.fillStyle = "rgba(255,255,250,0.95)";
    for (let i = 0; i < Math.min(22, 4 + s.pour * 22); i++) {
      const a = r() * Math.PI * 2,
        d = Math.sqrt(r()) * 0.8;
      ell(g, 170 + Math.cos(a) * hw * d + Math.sin(t * 1.3 + i) * 1.5, ly + Math.sin(a) * hw * 0.13 * d, 2.6, 1.4, a);
      g.fill();
    }
  }
  // band guides inside the bowl
  g.setLineDash([6, 4]);
  g.strokeStyle = "#3f8a58";
  g.lineWidth = 2.5;
  for (const b of s.band) {
    const y = levelY(b),
      hw = bowlHalfWidth(y);
    g.beginPath();
    g.ellipse(170, y, hw - 3, Math.max(2, hw * 0.14), 0, 0.1, Math.PI - 0.1);
    g.stroke();
  }
  g.setLineDash([]);
  g.strokeStyle = "#cdbfa5";
  g.lineWidth = 3;
  g.stroke(BOWL);
  g.fillStyle = "#e9e1d0";
  ell(g, 170, BOWL_TOP, BOWL_HW, 15);
  g.fill();
  g.strokeStyle = "#cdbfa5";
  g.lineWidth = 3;
  g.stroke();
  g.strokeStyle = "#6c8b74";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(170 - bowlHalfWidth(250), 250);
  for (let y = 250; y <= 262; y += 4) g.lineTo(170 - bowlHalfWidth(y), y);
  g.stroke();
  // side gauge
  const gx = 300,
    gy0 = levelY(1),
    gy1 = levelY(0);
  g.fillStyle = "#fff7e6";
  rr(g, gx - 11, gy0 - 6, 22, gy1 - gy0 + 12, 11);
  g.fill();
  g.fillStyle = "rgba(63,138,88,0.35)";
  g.fillRect(gx - 9, levelY(s.band[1]), 18, levelY(s.band[0]) - levelY(s.band[1]));
  g.fillStyle = "#d9b878";
  g.fillRect(gx - 5, ly, 10, gy1 - ly);
  g.strokeStyle = "#3f8a58";
  g.lineWidth = 2;
  for (const b of s.band) {
    g.beginPath();
    g.moveTo(gx - 13, levelY(b));
    g.lineTo(gx + 13, levelY(b));
    g.stroke();
  }
  // pitcher
  const tilt = s.holding ? -0.62 : -0.12;
  g.save();
  g.translate(118, 92);
  g.rotate(tilt);
  g.fillStyle = "#6c8b74";
  rr(g, -38, -32, 76, 64, 22);
  g.fill();
  g.fillStyle = "#57735f";
  rr(g, -38, -6, 76, 9, 3);
  g.fill();
  g.beginPath();
  g.moveTo(36, -18);
  g.lineTo(62, -30);
  g.lineTo(62, -20);
  g.lineTo(38, -4);
  g.closePath();
  g.fillStyle = "#6c8b74";
  g.fill();
  g.strokeStyle = "#57735f";
  g.lineWidth = 7;
  g.beginPath();
  g.arc(-40, 0, 16, Math.PI * 0.55, Math.PI * 1.45);
  g.stroke();
  g.restore();
  if (s.holding) {
    const sx = 118 + Math.cos(tilt) * 62 - Math.sin(tilt) * -25,
      sy = 92 + Math.sin(tilt) * 62 + Math.cos(tilt) * -25;
    g.strokeStyle = "rgba(236,214,160,0.92)";
    g.lineWidth = 6;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(sx, sy);
    g.quadraticCurveTo(sx + 14, sy + 30, 172 + Math.sin(t * 25) * 1.5, ly);
    g.stroke();
    g.lineCap = "butt";
  }
  if (s.spill > 0) {
    g.fillStyle = `rgba(230,205,150,${s.spill})`;
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(170 + side * BOWL_HW, BOWL_TOP);
      g.quadraticCurveTo(170 + side * (BOWL_HW + 10), 250, 170 + side * (BOWL_HW - 6), 320);
      g.lineTo(170 + side * (BOWL_HW - 16), 320);
      g.quadraticCurveTo(170 + side * (BOWL_HW - 2), 250, 170 + side * (BOWL_HW - 8), BOWL_TOP);
      g.fill();
    }
  }
  // finished bowls
  for (let i = 0; i < 2; i++) {
    const x = 26 + i * 34,
      y = 304;
    g.fillStyle = i < s.cup ? "#f6e6bd" : "rgba(255,255,255,0.35)";
    g.beginPath();
    g.ellipse(x, y, 13, 8, 0, 0, Math.PI);
    g.fill();
    g.strokeStyle = "#f4efe4";
    g.lineWidth = 2;
    g.stroke();
  }
}

// ---------- Title and result ----------
export function drawTitleScene(g, t, brand) {
  tiles(g, "#d8e9e0", "#e7f2ec", "#bfd5c9", 30);
  steam(g, t, 0.3);
  g.fillStyle = "#7a5432";
  rr(g, 60, 34, 220, 74, 12);
  g.fill();
  g.fillStyle = "#f6ead0";
  rr(g, 68, 42, 204, 58, 8);
  g.fill();
  g.fillStyle = "#244d43";
  g.textAlign = "center";
  g.textBaseline = "middle";
  const size = brand.length > 8 ? 21 : 32;
  g.font = `800 ${size}px ui-rounded, "Apple SD Gothic Neo", system-ui, sans-serif`;
  g.fillText(brand, 170, 72);
  g.fillStyle = "#b5432f";
  ell(g, 262, 92, 11, 11);
  g.fill();
  g.fillStyle = "#fff";
  g.font = "700 9px system-ui";
  g.fillText("情", 262, 92);
  // hook and towel
  g.fillStyle = "#a9b5ae";
  ell(g, 70, 150, 5, 5);
  g.fill();
  drawMitt(g, 70, 184, Math.sin(t * 1.1) * 0.08 + Math.PI / 2, 0, false);
  // tray with sikhye and eggs
  g.fillStyle = "#a36d43";
  rr(g, 150, 300, 170, 24, 8);
  g.fill();
  g.fillStyle = "#f4efe4";
  g.beginPath();
  g.ellipse(200, 284, 34, 22, 0, 0, Math.PI);
  g.fill();
  g.fillStyle = "#efd9a3";
  ell(g, 200, 284, 30, 6);
  g.fill();
  for (const [x, y] of [
    [262, 288],
    [292, 290],
  ]) {
    g.fillStyle = "#a86c3f";
    ell(g, x, y, 14, 18);
    g.fill();
    g.fillStyle = "rgba(255,240,220,0.35)";
    ell(g, x - 5, y - 6, 3, 6, -0.3);
    g.fill();
  }
  // basin and water scoop
  g.fillStyle = "#c08b2e";
  ell(g, 92, 352, 56, 20);
  g.fill();
  g.fillStyle = "#e5b450";
  ell(g, 92, 345, 54, 17);
  g.fill();
  g.fillStyle = "#bfe0e4";
  ell(g, 92, 345, 44, 12);
  g.fill();
  const sh = Math.sin(t * 2) * 2;
  g.fillStyle = "rgba(255,255,255,0.6)";
  ell(g, 80 + sh, 343, 12, 2.5);
  g.fill();
}

export function drawResultScene(g, t, stars, maxStars) {
  tiles(g, "#d8e9e0", "#e7f2ec", "#bfd5c9", 30);
  steam(g, t, 0.24);
  g.fillStyle = "#fff9e9";
  rr(g, 40, 50, 260, 290, 22);
  g.fill();
  g.strokeStyle = "#e3d6b6";
  g.lineWidth = 2;
  rr(g, 50, 60, 240, 270, 16);
  g.stroke();
  const ratio = maxStars ? stars / maxStars : 0;
  for (let i = 0; i < 3; i++) {
    const on = ratio > (i === 0 ? 0 : i === 1 ? 0.55 : 0.85);
    starShape(g, 110 + i * 60, 150 - (i === 1 ? 14 : 0), i === 1 ? 30 : 24, on, t + i);
  }
  g.save();
  g.translate(170, 262);
  g.rotate(-0.12);
  g.strokeStyle = "#b5432f";
  g.lineWidth = 4;
  ell(g, 0, 0, 46, 46);
  g.stroke();
  g.lineWidth = 1.5;
  ell(g, 0, 0, 39, 39);
  g.stroke();
  g.fillStyle = "#b5432f";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = '800 26px "Apple SD Gothic Neo", system-ui, sans-serif';
  g.fillText("정성", 0, 2);
  g.restore();
}

export function starShape(g, x, y, r, on, t = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(on ? Math.sin(t * 2) * 0.05 : 0);
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      rad = i % 2 ? r * 0.45 : r;
    g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  g.closePath();
  g.fillStyle = on ? "#e6a93a" : "#dcd6c4";
  g.fill();
  g.strokeStyle = on ? "#b77d36" : "#c8c0aa";
  g.lineWidth = 2;
  g.stroke();
  g.restore();
}

// ---------- Portrait (guest card) ----------
export function drawPortrait(g, id, mood) {
  g.clearRect(0, 0, 112, 112);
  const c = GUESTS[id];
  if (!c) return;
  g.fillStyle = c.accent;
  ell(g, 56, 56, 54, 54);
  g.fill();
  g.save();
  ell(g, 56, 56, 54, 54);
  g.clip();
  g.fillStyle = c.skin;
  ell(g, 56, 118, 46, 30);
  g.fill();
  g.fillStyle = "#f7f0de";
  g.beginPath();
  g.moveTo(14, 112);
  g.quadraticCurveTo(30, 92, 46, 96);
  g.lineTo(42, 112);
  g.moveTo(98, 112);
  g.quadraticCurveTo(82, 92, 66, 96);
  g.lineTo(70, 112);
  g.fill();
  g.fillStyle = c.skin;
  rr(g, 46, 70, 20, 22, 8);
  g.fill();
  ell(g, 56, 56, 27, 30);
  g.fill();
  ell(g, 29, 58, 5, 7);
  g.fill();
  ell(g, 83, 58, 5, 7);
  g.fill();
  // hair, front view
  g.fillStyle = c.hair;
  if (c.style === "curly") {
    for (let i = 0; i < 12; i++) {
      const a = Math.PI * 0.95 + (i / 11) * Math.PI * 1.1;
      ell(g, 56 + Math.cos(a) * 27, 50 + Math.sin(a) * 26, 9, 9);
      g.fill();
    }
  } else if (c.style === "buzz") {
    g.globalAlpha = 0.85;
    g.beginPath();
    g.ellipse(56, 50, 28, 26, 0, Math.PI * 1.02, Math.PI * 1.98);
    g.fill();
    g.globalAlpha = 1;
  } else {
    g.beginPath();
    g.ellipse(56, 50, 30, 28, 0, Math.PI * 0.98, Math.PI * 2.02);
    g.quadraticCurveTo(c.style === "short" ? 70 : 76, 40, 56, 42);
    g.quadraticCurveTo(38, 40, 26, 54);
    g.fill();
    if (c.style === "bun") {
      ell(g, 56, 18, 13, 11);
      g.fill();
    }
    if (c.style === "clip") {
      g.fillStyle = c.accent;
      g.strokeStyle = "#fff9e9";
      g.lineWidth = 2;
      rr(g, 68, 26, 18, 9, 3);
      g.fill();
      g.stroke();
    }
  }
  // face
  g.strokeStyle = "#3b2a22";
  g.lineWidth = 2.6;
  g.lineCap = "round";
  g.beginPath();
  if (mood === "ouch") {
    g.moveTo(39, 54);
    g.lineTo(47, 58);
    g.lineTo(39, 62);
    g.moveTo(73, 54);
    g.lineTo(65, 58);
    g.lineTo(73, 62);
  } else if (mood === "relaxed") {
    // eyes shut and drooping, brows soft
    g.moveTo(37, 59);
    g.quadraticCurveTo(43, 63, 49, 60);
    g.moveTo(63, 60);
    g.quadraticCurveTo(69, 63, 75, 59);
    g.moveTo(37, 49);
    g.quadraticCurveTo(43, 47, 48, 49);
    g.moveTo(64, 49);
    g.quadraticCurveTo(69, 47, 75, 49);
  } else if (mood === "happy") {
    g.arc(43, 60, 5, Math.PI * 1.15, Math.PI * 1.85);
    g.moveTo(64, 57);
    g.arc(69, 60, 5, Math.PI * 1.15, Math.PI * 1.85);
  } else {
    g.arc(43, 57, 5, Math.PI * 0.15, Math.PI * 0.85);
    g.moveTo(73, 58.5);
    g.arc(69, 57, 5, Math.PI * 0.15, Math.PI * 0.85);
  }
  g.stroke();
  g.beginPath();
  if (mood === "ouch") {
    g.moveTo(48, 74);
    g.quadraticCurveTo(52, 70, 56, 74);
    g.quadraticCurveTo(60, 78, 64, 74);
  } else if (mood === "happy") {
    g.moveTo(47, 70);
    g.quadraticCurveTo(56, 80, 65, 70);
  } else if (mood === "relaxed") {
    // a small round "haa~" mouth
    g.stroke();
    g.beginPath();
    g.fillStyle = "#7a4a3a";
    ell(g, 56, 74, 3.6, 4.2);
    g.fill();
  } else {
    g.moveTo(50, 72);
    g.quadraticCurveTo(56, 76, 62, 72);
  }
  g.stroke();
  g.fillStyle = mood === "ouch" ? "rgba(220,90,80,0.45)" : mood === "relaxed" ? "rgba(235,110,100,0.45)" : "rgba(235,120,110,0.3)";
  ell(g, 37, 68, 6, 3.5);
  g.fill();
  ell(g, 75, 68, 6, 3.5);
  g.fill();
  if (mood === "relaxed") {
    // breath wisp leaving the mouth
    g.strokeStyle = "rgba(255,253,244,0.95)";
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(64, 80);
    g.quadraticCurveTo(74, 76, 72, 86);
    g.quadraticCurveTo(70, 94, 82, 92);
    g.stroke();
  }
  g.restore();
}

export function drawBreakPortrait(g, kind) {
  g.clearRect(0, 0, 112, 112);
  g.fillStyle = "#b77d36";
  ell(g, 56, 56, 54, 54);
  g.fill();
  if (kind === "egg") {
    g.fillStyle = "#a86c3f";
    ell(g, 56, 60, 24, 32);
    g.fill();
    g.fillStyle = "rgba(255,240,220,0.35)";
    ell(g, 46, 48, 6, 11, -0.3);
    g.fill();
  } else {
    g.fillStyle = "#f4efe4";
    g.beginPath();
    g.ellipse(56, 56, 34, 26, 0, 0, Math.PI);
    g.fill();
    g.fillStyle = "#efd9a3";
    ell(g, 56, 56, 31, 7);
    g.fill();
  }
}
