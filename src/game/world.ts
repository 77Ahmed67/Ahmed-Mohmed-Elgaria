import * as THREE from "three";
import { buildVehicleMesh } from "./models";
import {
  getRoadTexture,
  getStoneNormal,
  getWoodNormal,
  makeBillboardTexture,
  makeMetalMaterial,
  makeStoreSignTexture,
  makeWindowTexture,
} from "./textures";
import { MapTheme } from "./types";

export interface BuildingCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
  cx: number;
  cz: number;
}

export interface WalkableDeck {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  y: number;
}

export interface PillarCollider {
  x: number;
  z: number;
  r: number;
}

export interface WorldEnvironment {
  worldGroup: THREE.Group;
  pillars: PillarCollider[];
  buildings: BuildingCollider[];
  walkableDecks: WalkableDeck[];
  ambientParticles: THREE.Points;
  particleRiseSpeed: number;
  animateMap: (time: number, dt: number) => void;
  bgColor: number;
  fogColor: number;
  fogDensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  keyColor: number;
  keyIntensity: number;
  rimColor: number;
  rimIntensity: number;
  isOnLand: (x: number, z: number) => boolean;
}

interface MovingVehicle {
  mesh: THREE.Group;
  axis: "x" | "z";
  laneCoord: number;
  dir: 1 | -1;
  speed: number;
  limit: number;
}

interface MovingVessel {
  mesh: THREE.Group;
  axis: "x" | "z";
  pos: number;
  dir: 1 | -1;
  speed: number;
  minPos: number;
  maxPos: number;
}

interface OrbitingRotor {
  group: THREE.Group;
  rotor: THREE.Mesh;
  cx: number;
  cz: number;
  radius: number;
  altitude: number;
  speed: number;
  phase: number;
}

