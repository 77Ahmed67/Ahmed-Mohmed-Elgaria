import * as THREE from "three";

const stoneNormalCache = new Map<number, THREE.CanvasTexture>();
const woodNormalCache = new Map<number, THREE.CanvasTexture>();
let metalNormalCache: THREE.CanvasTexture | null = null;
let clothNormalCache: THREE.CanvasTexture | null = null;
let spideyTexCache: THREE.CanvasTexture | null = null;
let shieldTexCache: THREE.CanvasTexture | null = null;
let roadTexCache: THREE.CanvasTexture | null = null;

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
        Math.cos(x * 1.1 - y * 0.85) * 0.12,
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
      (x, y) => Math.sin(y * 0.65) * 0.18 + Math.sin(x * 1.7 + y * 0.3) * 0.08,
      2.2,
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
      (x, y) => Math.sin(x * 1.4) * Math.sin(y * 1.4) * 0.35,
      1.8,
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
        Math.sin(x * 0.85 + Math.cos(y * 0.7) * 1.5) * 0.12 +
        Math.sin(x * 1.9 + y * 1.7) * 0.05,
      1.3,
      3,
      4
    );
  }
  return clothNormalCache;
}

export function getSpidermanTexture(): THREE.CanvasTexture {
  if (spideyTexCache) return spideyTexCache;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  // Base metallic-crimson suit gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#dc2626");
  grad.addColorStop(0.5, "#b91c1c");
  grad.addColorStop(1, "#991b1b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Navy side panels with subtle piping
  ctx.fillStyle = "#172554";
  ctx.fillRect(0, 0, 92, 512);
  ctx.fillRect(420, 0, 92, 512);
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(92, 0);
  ctx.lineTo(92, 512);
  ctx.moveTo(420, 0);
  ctx.lineTo(420, 512);
  ctx.stroke();

  // Detailed web mesh pattern
  ctx.strokeStyle = "rgba(15, 23, 42, 0.88)";
  ctx.lineWidth = 3.5;
  for (let y = 24; y < 512; y += 38) {
    ctx.beginPath();
    ctx.moveTo(92, y);
    ctx.quadraticCurveTo(256, y + 18, 420, y);
    ctx.stroke();
  }
  for (let x = 112; x <= 400; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  // Muscle shading highlights
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.beginPath();
  ctx.ellipse(208, 175, 42, 34, 0, 0, Math.PI * 2);
  ctx.ellipse(304, 175, 42, 34, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp spider emblem
  ctx.fillStyle = "#09090b";
  ctx.beginPath();
  ctx.ellipse(256, 238, 18, 32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(256, 198, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#09090b";
  for (const side of [-1, 1]) {
    for (let leg = 0; leg < 4; leg++) {
      ctx.beginPath();
      ctx.moveTo(256 + side * 14, 214 + leg * 12);
      ctx.lineTo(256 + side * 48, 188 + leg * 24);
      ctx.lineTo(256 + side * 62, 162 + leg * 34);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  spideyTexCache = tex;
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
  // Brushed radial highlight
  const sheen = ctx.createRadialGradient(210, 210, 20, 256, 256, 252);
  sheen.addColorStop(0, "rgba(255,255,255,0.28)");
  sheen.addColorStop(1, "rgba(0,0,0,0.12)");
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
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#18181b";
  ctx.fillRect(0, 0, 512, 512);
  // Subtle asphalt grain
  for (let i = 0; i < 2400; i++) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.12)";
    ctx.fillRect(x, y, 2, 2);
  }
  // Sidewalks / curbs with subtle joints
  ctx.fillStyle = "#27272a";
  ctx.fillRect(0, 0, 48, 512);
  ctx.fillRect(464, 0, 48, 512);
  ctx.fillStyle = "#3f3f46";
  ctx.fillRect(46, 0, 4, 512);
  ctx.fillRect(462, 0, 4, 512);
  // Dashed center double yellow lines + lane markers
  ctx.fillStyle = "#facc15";
  ctx.fillRect(246, 24, 7, 180);
  ctx.fillRect(259, 24, 7, 180);
  ctx.fillRect(246, 280, 7, 180);
  ctx.fillRect(259, 280, 7, 180);
  ctx.fillStyle = "rgba(226, 232, 240, 0.35)";
  ctx.fillRect(145, 40, 4, 90);
  ctx.fillRect(145, 296, 4, 90);
  ctx.fillRect(363, 40, 4, 90);
  ctx.fillRect(363, 296, 4, 90);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 18);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  roadTexCache = tex;
  return tex;
}

export function makeWindowTexture(accentColor: string, theme: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = theme === "wakanda" ? "#1e1b2e" : theme === "asgard" ? "#453214" : "#0b1120";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle architectural mullions
  ctx.fillStyle = "rgba(255,255,255,0.04)";
  for (let y = 0; y < 512; y += 24) {
    ctx.fillRect(0, y, 512, 2);
  }

  for (let y = 12; y < 500; y += 24) {
    for (let x = 14; x < 492; x += 28) {
      const r = Math.random();
      if (r > 0.34) {
        const c =
          r > 0.87
            ? accentColor
            : r > 0.62
            ? "#fef08a"
            : r > 0.45
            ? "#93c5fd"
            : "#e0f2fe";
        const g = ctx.createLinearGradient(x, y, x, y + 14);
        g.addColorStop(0, c);
        g.addColorStop(1, "rgba(15, 23, 42, 0.55)");
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = "#060911";
      }
      ctx.fillRect(x, y, 18, 14);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

let contactShadowCache: THREE.CanvasTexture | null = null;
export function getContactShadowTexture(): THREE.CanvasTexture {
  if (contactShadowCache) return contactShadowCache;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, "rgba(0,0,0,0.68)");
  grad.addColorStop(0.55, "rgba(0,0,0,0.28)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  contactShadowCache = tex;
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
  metalness = 0.9,
  roughness = 0.2,
  emissive = 0,
  emissiveIntensity = 0
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness,
    roughness,
    clearcoat: 0.65,
    clearcoatRoughness: 0.16,
    anisotropy: 0.55,
    normalMap: getMetalNormal(),
    emissive,
    emissiveIntensity,
  });
}

export function makeSkinMaterial(color: number): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.48,
    metalness: 0.03,
    clearcoat: 0.12,
    clearcoatRoughness: 0.65,
    sheen: 0.25,
    sheenRoughness: 0.7,
    sheenColor: new THREE.Color(0xffedd5),
  });
}

export function makeClothMaterial(color: number, doubleSide = false): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.74,
    metalness: 0.06,
    sheen: 0.48,
    sheenRoughness: 0.62,
    sheenColor: new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.35),
    normalMap: getClothNormal(),
    side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
  });
}
