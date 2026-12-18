import * as THREE from "three";

const stoneNormalCache = new Map<number, THREE.CanvasTexture>();
const woodNormalCache = new Map<number, THREE.CanvasTexture>();
let metalNormalCache: THREE.CanvasTexture | null = null;
let clothNormalCache: THREE.CanvasTexture | null = null;
let armorWeaveNormalCache: THREE.CanvasTexture | null = null;
let skinNormalCache: THREE.CanvasTexture | null = null;
let hairNormalCache: THREE.CanvasTexture | null = null;
let spideyTexCache: THREE.CanvasTexture | null = null;
let spideyNormalCache: THREE.CanvasTexture | null = null;
let shieldTexCache: THREE.CanvasTexture | null = null;
let roadTexCache: THREE.CanvasTexture | null = null;
let roadNormalCache: THREE.CanvasTexture | null = null;
let roadRoughnessCache: THREE.CanvasTexture | null = null;
let sidewalkTexCache: THREE.CanvasTexture | null = null;
let sidewalkNormalCache: THREE.CanvasTexture | null = null;
let grassTexCache: THREE.CanvasTexture | null = null;
let grassNormalCache: THREE.CanvasTexture | null = null;
let facadeNormalCache: THREE.CanvasTexture | null = null;
let facadeRoughnessCache: THREE.CanvasTexture | null = null;
let shopfrontTexCache: THREE.CanvasTexture | null = null;
let shopfrontNormalCache: THREE.CanvasTexture | null = null;
const suitTexCache = new Map<string, THREE.CanvasTexture>();

function pseudoRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createProceduralNormalMap(
  size: number,
  heightFn: (x: number, y: number, size: number) => number,
  strength: number,
  repeat: number,
  anisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;
  const heights = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      heights[y * size + x] = heightFn(x, y, size);
    }
  }

  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (heights[y * size + xp] - heights[y * size + xm]) * strength;
      const dy = (heights[yp * size + x] - heights[ym * size + x]) * strength;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const idx = (y * size + x) * 4;
      data[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = anisotropy;
  return tex;
}

export function getStoneNormal(anisotropy = 4): THREE.CanvasTexture {
  let tex = stoneNormalCache.get(anisotropy);
  if (!tex) {
    tex = createProceduralNormalMap(
      256,
      (x, y) =>
        Math.sin(x * 0.14) * Math.cos(y * 0.14) * 0.4 +
        Math.sin(x * 0.52 + y * 0.37) * 0.25 +
        Math.cos(x * 1.1 - y * 0.85) * 0.12 +
        (pseudoRand(x * 31 + y * 17) - 0.5) * 0.14,
      2.6,
      3,
      anisotropy
    );
    stoneNormalCache.set(anisotropy, tex);
  }
  return tex;
}

export function getWoodNormal(anisotropy = 4): THREE.CanvasTexture {
  let tex = woodNormalCache.get(anisotropy);
  if (!tex) {
    tex = createProceduralNormalMap(
      256,
      (x, y) =>
        Math.sin(y * 0.55 + Math.sin(x * 0.12) * 2.2) * 0.24 +
        Math.sin(x * 1.7 + y * 0.3) * 0.08 +
        (pseudoRand(x * 13 + y * 29) - 0.5) * 0.08,
      2.4,
      2,
      anisotropy
    );
    woodNormalCache.set(anisotropy, tex);
  }
  return tex;
}

export function getMetalNormal(): THREE.CanvasTexture {
  if (!metalNormalCache) {
    metalNormalCache = createProceduralNormalMap(
      128,
      (x, y) =>
        Math.sin(x * 1.6) * 0.08 +
        Math.sin(x * 0.35 + y * 0.35) * 0.06 +
        (pseudoRand(x * 7 + y * 43) - 0.5) * 0.05,
      1.2,
      4,
      4
    );
  }
  return metalNormalCache;
}

export function getClothNormal(): THREE.CanvasTexture {
  if (!clothNormalCache) {
    clothNormalCache = createProceduralNormalMap(
      128,
      (x, y) =>
        Math.sin(x * 1.2 + Math.cos(y * 0.9) * 1.4) * 0.12 +
        Math.sin(y * 1.2 + Math.cos(x * 0.9) * 1.4) * 0.12 +
        (pseudoRand(x * 11 + y * 23) - 0.5) * 0.04,
      1.5,
      4,
      4
    );
  }
  return clothNormalCache;
}