export function buildWorldEnvironment(theme: MapTheme): WorldEnvironment {
  const worldGroup = new THREE.Group();
  const pillars: PillarCollider[] = [];
  const buildings: BuildingCollider[] = [];
  const walkableDecks: WalkableDeck[] = [];
  const policeLights: { red: THREE.Mesh; blue: THREE.Mesh }[] = [];
  const vehicles: MovingVehicle[] = [];
  const vessels: MovingVessel[] = [];
  const helicopters: OrbitingRotor[] = [];
  const seagulls: { mesh: THREE.Group; cx: number; cz: number; r: number; y: number; s: number }[] = [];
  const turbines: THREE.Mesh[] = [];
  const mandalas: THREE.Mesh[] = [];
  let lighthouseBeam: THREE.Group | null = null;
  const oceanUniforms = { uTime: { value: 0 } };

  // Theme lighting config — natural outdoor contrast and crisp horizon
  let bgColor = 0x0c192c;
  let fogColor = 0x162b47;
  let fogDensity = 0.00085;
  let hemiSky = 0x93c5fd;
  let hemiGround = 0x0f172a;
  let hemiIntensity = 0.48;
  let keyColor = 0xfff7ed;
  let keyIntensity = 1.38;
  let rimColor = 0x38bdf8;
  let rimIntensity = 0.32;
  let particleColor = 0xfef08a;
  let particleRiseSpeed = 0.45;

  if (theme === "helicarrier") {
    bgColor = 0x0c4a6e;
    fogColor = 0x0284c7;
    fogDensity = 0.0011;
    hemiSky = 0xbae6fd;
    hemiGround = 0x0f172a;
    keyColor = 0xffffff;
    rimColor = 0x38bdf8;
    particleColor = 0xe0f2fe;
  } else if (theme === "asgard") {
    bgColor = 0x1e1b4b;
    fogColor = 0x312e81;
    fogDensity = 0.001;
    hemiSky = 0xfde68a;
    hemiGround = 0x1e1b4b;
    keyColor = 0xfef08a;
    keyIntensity = 1.45;
    rimColor = 0x818cf8;
    particleColor = 0xfacc15;
    particleRiseSpeed = 0.85;
  } else if (theme === "sokovia") {
    bgColor = 0x1c1917;
    fogColor = 0x292524;
    fogDensity = 0.0014;
    hemiSky = 0xfca5a5;
    hemiGround = 0x18181b;
    keyColor = 0xfdba74;
    rimColor = 0xf43f5e;
    particleColor = 0xf97316;
    particleRiseSpeed = 1.25;
  } else if (theme === "wakanda") {
    bgColor = 0x1e1b2e;
    fogColor = 0x2e1065;
    fogDensity = 0.001;
    hemiSky = 0xe9d5ff;
    hemiGround = 0x14532d;
    keyColor = 0xfef9c3;
    rimColor = 0xa855f7;
    particleColor = 0xc084fc;
  } else if (theme === "sanctum") {
    bgColor = 0x171126;
    fogColor = 0x2e1065;
    fogDensity = 0.0012;
    hemiSky = 0xfde68a;
    hemiGround = 0x1e1b4b;
    keyColor = 0xfbbf24;
    rimColor = 0xf59e0b;
    particleColor = 0xf59e0b;
    particleRiseSpeed = 0.7;
  }

  // ---- 3D Atmospheric Sky Dome + Sun Halo + Drifting Clouds ----
  const skyTopHex =
    theme === "asgard"
      ? 0x1e1b4b
      : theme === "sokovia"
      ? 0x1c1917
      : theme === "wakanda"
      ? 0x2e1065
      : theme === "sanctum"
      ? 0x1e1b4b
      : theme === "helicarrier"
      ? 0x0369a1
      : 0x0b1f3a;
  const skyHorizHex =
    theme === "asgard"
      ? 0x6d28d9
      : theme === "sokovia"
      ? 0x7c2d12
      : theme === "wakanda"
      ? 0x7e22ce
      : theme === "sanctum"
      ? 0x92400e
      : theme === "helicarrier"
      ? 0x7dd3fc
      : 0x38bdf8;
  const skyDomeMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color(skyTopHex) },
      uHorizColor: { value: new THREE.Color(skyHorizHex) },
      uSunDir: { value: new THREE.Vector3(0.45, 0.52, -0.72).normalize() },
      uSunColor: { value: new THREE.Color(keyColor) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uHorizColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y * 1.35 + 0.08, 0.0, 1.0);
        vec3 col = mix(uHorizColor, uTopColor, pow(h, 0.65));
        float sunAmt = max(dot(dir, uSunDir), 0.0);
        col += uSunColor * (pow(sunAmt, 18.0) * 0.24 + pow(sunAmt, 200.0) * 0.72);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(1480, 32, 20), skyDomeMat);
  worldGroup.add(skyDome);

  // Volumetric Sky Clouds (InstancedMesh drifting smoothly in the upper sky)
  const cloudCount = 84;
  const cloudMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 10, 8),
    new THREE.MeshStandardMaterial({
      color: theme === "sokovia" ? 0xfdba74 : 0xe2e8f0,
      roughness: 0.96,
      metalness: 0.0,
      transparent: true,
      opacity: 0.56,
    }),
    cloudCount
  );
  const cloudBase: { x: number; y: number; z: number; sx: number; sy: number; sz: number; spd: number }[] = [];
  const cloudDummy = new THREE.Object3D();
  for (let i = 0; i < cloudCount; i++) {
    const cx = ((i * 197) % 1500) - 750;
    const cz = ((i * 313) % 1500) - 750;
    const cy = 92 + (i % 7) * 14;
    const sx = 22 + (i % 5) * 9;
    const sy = 4.2 + (i % 3) * 1.8;
    const sz = 14 + (i % 4) * 6;
    cloudBase.push({ x: cx, y: cy, z: cz, sx, sy, sz, spd: 2.2 + (i % 4) * 0.7 });
    cloudDummy.position.set(cx, cy, cz);
    cloudDummy.scale.set(sx, sy, sz);
    cloudDummy.updateMatrix();
    cloudMesh.setMatrixAt(i, cloudDummy.matrix);
  }
  cloudMesh.instanceMatrix.needsUpdate = true;
  cloudMesh.computeBoundingSphere();
  worldGroup.add(cloudMesh);

  // ---- 360° Vast Animated Ocean Surrounding the Entire City ----
  const oceanGeo = new THREE.PlaneGeometry(3400, 3400, 84, 84);
  const oceanMat = new THREE.MeshPhysicalMaterial({
    color: theme === "asgard" ? 0x1e3a8a : theme === "sokovia" ? 0x0f3047 : 0x0369a1,
    roughness: 0.2,
    metalness: 0.16,
    clearcoat: 0.6,
    clearcoatRoughness: 0.14,
    normalMap: getStoneNormal(8),
  });
  oceanMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = oceanUniforms.uTime;
    shader.vertexShader =
      `uniform float uTime;\nvarying float vWaveHeight;\n` + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
       float wave = sin(position.x * 0.032 + uTime * 1.45) * 0.26
                  + cos(position.y * 0.041 + uTime * 1.15) * 0.24
                  + sin((position.x + position.y) * 0.018 - uTime * 0.9) * 0.14;
       vWaveHeight = wave;
       transformed.z += wave;`
    );
    shader.fragmentShader =
      `varying float vWaveHeight;\n` +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
         float crest = smoothstep(0.24, 0.55, vWaveHeight);
         diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.68, 0.88, 0.98), crest * 0.24);`
      );
  };
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.rotation.x = -Math.PI / 2;
  oceanMesh.position.y = -0.45;
  oceanMesh.receiveShadow = true;
  worldGroup.add(oceanMesh);

  // Island Ground Platform Bounds: Manhattan Main Island x:[-468..376], z:[-468..422]
  const islandMinX = -468;
  const islandMaxX = 376;
  const islandMinZ = -468;
  const islandMaxZ = 422;

  const groundColor =
    theme === "helicarrier"
      ? 0x1e293b
      : theme === "asgard"
      ? 0x78350f
      : theme === "wakanda"
      ? 0x14532d
      : theme === "sokovia"
      ? 0x27272a
      : 0x1c1917;

  const groundMat = new THREE.MeshStandardMaterial({
    color: groundColor,
    roughness: 0.86,
    metalness: theme === "helicarrier" ? 0.5 : 0.08,
    normalMap: getStoneNormal(4),
  });

  if (theme !== "helicarrier") {
    const islandW = islandMaxX - islandMinX; // 844
    const islandD = islandMaxZ - islandMinZ; // 890
    const islandCx = (islandMinX + islandMaxX) / 2; // -46
    const islandCz = (islandMinZ + islandMaxZ) / 2; // -23

    const islandSlab = new THREE.Mesh(new THREE.BoxGeometry(islandW, 1.1, islandD), groundMat);
    islandSlab.position.set(islandCx, -0.52, islandCz);
    islandSlab.receiveShadow = true;
    worldGroup.add(islandSlab);

    // Coastal Seawall Coping & White Surf Rim around all 4 island edges
    const seawallMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.72,
      metalness: 0.15,
    });
    const surfMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.36,
    });

    // North & South Seawalls + Surf
    for (const sz of [islandMinZ, islandMaxZ]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(islandW + 4, 0.75, 4.5), seawallMat);
      wall.position.set(islandCx, 0.28, sz);
      const surf = new THREE.Mesh(new THREE.PlaneGeometry(islandW + 18, 6.5), surfMat);
      surf.rotation.x = -Math.PI / 2;
      surf.position.set(islandCx, -0.18, sz + (sz < 0 ? -4.5 : 4.5));
      worldGroup.add(wall, surf);
    }
    // West & East Seawalls + Surf
    for (const sx of [islandMinX, islandMaxX]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.75, islandD + 4), seawallMat);
      wall.position.set(sx, 0.28, islandCz);
      const surf = new THREE.Mesh(new THREE.PlaneGeometry(6.5, islandD + 18), surfMat);
      surf.rotation.x = -Math.PI / 2;
      surf.position.set(sx + (sx < 0 ? -4.5 : 4.5), -0.18, islandCz);
      worldGroup.add(wall, surf);
    }
  } else {
    // Helicarrier deck spans over the sea
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.5 });
    const carrierBase = new THREE.Mesh(new THREE.BoxGeometry(360, 2, 760), deckMat);
    carrierBase.position.y = -0.9;
    carrierBase.receiveShadow = true;
    worldGroup.add(carrierBase);
  }

  const registerBuilding = (
    mesh: THREE.Object3D,
    cx: number,
    cz: number,
    w: number,
    d: number,
    h: number
  ) => {
    mesh.position.set(cx, h / 2, cz);
    worldGroup.add(mesh);
    buildings.push({
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
      height: h,
      cx,
      cz,
    });
    walkableDecks.push({
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
      y: h,
    });
  };

  if (theme === "newyork" || theme === "sokovia" || theme === "wakanda" || theme === "sanctum") {
    // Mega Street Grid inside the island: 19 NS avenues (-440..352) x 20 EW streets (-440..396)
    const roadTex = getRoadTexture();
    roadTex.repeat.set(1, 48);
    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.78,
      metalness: 0.08,
    });

    const nsAvenues = [
      -440, -396, -352, -308, -264, -220, -176, -132, -88, -44,
      0, 44, 88, 132, 176, 220, 264, 308, 352,
    ];
    const ewAvenues = [
      -440, -396, -352, -308, -264, -220, -176, -132, -88, -44,
      0, 44, 88, 132, 176, 220, 264, 308, 352, 396,
    ];

    for (const cx of nsAvenues) {
      const nsRoad = new THREE.Mesh(new THREE.PlaneGeometry(14, 868), roadMat);
      nsRoad.rotation.x = -Math.PI / 2;
      nsRoad.position.set(cx, 0.04, -22);
      nsRoad.receiveShadow = true;
      worldGroup.add(nsRoad);
    }

    for (const cz of ewAvenues) {
      const ewRoad = new THREE.Mesh(new THREE.PlaneGeometry(14, 824), roadMat);
      ewRoad.rotation.x = -Math.PI / 2;
      ewRoad.rotation.z = Math.PI / 2;
      ewRoad.position.set(-44, 0.045, cz);
      ewRoad.receiveShadow = true;
      worldGroup.add(ewRoad);
    }

    // Instanced Detail Accumulators
    const padCoords: { x: number; z: number }[] = [];
    const parkCoords: { x: number; z: number }[] = [];
    const treeCoords: { x: number; z: number; scale: number; tint: number }[] = [];
    const flowerCoords: { x: number; z: number; colorIdx: number }[] = [];
    const benchCoords: { x: number; z: number; rot: number }[] = [];
    const lampCoords: { x: number; z: number; rot: number }[] = [];
    const signalCoords: { x: number; z: number; green: boolean }[] = [];
    const crosswalkCoords: { x: number; z: number; rot: number }[] = [];
    const waterTankCoords: { x: number; y: number; z: number }[] = [];
    const acUnitCoords: { x: number; y: number; z: number }[] = [];
    const helipadCoords: { x: number; y: number; z: number }[] = [];
    const spireCoords: { x: number; y: number; z: number }[] = [];

    // Commercial Streetfront Accumulators (Shops, Awnings, Outdoor Restaurant Patios)
    const shopWindowCoords: { x: number; z: number; w: number; d: number }[] = [];
    const awningCoords: { x: number; z: number; w: number; rot: number; colorIdx: number }[] = [];
    const patioTableCoords: { x: number; z: number; colorIdx: number }[] = [];
    const storeSignPlacements: { x: number; z: number; rot: number; signIdx: number }[] = [];

    const accentHex =
      theme === "wakanda"
        ? "#a855f7"
        : theme === "sokovia"
        ? "#f43f5e"
        : theme === "sanctum"
        ? "#f59e0b"
        : "#38bdf8";
    const winTexA = makeWindowTexture(accentHex, theme);
    const winTexB = makeWindowTexture("#facc15", theme);
    const winTexC = makeWindowTexture("#f43f5e", theme);
    const bMatA = new THREE.MeshPhysicalMaterial({
      map: winTexA,
      emissiveMap: winTexA,
      emissive: 0xffffff,
      emissiveIntensity: 0.18,
      roughness: 0.32,
      metalness: 0.42,
      clearcoat: 0.42,
      clearcoatRoughness: 0.22,
    });
    const bMatB = new THREE.MeshPhysicalMaterial({
      map: winTexB,
      emissiveMap: winTexB,
      emissive: 0xffffff,
      emissiveIntensity: 0.16,
      roughness: 0.34,
      metalness: 0.4,
      clearcoat: 0.4,
      clearcoatRoughness: 0.24,
    });
    const bMatC = new THREE.MeshPhysicalMaterial({
      map: winTexC,
      emissiveMap: winTexC,
      emissive: 0xffffff,
      emissiveIntensity: 0.15,
      roughness: 0.36,
      metalness: 0.38,
      clearcoat: 0.38,
      clearcoatRoughness: 0.25,
    });

    // Cached Shop & Restaurant Sign Materials
    const shopSignDefs = [
      { n: "مطعم ستارك • STARK", t: "برجر وستيك فاخر", bg: "#1e1b4b", fg: "#facc15" },
      { n: "بيتزا مانهاتن • PIZZA", t: "ساخن وطازج 24 ساعة", bg: "#450a0a", fg: "#fb923c" },
      { n: "مقهى الأبطال • CAFE", t: "قهوة مختصة وحلويات", bg: "#052e16", fg: "#4ade80" },
      { n: "سوق المدينة • MARKET", t: "متجر شامل 24/7", bg: "#082f49", fg: "#38bdf8" },
      { n: "مطعم الشاورما • GRILL", t: "مشويات ومأكولات شرقية", bg: "#3b0764", fg: "#f472b6" },
      { n: "متجر التقنية • TECH", t: "أجهزة وأدوات حديثة", bg: "#0f172a", fg: "#22d3ee" },
      { n: "مخبز الصباح • BAKERY", t: "كرواسون وعصائر طازجة", bg: "#422006", fg: "#fde047" },
      { n: "متجر الأزياء • STYLE", t: "أحدث الموديلات", bg: "#18181b", fg: "#e879f9" },
    ];
    const shopSignMats = shopSignDefs.map(
      (s) =>
        new THREE.MeshBasicMaterial({
          map: makeStoreSignTexture(s.n, s.t, s.bg, s.fg),
        })
    );

    const bxCenters = [
      -418, -374, -330, -286, -242, -198, -154, -110, -66, -22,
      22, 66, 110, 154, 198, 242, 286, 330,
    ];
    const bzCenters = [
      -418, -374, -330, -286, -242, -198, -154, -110, -66, -22,
      22, 66, 110, 154, 198, 242, 286, 330, 374,
    ];

    // Crosswalks & Traffic Signals at major avenues
    for (const ax of [-308, -220, -132, -44, 44, 132, 220, 308]) {
      for (const az of [-308, -220, -132, -44, 44, 132, 220, 308]) {
        signalCoords.push({ x: ax + 8.2, z: az + 8.2, green: (Math.abs(ax + az) / 44) % 2 === 0 });
        if (Math.abs(ax) <= 176 && Math.abs(az) <= 176) {
          crosswalkCoords.push({ x: ax, z: az + 9.2, rot: 0 });
          crosswalkCoords.push({ x: ax + 9.2, z: az, rot: Math.PI / 2 });
        }
      }
    }

    // Streetlamps along avenues + coastal promenade
    for (const ax of [-352, -264, -176, -88, 0, 88, 176, 264, 352]) {
      for (let z = -396; z <= 374; z += 44) {
        lampCoords.push({ x: ax - 8.4, z: z + 15, rot: Math.PI / 2 });
        lampCoords.push({ x: ax + 8.4, z: z - 15, rot: -Math.PI / 2 });
      }
    }

    const isDistrictParkBlock = (bx: number, bz: number) => {
      if (theme !== "newyork" && theme !== "wakanda") return false;
      // Grand Central Park (NW quadrant)
      if (bx >= -210 && bx <= -60 && bz >= -210 && bz <= -60) return true;
      // South Battery Waterfront Park
      if (bz === 374 && bx >= -66 && bx <= 110) return true;
      // East Riverside Parks
      if (bx === 330 && (bz === -110 || bz === -66 || bz === 110 || bz === 154)) return true;
      // West Hudson Waterfront Parks
      if (bx === -418 && (bz === -110 || bz === -66 || bz === 110 || bz === 154)) return true;
      // North Coastal Park
      if (bz === -418 && bx >= -66 && bx <= 66) return true;
      // Neighborhood Plazas / Gardens
      if (
        (bx === -154 && bz === 154) ||
        (bx === 154 && bz === -110) ||
        (bx === 242 && bz === -242) ||
        (bx === -286 && bz === -286)
      ) {
        return true;
      }
      return false;
    };

    const addParkFountain = (fx: number, fz: number) => {
      const basin = new THREE.Mesh(
        new THREE.CylinderGeometry(4.2, 4.6, 0.8, 16),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.55 })
      );
      basin.position.set(fx, 0.45, fz);
      const water = new THREE.Mesh(
        new THREE.CircleGeometry(3.8, 16),
        new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.1, clearcoat: 0.9 })
      );
      water.rotation.x = -Math.PI / 2;
      water.position.set(fx, 0.88, fz);
      const spire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.9, 2.4, 10),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4 })
      );
      spire.position.set(fx, 1.5, fz);
      const jet = new THREE.Mesh(
        new THREE.ConeGeometry(0.9, 1.6, 10),
        new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.72 })
      );
      jet.rotation.x = Math.PI;
      jet.position.set(fx, 3.1, fz);
      worldGroup.add(basin, water, spire, jet);
      pillars.push({ x: fx, z: fz, r: 4.4 });
    };

    for (const bx of bxCenters) {
      for (const bz of bzCenters) {
        // Open central Times Square combat plaza
        if (Math.hypot(bx, bz) < 26) continue;

        // Custom Hero Landmarks reserve specific blocks
        if (bx === -22 && bz === -176) continue; // Avengers Tower
        if (bx === 110 && bz === -198) continue; // Empire State Spire
        if (bx === -198 && bz === -22) continue; // Stark Expo Dome
        if (bx === 176 && bz === 66) continue; // Madison Square Arena
        if (bx === -198 && bz === 198) continue; // Sanctum Mansion

        padCoords.push({ x: bx, z: bz });

        // Multi-District Parks & Gardens
        if (isDistrictParkBlock(bx, bz)) {
          parkCoords.push({ x: bx, z: bz });
          const seedP = Math.abs(bx * 13 + bz * 29);
          for (let t = 0; t < 5; t++) {
            const tx = bx + ((t % 3) - 1) * 9.2 + ((t * 5) % 3) - 1;
            const tz = bz + (Math.floor(t / 3) * 2 - 1) * 8.2;
            treeCoords.push({
              x: tx,
              z: tz,
              scale: 0.85 + (t % 3) * 0.25,
              tint: (seedP + t) % 5,
            });
            if (Math.abs(bx) <= 220 && Math.abs(bz) <= 220) {
              pillars.push({ x: tx, z: tz, r: 0.75 });
            }
          }
          // Park Benches & Flower Beds
          benchCoords.push({ x: bx - 5.5, z: bz, rot: Math.PI / 2 });
          benchCoords.push({ x: bx + 5.5, z: bz, rot: -Math.PI / 2 });
          for (let fl = 0; fl < 4; fl++) {
            flowerCoords.push({
              x: bx + (fl % 2 === 0 ? -4 : 4),
              z: bz + (fl < 2 ? -4 : 4),
              colorIdx: (seedP + fl) % 4,
            });
          }
          if (seedP % 4 === 0 && !(bx === -132 && bz === -132)) {
            addParkFountain(bx, bz);
          }
          continue;
        }

        const seed = Math.abs(bx * 19 + bz * 37);
        const w = 16.5 + (seed % 7);
        const d = 16.5 + ((seed * 3) % 7);
        const h =
          theme === "sokovia"
            ? 15 + (seed % 28)
            : 20 + (seed % 46) + (Math.abs(bx) < 120 && Math.abs(bz) < 120 ? 14 : 0);

        const mat = seed % 5 === 0 ? bMatC : seed % 2 === 0 ? bMatA : bMatB;
        const bMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        if (Math.abs(bx) <= 130 && Math.abs(bz) <= 130) {
          bMesh.castShadow = true;
        }
        bMesh.receiveShadow = true;

        if (theme === "sanctum" && seed % 5 === 0) {
          bMesh.rotation.z = (seed % 2 === 0 ? 1 : -1) * 0.14;
        }
        registerBuilding(bMesh, bx, bz, w, d, h);

        // Street-level Shops, Restaurants, Awnings & Outdoor Café Patios!
        if (seed % 2 === 0 || (Math.abs(bx) <= 240 && Math.abs(bz) <= 240)) {
          shopWindowCoords.push({ x: bx, z: bz, w: w + 0.35, d: d + 0.35 });
          const frontSide = bz < 0 ? 1 : -1;
          const frontZ = bz + frontSide * (d / 2 + 1.15);
          const signZ = bz + frontSide * (d / 2 + 0.25);

          awningCoords.push({
            x: bx,
            z: frontZ,
            w: w * 0.72,
            rot: frontSide > 0 ? 0 : Math.PI,
            colorIdx: seed % 4,
          });

          // Outdoor restaurant patio tables + umbrellas along sidewalks
          if (seed % 3 === 0) {
            patioTableCoords.push({
              x: bx - 3.6,
              z: frontZ + frontSide * 2.1,
              colorIdx: seed % 4,
            });
            patioTableCoords.push({
              x: bx + 3.6,
              z: frontZ + frontSide * 2.1,
              colorIdx: (seed + 1) % 4,
            });
          }

          // Storefront Signboard
          if (Math.abs(bx) <= 265 && Math.abs(bz) <= 265) {
            storeSignPlacements.push({
              x: bx,
              z: signZ,
              rot: frontSide > 0 ? 0 : Math.PI,
              signIdx: seed % shopSignMats.length,
            });
          }
        }

        // Rooftop Architectural Details
        if (h > 44) {
          spireCoords.push({ x: bx, y: h, z: bz });
          if (seed % 4 === 0) {
            helipadCoords.push({ x: bx, y: h + 0.08, z: bz });
          }
        } else if (seed % 2 === 0) {
          waterTankCoords.push({ x: bx - w * 0.22, y: h, z: bz + d * 0.2 });
        }
        if (seed % 3 === 0) {
          acUnitCoords.push({ x: bx + w * 0.22, y: h, z: bz - d * 0.2 });
        }

        // Neon Times Square & Midtown Billboards
        if (theme === "newyork" && Math.abs(bx) <= 135 && Math.abs(bz) <= 135 && seed % 2 === 0) {
          const bbTitles = [
            { t: "STARK IND.", s: "CLEAN ENERGY 2026", bg: "#0f172a", fg: "#38bdf8" },
            { t: "AVENGERS", s: "DEFEND NEW YORK", bg: "#450a0a", fg: "#facc15" },
            { t: "DAILY BUGLE", s: "SPIDER-MENACE?!", bg: "#1e1b4b", fg: "#ef4444" },
            { t: "OSCORP", s: "NEXT GEN BIO-TECH", bg: "#052e16", fg: "#22c55e" },
            { t: "RAND CORP", s: "MIDTOWN FINANCE", bg: "#1c1917", fg: "#f97316" },
            { t: "BAXTER BLDG", s: "FUTURE FOUNDATION", bg: "#082f49", fg: "#67e8f9" },
          ];
          const info = bbTitles[seed % bbTitles.length];
          const bb = new THREE.Mesh(
            new THREE.PlaneGeometry(12.5, 6.2),
            new THREE.MeshBasicMaterial({
              map: makeBillboardTexture(info.t, info.s, info.bg, info.fg),
            })
          );
          bb.position.set(bx, 13.5, bz + (bz < 0 ? d / 2 + 0.28 : -d / 2 - 0.28));
          if (bz > 0) bb.rotation.y = Math.PI;
          worldGroup.add(bb);
        }
      }
    }

    // Coastal Promenade Palm/Park Trees along the 4 Ocean Seawalls!
    for (let cx = -420; cx <= 340; cx += 48) {
      treeCoords.push({ x: cx, z: islandMinZ + 6, scale: 0.95, tint: 1 });
      treeCoords.push({ x: cx, z: islandMaxZ - 6, scale: 0.95, tint: 2 });
    }
    for (let cz = -420; cz <= 380; cz += 48) {
      treeCoords.push({ x: islandMinX + 6, z: cz, scale: 0.95, tint: 0 });
      treeCoords.push({ x: islandMaxX - 6, z: cz, scale: 0.95, tint: 3 });
    }

    // ---- Instanced Batch Meshes ----
    const dummy = new THREE.Object3D();

    if (padCoords.length > 0) {
      const padInst = new THREE.InstancedMesh(
        new THREE.BoxGeometry(29.5, 0.28, 29.5),
        new THREE.MeshStandardMaterial({ color: theme === "wakanda" ? 0x312e81 : 0x27272a, roughness: 0.85 }),
        padCoords.length
      );
      padInst.receiveShadow = true;
      padCoords.forEach((p, idx) => {
        dummy.position.set(p.x, 0.14, p.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        padInst.setMatrixAt(idx, dummy.matrix);
      });
      padInst.instanceMatrix.needsUpdate = true;
      padInst.computeBoundingSphere();
      worldGroup.add(padInst);
    }

    if (parkCoords.length > 0) {
      const parkInst = new THREE.InstancedMesh(
        new THREE.BoxGeometry(29, 0.34, 29),
        new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9 }),
        parkCoords.length
      );
      parkInst.receiveShadow = true;
      parkCoords.forEach((p, idx) => {
        dummy.position.set(p.x, 0.18, p.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        parkInst.setMatrixAt(idx, dummy.matrix);
      });
      parkInst.instanceMatrix.needsUpdate = true;
      parkInst.computeBoundingSphere();
      worldGroup.add(parkInst);
    }

    if (treeCoords.length > 0) {
      const trunkInst = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.32, 0.5, 3.3, 7),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9, normalMap: getWoodNormal() }),
        treeCoords.length
      );
      const canopyInst = new THREE.InstancedMesh(
        new THREE.DodecahedronGeometry(2.55, 0),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }),
        treeCoords.length
      );
      const tintColors = [
        new THREE.Color(0x166534),
        new THREE.Color(0x15803d),
        new THREE.Color(0x22c55e),
        new THREE.Color(0x4d7c0f),
        new THREE.Color(0xf472b6), // spring blossom trees!
      ];
      treeCoords.forEach((t, idx) => {
        dummy.position.set(t.x, 1.65 * t.scale, t.z);
        dummy.scale.setScalar(t.scale);
        dummy.rotation.set(0, t.x * 0.1, 0);
        dummy.updateMatrix();
        trunkInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(t.x, 4.15 * t.scale, t.z);
        dummy.updateMatrix();
        canopyInst.setMatrixAt(idx, dummy.matrix);
        canopyInst.setColorAt(idx, tintColors[t.tint % tintColors.length]);
      });
      trunkInst.instanceMatrix.needsUpdate = true;
      canopyInst.instanceMatrix.needsUpdate = true;
      if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
      trunkInst.computeBoundingSphere();
      canopyInst.computeBoundingSphere();
      worldGroup.add(trunkInst, canopyInst);
    }

    if (flowerCoords.length > 0) {
      const flInst = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(1.1, 1.25, 0.45, 7),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }),
        flowerCoords.length
      );
      const flPalette = [
        new THREE.Color(0xef4444),
        new THREE.Color(0xfacc15),
        new THREE.Color(0xec4899),
        new THREE.Color(0xa855f7),
      ];
      flowerCoords.forEach((f, idx) => {
        dummy.position.set(f.x, 0.55, f.z);
        dummy.rotation.set(0, idx * 0.7, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        flInst.setMatrixAt(idx, dummy.matrix);
        flInst.setColorAt(idx, flPalette[f.colorIdx % flPalette.length]);
      });
      flInst.instanceMatrix.needsUpdate = true;
      if (flInst.instanceColor) flInst.instanceColor.needsUpdate = true;
      flInst.computeBoundingSphere();
      worldGroup.add(flInst);
    }

    if (benchCoords.length > 0) {
      const benchInst = new THREE.InstancedMesh(
        new THREE.BoxGeometry(2.4, 0.65, 0.85),
        new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.82, normalMap: getWoodNormal() }),
        benchCoords.length
      );
      benchCoords.forEach((b, idx) => {
        dummy.position.set(b.x, 0.68, b.z);
        dummy.rotation.set(0, b.rot, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        benchInst.setMatrixAt(idx, dummy.matrix);
      });
      benchInst.instanceMatrix.needsUpdate = true;
      benchInst.computeBoundingSphere();
      worldGroup.add(benchInst);
    }

    // Street-level Shop Windows (warm golden interior glow)
    if (shopWindowCoords.length > 0) {
      const shopWinInst = new THREE.InstancedMesh(
        new THREE.BoxGeometry(1, 3.2, 1),
        new THREE.MeshBasicMaterial({ color: 0xfef3c7 }),
        shopWindowCoords.length
      );
      shopWindowCoords.forEach((sw, idx) => {
        dummy.position.set(sw.x, 1.9, sw.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(sw.w, 1, sw.d);
        dummy.updateMatrix();
        shopWinInst.setMatrixAt(idx, dummy.matrix);
      });
      shopWinInst.instanceMatrix.needsUpdate = true;
      shopWinInst.computeBoundingSphere();
      worldGroup.add(shopWinInst);
    }

    // Shop & Restaurant Striped/Colored Awnings
    if (awningCoords.length > 0) {
      const awInst = new THREE.InstancedMesh(
        new THREE.BoxGeometry(1, 0.25, 2.3),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 }),
        awningCoords.length
      );
      const awColors = [
        new THREE.Color(0xdc2626),
        new THREE.Color(0x059669),
        new THREE.Color(0x2563eb),
        new THREE.Color(0xd97706),
      ];
      awningCoords.forEach((aw, idx) => {
        dummy.position.set(aw.x, 3.65, aw.z);
        dummy.rotation.set(0.32, aw.rot, 0);
        dummy.scale.set(aw.w, 1, 1);
        dummy.updateMatrix();
        awInst.setMatrixAt(idx, dummy.matrix);
        awInst.setColorAt(idx, awColors[aw.colorIdx % awColors.length]);
      });
      awInst.instanceMatrix.needsUpdate = true;
      if (awInst.instanceColor) awInst.instanceColor.needsUpdate = true;
      awInst.computeBoundingSphere();
      worldGroup.add(awInst);
    }

    // Outdoor Restaurant Patio Tables + Umbrellas
    if (patioTableCoords.length > 0) {
      const tblInst = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.85, 0.85, 0.9, 10),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 }),
        patioTableCoords.length
      );
      const umbInst = new THREE.InstancedMesh(
        new THREE.ConeGeometry(1.55, 0.85, 8),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }),
        patioTableCoords.length
      );
      const umbColors = [
        new THREE.Color(0xef4444),
        new THREE.Color(0xfacc15),
        new THREE.Color(0x0ea5e9),
        new THREE.Color(0x10b981),
      ];
      patioTableCoords.forEach((pt, idx) => {
        dummy.position.set(pt.x, 0.65, pt.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        tblInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(pt.x, 2.35, pt.z);
        dummy.updateMatrix();
        umbInst.setMatrixAt(idx, dummy.matrix);
        umbInst.setColorAt(idx, umbColors[pt.colorIdx % umbColors.length]);
      });
      tblInst.instanceMatrix.needsUpdate = true;
      umbInst.instanceMatrix.needsUpdate = true;
      if (umbInst.instanceColor) umbInst.instanceColor.needsUpdate = true;
      tblInst.computeBoundingSphere();
      umbInst.computeBoundingSphere();
      worldGroup.add(tblInst, umbInst);
    }

    // Shop & Restaurant Illuminated Signboards
    const signGeo = new THREE.PlaneGeometry(8.5, 2.6);
    for (const sp of storeSignPlacements) {
      const sm = new THREE.Mesh(signGeo, shopSignMats[sp.signIdx]);
      sm.position.set(sp.x, 4.9, sp.z);
      sm.rotation.y = sp.rot;
      worldGroup.add(sm);
    }

    if (lampCoords.length > 0) {
      const poleInst = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.11, 0.15, 5.4, 6),
        makeMetalMaterial(0x1f2937, 0.75, 0.35),
        lampCoords.length
      );
      const bulbInst = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.28, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xfef08a }),
        lampCoords.length
      );
      lampCoords.forEach((l, idx) => {
        dummy.position.set(l.x, 2.7, l.z);
        dummy.rotation.set(0, l.rot, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        poleInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(l.x + Math.sin(l.rot) * 0.8, 5.35, l.z + Math.cos(l.rot) * 0.8);
        dummy.updateMatrix();
        bulbInst.setMatrixAt(idx, dummy.matrix);
      });
      poleInst.instanceMatrix.needsUpdate = true;
      bulbInst.instanceMatrix.needsUpdate = true;
      poleInst.computeBoundingSphere();
      bulbInst.computeBoundingSphere();
      worldGroup.add(poleInst, bulbInst);
    }

    if (signalCoords.length > 0) {
      const sigPole = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.14, 0.16, 5.8, 6),
        makeMetalMaterial(0x0f172a, 0.8, 0.3),
        signalCoords.length
      );
      const greenSignals = signalCoords.filter((s) => s.green);
      const redSignals = signalCoords.filter((s) => !s.green);
      signalCoords.forEach((s, idx) => {
        dummy.position.set(s.x, 2.9, s.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        sigPole.setMatrixAt(idx, dummy.matrix);
      });
      sigPole.instanceMatrix.needsUpdate = true;
      sigPole.computeBoundingSphere();
      worldGroup.add(sigPole);

      if (greenSignals.length > 0) {
        const gInst = new THREE.InstancedMesh(
          new THREE.BoxGeometry(0.45, 0.9, 0.45),
          new THREE.MeshBasicMaterial({ color: 0x22c55e }),
          greenSignals.length
        );
        greenSignals.forEach((s, idx) => {
          dummy.position.set(s.x, 5.4, s.z);
          dummy.updateMatrix();
          gInst.setMatrixAt(idx, dummy.matrix);
        });
        gInst.instanceMatrix.needsUpdate = true;
        gInst.computeBoundingSphere();
        worldGroup.add(gInst);
      }
      if (redSignals.length > 0) {
        const rInst = new THREE.InstancedMesh(
          new THREE.BoxGeometry(0.45, 0.9, 0.45),
          new THREE.MeshBasicMaterial({ color: 0xef4444 }),
          redSignals.length
        );
        redSignals.forEach((s, idx) => {
          dummy.position.set(s.x, 5.4, s.z);
          dummy.updateMatrix();
          rInst.setMatrixAt(idx, dummy.matrix);
        });
        rInst.instanceMatrix.needsUpdate = true;
        rInst.computeBoundingSphere();
        worldGroup.add(rInst);
      }
    }

    if (crosswalkCoords.length > 0) {
      const cwInst = new THREE.InstancedMesh(
        new THREE.PlaneGeometry(11, 2.6),
        new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.72 }),
        crosswalkCoords.length
      );
      crosswalkCoords.forEach((c, idx) => {
        dummy.position.set(c.x, 0.055, c.z);
        dummy.rotation.set(-Math.PI / 2, 0, c.rot);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        cwInst.setMatrixAt(idx, dummy.matrix);
      });
      cwInst.instanceMatrix.needsUpdate = true;
      cwInst.computeBoundingSphere();
      worldGroup.add(cwInst);
    }

    if (spireCoords.length > 0) {
      const spInst = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.28, 0.78, 9, 8),
        makeMetalMaterial(0x94a3b8, 0.85, 0.2),
        spireCoords.length
      );
      spireCoords.forEach((sp, idx) => {
        dummy.position.set(sp.x, sp.y + 4.5, sp.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        spInst.setMatrixAt(idx, dummy.matrix);
      });
      spInst.instanceMatrix.needsUpdate = true;
      spInst.computeBoundingSphere();
      worldGroup.add(spInst);
    }

    if (waterTankCoords.length > 0) {
      const tankInst = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(1.4, 1.4, 2.8, 10),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.82, normalMap: getWoodNormal() }),
        waterTankCoords.length
      );
      waterTankCoords.forEach((wt, idx) => {
        dummy.position.set(wt.x, wt.y + 1.8, wt.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        tankInst.setMatrixAt(idx, dummy.matrix);
      });
      tankInst.instanceMatrix.needsUpdate = true;
      tankInst.computeBoundingSphere();
      worldGroup.add(tankInst);
    }

    if (acUnitCoords.length > 0) {
      const acInst = new THREE.InstancedMesh(
        new THREE.BoxGeometry(2.6, 1.5, 2.2),
        makeMetalMaterial(0x64748b, 0.6, 0.45),
        acUnitCoords.length
      );
      acUnitCoords.forEach((ac, idx) => {
        dummy.position.set(ac.x, ac.y + 0.75, ac.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        acInst.setMatrixAt(idx, dummy.matrix);
      });
      acInst.instanceMatrix.needsUpdate = true;
      acInst.computeBoundingSphere();
      worldGroup.add(acInst);
    }

    if (helipadCoords.length > 0) {
      const hpInst = new THREE.InstancedMesh(
        new THREE.RingGeometry(3.2, 4.4, 20),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide }),
        helipadCoords.length
      );
      helipadCoords.forEach((hp, idx) => {
        dummy.position.set(hp.x, hp.y, hp.z);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        hpInst.setMatrixAt(idx, dummy.matrix);
      });
      hpInst.instanceMatrix.needsUpdate = true;
      hpInst.computeBoundingSphere();
      worldGroup.add(hpInst);
    }

    // ---- Iconic Landmarks ----
    if (theme === "newyork") {
      // 1. Grand Avengers Tower (-22, -176)
      const avTower = new THREE.Group();
      const baseT = new THREE.Mesh(
        new THREE.BoxGeometry(24, 88, 24),
        makeMetalMaterial(0x1e293b, 0.85, 0.2)
      );
      baseT.position.y = 44;
      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(4.8, 12, 26, 6),
        makeMetalMaterial(0x38bdf8, 0.92, 0.16, 0x0284c7, 0.45)
      );
      crown.position.y = 98;
      const logoBar = new THREE.Mesh(
        new THREE.BoxGeometry(11, 11, 1.6),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      logoBar.position.set(0, 74, 12.4);
      avTower.add(baseT, crown, logoBar);
      avTower.position.set(-22, 0, -176);
      worldGroup.add(avTower);
      buildings.push({ minX: -34, maxX: -10, minZ: -188, maxZ: -164, height: 88, cx: -22, cz: -176 });
      walkableDecks.push({ minX: -34, maxX: -10, minZ: -188, maxZ: -164, y: 88 });

      // 2. Empire State Building (110, -198)
      const empBase = new THREE.Mesh(
        new THREE.BoxGeometry(22, 92, 22),
        makeMetalMaterial(0x334155, 0.72, 0.28)
      );
      registerBuilding(empBase, 110, -198, 22, 22, 92);
      const empMast = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 2.5, 32, 8),
        makeMetalMaterial(0xfef08a, 0.9, 0.2, 0xfacc15, 0.4)
      );
      empMast.position.set(110, 108, -198);
      worldGroup.add(empMast);

      // 3. Stark Expo / Baxter Geodesic Dome (-198, -22)
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(14, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        makeMetalMaterial(0x38bdf8, 0.85, 0.18, 0x0284c7, 0.25)
      );
      dome.position.set(-198, 0, -22);
      worldGroup.add(dome);
      buildings.push({ minX: -212, maxX: -184, minZ: -36, maxZ: -8, height: 14, cx: -198, cz: -22 });

      // 4. Madison Square Arena (176, 66)
      const arenaBody = new THREE.Mesh(
        new THREE.CylinderGeometry(15, 16, 16, 20),
        makeMetalMaterial(0x1e293b, 0.7, 0.35)
      );
      registerBuilding(arenaBody, 176, 66, 30, 30, 16);
      const arenaGlow = new THREE.Mesh(
        new THREE.TorusGeometry(15.4, 0.5, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      arenaGlow.rotation.x = Math.PI / 2;
      arenaGlow.position.set(176, 15.8, 66);
      worldGroup.add(arenaGlow);

      // 5. Sanctum Sanctorum Mansion (-198, 198)
      const sanctumBody = new THREE.Mesh(
        new THREE.BoxGeometry(22, 24, 22),
        new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.75 })
      );
      registerBuilding(sanctumBody, -198, 198, 22, 22, 24);
      const sanctumRoof = new THREE.Mesh(
        new THREE.ConeGeometry(14, 10, 4),
        makeMetalMaterial(0x1e293b, 0.65, 0.35)
      );
      sanctumRoof.rotation.y = Math.PI / 4;
      sanctumRoof.position.set(-198, 29, 198);
      const sanctumSeal = new THREE.Mesh(
        new THREE.TorusGeometry(3.2, 0.28, 8, 20),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b })
      );
      sanctumSeal.position.set(-198, 18, 209.4);
      worldGroup.add(sanctumRoof, sanctumSeal);

      // Central Park Twin Lakes
      for (const [lx, lz, lr] of [
        [-132, -132, 22],
        [-176, -176, 16],
      ]) {
        const pond = new THREE.Mesh(
          new THREE.CircleGeometry(lr, 28),
          new THREE.MeshPhysicalMaterial({
            color: 0x0284c7,
            roughness: 0.12,
            metalness: 0.1,
            clearcoat: 0.9,
          })
        );
        pond.rotation.x = -Math.PI / 2;
        pond.position.set(lx, 0.2, lz);
        worldGroup.add(pond);
      }

      // Brooklyn Outer Island & Distant Skyline (x = 568..708, surrounded by ocean)
      const brooklynGround = new THREE.Mesh(
        new THREE.BoxGeometry(140, 1.1, 860),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 })
      );
      brooklynGround.position.set(638, -0.45, -20);
      worldGroup.add(brooklynGround);
      for (let bz = -360; bz <= 360; bz += 55) {
        const bh = 22 + (Math.abs(bz * 7) % 38);
        const bkTower = new THREE.Mesh(new THREE.BoxGeometry(22, bh, 22), bMatB);
        registerBuilding(bkTower, 594, bz, 22, 22, bh);
      }

      // 3 Grand Suspension Bridges connecting Manhattan (376) to Brooklyn (568)
      for (const bz of [-176, 0, 176]) {
        const deck = new THREE.Mesh(
          new THREE.BoxGeometry(205, 1.8, 15),
          makeMetalMaterial(0x334155, 0.7, 0.4)
        );
        deck.position.set(472, 0.9, bz);
        worldGroup.add(deck);
        walkableDecks.push({ minX: 368, maxX: 575, minZ: bz - 7.5, maxZ: bz + 7.5, y: 1.8 });

        for (const tx of [418, 524]) {
          const tower = new THREE.Mesh(
            new THREE.BoxGeometry(3.5, 32, 16),
            makeMetalMaterial(0x991b1b, 0.65, 0.32)
          );
          tower.position.set(tx, 16, bz);
          worldGroup.add(tower);
        }
      }

      // Waterfront Piers & Shipping Containers on ALL 4 Coasts!
      const pierDefs = [
        // East piers
        { x: 388, z: -264, w: 28, d: 18, color: 0x0284c7 },
        { x: 388, z: -88, w: 28, d: 18, color: 0x0284c7 },
        { x: 388, z: 88, w: 28, d: 18, color: 0xdc2626 },
        { x: 388, z: 264, w: 28, d: 18, color: 0xdc2626 },
        // West Hudson piers
        { x: -480, z: -176, w: 28, d: 18, color: 0xf59e0b },
        { x: -480, z: 0, w: 28, d: 18, color: 0x0284c7 },
        { x: -480, z: 176, w: 28, d: 18, color: 0x10b981 },
        // North coast piers
        { x: -176, z: -480, w: 18, d: 28, color: 0x38bdf8 },
        { x: 88, z: -480, w: 18, d: 28, color: 0xdc2626 },
        // South Battery piers
        { x: -176, z: 434, w: 18, d: 28, color: 0xf97316 },
        { x: 88, z: 434, w: 18, d: 28, color: 0x22c55e },
      ];
      for (const p of pierDefs) {
        const pier = new THREE.Mesh(
          new THREE.BoxGeometry(p.w, 1.2, p.d),
          makeMetalMaterial(0x475569, 0.5, 0.6)
        );
        pier.position.set(p.x, 0.55, p.z);
        worldGroup.add(pier);
        walkableDecks.push({
          minX: p.x - p.w / 2,
          maxX: p.x + p.w / 2,
          minZ: p.z - p.d / 2,
          maxZ: p.z + p.d / 2,
          y: 1.15,
        });
        const container = new THREE.Mesh(
          new THREE.BoxGeometry(p.w > p.d ? 7 : 3.4, 3.0, p.w > p.d ? 3.4 : 7),
          makeMetalMaterial(p.color, 0.45, 0.45)
        );
        container.position.set(p.x, 2.6, p.z);
        worldGroup.add(container);
      }

      // Moving Harbor Ferries & Ships Cruising All 4 Surrounding Seas
      const vesselSpecs: { axis: "x" | "z"; fixed: number; start: number; min: number; max: number; speed: number; color: number }[] = [
        { axis: "z", fixed: 438, start: -120, min: -420, max: 420, speed: 10, color: 0xf97316 },
        { axis: "z", fixed: 472, start: 180, min: -420, max: 420, speed: 12, color: 0x0284c7 },
        { axis: "z", fixed: -522, start: -200, min: -440, max: 440, speed: 11, color: 0xef4444 },
        { axis: "z", fixed: -565, start: 160, min: -440, max: 440, speed: 9.5, color: 0xfacc15 },
        { axis: "x", fixed: -525, start: -180, min: -450, max: 390, speed: 11, color: 0x10b981 },
        { axis: "x", fixed: 478, start: 120, min: -450, max: 390, speed: 10.5, color: 0xf97316 },
      ];
      vesselSpecs.forEach((vs, idx) => {
        const ferry = new THREE.Group();
        const hull = new THREE.Mesh(
          new THREE.BoxGeometry(7, 2.4, 22),
          makeMetalMaterial(vs.color, 0.4, 0.4)
        );
        hull.position.y = 1.1;
        const cabin = new THREE.Mesh(
          new THREE.BoxGeometry(5.6, 2.6, 12),
          makeMetalMaterial(0xf8fafc, 0.3, 0.4)
        );
        cabin.position.y = 3.4;
        ferry.add(hull, cabin);
        if (vs.axis === "z") {
          ferry.position.set(vs.fixed, -0.1, vs.start);
        } else {
          ferry.position.set(vs.start, -0.1, vs.fixed);
        }
        worldGroup.add(ferry);
        vessels.push({
          mesh: ferry,
          axis: vs.axis,
          pos: vs.start,
          dir: idx % 2 === 0 ? 1 : -1,
          speed: vs.speed,
          minPos: vs.min,
          maxPos: vs.max,
        });
      });

      // Statue of Liberty Island (465, 255)
      const island = new THREE.Mesh(
        new THREE.CylinderGeometry(20, 24, 3.8, 12),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 })
      );
      island.position.set(465, 1.9, 255);
      const ladyBody = new THREE.Mesh(
        new THREE.CylinderGeometry(3.4, 5.8, 30, 10),
        new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.6, metalness: 0.2 })
      );
      ladyBody.position.set(465, 18, 255);
      const torch = new THREE.Mesh(
        new THREE.SphereGeometry(1.9, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      torch.position.set(467.5, 35, 255);
      worldGroup.add(island, ladyBody, torch);

      // Harbor Lighthouse (440, -245)
      const lhTower = new THREE.Mesh(
        new THREE.CylinderGeometry(2, 3.2, 26, 10),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
      );
      lhTower.position.set(440, 13, -245);
      worldGroup.add(lhTower);
      lighthouseBeam = new THREE.Group();
      lighthouseBeam.position.set(440, 25.5, -245);
      const beamCone = new THREE.Mesh(
        new THREE.ConeGeometry(9, 65, 10, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xfef08a,
          transparent: true,
          opacity: 0.14,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      beamCone.rotation.z = Math.PI / 2;
      beamCone.position.x = 32.5;
      lighthouseBeam.add(beamCone);
      worldGroup.add(lighthouseBeam);

      // Coastal Seagulls around all 4 Coasts
      const coastCenters = [
        [430, 0],
        [-510, 0],
        [-40, -510],
        [-40, 465],
      ];
      for (let s = 0; s < 24; s++) {
        const g = new THREE.Group();
        const wingMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, side: THREE.DoubleSide });
        const wL = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.35), wingMat);
        wL.position.x = -0.45;
        wL.rotation.z = 0.3;
        const wR = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.35), wingMat);
        wR.position.x = 0.45;
        wR.rotation.z = -0.3;
        g.add(wL, wR);
        worldGroup.add(g);
        const cc = coastCenters[s % coastCenters.length];
        seagulls.push({
          mesh: g,
          cx: cc[0] + ((s * 31) % 80) - 40,
          cz: cc[1] + ((s * 47) % 140) - 70,
          r: 20 + (s % 3) * 10,
          y: 18 + (s % 4) * 5,
          s: 0.58 + (s % 3) * 0.2,
        });
      }
    }

    if (theme === "sanctum") {
      for (let i = 0; i < 8; i++) {
        const m = new THREE.Mesh(
          new THREE.TorusGeometry(20 + i * 5, 0.55, 8, 32),
          new THREE.MeshBasicMaterial({ color: 0xf59e0b, wireframe: true })
        );
        m.position.set(
          Math.cos((i * Math.PI) / 4) * 160,
          48 + i * 8,
          Math.sin((i * Math.PI) / 4) * 160
        );
        worldGroup.add(m);
        mandalas.push(m);
      }
    }

    if (theme === "sokovia") {
      for (const [sx, sz] of [
        [-88, -88],
        [88, -88],
        [-88, 88],
        [88, 88],
        [-220, 0],
        [220, 0],
        [0, -220],
        [0, 220],
      ]) {
        const obelisk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.7, 1.8, 36, 6),
          makeMetalMaterial(0x18181b, 0.9, 0.25)
        );
        obelisk.position.set(sx, 18, sz);
        const beam = new THREE.Mesh(
          new THREE.CylinderGeometry(0.35, 0.35, 120, 8),
          new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.75 })
        );
        beam.position.set(sx, 60, sz);
        worldGroup.add(obelisk, beam);
        pillars.push({ x: sx, z: sz, r: 1.8 });
      }
    }

    // 48 Moving Vehicles across the Island Street Grid
    const variants: ("taxi" | "police" | "bus" | "truck")[] = [
      "taxi",
      "police",
      "taxi",
      "bus",
      "truck",
      "taxi",
    ];
    for (let i = 0; i < 48; i++) {
      const variant = variants[i % variants.length];
      const vMesh = buildVehicleMesh(variant, policeLights);
      const axis: "x" | "z" = i % 2 === 0 ? "z" : "x";
      const pool = axis === "z" ? nsAvenues : ewAvenues;
      const roadLine = pool[(i * 3) % pool.length];
      const dir: 1 | -1 = i % 3 === 0 ? -1 : 1;
      const laneOffset = dir * 3.1;
      const laneCoord = roadLine + laneOffset;
      const startPos = -360 + ((i * 73) % 720);
      if (axis === "z") {
        vMesh.position.set(laneCoord, 0, startPos);
        vMesh.rotation.y = dir > 0 ? 0 : Math.PI;
      } else {
        vMesh.position.set(startPos, 0, laneCoord);
        vMesh.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      }
      worldGroup.add(vMesh);
      vehicles.push({
        mesh: vMesh,
        axis,
        laneCoord,
        dir,
        speed: variant === "police" ? 22 : variant === "bus" ? 13 : 17,
        limit: 390,
      });
    }

    // 7 Orbiting Helicopters patrolling wide districts
    const heliCenters = [
      [0, 0],
      [-176, -176],
      [176, 0],
      [240, 176],
      [-176, 176],
      [0, -264],
      [-264, 0],
    ];
    for (let h = 0; h < 7; h++) {
      const heli = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.9, 2.8, 6, 10),
        makeMetalMaterial(h % 2 === 0 ? 0x1e3a8a : 0x334155, 0.8, 0.25)
      );
      body.rotation.x = Math.PI / 2;
      const rotor = new THREE.Mesh(
        new THREE.BoxGeometry(7.2, 0.12, 0.35),
        makeMetalMaterial(0x0f172a, 0.9, 0.2)
      );
      rotor.position.y = 1.15;
      const spot = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      spot.position.set(0, -0.7, 1.5);
      heli.add(body, rotor, spot);
      worldGroup.add(heli);
      helicopters.push({
        group: heli,
        rotor,
        cx: heliCenters[h][0],
        cz: heliCenters[h][1],
        radius: 64 + (h % 3) * 24,
        altitude: 42 + h * 8,
        speed: 0.3 + h * 0.04,
        phase: h * 1.4,
      });
    }
  } else if (theme === "helicarrier") {
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72, metalness: 0.4 });
    const strip = new THREE.Mesh(new THREE.BoxGeometry(82, 0.2, 760), deckMat);
    strip.position.y = 0.1;
    strip.receiveShadow = true;
    const yellowLine = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 720),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    yellowLine.rotation.x = -Math.PI / 2;
    yellowLine.position.y = 0.22;
    worldGroup.add(strip, yellowLine);

    const tower = new THREE.Mesh(
      new THREE.BoxGeometry(32, 46, 68),
      makeMetalMaterial(0x1e293b, 0.85, 0.25)
    );
    registerBuilding(tower, -125, -22, 32, 68, 46);

    for (const [tx, tz] of [
      [-145, -210],
      [145, -210],
      [-145, 210],
      [145, 210],
    ]) {
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(28, 3.2, 8, 24),
        makeMetalMaterial(0x475569, 0.85, 0.25)
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.set(tx, 0.6, tz);
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(50, 0.5, 3.4),
        makeMetalMaterial(0x94a3b8, 0.9, 0.2)
      );
      blade.position.set(tx, 0.6, tz);
      worldGroup.add(rim, blade);
      turbines.push(blade);
    }

    for (const [qx, qz] of [
      [75, -110],
      [75, 110],
      [-75, 130],
      [-75, -130],
      [110, 0],
      [75, -240],
      [75, 240],
    ]) {
      const qj = new THREE.Group();
      const fuselage = new THREE.Mesh(
        new THREE.ConeGeometry(2.6, 13, 6),
        makeMetalMaterial(0x1e293b, 0.85, 0.25)
      );
      fuselage.rotation.x = Math.PI / 2;
      const wings = new THREE.Mesh(
        new THREE.BoxGeometry(16, 0.45, 4.4),
        makeMetalMaterial(0x334155, 0.85, 0.25)
      );
      qj.add(fuselage, wings);
      registerBuilding(qj, qx, qz, 15, 13, 4.2);
    }
  } else if (theme === "asgard") {
    const rainbowColors = [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x38bdf8, 0xa855f7];
    rainbowColors.forEach((c, idx) => {
      const lane = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 0.24, 820),
        new THREE.MeshBasicMaterial({ color: c })
      );
      lane.position.set((idx - 2.5) * 3.8, 0.12, 0);
      worldGroup.add(lane);
    });

    for (let z = -340; z <= 340; z += 56) {
      for (const side of [-1, 1]) {
        const px = side * 44;
        const col = new THREE.Mesh(
          new THREE.CylinderGeometry(3.0, 3.8, 42, 12),
          makeMetalMaterial(0xf59e0b, 0.92, 0.18)
        );
        col.castShadow = true;
        registerBuilding(col, px, z, 7.4, 7.4, 42);
      }
    }

    const palace = new THREE.Mesh(
      new THREE.CylinderGeometry(16, 38, 110, 8),
      makeMetalMaterial(0xfbbf24, 0.94, 0.16)
    );
    registerBuilding(palace, 0, -290, 68, 68, 110);
  }

  // Ambient floating particles spread across mega-city
  const particleCount = 680;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 860;
    positions[i * 3 + 1] = Math.random() * 64;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 860;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const ambientParticles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      color: particleColor,
      size: 0.48,
      transparent: true,
      opacity: 0.72,
    })
  );
  worldGroup.add(ambientParticles);

  const isOnLand = (x: number, z: number): boolean => {
    if (theme === "helicarrier") {
      return x >= -180 && x <= 180 && z >= -380 && z <= 380;
    }
    // Main Island
    if (x >= islandMinX && x <= islandMaxX && z >= islandMinZ && z <= islandMaxZ) return true;
    // Brooklyn Island
    if (theme === "newyork" && x >= 568 && x <= 708 && z >= -450 && z <= 410) return true;
    return false;
  };

  const animateMap = (time: number, dt: number) => {
    oceanUniforms.uTime.value = time;

    for (let i = 0; i < cloudBase.length; i++) {
      const c = cloudBase[i];
      const cx = ((c.x + time * c.spd + 750) % 1500) - 750;
      cloudDummy.position.set(cx, c.y + Math.sin(time * 0.3 + i) * 1.1, c.z);
      cloudDummy.scale.set(c.sx, c.sy, c.sz);
      cloudDummy.updateMatrix();
      cloudMesh.setMatrixAt(i, cloudDummy.matrix);
    }
    cloudMesh.instanceMatrix.needsUpdate = true;

    for (const v of vehicles) {
      if (v.axis === "z") {
        v.mesh.position.z += v.dir * v.speed * dt;
        if (v.mesh.position.z > v.limit) v.mesh.position.z = -v.limit;
        if (v.mesh.position.z < -v.limit) v.mesh.position.z = v.limit;
      } else {
        v.mesh.position.x += v.dir * v.speed * dt;
        if (v.mesh.position.x > v.limit) v.mesh.position.x = -v.limit;
        if (v.mesh.position.x < -v.limit) v.mesh.position.x = v.limit;
      }
    }

    for (const f of vessels) {
      f.pos += f.dir * f.speed * dt;
      if (f.pos > f.maxPos) {
        f.pos = f.maxPos;
        f.dir = -1;
      } else if (f.pos < f.minPos) {
        f.pos = f.minPos;
        f.dir = 1;
      }
      if (f.axis === "z") {
        f.mesh.position.z = f.pos;
        f.mesh.rotation.y = f.dir > 0 ? 0 : Math.PI;
      } else {
        f.mesh.position.x = f.pos;
        f.mesh.rotation.y = f.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      }
    }

    const flash = Math.floor(time * 8) % 2 === 0;
    for (const pl of policeLights) {
      pl.red.visible = flash;
      pl.blue.visible = !flash;
    }

    for (const h of helicopters) {
      const ang = time * h.speed + h.phase;
      const nx = h.cx + Math.cos(ang) * h.radius;
      const nz = h.cz + Math.sin(ang) * h.radius;
      h.group.position.set(nx, h.altitude + Math.sin(time * 1.4) * 1.2, nz);
      h.group.rotation.y = -ang;
      h.rotor.rotation.y += dt * 26;
    }

    for (const g of seagulls) {
      const a = time * g.s;
      g.mesh.position.set(
        g.cx + Math.cos(a) * g.r,
        g.y + Math.sin(time * 3 + g.r) * 0.8,
        g.cz + Math.sin(a) * g.r
      );
      g.mesh.rotation.y = -a;
    }

    for (const t of turbines) {
      t.rotation.y += dt * 5.2;
    }

    for (let i = 0; i < mandalas.length; i++) {
      mandalas[i].rotation.z = time * (i % 2 === 0 ? 0.35 : -0.35);
      mandalas[i].rotation.y = time * 0.2;
    }

    if (lighthouseBeam) {
      lighthouseBeam.rotation.y = time * 0.75;
    }
  };

  return {
    worldGroup,
    pillars,
    buildings,
    walkableDecks,
    ambientParticles,
    particleRiseSpeed,
    animateMap,
    bgColor,
    fogColor,
    fogDensity,
    hemiSky,
    hemiGround,
    hemiIntensity,
    keyColor,
    keyIntensity,
    rimColor,
    rimIntensity,
    isOnLand,
  };
}
