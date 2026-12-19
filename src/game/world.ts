import * as THREE from "three";
import { buildVehicleMesh } from "./models";
import {
  getBrickFacadeTexture,
  getBrickNormalMap,
  getCrosswalkTexture,
  getFacadeNormalMap,
  getFacadeRoughnessMap,
  getGrassNormalMap,
  getGrassTexture,
  getHelipadTexture,
  getRoadNormalMap,
  getRoadRoughnessMap,
  getRoadTexture,
  getSidewalkNormalMap,
  getSidewalkTexture,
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
  minY?: number;
  height: number;
  cx: number;
  cz: number;
}

export interface BuildingInterior {
  name: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  floorY: number;
  ceilingY: number;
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
  interiors: BuildingInterior[];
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
  groundHeightAt: (x: number, z: number) => number;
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
  tailRotor?: THREE.Mesh;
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
  const interiors: BuildingInterior[] = [];
  const walkableDecks: WalkableDeck[] = [];
  const parkBlocks = new Set<string>();
  const padBlocks = new Set<string>();
  const policeLights: { red: THREE.Mesh; blue: THREE.Mesh }[] = [];
  const vehicles: MovingVehicle[] = [];
  const vessels: MovingVessel[] = [];
  const helicopters: OrbitingRotor[] = [];
  const seagulls: { mesh: THREE.Group; cx: number; cz: number; r: number; y: number; s: number }[] = [];
  const turbines: THREE.Mesh[] = [];
  const mandalas: THREE.Mesh[] = [];
  const harborBuoys: { mesh: THREE.Group; baseZ: number; phase: number }[] = [];
  const aviationBeaconLights: THREE.MeshBasicMaterial[] = [];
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
        float h = clamp(dir.y * 1.4 + 0.06, 0.0, 1.0);
        vec3 col = mix(uHorizColor, uTopColor, pow(h, 0.62));
        float horizonGlow = pow(1.0 - clamp(abs(dir.y), 0.0, 1.0), 5.0);
        col = mix(col, uHorizColor * 1.18, horizonGlow * 0.35);
        float sunAmt = max(dot(dir, uSunDir), 0.0);
        col += uSunColor * (pow(sunAmt, 14.0) * 0.28 + pow(sunAmt, 220.0) * 0.85);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(1480, 36, 24), skyDomeMat);
  worldGroup.add(skyDome);

  // Volumetric Sky Clouds (InstancedMesh drifting smoothly in the upper sky)
  const cloudCount = 96;
  const cloudMesh = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 2),
    new THREE.MeshStandardMaterial({
      color: theme === "sokovia" ? 0xfdba74 : 0xf1f5f9,
      roughness: 0.96,
      metalness: 0.0,
      transparent: true,
      opacity: 0.52,
    }),
    cloudCount
  );
  const cloudBase: { x: number; y: number; z: number; sx: number; sy: number; sz: number; spd: number }[] = [];
  const cloudDummy = new THREE.Object3D();
  for (let i = 0; i < cloudCount; i++) {
    const cx = ((i * 197) % 1500) - 750;
    const cz = ((i * 313) % 1500) - 750;
    const cy = 92 + (i % 7) * 14;
    const sx = 24 + (i % 5) * 9;
    const sy = 4.0 + (i % 3) * 1.8;
    const sz = 15 + (i % 4) * 6;
    cloudBase.push({ x: cx, y: cy, z: cz, sx, sy, sz, spd: 2.2 + (i % 4) * 0.7 });
    cloudDummy.position.set(cx, cy, cz);
    cloudDummy.scale.set(sx, sy, sz);
    cloudDummy.updateMatrix();
    cloudMesh.setMatrixAt(i, cloudDummy.matrix);
  }
  cloudMesh.instanceMatrix.needsUpdate = true;
  cloudMesh.computeBoundingSphere();
  worldGroup.add(cloudMesh);

  // ---- 360° Vast Animated Ocean with Fresnel Sky Reflections & Wave Crests ----
  const oceanGeo = new THREE.PlaneGeometry(3400, 3400, 96, 96);
  const oceanMat = new THREE.MeshPhysicalMaterial({
    color: theme === "asgard" ? 0x1e3a8a : theme === "sokovia" ? 0x0f3047 : 0x075985,
    roughness: 0.16,
    metalness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.5,
    normalMap: getStoneNormal(8),
    normalScale: new THREE.Vector2(0.45, 0.45),
  });
  oceanMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = oceanUniforms.uTime;
    shader.vertexShader =
      `uniform float uTime;\nvarying float vWaveHeight;\nvarying vec3 vWorldPosOcean;\n` +
      shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
       float wave = sin(position.x * 0.035 + uTime * 1.55) * 0.28
                  + cos(position.y * 0.044 + uTime * 1.2) * 0.25
                  + sin((position.x - position.y) * 0.021 - uTime * 0.95) * 0.16;
       vWaveHeight = wave;
       transformed.z += wave;
       vWorldPosOcean = (modelMatrix * vec4(transformed, 1.0)).xyz;`
    );
    shader.fragmentShader =
      `varying float vWaveHeight;\nvarying vec3 vWorldPosOcean;\n` +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
         vec3 viewVec = normalize(cameraPosition - vWorldPosOcean);
         float fresnel = pow(1.0 - max(viewVec.y, 0.0), 3.2);
         float crest = smoothstep(0.24, 0.56, vWaveHeight);
         diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.48, 0.78, 0.95), fresnel * 0.45);
         diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.84, 0.95, 1.0), crest * 0.26);`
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
      minY: 0,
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

  // Shared materials for hollow walk-in building interiors
  const interiorWallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72, metalness: 0.08 });
  const interiorFloorMarbleMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.34, metalness: 0.16 });
  const interiorFloorWoodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.68, normalMap: getWoodNormal() });
  const interiorFloorSanctumMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.62 });
  const interiorCeilingMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
  const interiorGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    roughness: 0.12,
    metalness: 0.1,
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide,
  });
  const warmCeilingLightMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  const cyanNeonMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const goldAccentMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.78 });
  const darkWoodDeskMat = new THREE.MeshStandardMaterial({ color: 0x5c2d16, roughness: 0.62 });
  const sofaRedMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.78 });
  const sofaSlateMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.75 });
  const elevatorDoorMat = makeMetalMaterial(0x94a3b8, 0.88, 0.22);

  const registerEnterableBuilding = (
    cx: number,
    cz: number,
    w: number,
    d: number,
    h: number,
    upperMat: THREE.Material,
    frontSide: 1 | -1,
    style: "cafe" | "stark" | "bank" | "sanctum",
    name: string,
    skipUpperBox = false
  ) => {
    const lobbyH = 5.6;
    const wallT = 0.72;
    const doorW = Math.min(6.2, Math.max(4.8, w * 0.32));
    const doorH = 4.2;

    if (!skipUpperBox && h > lobbyH) {
      const upperH = h - lobbyH;
      const upperMesh = new THREE.Mesh(new THREE.BoxGeometry(w, upperH, d), upperMat);
      upperMesh.position.set(cx, lobbyH + upperH / 2, cz);
      if (Math.abs(cx) <= 130 && Math.abs(cz) <= 130) {
        upperMesh.castShadow = true;
      }
      upperMesh.receiveShadow = true;
      worldGroup.add(upperMesh);
      buildings.push({
        minX: cx - w / 2,
        maxX: cx + w / 2,
        minZ: cz - d / 2,
        maxZ: cz + d / 2,
        minY: lobbyH,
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
    }

    const addLobbyWall = (wx: number, wy: number, wz: number, ww: number, wh: number, wd: number, mat: THREE.Material, minY = 0, maxY = lobbyH) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, wd), mat);
      wall.position.set(wx, wy, wz);
      wall.receiveShadow = true;
      worldGroup.add(wall);
      buildings.push({
        minX: wx - ww / 2,
        maxX: wx + ww / 2,
        minZ: wz - wd / 2,
        maxZ: wz + wd / 2,
        minY,
        height: maxY,
        cx: wx,
        cz: wz,
      });
    };

    const extWallMat = style === "sanctum" || style === "cafe" ? upperMat : interiorWallMat;
    // Left & Right side perimeter walls
    addLobbyWall(cx - w / 2 + wallT / 2, lobbyH / 2, cz, wallT, lobbyH, d, extWallMat);
    addLobbyWall(cx + w / 2 - wallT / 2, lobbyH / 2, cz, wallT, lobbyH, d, extWallMat);
    // Back perimeter wall
    const backZ = cz - frontSide * (d / 2 - wallT / 2);
    addLobbyWall(cx, lobbyH / 2, backZ, w, lobbyH, wallT, extWallMat);

    // Front wall flanking wide open doorway with safety side margin to prevent clipping
    const frontZ = cz + frontSide * (d / 2 - wallT / 2);
    const sideW = Math.max(1.2, (w - doorW) / 2);
    addLobbyWall(cx - (doorW + sideW) / 2, lobbyH / 2, frontZ, sideW, lobbyH, wallT, extWallMat);
    addLobbyWall(cx + (doorW + sideW) / 2, lobbyH / 2, frontZ, sideW, lobbyH, wallT, extWallMat);
    // Transom header above open door (walkable underneath!)
    addLobbyWall(cx, doorH + (lobbyH - doorH) / 2, frontZ, doorW, lobbyH - doorH, wallT, extWallMat, doorH, lobbyH);

    // Glowing welcome threshold strip on floor + smooth access ramp
    const doorStep = new THREE.Mesh(
      new THREE.BoxGeometry(doorW - 0.2, 0.08, 1.8),
      style === "stark" ? cyanNeonMat : goldAccentMat
    );
    doorStep.position.set(cx, 0.29, frontZ);
    worldGroup.add(doorStep);

    for (const side of [-1, 1]) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(doorW * 0.42, doorH - 0.2, 0.09), interiorGlassMat);
      leaf.position.set(cx + side * (doorW * 0.5 - 0.15), doorH / 2 + 0.15, frontZ + frontSide * 0.7);
      leaf.rotation.y = side * frontSide * 1.15;
      worldGroup.add(leaf);
    }

    // Interior Floor + Ceiling + Recessed Ceiling Light Strips
    const floorMat =
      style === "cafe"
        ? interiorFloorWoodMat
        : style === "sanctum"
        ? interiorFloorSanctumMat
        : interiorFloorMarbleMat;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(w - wallT * 1.4, d - wallT * 1.4), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(cx, 0.305, cz);
    floor.receiveShadow = true;

    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(w - wallT * 1.2, 0.3, d - wallT * 1.2), interiorCeilingMat);
    ceiling.position.set(cx, lobbyH - 0.15, cz);
    worldGroup.add(floor, ceiling);

    for (const lx of [-w * 0.22, w * 0.22]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, d * 0.55), warmCeilingLightMat);
      strip.position.set(cx + lx, lobbyH - 0.33, cz);
      worldGroup.add(strip);
    }

    // Back-wall Elevator Doors / Relic Display
    const elevZ = backZ + frontSide * (wallT / 2 + 0.08);
    for (const ex of [-1.45, 1.45]) {
      const elevDoor = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.4, 0.14), elevatorDoorMat);
      elevDoor.position.set(cx + ex, 2.0, elevZ);
      const elevInd = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.22, 0.18), style === "stark" ? cyanNeonMat : goldAccentMat);
      elevInd.position.set(cx + ex, 3.95, elevZ);
      worldGroup.add(elevDoor, elevInd);
    }

    // Interior Furnishings by Building Style
    if (style === "stark") {
      // Avengers / Tech Atrium: Glowing Arc Reactor Hologram Pedestal + Sleek Lounge Sofas
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.45, 1.15, 12), elevatorDoorMat);
      ped.position.set(cx, 0.88, cz);
      const core = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.16, 8, 20), cyanNeonMat);
      core.rotation.x = Math.PI / 2;
      core.position.set(cx, 1.75, cz);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), cyanNeonMat);
      orb.position.set(cx, 1.75, cz);
      worldGroup.add(ped, core, orb);
      pillars.push({ x: cx, z: cz, r: 1.4 });
      for (const sx of [-w * 0.28, w * 0.28]) {
        const sofa = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.85, 4.4), sofaSlateMat);
        sofa.position.set(cx + sx, 0.72, cz);
        worldGroup.add(sofa);
      }
    } else if (style === "sanctum") {
      // Sanctum Sanctorum: Crimson Carpet + Mystic Relic Table + Bookshelves
      const rug = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.05, d * 0.68), sofaRedMat);
      rug.position.set(cx, 0.33, cz);
      const altar = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.2, 1.25, 8), goldAccentMat);
      altar.position.set(cx, 0.92, cz);
      const relic = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
      relic.position.set(cx, 2.0, cz);
      worldGroup.add(rug, altar, relic);
      pillars.push({ x: cx, z: cz, r: 1.2 });
      for (const bxSide of [-1, 1]) {
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.8, 3.8, d * 0.52), darkWoodDeskMat);
        shelf.position.set(cx + bxSide * (w / 2 - wallT - 0.55), 2.2, cz);
        worldGroup.add(shelf);
      }
    } else if (style === "cafe") {
      // Cozy Café / Restaurant Interior: Service Counter + Wooden Dining Tables
      const counterZ = cz - frontSide * (d * 0.22);
      const counter = new THREE.Mesh(new THREE.BoxGeometry(w * 0.45, 1.15, 1.3), darkWoodDeskMat);
      counter.position.set(cx, 0.88, counterZ);
      const screen = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 0.12), warmCeilingLightMat);
      screen.position.set(cx, 1.85, counterZ);
      worldGroup.add(counter, screen);
      pillars.push({ x: cx, z: counterZ, r: 1.2 });
      for (const tx of [-w * 0.26, w * 0.26]) {
        const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.92, 10), interiorWallMat);
        tbl.position.set(cx + tx, 0.76, cz + frontSide * 1.4);
        const seat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.65, 1.0), sofaRedMat);
        seat.position.set(cx + tx, 0.62, cz + frontSide * 2.8);
        worldGroup.add(tbl, seat);
      }
    } else {
      // Bank / Midtown Tower Lobby: Concierge Desk + Lounge Seating
      const deskZ = cz - frontSide * (d * 0.16);
      const desk = new THREE.Mesh(new THREE.BoxGeometry(w * 0.36, 1.15, 1.4), darkWoodDeskMat);
      desk.position.set(cx, 0.88, deskZ);
      const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.12), cyanNeonMat);
      monitor.position.set(cx, 1.75, deskZ);
      worldGroup.add(desk, monitor);
      pillars.push({ x: cx, z: deskZ, r: 1.1 });
      for (const sx of [-w * 0.28, w * 0.28]) {
        const sofa = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.78, 3.8), sofaSlateMat);
        sofa.position.set(cx + sx, 0.68, cz + frontSide * 1.5);
        worldGroup.add(sofa);
      }
    }

    interiors.push({
      name,
      minX: cx - w / 2 + wallT,
      maxX: cx + w / 2 - wallT,
      minZ: cz - d / 2 + wallT,
      maxZ: cz + d / 2 - wallT,
      floorY: 0.305,
      ceilingY: lobbyH - 0.35,
    });
  };

  if (theme === "newyork" || theme === "sokovia" || theme === "wakanda" || theme === "sanctum") {
    // Mega Street Grid inside the island: 19 NS avenues (-440..352) x 20 EW streets (-440..396)
    const roadTex = getRoadTexture();
    roadTex.repeat.set(1, 48);
    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      normalMap: getRoadNormalMap(),
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: getRoadRoughnessMap(),
      roughness: 1.0,
      metalness: 0.14,
      envMapIntensity: 1.2,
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

    // Clean dark asphalt intersection squares to eliminate crossing yellow centerlines & curb seams
    const intersectionDummy = new THREE.Object3D();
    const intersectionCount = nsAvenues.length * ewAvenues.length;
    const intersectionInst = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(11.9, 11.9),
      new THREE.MeshStandardMaterial({
        color: 0x1a1e26,
        normalMap: getRoadNormalMap(),
        normalScale: new THREE.Vector2(0.42, 0.42),
        roughness: 0.86,
        metalness: 0.14,
      }),
      intersectionCount
    );
    intersectionInst.receiveShadow = true;
    let intIdx = 0;
    for (const ax of nsAvenues) {
      for (const az of ewAvenues) {
        intersectionDummy.position.set(ax, 0.051, az);
        intersectionDummy.rotation.set(-Math.PI / 2, 0, 0);
        intersectionDummy.scale.set(1, 1, 1);
        intersectionDummy.updateMatrix();
        intersectionInst.setMatrixAt(intIdx++, intersectionDummy.matrix);
      }
    }
    intersectionInst.instanceMatrix.needsUpdate = true;
    intersectionInst.computeBoundingSphere();
    worldGroup.add(intersectionInst);

    // Instanced Detail Accumulators
    const padCoords: { x: number; z: number }[] = [];
    const parkCoords: { x: number; z: number }[] = [];
    const treeCoords: { x: number; z: number; scale: number; tint: number }[] = [];
    const flowerCoords: { x: number; z: number; colorIdx: number }[] = [];
    const benchCoords: { x: number; z: number; rot: number }[] = [];
    const lampCoords: { x: number; z: number; rot: number }[] = [];
    const signalCoords: { x: number; z: number; green: boolean }[] = [];
    const crosswalkCoords: { x: number; z: number; rot: number }[] = [];
    const hydrantCoords: { x: number; z: number }[] = [];
    const binCoords: { x: number; z: number }[] = [];
    const waterTankCoords: { x: number; y: number; z: number }[] = [];
    const acUnitCoords: { x: number; y: number; z: number }[] = [];
    const helipadCoords: { x: number; y: number; z: number }[] = [];
    const spireCoords: { x: number; y: number; z: number }[] = [];
    const crownCoords: { x: number; y: number; z: number; w: number; d: number }[] = [];

    // Commercial Streetfront Accumulators (Shops, Awnings, Outdoor Restaurant Patios)
    const shopWindowCoords: { x: number; z: number; w: number; d: number }[] = [];
    const awningCoords: { x: number; z: number; w: number; rot: number; colorIdx: number }[] = [];
    const patioTableCoords: { x: number; z: number; colorIdx: number }[] = [];
    const storeSignPlacements: { x: number; z: number; rot: number; signIdx: number }[] = [];
    const subwayCoords: { x: number; z: number; rot: number }[] = [];
    const busShelterCoords: { x: number; z: number; rot: number }[] = [];
    const vendorCartCoords: { x: number; z: number; rot: number; colorIdx: number }[] = [];
    const fireEscapeCoords: { x: number; z: number; w: number; d: number; h: number; side: "east" | "west" }[] = [];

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
    const facadeRough = getFacadeRoughnessMap();
    const facadeNorm = getFacadeNormalMap();
    const bMatA = new THREE.MeshPhysicalMaterial({
      map: winTexA,
      normalMap: facadeNorm,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: facadeRough,
      roughness: 0.92,
      emissiveMap: winTexA,
      emissive: 0xffffff,
      emissiveIntensity: 0.22,
      metalness: 0.45,
      clearcoat: 0.65,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.4,
    });
    const bMatB = new THREE.MeshPhysicalMaterial({
      map: winTexB,
      normalMap: facadeNorm,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: facadeRough,
      roughness: 0.92,
      emissiveMap: winTexB,
      emissive: 0xffffff,
      emissiveIntensity: 0.2,
      metalness: 0.42,
      clearcoat: 0.6,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.35,
    });
    const useBrickFacade = theme === "newyork" || theme === "sanctum";
    const bMatC = useBrickFacade
      ? new THREE.MeshStandardMaterial({
          map: getBrickFacadeTexture(),
          normalMap: getBrickNormalMap(),
          normalScale: new THREE.Vector2(0.7, 0.7),
          roughness: 0.78,
          metalness: 0.08,
        })
      : new THREE.MeshPhysicalMaterial({
          map: winTexC,
          normalMap: facadeNorm,
          normalScale: new THREE.Vector2(0.55, 0.55),
          roughnessMap: facadeRough,
          roughness: 0.92,
          emissiveMap: winTexC,
          emissive: 0xffffff,
          emissiveIntensity: 0.18,
          metalness: 0.4,
          clearcoat: 0.58,
          clearcoatRoughness: 0.18,
          envMapIntensity: 1.3,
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

    // Crosswalks, Traffic Signals, Fire Hydrants & Mailboxes at major avenues
    for (const ax of [-308, -220, -132, -44, 44, 132, 220, 308]) {
      for (const az of [-308, -220, -132, -44, 44, 132, 220, 308]) {
        signalCoords.push({ x: ax + 8.2, z: az + 8.2, green: (Math.abs(ax + az) / 44) % 2 === 0 });
        if (Math.abs(ax) <= 220 && Math.abs(az) <= 220) {
          crosswalkCoords.push({ x: ax, z: az + 7.6, rot: 0 });
          crosswalkCoords.push({ x: ax, z: az - 7.6, rot: 0 });
          crosswalkCoords.push({ x: ax + 7.6, z: az, rot: Math.PI / 2 });
          crosswalkCoords.push({ x: ax - 7.6, z: az, rot: Math.PI / 2 });
          if (Math.abs(ax) <= 176 && Math.abs(az) <= 176) {
            hydrantCoords.push({ x: ax - 8.4, z: az + 8.8 });
            binCoords.push({ x: ax + 8.5, z: az - 8.8 });
          }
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

    // Subway Station Entrances on key avenue sidewalks
    const subwaySites: [number, number, number][] = [
      [-44, -88 + 9.5, 0],
      [44, 44 - 9.5, Math.PI],
      [-132, 0 + 9.5, 0],
      [132, -132 - 9.5, Math.PI],
      [0, 132 + 9.5, 0],
      [-88, 88 - 9.5, Math.PI],
      [176, 0 + 9.5, 0],
      [-176, -176 - 9.5, Math.PI],
    ];
    for (const [sx, sz, sRot] of subwaySites) {
      subwayCoords.push({ x: sx, z: sz, rot: sRot });
    }

    // Bus Transit Shelters along major avenues
    const shelterSites: [number, number, number][] = [
      [-88 + 8.8, -44, Math.PI / 2],
      [88 - 8.8, 44, -Math.PI / 2],
      [0 + 8.8, -132, Math.PI / 2],
      [0 - 8.8, 132, -Math.PI / 2],
      [-176 + 8.8, 88, Math.PI / 2],
      [176 - 8.8, -88, -Math.PI / 2],
      [-44 + 8.8, 176, Math.PI / 2],
      [44 - 8.8, -176, -Math.PI / 2],
    ];
    for (const [bx, bz, bRot] of shelterSites) {
      busShelterCoords.push({ x: bx, z: bz, rot: bRot });
    }

    // Street Vendor Hotdog & Pretzel Carts near plazas & parks
    const vendorSites: [number, number, number, number][] = [
      [14, 14, 0.4, 0],
      [-14, -14, -0.6, 1],
      [-44, -44 + 8.5, 0, 2],
      [44, -44 + 8.5, Math.PI, 3],
      [-66, -110 + 8.5, 0, 0],
      [110, -66 - 8.5, Math.PI / 2, 1],
      [0, 88 + 8.5, -Math.PI / 2, 2],
    ];
    for (const [vx, vz, vRot, vCol] of vendorSites) {
      vendorCartCoords.push({ x: vx, z: vz, rot: vRot, colorIdx: vCol });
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
        padBlocks.add(`${bx},${bz}`);

        // Multi-District Parks & Gardens
        if (isDistrictParkBlock(bx, bz)) {
          parkCoords.push({ x: bx, z: bz });
          parkBlocks.add(`${bx},${bz}`);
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
          if (seedP % 4 === 0 && !(bx === -110 && bz === -110) && !(bx === -154 && bz === -154)) {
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
        const frontSide: 1 | -1 = bz < 0 ? 1 : -1;
        const isWalkIn =
          theme !== "sanctum" &&
          Math.abs(bx) <= 220 &&
          Math.abs(bz) <= 220 &&
          (seed % 4 === 0 || (Math.abs(bx) <= 110 && Math.abs(bz) <= 110 && seed % 2 === 0));

        if (isWalkIn) {
          const style: "cafe" | "stark" | "bank" =
            seed % 3 === 0 ? "cafe" : seed % 3 === 1 ? "stark" : "bank";
          const label =
            style === "cafe"
              ? "مقهى ومطعم نيويورك"
              : style === "stark"
              ? "مركز ستارك للتقنية"
              : "بهو برج ميدتاون";
          registerEnterableBuilding(bx, bz, w, d, h, mat, frontSide, style, label);
        } else {
          const bMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
          if (Math.abs(bx) <= 130 && Math.abs(bz) <= 130) {
            bMesh.castShadow = true;
          }
          bMesh.receiveShadow = true;

          if (theme === "sanctum" && seed % 5 === 0) {
            bMesh.rotation.z = (seed % 2 === 0 ? 1 : -1) * 0.14;
          }
          registerBuilding(bMesh, bx, bz, w, d, h);
        }

        // Street-level Shops, Restaurants, Awnings & Outdoor Café Patios!
        if (seed % 2 === 0 || (Math.abs(bx) <= 240 && Math.abs(bz) <= 240)) {
          if (!isWalkIn) {
            shopWindowCoords.push({ x: bx, z: bz, w: w + 0.35, d: d + 0.35 });
          }
          const frontZ = bz + frontSide * (d / 2 + 1.15);
          const signZ = bz + frontSide * (d / 2 + 0.25);

          awningCoords.push({
            x: bx,
            z: frontZ,
            w: w * 0.72,
            rot: frontSide > 0 ? 0 : Math.PI,
            colorIdx: seed % 4,
          });

          // Outdoor restaurant patio tables + umbrellas along sidewalks (kept clear of center doorway on walk-ins!)
          if (seed % 3 === 0) {
            const patioSpread = isWalkIn ? w * 0.34 : 3.6;
            patioTableCoords.push({
              x: bx - patioSpread,
              z: frontZ + frontSide * 2.1,
              colorIdx: seed % 4,
            });
            patioTableCoords.push({
              x: bx + patioSpread,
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

        // Fire escapes on brick facades
        if (useBrickFacade && mat === bMatC && h >= 20 && Math.abs(bx) <= 240 && Math.abs(bz) <= 240) {
          fireEscapeCoords.push({
            x: bx,
            z: bz,
            w,
            d,
            h,
            side: seed % 2 === 0 ? "east" : "west",
          });
        }

        // Rooftop Architectural Details + Stepped Cornice Collar (flush beneath roof y=h so rooftops stay walkable!)
        crownCoords.push({ x: bx, y: h, z: bz, w: w + 0.65, d: d + 0.65 });
        if (h > 44) {
          spireCoords.push({ x: bx, y: h, z: bz });
          if (seed % 4 === 0) {
            helipadCoords.push({ x: bx, y: h + 0.04, z: bz });
          }
        } else if (seed % 2 === 0) {
          waterTankCoords.push({ x: bx - w * 0.25, y: h, z: bz + d * 0.24 });
        }
        if (seed % 3 === 0) {
          acUnitCoords.push({ x: bx + w * 0.25, y: h, z: bz - d * 0.24 });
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
        new THREE.BoxGeometry(30.1, 0.28, 30.1),
        new THREE.MeshStandardMaterial({
          color: theme === "wakanda" ? 0x4338ca : 0xffffff,
          map: getSidewalkTexture(),
          normalMap: getSidewalkNormalMap(),
          normalScale: new THREE.Vector2(0.55, 0.55),
          roughness: 0.84,
        }),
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
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: getGrassTexture(),
          normalMap: getGrassNormalMap(),
          normalScale: new THREE.Vector2(0.65, 0.65),
          roughness: 0.9,
        }),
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

    if (crownCoords.length > 0) {
      const crownInst = new THREE.InstancedMesh(
        new THREE.BoxGeometry(1, 1.1, 1),
        makeMetalMaterial(0x1f2937, 0.55, 0.45),
        crownCoords.length
      );
      crownInst.receiveShadow = true;
      crownCoords.forEach((cr, idx) => {
        dummy.position.set(cr.x, cr.y - 0.55, cr.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(cr.w, 1, cr.d);
        dummy.updateMatrix();
        crownInst.setMatrixAt(idx, dummy.matrix);
      });
      crownInst.instanceMatrix.needsUpdate = true;
      crownInst.computeBoundingSphere();
      worldGroup.add(crownInst);
    }

    if (treeCoords.length > 0) {
      const trunkInst = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.28, 0.52, 3.4, 9),
        new THREE.MeshStandardMaterial({
          color: 0x6d3b1a,
          roughness: 0.92,
          normalMap: getWoodNormal(),
          normalScale: new THREE.Vector2(0.8, 0.8),
        }),
        treeCoords.length
      );
      // 3 overlapping organic foliage clusters per tree for realistic natural canopy silhouettes
      const canopyInst = new THREE.InstancedMesh(
        new THREE.IcosahedronGeometry(1.75, 1),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.86,
          normalMap: getGrassNormalMap(),
          normalScale: new THREE.Vector2(0.5, 0.5),
        }),
        treeCoords.length * 3
      );
      const tintColors = [
        new THREE.Color(0x166534),
        new THREE.Color(0x15803d),
        new THREE.Color(0x22c55e),
        new THREE.Color(0x4d7c0f),
        new THREE.Color(0xf472b6),
      ];
      treeCoords.forEach((t, idx) => {
        dummy.position.set(t.x, 1.7 * t.scale, t.z);
        dummy.scale.setScalar(t.scale);
        dummy.rotation.set(0, t.x * 0.1, 0);
        dummy.updateMatrix();
        trunkInst.setMatrixAt(idx, dummy.matrix);

        const baseCol = tintColors[t.tint % tintColors.length];
        const offsets: [number, number, number, number][] = [
          [0, 4.35, 0, 1.15],
          [-0.85, 3.65, 0.65, 0.92],
          [0.85, 3.75, -0.55, 0.9],
        ];
        for (let c = 0; c < 3; c++) {
          const [ox, oy, oz, cs] = offsets[c];
          dummy.position.set(t.x + ox * t.scale, oy * t.scale, t.z + oz * t.scale);
          dummy.scale.set(t.scale * cs, t.scale * cs * 0.88, t.scale * cs);
          dummy.rotation.set(c * 0.4, t.z * 0.2 + c, 0);
          dummy.updateMatrix();
          const cIdx = idx * 3 + c;
          canopyInst.setMatrixAt(cIdx, dummy.matrix);
          canopyInst.setColorAt(cIdx, baseCol);
        }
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
        new THREE.PlaneGeometry(11.4, 2.7),
        new THREE.MeshStandardMaterial({
          map: getCrosswalkTexture(),
          transparent: true,
          alphaTest: 0.08,
          opacity: 0.94,
          roughness: 0.78,
        }),
        crosswalkCoords.length
      );
      crosswalkCoords.forEach((c, idx) => {
        dummy.position.set(c.x, 0.056, c.z);
        dummy.rotation.set(-Math.PI / 2, 0, c.rot);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        cwInst.setMatrixAt(idx, dummy.matrix);
      });
      cwInst.instanceMatrix.needsUpdate = true;
      cwInst.computeBoundingSphere();
      worldGroup.add(cwInst);
    }

    // NYC Street Fire Hydrants & Mail/Waste Bins
    if (hydrantCoords.length > 0) {
      const hydMat = makeMetalMaterial(0xdc2626, 0.45, 0.35);
      const hydBody = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.22, 0.78, 8), hydMat, hydrantCoords.length);
      const hydCap = new THREE.InstancedMesh(new THREE.SphereGeometry(0.19, 8, 6), hydMat, hydrantCoords.length);
      const hydNozzle = new THREE.InstancedMesh(new THREE.BoxGeometry(0.52, 0.14, 0.14), hydMat, hydrantCoords.length);
      hydrantCoords.forEach((h, idx) => {
        dummy.position.set(h.x, 0.67, h.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        hydBody.setMatrixAt(idx, dummy.matrix);
        dummy.position.set(h.x, 1.06, h.z);
        dummy.updateMatrix();
        hydCap.setMatrixAt(idx, dummy.matrix);
        dummy.position.set(h.x, 0.85, h.z);
        dummy.updateMatrix();
        hydNozzle.setMatrixAt(idx, dummy.matrix);
      });
      hydBody.instanceMatrix.needsUpdate = true;
      hydCap.instanceMatrix.needsUpdate = true;
      hydNozzle.instanceMatrix.needsUpdate = true;
      hydBody.computeBoundingSphere();
      hydCap.computeBoundingSphere();
      hydNozzle.computeBoundingSphere();
      worldGroup.add(hydBody, hydCap, hydNozzle);
    }

    if (binCoords.length > 0) {
      const binInst = new THREE.InstancedMesh(
        new THREE.BoxGeometry(0.56, 1.05, 0.56),
        makeMetalMaterial(0x1d4ed8, 0.5, 0.38),
        binCoords.length
      );
      binCoords.forEach((b, idx) => {
        dummy.position.set(b.x, 0.8, b.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        binInst.setMatrixAt(idx, dummy.matrix);
      });
      binInst.instanceMatrix.needsUpdate = true;
      binInst.computeBoundingSphere();
      worldGroup.add(binInst);
    }

    if (spireCoords.length > 0) {
      const spInst = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.24, 0.72, 9, 8),
        makeMetalMaterial(0x94a3b8, 0.85, 0.2),
        spireCoords.length
      );
      const spBeaconInst = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.32, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xef4444 }),
        spireCoords.length
      );
      spireCoords.forEach((sp, idx) => {
        dummy.position.set(sp.x, sp.y + 4.5, sp.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        spInst.setMatrixAt(idx, dummy.matrix);
        dummy.position.set(sp.x, sp.y + 9.15, sp.z);
        dummy.updateMatrix();
        spBeaconInst.setMatrixAt(idx, dummy.matrix);
      });
      spInst.instanceMatrix.needsUpdate = true;
      spBeaconInst.instanceMatrix.needsUpdate = true;
      spInst.computeBoundingSphere();
      spBeaconInst.computeBoundingSphere();
      worldGroup.add(spInst, spBeaconInst);
    }

    if (waterTankCoords.length > 0) {
      const tankInst = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(1.35, 1.35, 2.5, 10),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.82, normalMap: getWoodNormal() }),
        waterTankCoords.length
      );
      const tankLidInst = new THREE.InstancedMesh(
        new THREE.ConeGeometry(1.45, 0.9, 10),
        makeMetalMaterial(0x334155, 0.6, 0.4),
        waterTankCoords.length
      );
      const tankLegInst = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.75, 0.95, 1.1, 6),
        makeMetalMaterial(0x1f2937, 0.7, 0.35),
        waterTankCoords.length
      );
      waterTankCoords.forEach((wt, idx) => {
        dummy.position.set(wt.x, wt.y + 0.55, wt.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        tankLegInst.setMatrixAt(idx, dummy.matrix);
        dummy.position.set(wt.x, wt.y + 2.35, wt.z);
        dummy.updateMatrix();
        tankInst.setMatrixAt(idx, dummy.matrix);
        dummy.position.set(wt.x, wt.y + 4.05, wt.z);
        dummy.updateMatrix();
        tankLidInst.setMatrixAt(idx, dummy.matrix);
      });
      tankLegInst.instanceMatrix.needsUpdate = true;
      tankInst.instanceMatrix.needsUpdate = true;
      tankLidInst.instanceMatrix.needsUpdate = true;
      tankLegInst.computeBoundingSphere();
      tankInst.computeBoundingSphere();
      tankLidInst.computeBoundingSphere();
      worldGroup.add(tankLegInst, tankInst, tankLidInst);
    }

    if (acUnitCoords.length > 0) {
      const acInst = new THREE.InstancedMesh(
        new THREE.BoxGeometry(2.6, 1.4, 2.2),
        makeMetalMaterial(0x64748b, 0.6, 0.45),
        acUnitCoords.length
      );
      acUnitCoords.forEach((ac, idx) => {
        dummy.position.set(ac.x, ac.y + 0.7, ac.z);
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
        new THREE.PlaneGeometry(8.5, 8.5),
        new THREE.MeshStandardMaterial({
          map: getHelipadTexture(),
          roughness: 0.72,
          metalness: 0.25,
        }),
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

    // 1. NYC Subway Station Entrances with Classic Green Railings & Glowing Green Globe Lamps
    if (subwayCoords.length > 0) {
      const subMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.65, metalness: 0.25 });
      const subPitMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
      const subGlobeMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
      const subSignMat = new THREE.MeshBasicMaterial({ color: 0x15803d });

      for (const s of subwayCoords) {
        const subGroup = new THREE.Group();
        const pit = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.45, 4.2), subPitMat);
        pit.position.set(0, 0.12, 0);
        for (let st = 0; st < 4; st++) {
          const step = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.18, 0.8), interiorFloorMarbleMat);
          step.position.set(0, 0.22 - st * 0.08, -1.2 + st * 0.7);
          subGroup.add(step);
        }
        const railL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.15, 4.2), subMat);
        railL.position.set(-1.15, 0.78, 0);
        const railR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.15, 4.2), subMat);
        railR.position.set(1.15, 0.78, 0);
        const railB = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.15, 0.12), subMat);
        railB.position.set(0, 0.78, -2.05);
        const arch = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.35, 0.15), subSignMat);
        arch.position.set(0, 1.75, 2.05);
        for (const gx of [-1.15, 1.15]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.9, 6), subMat);
          post.position.set(gx, 1.05, 2.05);
          const globe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), subGlobeMat);
          globe.position.set(gx, 2.05, 2.05);
          subGroup.add(post, globe);
        }
        subGroup.add(pit, railL, railR, railB, arch);
        subGroup.position.set(s.x, 0.12, s.z);
        subGroup.rotation.y = s.rot;
        worldGroup.add(subGroup);
      }
    }

    // 2. Modern Glass Bus Transit Shelters with Timetable Schedule Displays
    if (busShelterCoords.length > 0) {
      const shelterFrameMat = makeMetalMaterial(0x1e293b, 0.8, 0.3);
      const shelterGlass = new THREE.MeshPhysicalMaterial({
        color: 0x93c5fd,
        roughness: 0.1,
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide,
      });
      const shelterAdMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      for (const bs of busShelterCoords) {
        const bg = new THREE.Group();
        const roof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.14, 2.2), shelterFrameMat);
        roof.position.set(0, 2.65, 0);
        const backGlass = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.4, 0.08), shelterGlass);
        backGlass.position.set(0, 1.45, -0.95);
        const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 1.8), shelterGlass);
        sideGlass.position.set(2.3, 1.45, 0);
        const bench = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.45, 0.55), interiorFloorWoodMat);
        bench.position.set(0, 0.55, -0.55);
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.6, 0.9), shelterAdMat);
        panel.position.set(-2.28, 1.55, 0);
        bg.add(roof, backGlass, sideGlass, bench, panel);
        bg.position.set(bs.x, 0.28, bs.z);
        bg.rotation.y = bs.rot;
        worldGroup.add(bg);
      }
    }

    // 3. Street Vendor Hotdog & Beverage Carts
    if (vendorCartCoords.length > 0) {
      const cartBodyMat = makeMetalMaterial(0xe2e8f0, 0.85, 0.35);
      const wheelMat = makeMetalMaterial(0x0f172a, 0.8, 0.2);
      const cartUmbColors = [
        new THREE.Color(0xfacc15),
        new THREE.Color(0xef4444),
        new THREE.Color(0x0284c7),
        new THREE.Color(0x16a34a),
      ];
      for (const vc of vendorCartCoords) {
        const vg = new THREE.Group();
        const box = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.05, 1.1), cartBodyMat);
        box.position.y = 0.65;
        const wL = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 12), wheelMat);
        wL.rotation.z = Math.PI / 2;
        wL.position.set(-0.75, 0.32, 0);
        const wR = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 12), wheelMat);
        wR.rotation.z = Math.PI / 2;
        wR.position.set(0.75, 0.32, 0);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 6), wheelMat);
        pole.position.set(0, 1.85, 0);
        const umbMat = new THREE.MeshStandardMaterial({
          color: cartUmbColors[vc.colorIdx % cartUmbColors.length],
          roughness: 0.65,
        });
        const umb = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.65, 8), umbMat);
        umb.position.set(0, 2.7, 0);
        vg.add(box, wL, wR, pole, umb);
        vg.position.set(vc.x, 0.28, vc.z);
        vg.rotation.y = vc.rot;
        worldGroup.add(vg);
      }
    }

    // 4. Manhattan Fire Escapes on Brick Buildings (Platforms + Zigzag Ladders)
    if (fireEscapeCoords.length > 0) {
      const feMat = makeMetalMaterial(0x111827, 0.82, 0.3);
      for (const fe of fireEscapeCoords) {
        const sideOffset = fe.side === "east" ? fe.w / 2 + 0.62 : -fe.w / 2 - 0.62;
        const feX = fe.x + sideOffset;
        const feLevels = Math.min(6, Math.floor((fe.h - 6) / 4.2));
        for (let lvl = 1; lvl <= feLevels; lvl++) {
          const lY = 4.2 * lvl;
          const plat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 3.2), feMat);
          plat.position.set(feX, lY, fe.z);
          const railFront = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 3.2), feMat);
          railFront.position.set(fe.side === "east" ? 0.58 : -0.58, 0.52, 0);
          const railN = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.95, 0.08), feMat);
          railN.position.set(0, 0.52, -1.56);
          const railS = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.95, 0.08), feMat);
          railS.position.set(0, 0.52, 1.56);
          plat.add(railFront, railN, railS);
          worldGroup.add(plat);

          if (lvl > 1) {
            const ladder = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.4, 0.1), feMat);
            ladder.position.set(feX, lY - 2.1, fe.z + (lvl % 2 === 0 ? 0.65 : -0.65));
            ladder.rotation.z = fe.side === "east" ? 0.22 : -0.22;
            worldGroup.add(ladder);
          }
        }
      }
    }

    // 5. South Manhattan Cargo Pier & Mooring Waterfront
    if (theme === "newyork") {
      const pierMat = new THREE.MeshStandardMaterial({
        color: 0x451a03,
        roughness: 0.85,
        normalMap: getWoodNormal(),
      });
      const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(94, 0.95, 42), pierMat);
      pierDeck.position.set(-6, 0.45, 440);
      pierDeck.receiveShadow = true;
      worldGroup.add(pierDeck);
      walkableDecks.push({ minX: -53, maxX: 41, minZ: 419, maxZ: 461, y: 0.92 });

      const pileMat = makeMetalMaterial(0x1f2937, 0.8, 0.25);
      for (let px = -48; px <= 36; px += 18) {
        for (let pz = 422; pz <= 458; pz += 12) {
          const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.45, 4.5, 8), pileMat);
          pile.position.set(px, -1.5, pz);
          worldGroup.add(pile);
        }
      }

      const containerMats = [
        makeMetalMaterial(0xb91c1c, 0.7, 0.35),
        makeMetalMaterial(0x1d4ed8, 0.7, 0.35),
        makeMetalMaterial(0x15803d, 0.7, 0.35),
        makeMetalMaterial(0xc2410c, 0.7, 0.35),
      ];
      const containerCoords = [
        { x: -32, y: 1.85, z: 432, col: 0, rot: 0 },
        { x: -32, y: 4.35, z: 432, col: 1, rot: 0 },
        { x: -18, y: 1.85, z: 435, col: 2, rot: 0.1 },
        { x: -4, y: 1.85, z: 442, col: 3, rot: -0.15 },
        { x: 12, y: 1.85, z: 434, col: 1, rot: 0 },
        { x: 12, y: 4.35, z: 434, col: 0, rot: 0 },
        { x: 26, y: 1.85, z: 440, col: 2, rot: 0.2 },
      ];
      for (const cc of containerCoords) {
        const cMesh = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.5, 12.4), containerMats[cc.col]);
        cMesh.position.set(cc.x, cc.y, cc.z);
        cMesh.rotation.y = cc.rot;
        cMesh.receiveShadow = true;
        cMesh.castShadow = true;
        worldGroup.add(cMesh);
        buildings.push({
          minX: cc.x - 3.1,
          maxX: cc.x + 3.1,
          minZ: cc.z - 6.2,
          maxZ: cc.z + 6.2,
          minY: cc.y - 1.25,
          height: cc.y + 1.25,
          cx: cc.x,
          cz: cc.z,
        });
        walkableDecks.push({
          minX: cc.x - 3.1,
          maxX: cc.x + 3.1,
          minZ: cc.z - 6.2,
          maxZ: cc.z + 6.2,
          y: cc.y + 1.25,
        });
      }

      const buoyHullMat = makeMetalMaterial(0xd97706, 0.6, 0.4);
      const buoyLightMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      for (let bi = 0; bi < 6; bi++) {
        const bx = -140 + bi * 56;
        const bz = 485 + (bi % 2) * 32;
        const buoy = new THREE.Group();
        const hull = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 0.6, 1.8, 10), buoyHullMat);
        hull.position.y = 0.45;
        const frame = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.2, 4), buoyHullMat);
        frame.position.y = 1.95;
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), buoyLightMat);
        lamp.position.y = 3.15;
        buoy.add(hull, frame, lamp);
        buoy.position.set(bx, -0.35, bz);
        worldGroup.add(buoy);
        harborBuoys.push({ mesh: buoy, baseZ: bz, phase: bi * 1.1 });
      }
    }

    // ---- Iconic Landmarks ----
    if (theme === "newyork") {
      // 1. Grand Avengers Tower (-22, -176) with Enterable Stark Atrium Lobby!
      const avTower = new THREE.Group();
      const baseT = new THREE.Mesh(
        new THREE.BoxGeometry(24, 56.4, 24),
        makeMetalMaterial(0x1e293b, 0.85, 0.2)
      );
      baseT.position.y = 5.6 + 28.2;
      const midT = new THREE.Mesh(
        new THREE.BoxGeometry(20, 26, 20),
        makeMetalMaterial(0x0f172a, 0.88, 0.16)
      );
      midT.position.y = 75;
      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(4.8, 11, 24, 6),
        makeMetalMaterial(0x38bdf8, 0.92, 0.16, 0x0284c7, 0.45)
      );
      crown.position.y = 99;
      const avHelipad = new THREE.Mesh(
        new THREE.CylinderGeometry(8.5, 6.2, 1.4, 16),
        makeMetalMaterial(0x334155, 0.72, 0.3)
      );
      avHelipad.position.set(0, 81, 13.5);
      const avHeliTop = new THREE.Mesh(
        new THREE.PlaneGeometry(11.5, 11.5),
        new THREE.MeshStandardMaterial({ map: getHelipadTexture(), roughness: 0.7 })
      );
      avHeliTop.rotation.x = -Math.PI / 2;
      avHeliTop.position.set(0, 81.75, 13.5);
      const aMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const aLegL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 11.5, 0.9), aMat);
      aLegL.position.set(-2.3, 68, 10.6);
      aLegL.rotation.z = -0.34;
      const aLegR = new THREE.Mesh(new THREE.BoxGeometry(1.1, 11.5, 0.9), aMat);
      aLegR.position.set(2.3, 68, 10.6);
      aLegR.rotation.z = 0.34;
      const aBar = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.1, 0.9), aMat);
      aBar.position.set(0, 66.5, 10.6);
      // Parked Tactical Quinjet on Avengers Tower Helipad
      const quinjet = new THREE.Group();
      const qHullMat = makeMetalMaterial(0x1e293b, 0.85, 0.25);
      const qGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, emissive: 0x0369a1, emissiveIntensity: 0.45, roughness: 0.12, metalness: 0.7 });
      const qBody = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.3, 8.8), qHullMat);
      qBody.position.y = 0.85;
      const qNose = new THREE.Mesh(new THREE.ConeGeometry(1.65, 3.2, 4), qHullMat);
      qNose.rotation.x = Math.PI / 2;
      qNose.rotation.y = Math.PI / 4;
      qNose.position.set(0, 0.75, 5.7);
      const qCanopy = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.65, 2.8), qGlassMat);
      qCanopy.position.set(0, 1.55, 2.4);
      const qWingL = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.26, 2.8), qHullMat);
      qWingL.position.set(-3.6, 0.9, -0.4);
      qWingL.rotation.y = 0.18;
      const qWingR = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.26, 2.8), qHullMat);
      qWingR.position.set(3.6, 0.9, -0.4);
      qWingR.rotation.y = -0.18;
      const qEngineGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const qEngL = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 0.6, 10), qEngineGlowMat);
      qEngL.rotation.x = Math.PI / 2;
      qEngL.position.set(-1.1, 0.85, -4.5);
      const qEngR = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 0.6, 10), qEngineGlowMat);
      qEngR.rotation.x = Math.PI / 2;
      qEngR.position.set(1.1, 0.85, -4.5);
      quinjet.add(qBody, qNose, qCanopy, qWingL, qWingR, qEngL, qEngR);
      quinjet.position.set(0, 81.8, 13.5);
      quinjet.rotation.y = 0.35;

      avTower.add(baseT, midT, crown, avHelipad, avHeliTop, quinjet, aLegL, aLegR, aBar);
      avTower.position.set(-22, 0, -176);
      worldGroup.add(avTower);
      buildings.push({ minX: -34, maxX: -10, minZ: -188, maxZ: -164, minY: 5.6, height: 88, cx: -22, cz: -176 });
      walkableDecks.push({ minX: -34, maxX: -10, minZ: -188, maxZ: -164, y: 88 });
      registerEnterableBuilding(-22, -176, 24, 24, 88, makeMetalMaterial(0x1e293b, 0.85, 0.2), 1, "stark", "بهو برج الأفنجرز", true);
      padBlocks.add("-22,-176");

      // 2. Empire State Building (110, -198) — Art-Deco stepped tiers + Walk-in Lobby
      registerEnterableBuilding(110, -198, 22, 22, 92, bMatA, 1, "bank", "بهو مبنى إمباير ستيت");
      padBlocks.add("110,-198");
      const empTier2 = new THREE.Mesh(
        new THREE.BoxGeometry(16, 22, 16),
        makeMetalMaterial(0x475569, 0.72, 0.25)
      );
      empTier2.position.set(110, 67, -198);
      const empTier3 = new THREE.Mesh(
        new THREE.BoxGeometry(11, 14, 11),
        makeMetalMaterial(0x64748b, 0.75, 0.22)
      );
      empTier3.position.set(110, 85, -198);
      const empCrownGlow = new THREE.Mesh(
        new THREE.BoxGeometry(11.6, 1.4, 11.6),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      empCrownGlow.position.set(110, 91.5, -198);
      const empMast = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 2.4, 34, 8),
        makeMetalMaterial(0xfef08a, 0.9, 0.2, 0xfacc15, 0.45)
      );
      empMast.position.set(110, 109, -198);
      const empBeacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.65, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      empBeacon.position.set(110, 126.2, -198);
      worldGroup.add(empTier2, empTier3, empCrownGlow, empMast, empBeacon);

      // 3. Stark Expo / Baxter Geodesic Dome (-198, -22)
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(14, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        makeMetalMaterial(0x38bdf8, 0.85, 0.18, 0x0284c7, 0.25)
      );
      dome.position.set(-198, 0, -22);
      const domeRing = new THREE.Mesh(
        new THREE.TorusGeometry(14.2, 0.55, 8, 28),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      domeRing.rotation.x = Math.PI / 2;
      domeRing.position.set(-198, 0.6, -22);
      worldGroup.add(dome, domeRing);
      buildings.push({ minX: -212, maxX: -184, minZ: -36, maxZ: -8, minY: 0, height: 14, cx: -198, cz: -22 });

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

      // 5. Sanctum Sanctorum Mansion (-198, 198) — Enterable Mystic Interior!
      registerEnterableBuilding(-198, 198, 22, 22, 24, bMatC, 1, "sanctum", "قصر سانكتوم سانكتوروم");
      padBlocks.add("-198,198");
      const sanctumRoof = new THREE.Mesh(
        new THREE.ConeGeometry(15, 10.5, 4),
        makeMetalMaterial(0x1e293b, 0.65, 0.35)
      );
      sanctumRoof.rotation.y = Math.PI / 4;
      sanctumRoof.position.set(-198, 29.2, 198);
      const sanctumSeal = new THREE.Mesh(
        new THREE.TorusGeometry(3.2, 0.28, 8, 20),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b })
      );
      sanctumSeal.position.set(-198, 18, 209.4);
      const sealBarV = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 6.2, 0.28),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b })
      );
      sealBarV.position.set(-198, 18, 209.4);
      const sealBarH = new THREE.Mesh(
        new THREE.BoxGeometry(6.2, 0.32, 0.28),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b })
      );
      sealBarH.position.set(-198, 18, 209.4);
      worldGroup.add(sanctumRoof, sanctumSeal, sealBarV, sealBarH);

      // Central Park Twin Lakes (safely tucked inside grass blocks [-110,-110] and [-154,-154])
      for (const [lx, lz, lr] of [
        [-110, -110, 11.8],
        [-154, -154, 11.2],
      ]) {
        const pondRim = new THREE.Mesh(
          new THREE.RingGeometry(lr - 0.3, lr + 1.0, 28),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.72 })
        );
        pondRim.rotation.x = -Math.PI / 2;
        pondRim.position.set(lx, 0.39, lz);
        const pond = new THREE.Mesh(
          new THREE.CircleGeometry(lr, 28),
          new THREE.MeshPhysicalMaterial({
            color: 0x0284c7,
            roughness: 0.1,
            metalness: 0.12,
            clearcoat: 0.92,
          })
        );
        pond.rotation.x = -Math.PI / 2;
        pond.position.set(lx, 0.37, lz);
        // Illuminated fountain spire & warm park lantern ring
        const fBase = new THREE.Mesh(
          new THREE.CylinderGeometry(1.4, 2.0, 0.9, 14),
          makeMetalMaterial(0xcbd5e1, 0.5, 0.5)
        );
        fBase.position.set(lx, 0.8, lz);
        const fGlow = new THREE.Mesh(
          new THREE.TorusGeometry(2.6, 0.14, 8, 24),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
        );
        fGlow.rotation.x = Math.PI / 2;
        fGlow.position.set(lx, 0.52, lz);
        const fJet = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.48, 3.6, 10),
          new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.52, depthWrite: false })
        );
        fJet.position.set(lx, 2.3, lz);
        worldGroup.add(pondRim, pond, fBase, fGlow, fJet);

        const parkLampPoleMat = makeMetalMaterial(0x1e293b, 0.7, 0.4);
        const parkLampGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
        for (let pi = 0; pi < 6; pi++) {
          const ang = (pi / 6) * Math.PI * 2;
          const plx = lx + Math.cos(ang) * (lr + 2.4);
          const plz = lz + Math.sin(ang) * (lr + 2.4);
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.2, 6), parkLampPoleMat);
          pole.position.set(plx, 2.1, plz);
          const globe = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), parkLampGlowMat);
          globe.position.set(plx, 4.35, plz);
          worldGroup.add(pole, globe);
        }
      }

      // Times Square Mega LED Story Billboards (Procedural CanvasTexture screens)
      const makeStoryBillboard = (headline: string, sub: string, accent: string) => {
        const c = document.createElement("canvas");
        c.width = 512;
        c.height = 256;
        const ctx = c.getContext("2d");
        if (ctx) {
          const grad = ctx.createLinearGradient(0, 0, 512, 256);
          grad.addColorStop(0, "#020617");
          grad.addColorStop(0.5, "#0f172a");
          grad.addColorStop(1, accent);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 512, 256);
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 8;
          ctx.strokeRect(10, 10, 492, 236);
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 52px Arial, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(headline, 256, 118);
          ctx.fillStyle = "#fde047";
          ctx.font = "bold 30px Arial, sans-serif";
          ctx.fillText(sub, 256, 182);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return new THREE.MeshBasicMaterial({ map: tex });
      };

      const billboardSpecs: [number, number, number, number, string, string, string][] = [
        [-28, 18, -32, 0.35, "AVENGERS", "CITY ALERT · LIVE", "#0369a1"],
        [28, 22, -32, -0.35, "STARK EXPO", "DEFENSE ONLINE", "#7c3aed"],
        [0, 26, 36, Math.PI, "SHIELD HQ", "LOCKDOWN ACTIVE", "#b91c1c"],
      ];
      const bbFrameMat = makeMetalMaterial(0x0f172a, 0.85, 0.25);
      for (const [bx, by, bz, brot, hText, sText, acc] of billboardSpecs) {
        const bbGroup = new THREE.Group();
        const frame = new THREE.Mesh(new THREE.BoxGeometry(15.6, 8.2, 0.7), bbFrameMat);
        const screen = new THREE.Mesh(new THREE.PlaneGeometry(14.8, 7.4), makeStoryBillboard(hText, sText, acc));
        screen.position.z = 0.38;
        const screenBack = screen.clone();
        screenBack.rotation.y = Math.PI;
        screenBack.position.z = -0.38;
        const pillarL = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, by - 4, 8), bbFrameMat);
        pillarL.position.set(-5.8, -(by * 0.5) + 2, 0);
        const pillarR = pillarL.clone();
        pillarR.position.x = 5.8;
        bbGroup.add(frame, screen, screenBack, pillarL, pillarR);
        bbGroup.position.set(bx, by, bz);
        bbGroup.rotation.y = brot;
        worldGroup.add(bbGroup);
      }

      // SHIELD Emergency Barricades & Caution Beacons flanking Times Square avenues
      const barrMat = makeMetalMaterial(0x334155, 0.65, 0.35);
      const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
      const beaconAlertMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
      aviationBeaconLights.push(beaconAlertMat);
      const barricadeSites: [number, number, number][] = [
        [-14, 24, 0.2],
        [14, 24, -0.2],
        [-22, -22, 0.8],
        [22, -22, -0.8],
        [-22, -150, 0],
      ];
      for (const [cx, cz, crot] of barricadeSites) {
        const bg = new THREE.Group();
        const slab = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.05, 0.75), barrMat);
        slab.position.y = 0.52;
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(5.65, 0.22, 0.78), stripeMat);
        stripe.position.y = 0.82;
        const lampL = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), beaconAlertMat);
        lampL.position.set(-2.2, 1.25, 0);
        const lampR = lampL.clone();
        lampR.position.x = 2.2;
        bg.add(slab, stripe, lampL, lampR);
        bg.position.set(cx, 0, cz);
        bg.rotation.y = crot;
        worldGroup.add(bg);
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
      const bridgeSteelMat = makeMetalMaterial(0x991b1b, 0.65, 0.32);
      const cableMat = makeMetalMaterial(0xcbd5e1, 0.85, 0.25);
      for (const bz of [-176, 0, 176]) {
        const deck = new THREE.Mesh(
          new THREE.BoxGeometry(205, 1.8, 15),
          makeMetalMaterial(0x334155, 0.7, 0.4)
        );
        deck.position.set(472, 0.9, bz);
        worldGroup.add(deck);
        walkableDecks.push({ minX: 368, maxX: 575, minZ: bz - 7.5, maxZ: bz + 7.5, y: 1.8 });

        // Side guardrails
        for (const side of [-1, 1]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(205, 1.0, 0.35), cableMat);
          rail.position.set(472, 2.2, bz + side * 7.3);
          worldGroup.add(rail);
        }

        // Suspension towers + twin legs + crossbars
        for (const tx of [418, 524]) {
          for (const legSide of [-1, 1]) {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(3.4, 32, 2.6), bridgeSteelMat);
            leg.position.set(tx, 16, bz + legSide * 6.8);
            worldGroup.add(leg);
          }
          for (const crossY of [14, 24, 31.2]) {
            const cross = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.2, 16), bridgeSteelMat);
            cross.position.set(tx, crossY, bz);
            worldGroup.add(cross);
          }
        }

        // Catenary Main Suspension Cables & Vertical Suspenders
        for (const side of [-1, 1]) {
          const cz = bz + side * 6.9;
          const curvePts: THREE.Vector3[] = [];
          for (let s = 0; s <= 18; s++) {
            const t = s / 18;
            const px = 374 + t * 196;
            const dxMid = (px - 471) / 53;
            let py = 31.2;
            if (px < 418) {
              const u = (px - 374) / 44;
              py = 2.4 + u * u * 28.8;
            } else if (px <= 524) {
              py = 8.5 + dxMid * dxMid * 22.7;
            } else {
              const u = (570 - px) / 46;
              py = 2.4 + u * u * 28.8;
            }
            curvePts.push(new THREE.Vector3(px, py, cz));
            if (s > 0 && s < 18) {
              const suspH = py - 1.8;
              const susp = new THREE.Mesh(
                new THREE.CylinderGeometry(0.11, 0.11, suspH, 5),
                cableMat
              );
              susp.position.set(px, 1.8 + suspH / 2, cz);
              worldGroup.add(susp);
            }
          }
          const cableCurve = new THREE.CatmullRomCurve3(curvePts);
          const cableMesh = new THREE.Mesh(
            new THREE.TubeGeometry(cableCurve, 22, 0.34, 6, false),
            cableMat
          );
          worldGroup.add(cableMesh);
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
          new THREE.BoxGeometry(7.2, 2.4, 21),
          makeMetalMaterial(vs.color, 0.4, 0.4)
        );
        hull.position.y = 1.1;
        const prow = new THREE.Mesh(
          new THREE.ConeGeometry(3.8, 5.5, 4),
          makeMetalMaterial(vs.color, 0.4, 0.4)
        );
        prow.rotation.x = Math.PI / 2;
        prow.rotation.y = Math.PI / 4;
        prow.scale.set(1.25, 1, 0.5);
        prow.position.set(0, 1.1, 13.0);
        const cabin = new THREE.Mesh(
          new THREE.BoxGeometry(5.6, 2.6, 12.5),
          makeMetalMaterial(0xf8fafc, 0.3, 0.4)
        );
        cabin.position.y = 3.4;
        const wheelhouse = new THREE.Mesh(
          new THREE.BoxGeometry(4.4, 1.8, 4.2),
          makeMetalMaterial(0xe2e8f0, 0.35, 0.35)
        );
        wheelhouse.position.set(0, 5.3, 2.5);
        const bridgeGlass = new THREE.Mesh(
          new THREE.BoxGeometry(4.5, 0.85, 1.6),
          makeMetalMaterial(0x0ea5e9, 0.92, 0.1)
        );
        bridgeGlass.position.set(0, 5.45, 3.9);
        const funnel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.65, 0.85, 2.6, 8),
          makeMetalMaterial(0xdc2626, 0.45, 0.35)
        );
        funnel.position.set(0, 5.8, -3.5);
        ferry.add(hull, prow, cabin, wheelhouse, bridgeGlass, funnel);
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
      const copperMat = new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.56, metalness: 0.24 });
      const pedStone = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.82 });
      const island = new THREE.Mesh(new THREE.CylinderGeometry(20, 24, 3.8, 12), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 }));
      island.position.set(465, 1.9, 255);
      const ped1 = new THREE.Mesh(new THREE.CylinderGeometry(11, 13, 5.5, 8), pedStone);
      ped1.position.set(465, 6.2, 255);
      const ped2 = new THREE.Mesh(new THREE.BoxGeometry(11, 7.5, 11), pedStone);
      ped2.position.set(465, 12.5, 255);
      const ladyBody = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 5.2, 22, 10), copperMat);
      ladyBody.position.set(465, 27, 255);
      const ladyHead = new THREE.Mesh(new THREE.SphereGeometry(2.2, 10, 10), copperMat);
      ladyHead.position.set(465, 39.5, 255);
      const armUp = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.0, 10, 8), copperMat);
      armUp.position.set(467.8, 39.5, 255);
      armUp.rotation.z = -0.22;
      const tablet = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.8, 2.6), copperMat);
      tablet.position.set(461.8, 34, 256.2);
      const torch = new THREE.Mesh(
        new THREE.ConeGeometry(1.5, 3.4, 8),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      torch.position.set(469.1, 45.2, 255);
      worldGroup.add(island, ped1, ped2, ladyBody, ladyHead, armUp, tablet, torch);
      for (let sp = 0; sp < 7; sp++) {
        const ang = -0.9 + (sp / 6) * 1.8;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.28, 2.2, 4), copperMat);
        spike.position.set(465 + Math.sin(ang) * 2.5, 41.8 + Math.cos(ang) * 1.0, 256.5);
        spike.rotation.z = -ang;
        worldGroup.add(spike);
      }

      // Harbor Lighthouse (440, -245)
      const lhRock = new THREE.Mesh(new THREE.CylinderGeometry(8, 11, 3.2, 10), pedStone);
      lhRock.position.set(440, 1.2, -245);
      const lhTower = new THREE.Mesh(
        new THREE.CylinderGeometry(2, 3.3, 24, 12),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
      );
      lhTower.position.set(440, 14, -245);
      const lhStripe = new THREE.Mesh(
        new THREE.CylinderGeometry(2.45, 2.85, 8, 12),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 })
      );
      lhStripe.position.set(440, 14, -245);
      const lhGallery = new THREE.Mesh(
        new THREE.CylinderGeometry(3.1, 2.8, 1.1, 12),
        makeMetalMaterial(0x0f172a, 0.8, 0.3)
      );
      lhGallery.position.set(440, 25.5, -245);
      const lhCap = new THREE.Mesh(
        new THREE.ConeGeometry(2.4, 2.5, 12),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 })
      );
      lhCap.position.set(440, 28.4, -245);
      worldGroup.add(lhRock, lhTower, lhStripe, lhGallery, lhCap);
      lighthouseBeam = new THREE.Group();
      lighthouseBeam.position.set(440, 26.8, -245);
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
      const heliMat = makeMetalMaterial(h % 2 === 0 ? 0x1e3a8a : 0x334155, 0.8, 0.25);
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.92, 2.7, 6, 10), heliMat);
      body.rotation.x = Math.PI / 2;
      const canopy = new THREE.Mesh(
        new THREE.SphereGeometry(0.86, 10, 8),
        makeMetalMaterial(0x0ea5e9, 0.94, 0.08)
      );
      canopy.scale.set(1, 0.82, 1.35);
      canopy.position.set(0, 0.18, 1.15);
      const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.42, 3.8, 8), heliMat);
      boom.rotation.x = Math.PI / 2;
      boom.position.set(0, 0.25, -2.9);
      const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.3, 0.7), heliMat);
      tailFin.position.set(0, 0.85, -4.5);
      const tailRotor = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 1.7, 0.22),
        makeMetalMaterial(0x0f172a, 0.9, 0.2)
      );
      tailRotor.position.set(0.22, 0.85, -4.5);
      const rotor = new THREE.Mesh(
        new THREE.BoxGeometry(7.8, 0.1, 0.35),
        makeMetalMaterial(0x0f172a, 0.9, 0.2)
      );
      rotor.position.y = 1.25;
      const skidMat = makeMetalMaterial(0x94a3b8, 0.7, 0.3);
      for (const sx of [-0.75, 0.75]) {
        const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.4, 6), skidMat);
        skid.rotation.x = Math.PI / 2;
        skid.position.set(sx, -1.05, 0.15);
        heli.add(skid);
      }
      const spot = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      spot.position.set(0, -0.75, 1.65);
      heli.add(body, canopy, boom, tailFin, tailRotor, rotor, spot);
      worldGroup.add(heli);
      helicopters.push({
        group: heli,
        rotor,
        tailRotor,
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

  const groundHeightAt = (x: number, z: number): number => {
    if (!isOnLand(x, z)) return -0.35;
    if (theme === "helicarrier") {
      return Math.abs(x) <= 41 ? 0.2 : 0.0;
    }
    if (theme === "asgard") {
      return Math.abs(x) <= 11.4 ? 0.24 : 0.0;
    }
    for (const intr of interiors) {
      if (x >= intr.minX && x <= intr.maxX && z >= intr.minZ && z <= intr.maxZ) {
        return intr.floorY;
      }
    }
    const nbx = Math.round((x - 22) / 44) * 44 + 22;
    const nbz = Math.round((z - 22) / 44) * 44 + 22;
    const key = `${nbx},${nbz}`;
    if (Math.abs(x - nbx) <= 14.5 && Math.abs(z - nbz) <= 14.5 && parkBlocks.has(key)) {
      return 0.35;
    }
    if (Math.abs(x - nbx) <= 15.05 && Math.abs(z - nbz) <= 15.05 && padBlocks.has(key)) {
      return 0.28;
    }
    const nearRoadX = Math.abs(Math.round(x / 44) * 44 - x) <= 7.0;
    const nearRoadZ = Math.abs(Math.round(z / 44) * 44 - z) <= 7.0;
    return nearRoadX || nearRoadZ ? 0.05 : 0.0;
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

    for (const b of harborBuoys) {
      b.mesh.position.y = -0.35 + Math.sin(time * 1.8 + b.phase) * 0.22;
      b.mesh.rotation.z = Math.sin(time * 1.2 + b.phase) * 0.08;
    }

    const beaconPulse = 0.35 + Math.sin(time * 4) * 0.65;
    for (const mat of aviationBeaconLights) {
      mat.opacity = Math.max(0.2, beaconPulse);
    }

    for (const h of helicopters) {
      const ang = time * h.speed + h.phase;
      const nx = h.cx + Math.cos(ang) * h.radius;
      const nz = h.cz + Math.sin(ang) * h.radius;
      h.group.position.set(nx, h.altitude + Math.sin(time * 1.4) * 1.2, nz);
      h.group.rotation.y = -ang;
      h.rotor.rotation.y += dt * 26;
      if (h.tailRotor) h.tailRotor.rotation.x += dt * 38;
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
    interiors,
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
    groundHeightAt,
  };
}