export function getArmorWeaveNormal(): THREE.CanvasTexture {
  if (!armorWeaveNormalCache) {
    armorWeaveNormalCache = createProceduralNormalMap(
      128,
      (x, y) => {
        const hx = Math.sin(x * 0.78);
        const hy = Math.sin(y * 0.78 + ((x >> 2) % 2) * Math.PI);
        const hex = Math.max(0, hx * hy);
        const seam = x % 64 < 2 || y % 64 < 2 ? -0.35 : 0;
        return hex * 0.25 + seam;
      },
      2.2,
      5,
      4
    );
  }
  return armorWeaveNormalCache;
}

export function getSkinNormal(): THREE.CanvasTexture {
  if (!skinNormalCache) {
    skinNormalCache = createProceduralNormalMap(
      128,
      (x, y) =>
        (pseudoRand(x * 59 + y * 97) - 0.5) * 0.14 +
        Math.sin(x * 0.45) * Math.cos(y * 0.45) * 0.05,
      1.1,
      4,
      4
    );
  }
  return skinNormalCache;
}

export function getHairNormal(): THREE.CanvasTexture {
  if (!hairNormalCache) {
    hairNormalCache = createProceduralNormalMap(
      128,
      (x, y) =>
        Math.sin(x * 1.45 + Math.sin(y * 0.18) * 1.6) * 0.24 +
        (pseudoRand(x * 19 + y * 3) - 0.5) * 0.06,
      1.9,
      3,
      4
    );
  }
  return hairNormalCache;
}

export function getSpidermanTexture(): THREE.CanvasTexture {
  if (spideyTexCache) return spideyTexCache;
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // Deep crimson tactical weave base with muscle shading
  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, "#dc2626");
  grad.addColorStop(0.45, "#b91c1c");
  grad.addColorStop(1, "#7f1d1d");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle fabric micro-dots
  ctx.fillStyle = "rgba(0,0,0,0.09)";
  for (let y = 0; y < 1024; y += 8) {
    for (let x = (y % 16 === 0 ? 0 : 4); x < 1024; x += 8) {
      ctx.fillRect(x, y, 3, 3);
    }
  }

  // Navy side panels with metallic blue piping
  ctx.fillStyle = "#172554";
  ctx.fillRect(0, 0, 184, 1024);
  ctx.fillRect(840, 0, 184, 1024);
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(184, 0);
  ctx.lineTo(184, 1024);
  ctx.moveTo(840, 0);
  ctx.lineTo(840, 1024);
  ctx.stroke();

  // Anatomical pectoral & abs shading
  ctx.fillStyle = "rgba(255,255,255,0.1)";
  ctx.beginPath();
  ctx.ellipse(416, 350, 88, 68, 0, 0, Math.PI * 2);
  ctx.ellipse(608, 350, 88, 68, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  for (let row = 0; row < 3; row++) {
    ctx.fillRect(435, 515 + row * 68, 68, 42);
    ctx.fillRect(521, 515 + row * 68, 68, 42);
  }

  // Raised metallic-gunmetal web mesh
  ctx.strokeStyle = "rgba(15, 23, 42, 0.92)";
  ctx.lineWidth = 6;
  for (let y = 44; y < 1024; y += 64) {
    ctx.beginPath();
    ctx.moveTo(184, y);
    ctx.quadraticCurveTo(512, y + 32, 840, y);
    ctx.stroke();
  }
  for (let x = 224; x <= 800; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 1024);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(226, 232, 240, 0.16)";
  ctx.lineWidth = 2;
  for (let y = 41; y < 1024; y += 64) {
    ctx.beginPath();
    ctx.moveTo(184, y);
    ctx.quadraticCurveTo(512, y + 32, 840, y);
    ctx.stroke();
  }

  // Sculpted spider emblem
  ctx.fillStyle = "#09090b";
  ctx.beginPath();
  ctx.ellipse(512, 476, 36, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(512, 396, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 9;
  ctx.strokeStyle = "#09090b";
  for (const side of [-1, 1]) {
    for (let leg = 0; leg < 4; leg++) {
      ctx.beginPath();
      ctx.moveTo(512 + side * 28, 428 + leg * 24);
      ctx.lineTo(512 + side * 96, 376 + leg * 48);
      ctx.lineTo(512 + side * 124, 324 + leg * 68);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  spideyTexCache = tex;
  return tex;
}

export function getSpidermanNormal(): THREE.CanvasTexture {
  if (spideyNormalCache) return spideyNormalCache;
  spideyNormalCache = createProceduralNormalMap(
    256,
    (x, y) => {
      const weave = (Math.sin(x * 1.4) * Math.sin(y * 1.4)) * 0.1;
      const webH = y % 16 < 2 ? 0.35 : 0;
      const webV = x % 16 < 2 ? 0.35 : 0;
      return weave + Math.max(webH, webV);
    },
    2.2,
    2,
    8
  );
  return spideyNormalCache;
}

let spideyMaskTexCache: THREE.CanvasTexture | null = null;
export function getSpidermanMaskTexture(): THREE.CanvasTexture {
  if (spideyMaskTexCache) return spideyMaskTexCache;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createRadialGradient(256, 260, 24, 256, 256, 280);
  grad.addColorStop(0, "#ef4444");
  grad.addColorStop(0.55, "#b91c1c");
  grad.addColorStop(1, "#7f1d1d");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Fine tactical weave micro-dots
  ctx.fillStyle = "rgba(0,0,0,0.1)";
  for (let y = 0; y < 512; y += 6) {
    for (let x = (y % 12 === 0 ? 0 : 3); x < 512; x += 6) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // Concentric facial web rings centered on front nose bridge (x=256, y=268 on sphere UV center? On Three.js SphereGeometry phi=0 starts -X, front +Z is u=0.25 or u=0.75 depending on rotation; drawing symmetric rings across full width avoids UV seam artifacts)
  ctx.strokeStyle = "rgba(15, 23, 42, 0.9)";
  ctx.lineWidth = 4;
  for (let y = 32; y < 512; y += 54) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(256, y + 18, 512, y);
    ctx.stroke();
  }
  for (let x = 24; x < 512; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  spideyMaskTexCache = tex;
  return tex;
}

let pantherMaskTexCache: THREE.CanvasTexture | null = null;
export function getPantherMaskTexture(): THREE.CanvasTexture {
  if (pantherMaskTexCache) return pantherMaskTexCache;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#090d16";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "rgba(168, 85, 247, 0.24)";
  ctx.lineWidth = 2;
  for (let y = 16; y < 256; y += 28) {
    for (let x = 16; x < 256; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 12, y + 18);
      ctx.lineTo(x - 12, y + 18);
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.strokeStyle = "rgba(203, 213, 225, 0.28)";
  ctx.lineWidth = 2;
  ctx.strokeRect(2, 92, 252, 42);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  pantherMaskTexCache = tex;
  return tex;
}

export function getSuitTexture(kind: "cap" | "ironman" | "panther" | "thor"): THREE.CanvasTexture {
  const cached = suitTexCache.get(kind);
  if (cached) return cached;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  if (kind === "cap") {
    ctx.fillStyle = "#1e3a8a";
    ctx.fillRect(0, 0, 512, 512);
    // Carbon ballistic scale weave
    ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
    for (let y = 0; y < 512; y += 12) {
      for (let x = (y % 24 === 0 ? 0 : 6); x < 512; x += 12) {
        ctx.fillRect(x, y, 8, 8);
      }
    }
    // Tactical shoulder & rib straps + subtle red/white lower stripes
    ctx.fillStyle = "#991b1b";
    ctx.fillRect(196, 330, 28, 130);
    ctx.fillRect(288, 330, 28, 130);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(242, 330, 28, 130);
    ctx.strokeStyle = "#3b82f6";
    ctx.lineWidth = 4;
    ctx.strokeRect(140, 110, 232, 180);
  } else if (kind === "ironman") {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#dc2626");
    grad.addColorStop(0.5, "#991b1b");
    grad.addColorStop(1, "#7f1d1d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    // Titanium panel seams & gold inlays
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 4;
    for (const y of [120, 220, 320, 410]) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
    ctx.fillStyle = "#eab308";
    ctx.fillRect(190, 240, 132, 16);
    ctx.fillRect(160, 118, 44, 18);
    ctx.fillRect(308, 118, 44, 18);
  } else if (kind === "panther") {
    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, 512, 512);
    // Vibranium kinetic triangles & violet energy channels
    ctx.strokeStyle = "rgba(168, 85, 247, 0.35)";
    ctx.lineWidth = 3;
    for (let y = 20; y < 512; y += 36) {
      for (let x = 20; x < 512; x += 36) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 18, y + 24);
        ctx.lineTo(x - 18, y + 24);
        ctx.closePath();
        ctx.stroke();
      }
    }
    ctx.strokeStyle = "#c084fc";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(256, 80);
    ctx.lineTo(256, 420);
    ctx.stroke();
  } else {
    // Thor Asgardian gunmetal chainmail & leather straps
    ctx.fillStyle = "#1f2937";
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = "rgba(148, 163, 184, 0.16)";
    for (let y = 0; y < 512; y += 10) {
      for (let x = (y % 20 === 0 ? 0 : 5); x < 512; x += 10) {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 4;
    ctx.strokeRect(120, 140, 272, 200);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  suitTexCache.set(kind, tex);
  return tex;
}

export function getShieldTexture(): THREE.CanvasTexture {
  if (shieldTexCache) return shieldTexCache;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const rings = ["#dc2626", "#f8fafc", "#dc2626", "#1d4ed8"];
  const radii = [252, 196, 144, 92];
  rings.forEach((color, idx) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(256, 256, radii[idx], 0, Math.PI * 2);
    ctx.fill();
  });
  // Brushed radial vibranium grain
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 1.5;
  for (let r = 24; r < 252; r += 7) {
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  const sheen = ctx.createRadialGradient(210, 210, 20, 256, 256, 252);
  sheen.addColorStop(0, "rgba(255,255,255,0.3)");
  sheen.addColorStop(1, "rgba(0,0,0,0.14)");
  ctx.fillStyle = sheen;
  ctx.beginPath();
  ctx.arc(256, 256, 252, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a1 = (i * 72 - 90) * (Math.PI / 180);
    const a2 = (i * 72 - 54) * (Math.PI / 180);
    const x1 = 256 + Math.cos(a1) * 68;
    const y1 = 256 + Math.sin(a1) * 68;
    const x2 = 256 + Math.cos(a2) * 28;
    const y2 = 256 + Math.sin(a2) * 28;
    if (i === 0) ctx.moveTo(x1, y1);
    else ctx.lineTo(x1, y1);
    ctx.lineTo(x2, y2);
  }
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  shieldTexCache = tex;
  return tex;
}

export function getRoadTexture(): THREE.CanvasTexture {
  if (roadTexCache) return roadTexCache;
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // Weathered charcoal asphalt base
  ctx.fillStyle = "#1b1d22";
  ctx.fillRect(0, 0, 1024, 1024);

  // Dark tire wear lanes
  const tirePositions = [210, 340, 684, 814];
  for (const tx of tirePositions) {
    const g = ctx.createLinearGradient(tx - 38, 0, tx + 38, 0);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(0.5, "rgba(7,9,13,0.46)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(tx - 38, 0, 76, 1024);
  }

  // Asphalt mineral aggregate grain
  for (let i = 0; i < 14000; i++) {
    const x = Math.floor(pseudoRand(i * 1.3) * 1024);
    const y = Math.floor(pseudoRand(i * 2.7 + 9) * 1024);
    const lum = i % 3 === 0 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.18)";
    ctx.fillStyle = lum;
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle bitumen tar crack seals
  ctx.strokeStyle = "rgba(8, 10, 14, 0.72)";
  ctx.lineWidth = 3;
  for (let c = 0; c < 6; c++) {
    let cx = 140 + c * 150;
    let cy = (c * 190) % 1024;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    for (let seg = 0; seg < 6; seg++) {
      cx += (pseudoRand(c * 17 + seg) - 0.5) * 44;
      cy += 38 + pseudoRand(c * 31 + seg) * 28;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }

  // Storm drain grates & manhole covers
  ctx.fillStyle = "#2b303a";
  ctx.beginPath();
  ctx.arc(380, 320, 22, 0, Math.PI * 2);
  ctx.arc(644, 780, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Granite curbs with paver joints along road edges
  ctx.fillStyle = "#343842";
  ctx.fillRect(0, 0, 88, 1024);
  ctx.fillRect(936, 0, 88, 1024);
  ctx.fillStyle = "#4b515e";
  ctx.fillRect(84, 0, 10, 1024);
  ctx.fillRect(930, 0, 10, 1024);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  for (let jy = 0; jy < 1024; jy += 64) {
    ctx.fillRect(0, jy, 94, 3);
    ctx.fillRect(930, jy, 94, 3);
  }

  // Crisp double yellow center line & dashed white lane dividers with slight road wear
  ctx.fillStyle = "#eab308";
  ctx.fillRect(494, 0, 12, 1024);
  ctx.fillRect(518, 0, 12, 1024);
  ctx.fillStyle = "rgba(241, 245, 249, 0.72)";
  for (let y = 40; y < 1024; y += 256) {
    ctx.fillRect(285, y, 10, 130);
    ctx.fillRect(729, y, 10, 130);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 48);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  roadTexCache = tex;
  return tex;
}

export function getRoadNormalMap(): THREE.CanvasTexture {
  if (roadNormalCache) return roadNormalCache;
  roadNormalCache = createProceduralNormalMap(
    256,
    (x, y) => {
      const curb = x < 23 || x > 233 ? 0.35 : 0;
      const joint = (x < 24 || x > 232) && y % 16 === 0 ? -0.35 : 0;
      const grain = (pseudoRand(x * 37 + y * 53) - 0.5) * 0.25;
      return curb + joint + grain;
    },
    2.4,
    1,
    8
  );
  roadNormalCache.repeat.set(1, 48);
  return roadNormalCache;
}

export function getRoadRoughnessMap(): THREE.CanvasTexture {
  if (roadRoughnessCache) return roadRoughnessCache;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  // High roughness dry asphalt (~225)
  ctx.fillStyle = "rgb(225, 225, 225)";
  ctx.fillRect(0, 0, 512, 512);

  // Polished tire paths (smoother ~150)
  ctx.fillStyle = "rgb(155, 155, 155)";
  for (const tx of [105, 170, 342, 407]) {
    ctx.fillRect(tx - 16, 0, 32, 512);
  }

  // Glossy damp asphalt patches / puddles (~48)
  for (let p = 0; p < 5; p++) {
    const px = 110 + ((p * 97) % 290);
    const py = 70 + ((p * 131) % 370);
    const g = ctx.createRadialGradient(px, py, 6, px, py, 44);
    g.addColorStop(0, "rgba(42, 42, 42, 0.92)");
    g.addColorStop(0.7, "rgba(90, 90, 90, 0.55)");
    g.addColorStop(1, "rgba(225, 225, 225, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(px, py, 44, 28, p * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 48);
  tex.anisotropy = 8;
  roadRoughnessCache = tex;
  return tex;
}

export function getSidewalkTexture(): THREE.CanvasTexture {
  if (sidewalkTexCache) return sidewalkTexCache;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#3f4451";
  ctx.fillRect(0, 0, 512, 512);

  // Granite / concrete paving slabs with subtle shade variation
  const tile = 64;
  for (let y = 0; y < 512; y += tile) {
    for (let x = 0; x < 512; x += tile) {
      const shade = 58 + Math.floor(pseudoRand(x * 7 + y * 13) * 16);
      ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 10})`;
      ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
    }
  }
  // Subtle concrete grain
  for (let i = 0; i < 2400; i++) {
    const gx = Math.floor(pseudoRand(i * 5.1) * 512);
    const gy = Math.floor(pseudoRand(i * 3.9 + 2) * 512);
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.08)";
    ctx.fillRect(gx, gy, 2, 2);
  }
  // Mortar seams
  ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
  ctx.lineWidth = 3;
  for (let i = 0; i <= 512; i += tile) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  sidewalkTexCache = tex;
  return tex;
}

export function getSidewalkNormalMap(): THREE.CanvasTexture {
  if (sidewalkNormalCache) return sidewalkNormalCache;
  sidewalkNormalCache = createProceduralNormalMap(
    256,
    (x, y) => {
      const seam = x % 32 < 2 || y % 32 < 2 ? -0.42 : 0;
      const speck = (pseudoRand(x * 19 + y * 31) - 0.5) * 0.14;
      return seam + speck;
    },
    2.2,
    3,
    4
  );
  return sidewalkNormalCache;
}

export function getGrassTexture(): THREE.CanvasTexture {
  if (grassTexCache) return grassTexCache;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#166534";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle mowed park stripes
  ctx.fillStyle = "rgba(34, 197, 94, 0.1)";
  for (let x = 0; x < 512; x += 64) {
    ctx.fillRect(x, 0, 32, 512);
  }

  // Organic grass blades & clover tones
  for (let i = 0; i < 9000; i++) {
    const gx = Math.floor(pseudoRand(i * 1.7) * 512);
    const gy = Math.floor(pseudoRand(i * 4.3 + 5) * 512);
    const r = pseudoRand(i * 9.1);
    ctx.fillStyle =
      r > 0.72 ? "#22c55e" : r > 0.4 ? "#15803d" : r > 0.15 ? "#14532d" : "#3f6212";
    ctx.fillRect(gx, gy, 2, 5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  grassTexCache = tex;
  return tex;
}

export function getGrassNormalMap(): THREE.CanvasTexture {
  if (grassNormalCache) return grassNormalCache;
  grassNormalCache = createProceduralNormalMap(
    256,
    (x, y) =>
      (pseudoRand(x * 41 + y * 67) - 0.5) * 0.38 +
      Math.sin(y * 0.45) * 0.08,
    2.5,
    3,
    4
  );
  return grassNormalCache;
}

export function makeWindowTexture(accentColor: string, theme: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // Concrete / steel curtain-wall spandrel base
  const frameBase =
    theme === "wakanda" ? "#1e1b2e" : theme === "asgard" ? "#453214" : "#111827";
  ctx.fillStyle = frameBase;
  ctx.fillRect(0, 0, 1024, 1024);

  // Horizontal concrete slab spandrels & vertical steel mullions
  ctx.fillStyle = "#1f2937";
  for (let y = 0; y < 1024; y += 48) {
    ctx.fillRect(0, y, 1024, 10);
  }
  ctx.fillStyle = "#263142";
  for (let x = 0; x < 1024; x += 56) {
    ctx.fillRect(x, 0, 8, 1024);
  }

  for (let y = 14; y < 1004; y += 48) {
    for (let x = 12; x < 996; x += 56) {
      const r = pseudoRand(x * 13 + y * 29 + accentColor.charCodeAt(1));
      if (r > 0.36) {
        const c =
          r > 0.89
            ? accentColor
            : r > 0.64
            ? "#fef3c7"
            : r > 0.46
            ? "#bae6fd"
            : "#e0f2fe";
        const g = ctx.createLinearGradient(x, y, x, y + 32);
        g.addColorStop(0, c);
        g.addColorStop(0.55, "rgba(148, 163, 184, 0.45)");
        g.addColorStop(1, "rgba(15, 23, 42, 0.82)");
        ctx.fillStyle = g;
        ctx.fillRect(x, y, 40, 32);

        // Subtle interior ceiling fixture & Venetian blind lines
        ctx.fillStyle = "rgba(255,255,255,0.22)";
        ctx.fillRect(x + 4, y + 2, 32, 4);
        if (r > 0.68) {
          ctx.fillStyle = "rgba(15, 23, 42, 0.32)";
          ctx.fillRect(x, y, 40, 10);
        }
      } else {
        // Dark reflective sky-tinted glass
        const g = ctx.createLinearGradient(x, y, x + 40, y + 32);
        g.addColorStop(0, "#1e3a5f");
        g.addColorStop(1, "#090f1d");
        ctx.fillStyle = g;
        ctx.fillRect(x, y, 40, 32);
      }
      // Subtle diagonal glass glare
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.fillRect(x + 2, y + 2, 12, 28);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function getFacadeRoughnessMap(): THREE.CanvasTexture {
  if (facadeRoughnessCache) return facadeRoughnessCache;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  // Matte concrete & metal mullions (~205 roughness)
  ctx.fillStyle = "rgb(205, 205, 205)";
  ctx.fillRect(0, 0, 512, 512);
  // Mirror-smooth reflective glass panes (~24 roughness)
  ctx.fillStyle = "rgb(24, 24, 24)";
  for (let y = 7; y < 502; y += 24) {
    for (let x = 6; x < 498; x += 28) {
      ctx.fillRect(x, y, 20, 16);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  facadeRoughnessCache = tex;
  return tex;
}

export function getFacadeNormalMap(): THREE.CanvasTexture {
  if (facadeNormalCache) return facadeNormalCache;
  facadeNormalCache = createProceduralNormalMap(
    256,
    (x, y) => {
      const mx = x % 14;
      const my = y % 12;
      // Glass pane recessed inward relative to mullions
      return mx >= 3 && mx <= 12 && my >= 3 && my <= 10 ? -0.32 : 0.15;
    },
    2.4,
    2,
    8
  );
  return facadeNormalCache;
}

export function getShopfrontTexture(): THREE.CanvasTexture {
  if (shopfrontTexCache) return shopfrontTexCache;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  // Dark anodized architectural framing
  ctx.fillStyle = "#18181b";
  ctx.fillRect(0, 0, 512, 256);

  // Granite ground kickplate along bottom
  ctx.fillStyle = "#334155";
  ctx.fillRect(0, 224, 512, 32);
  ctx.fillStyle = "#475569";
  ctx.fillRect(0, 220, 512, 4);

  // 4 Glass bays: outer two display windows, middle double glass entrance doors
  const bays = [
    { x: 16, w: 140, isDoor: false },
    { x: 172, w: 78, isDoor: true },
    { x: 262, w: 78, isDoor: true },
    { x: 356, w: 140, isDoor: false },
  ];

  for (const bay of bays) {
    // Warm illuminated interior glow
    const grad = ctx.createLinearGradient(bay.x, 18, bay.x, 220);
    grad.addColorStop(0, bay.isDoor ? "#fde68a" : "#fef3c7");
    grad.addColorStop(0.55, bay.isDoor ? "#d97706" : "#f59e0b");
    grad.addColorStop(1, "#451a03");
    ctx.fillStyle = grad;
    ctx.fillRect(bay.x, 18, bay.w, 202);

    // Interior ceiling lights
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillRect(bay.x + 16, 26, bay.w - 32, 7);

    if (!bay.isDoor) {
      // Interior merchandise / display shelving silhouettes
      ctx.fillStyle = "rgba(24, 24, 27, 0.42)";
      ctx.fillRect(bay.x + 14, 125, bay.w - 28, 6);
      ctx.fillRect(bay.x + 14, 165, bay.w - 28, 6);
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(bay.x + 20 + i * 28, 102, 16, 23);
        ctx.fillRect(bay.x + 24 + i * 26, 144, 14, 21);
      }
      ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
      ctx.fillRect(bay.x + 6, 190, bay.w - 12, 30);
    } else {
      // Brass door push bar & glass transom
      ctx.fillStyle = "#facc15";
      ctx.fillRect(bay.x + (bay.x < 250 ? bay.w - 14 : 8), 114, 6, 36);
      ctx.fillStyle = "#18181b";
      ctx.fillRect(bay.x, 54, bay.w, 5);
    }

    // Diagonal sky reflection sheen over glass
    ctx.fillStyle = "rgba(186, 230, 253, 0.16)";
    ctx.beginPath();
    ctx.moveTo(bay.x, 18);
    ctx.lineTo(bay.x + bay.w * 0.48, 18);
    ctx.lineTo(bay.x + bay.w * 0.14, 220);
    ctx.lineTo(bay.x, 220);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  shopfrontTexCache = tex;
  return tex;
}

export function getShopfrontNormalMap(): THREE.CanvasTexture {
  if (shopfrontNormalCache) return shopfrontNormalCache;
  shopfrontNormalCache = createProceduralNormalMap(
    256,
    (x, y) => {
      if (y > 222) return 0.35;
      const inGlassY = y >= 18 && y <= 220;
      const inBay =
        (x >= 8 && x <= 78) ||
        (x >= 86 && x <= 125) ||
        (x >= 131 && x <= 170) ||
        (x >= 178 && x <= 248);
      return inGlassY && inBay ? -0.38 : 0.22;
    },
    2.4,
    1,
    4
  );
  return shopfrontNormalCache;
}

let contactShadowCache: THREE.CanvasTexture | null = null;
export function getContactShadowTexture(): THREE.CanvasTexture {
  if (contactShadowCache) return contactShadowCache;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, "rgba(0,0,0,0.72)");
  grad.addColorStop(0.55, "rgba(0,0,0,0.32)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  contactShadowCache = tex;
  return tex;
}

let crosswalkTexCache: THREE.CanvasTexture | null = null;
export function getCrosswalkTexture(): THREE.CanvasTexture {
  if (crosswalkTexCache) return crosswalkTexCache;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, 512, 128);
  // Crisp weathered white NYC zebra stripes
  for (let x = 18; x < 494; x += 52) {
    ctx.fillStyle = "rgba(241, 245, 249, 0.88)";
    ctx.fillRect(x, 12, 28, 104);
    ctx.fillStyle = "rgba(15, 23, 42, 0.16)";
    for (let s = 0; s < 14; s++) {
      const gx = x + Math.floor(pseudoRand(x * 7 + s * 13) * 24);
      const gy = 14 + Math.floor(pseudoRand(x * 11 + s * 19) * 96);
      ctx.fillRect(gx, gy, 3, 4);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  crosswalkTexCache = tex;
  return tex;
}

let brickFacadeTexCache: THREE.CanvasTexture | null = null;
export function getBrickFacadeTexture(): THREE.CanvasTexture {
  if (brickFacadeTexCache) return brickFacadeTexCache;
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // Classic NYC terracotta / brownstone masonry base
  ctx.fillStyle = "#4b2c20";
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle brick mortar lines
  ctx.fillStyle = "rgba(28, 25, 23, 0.42)";
  for (let y = 0; y < 1024; y += 12) {
    ctx.fillRect(0, y, 1024, 2);
  }
  for (let y = 0; y < 1024; y += 12) {
    const off = (Math.floor(y / 12) % 2) * 16;
    for (let x = off; x < 1024; x += 32) {
      ctx.fillRect(x, y, 2, 12);
    }
  }

  // Limestone floor cornice ledges every story
  for (let y = 0; y < 1024; y += 64) {
    ctx.fillStyle = "#78716c";
    ctx.fillRect(0, y, 1024, 8);
    ctx.fillStyle = "#a8a29e";
    ctx.fillRect(0, y, 1024, 2);
  }

  // Classic NYC brownstone sash windows with warm/cool interiors
  for (let y = 14; y < 1004; y += 64) {
    for (let x = 20; x < 990; x += 64) {
      // Stone window surround & sill
      ctx.fillStyle = "#57534e";
      ctx.fillRect(x - 4, y - 4, 42, 46);
      const r = pseudoRand(x * 19 + y * 31);
      if (r > 0.35) {
        const g = ctx.createLinearGradient(x, y, x, y + 38);
        g.addColorStop(0, r > 0.72 ? "#fde68a" : "#bae6fd");
        g.addColorStop(1, "rgba(28, 25, 23, 0.85)");
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = "#1c1917";
      }
      ctx.fillRect(x, y, 34, 38);
      // Sash mullion crossbars
      ctx.fillStyle = "#292524";
      ctx.fillRect(x + 15, y, 4, 38);
      ctx.fillRect(x, y + 17, 34, 3);
      // Stone sill highlight
      ctx.fillStyle = "#a8a29e";
      ctx.fillRect(x - 5, y + 39, 44, 4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  brickFacadeTexCache = tex;
  return tex;
}

let brickNormalCache: THREE.CanvasTexture | null = null;
export function getBrickNormalMap(): THREE.CanvasTexture {
  if (brickNormalCache) return brickNormalCache;
  brickNormalCache = createProceduralNormalMap(
    256,
    (x, y) => {
      const mx = x % 16;
      const my = y % 16;
      if (my < 2) return 0.3; // stone ledge
      if (mx >= 4 && mx <= 13 && my >= 3 && my <= 13) return -0.35; // recessed window
      return (y % 3 < 1 ? -0.1 : 0.08) + (pseudoRand(x * 17 + y * 23) - 0.5) * 0.08;
    },
    2.4,
    2,
    8
  );
  return brickNormalCache;
}

let helipadTexCache: THREE.CanvasTexture | null = null;
export function getHelipadTexture(): THREE.CanvasTexture {
  if (helipadTexCache) return helipadTexCache;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, 256, 256);

  ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
  ctx.beginPath();
  ctx.arc(128, 128, 118, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(128, 128, 102, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#facc15";
  ctx.fillRect(76, 66, 24, 124);
  ctx.fillRect(156, 66, 24, 124);
  ctx.fillRect(76, 116, 104, 24);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  helipadTexCache = tex;
  return tex;
}

export function makeBillboardTexture(title: string, sub: string, bg: string, fg: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 236);
  ctx.fillStyle = fg;
  ctx.font = "bold 54px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(title, 256, 118);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText(sub, 256, 182);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function makeStoreSignTexture(
  name: string,
  tag: string,
  bg: string,
  accent: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.fillStyle = accent;
  ctx.font = "bold 46px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(name, 256, 78);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText(tag, 256, 126);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function makeMetalMaterial(
  color: number,
  metalness = 0.88,
  roughness = 0.24,
  emissive = 0,
  emissiveIntensity = 0,
  map?: THREE.Texture
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    map,
    metalness,
    roughness: Math.max(0.18, roughness),
    clearcoat: 0.58,
    clearcoatRoughness: 0.18,
    anisotropy: 0.55,
    normalMap: getMetalNormal(),
    normalScale: new THREE.Vector2(0.45, 0.45),
    emissive,
    emissiveIntensity,
  });
}

export function makeSkinMaterial(color: number): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.54,
    metalness: 0.02,
    clearcoat: 0.08,
    clearcoatRoughness: 0.72,
    sheen: 0.34,
    sheenRoughness: 0.75,
    sheenColor: new THREE.Color(0xffedd5),
    normalMap: getSkinNormal(),
    normalScale: new THREE.Vector2(0.35, 0.35),
  });
}

export function makeClothMaterial(
  color: number,
  doubleSide = false,
  tacticalWeave = false,
  map?: THREE.Texture
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    map,
    roughness: tacticalWeave ? 0.58 : 0.78,
    metalness: tacticalWeave ? 0.12 : 0.04,
    sheen: 0.45,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.32),
    normalMap: tacticalWeave ? getArmorWeaveNormal() : getClothNormal(),
    normalScale: new THREE.Vector2(0.6, 0.6),
    side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
  });
}

export function makeHairMaterial(color: number): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.52,
    metalness: 0.04,
    anisotropy: 0.65,
    sheen: 0.42,
    sheenRoughness: 0.48,
    sheenColor: new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.35),
    normalMap: getHairNormal(),
    normalScale: new THREE.Vector2(0.75, 0.75),
  });
}
