import * as THREE from "three";
import {
  getMetalNormal,
  getShieldTexture,
  getSpidermanTexture,
  getStoneNormal,
  getWoodNormal,
  makeClothMaterial,
  makeMetalMaterial,
  makeSkinMaterial,
} from "./textures";
import { HeroId } from "./types";

export interface CharacterRig {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  torsoGroup?: THREE.Group;
  headGroup?: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftElbow?: THREE.Group;
  rightElbow?: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftKnee?: THREE.Group;
  rightKnee?: THREE.Group;
  cape?: THREE.Mesh;
  wings?: THREE.Group[];
  auraMesh?: THREE.Mesh;
  parryShield?: THREE.Mesh;
  hammerProp?: THREE.Group;
  hitMeshes: THREE.Mesh[];
  hpBarGroup?: THREE.Group;
  hpBarFill?: THREE.Mesh;
}

// Sculpted Lathe torso silhouette (hips -> tapered waist -> muscular chest -> collar)
function createSculptedTorsoGeometry(
  shoulderR: number,
  waistR: number,
  hipR: number,
  height: number,
  radialSegments = 16
): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(hipR * 0.94, height * 0.04),
    new THREE.Vector2(hipR, height * 0.14),
    new THREE.Vector2(waistR, height * 0.36),
    new THREE.Vector2((waistR + shoulderR) * 0.52, height * 0.58),
    new THREE.Vector2(shoulderR, height * 0.8),
    new THREE.Vector2(shoulderR * 0.84, height * 0.95),
    new THREE.Vector2(shoulderR * 0.42, height),
    new THREE.Vector2(0.01, height),
  ];
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  geo.scale(1.08, 1, 0.78);
  geo.computeVertexNormals();
  return geo;
}

function createStarShape(outerR: number, innerR: number, points = 5): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createPentagonShieldShape(radius: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-radius * 0.85, radius * 0.72);
  s.lineTo(radius * 0.85, radius * 0.72);
  s.lineTo(radius * 1.0, 0.12 * radius);
  s.lineTo(0, -radius * 1.05);
  s.lineTo(-radius * 1.0, 0.12 * radius);
  s.closePath();
  return s;
}

function addHeadFeatures(
  headGroup: THREE.Group,
  skinColor: number,
  eyeColor: number,
  opts: {
    hasMask?: boolean;
    maskColor?: number;
    hairColor?: number;
    hairStyle?: "short" | "swept" | "long" | "wild";
    hasBeard?: boolean;
    beardColor?: number;
    scale?: number;
  } = {}
) {
  const s = opts.scale ?? 1;
  const headMat = opts.hasMask
    ? makeClothMaterial(opts.maskColor ?? skinColor)
    : makeSkinMaterial(skinColor);

  // Neck
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088 * s, 0.105 * s, 0.14 * s, 10),
    headMat
  );
  neck.position.y = -0.14 * s;
  headGroup.add(neck);

  // Cranium + sculpted jawline
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.24 * s, 18, 14), headMat);
  cranium.position.y = 0.06 * s;
  cranium.scale.set(0.95, 1.06, 1.02);
  headGroup.add(cranium);

  const jaw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18 * s, 0.11 * s, 0.14 * s, 10),
    headMat
  );
  jaw.position.set(0, -0.07 * s, 0.045 * s);
  jaw.scale.set(0.96, 1, 1.05);
  headGroup.add(jaw);

  if (!opts.hasMask) {
    // Nose bridge & brow ridge
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.028 * s, 0.085 * s, 5), headMat);
    nose.rotation.x = Math.PI * 0.35;
    nose.position.set(0, 0.03 * s, 0.245 * s);
    headGroup.add(nose);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.26 * s, 0.035 * s, 0.06 * s), headMat);
    brow.position.set(0, 0.11 * s, 0.215 * s);
    headGroup.add(brow);

    // Ears
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.042 * s, 8, 6), headMat);
      ear.scale.set(0.55, 1.25, 0.8);
      ear.position.set(side * 0.23 * s, 0.04 * s, 0.01 * s);
      headGroup.add(ear);
    }

    // Layered expressive eyes (sclera + iris)
    const scleraMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const irisMat = new THREE.MeshBasicMaterial({ color: eyeColor });
    for (const side of [-1, 1]) {
      const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.068 * s, 0.036 * s, 0.022 * s), scleraMat);
      sclera.position.set(side * 0.085 * s, 0.068 * s, 0.22 * s);
      const iris = new THREE.Mesh(new THREE.BoxGeometry(0.038 * s, 0.032 * s, 0.026 * s), irisMat);
      iris.position.set(side * 0.085 * s, 0.068 * s, 0.224 * s);
      headGroup.add(sclera, iris);
    }
  }

  if (opts.hairColor !== undefined) {
    const hairMat = makeClothMaterial(opts.hairColor);
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.254 * s, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    crown.position.y = 0.075 * s;
    crown.scale.set(0.97, 1.05, 1.05);
    headGroup.add(crown);

    if (opts.hairStyle === "swept") {
      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.22 * s, 0.09 * s, 0.24 * s), hairMat);
      crest.position.set(0, 0.27 * s, 0.04 * s);
      crest.rotation.x = -0.18;
      headGroup.add(crest);
    } else if (opts.hairStyle === "long") {
      const backLocks = new THREE.Mesh(new THREE.BoxGeometry(0.42 * s, 0.44 * s, 0.16 * s), hairMat);
      backLocks.position.set(0, -0.08 * s, -0.18 * s);
      for (const side of [-1, 1]) {
        const sideLock = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.04 * s, 0.42 * s, 8), hairMat);
        sideLock.position.set(side * 0.21 * s, -0.06 * s, 0.02 * s);
        headGroup.add(sideLock);
      }
      headGroup.add(backLocks);
    } else if (opts.hairStyle === "wild") {
      for (let i = -2; i <= 2; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.07 * s, 0.18 * s, 6), hairMat);
        spike.position.set(i * 0.065 * s, 0.28 * s, (i % 2) * 0.05 * s);
        spike.rotation.z = -i * 0.18;
        headGroup.add(spike);
      }
    }
  }

  if (opts.hasBeard) {
    const beardMat = makeClothMaterial(opts.beardColor ?? 0x92400e);
    const goatee = new THREE.Mesh(
      new THREE.CylinderGeometry(0.185 * s, 0.11 * s, 0.14 * s, 10),
      beardMat
    );
    goatee.position.set(0, -0.085 * s, 0.065 * s);
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.14 * s, 0.028 * s, 0.04 * s), beardMat);
    stache.position.set(0, -0.015 * s, 0.23 * s);
    headGroup.add(goatee, stache);
  }
}

function buildArms(
  torsoGroup: THREE.Group,
  upperMat: THREE.Material,
  forearmMat: THREE.Material,
  handMat: THREE.Material,
  upperLen = 0.56,
  foreLen = 0.4,
  scale = 1
): {
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftElbow: THREE.Group;
  rightElbow: THREE.Group;
} {
  const makeSide = (side: number) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.42 * scale, 0.64 * scale, 0);

    // Sculpted deltoid cap
    const deltoid = new THREE.Mesh(
      new THREE.SphereGeometry(0.125 * scale, 12, 10),
      upperMat
    );
    deltoid.scale.set(1.05, 1.15, 1.0);
    shoulder.add(deltoid);

    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105 * scale, 0.086 * scale, upperLen * 0.56 * scale, 12),
      upperMat
    );
    upper.position.y = -upperLen * 0.28 * scale;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -upperLen * 0.56 * scale;

    // Articulated elbow joint sphere
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.086 * scale, 10, 8), forearmMat);
    elbow.add(joint);

    const fore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088 * scale, 0.068 * scale, foreLen * scale, 12),
      forearmMat
    );
    fore.position.y = -foreLen * 0.48 * scale;

    // Articulated hand (palm + knuckle guard + thumb)
    const palm = new THREE.Mesh(
      new THREE.BoxGeometry(0.11 * scale, 0.13 * scale, 0.125 * scale),
      handMat
    );
    palm.position.y = -foreLen * 0.96 * scale;

    const thumb = new THREE.Mesh(
      new THREE.BoxGeometry(0.048 * scale, 0.085 * scale, 0.055 * scale),
      handMat
    );
    thumb.position.set(-side * 0.065 * scale, -foreLen * 0.94 * scale, 0.04 * scale);

    elbow.add(fore, palm, thumb);
    shoulder.add(elbow);
    torsoGroup.add(shoulder);
    return { shoulder, elbow };
  };

  const L = makeSide(-1);
  const R = makeSide(1);
  return {
    leftArm: L.shoulder,
    rightArm: R.shoulder,
    leftElbow: L.elbow,
    rightElbow: R.elbow,
  };
}

function buildLegs(
  bodyPivot: THREE.Group,
  thighMat: THREE.Material,
  bootMat: THREE.Material,
  scale = 1
): {
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftKnee: THREE.Group;
  rightKnee: THREE.Group;
} {
  const makeSide = (side: number) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.195 * scale, 0.88 * scale, 0);

    const hipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.122 * scale, 10, 8), thighMat);
    hip.add(hipJoint);

    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.128 * scale, 0.098 * scale, 0.44 * scale, 12),
      thighMat
    );
    thigh.position.y = -0.22 * scale;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.44 * scale;

    // Armored kneecap guard
    const kneeGuard = new THREE.Mesh(
      new THREE.SphereGeometry(0.102 * scale, 10, 8),
      bootMat
    );
    kneeGuard.position.z = 0.02 * scale;
    knee.add(kneeGuard);

    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.102 * scale, 0.08 * scale, 0.36 * scale, 12),
      bootMat
    );
    shin.position.y = -0.18 * scale;

    const bootTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.114 * scale, 0.105 * scale, 0.09 * scale, 12),
      bootMat
    );
    bootTop.position.y = -0.12 * scale;

    const foot = new THREE.Mesh(
      new THREE.BoxGeometry(0.205 * scale, 0.11 * scale, 0.33 * scale),
      bootMat
    );
    foot.position.set(0, -0.385 * scale, 0.055 * scale);

    const toeCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.105 * scale, 10, 8),
      bootMat
    );
    toeCap.scale.set(0.95, 0.55, 1.1);
    toeCap.position.set(0, -0.39 * scale, 0.21 * scale);

    const sole = new THREE.Mesh(
      new THREE.BoxGeometry(0.22 * scale, 0.042 * scale, 0.37 * scale),
      new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.9 })
    );
    sole.position.set(0, -0.44 * scale, 0.065 * scale);

    knee.add(shin, bootTop, foot, toeCap, sole);
    hip.add(knee);
    bodyPivot.add(hip);
    return { hip, knee };
  };

  const L = makeSide(-1);
  const R = makeSide(1);
  return {
    leftLeg: L.hip,
    rightLeg: R.hip,
    leftKnee: L.knee,
    rightKnee: R.knee,
  };
}

export function buildShieldMesh(radius = 0.56): THREE.Group {
  const g = new THREE.Group();
  const faceMat = new THREE.MeshPhysicalMaterial({
    map: getShieldTexture(),
    metalness: 0.85,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    anisotropy: 0.85,
  });
  const rimMat = makeMetalMaterial(0xe2e8f0, 0.96, 0.14);
  const disk = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.92, 0.09, 32), faceMat);
  disk.rotation.x = Math.PI / 2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.042, 10, 32), rimMat);
  const centerDome = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.24, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
    faceMat
  );
  centerDome.rotation.x = Math.PI / 2;
  centerDome.position.z = 0.025;
  g.add(disk, rim, centerDome);
  return g;
}

function addAuraAndParry(
  group: THREE.Group,
  accentColor: number,
  radiusScale = 1
): { auraMesh: THREE.Mesh; parryShield: THREE.Mesh } {
  const auraMat = new THREE.MeshBasicMaterial({
    color: accentColor,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const auraMesh = new THREE.Mesh(
    new THREE.RingGeometry(0.85 * radiusScale, 1.38 * radiusScale, 32),
    auraMat
  );
  auraMesh.rotation.x = -Math.PI / 2;
  auraMesh.position.y = 0.06;
  auraMesh.userData.noShadow = true;

  const parryMat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0,
    wireframe: true,
    depthWrite: false,
  });
  const parryShield = new THREE.Mesh(
    new THREE.SphereGeometry(1.18 * radiusScale, 18, 12),
    parryMat
  );
  parryShield.position.y = 1.15 * radiusScale;
  parryShield.userData.noShadow = true;

  group.add(auraMesh, parryShield);
  return { auraMesh, parryShield };
}

export function buildHeroRig(heroId: HeroId): CharacterRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const hitMeshes: THREE.Mesh[] = [];
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.9;
  bodyPivot.add(torsoGroup);

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.88;
  torsoGroup.add(headGroup);

  let cape: THREE.Mesh | undefined;
  let wings: THREE.Group[] | undefined;
  let hammerProp: THREE.Group | undefined;
  let accentHex = 0xef4444;
  let arms: ReturnType<typeof buildArms>;
  let legs: ReturnType<typeof buildLegs>;

  if (heroId === "spiderman") {
    accentHex = 0xef4444;
    const suitMat = new THREE.MeshPhysicalMaterial({
      map: getSpidermanTexture(),
      roughness: 0.36,
      metalness: 0.22,
      clearcoat: 0.55,
      clearcoatRoughness: 0.25,
    });
    const blueMat = makeClothMaterial(0x172554);
    const redMat = makeClothMaterial(0xb91c1c);
    const webShMat = makeMetalMaterial(0xe2e8f0, 0.92, 0.16);

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.32, 0.22, 0.25, 0.72), suitMat);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.245, 0.065, 16), redMat);
    belt.scale.set(1.06, 1, 0.8);
    belt.position.y = 0.09;
    torsoGroup.add(chest, belt);

    addHeadFeatures(headGroup, 0xb91c1c, 0xffffff, { hasMask: true, maskColor: 0xb91c1c });
    const eyeTrim = makeMetalMaterial(0x09090b, 0.6, 0.25);
    const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    for (const side of [-1, 1]) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.072, 0.026), eyeTrim);
      frame.position.set(side * 0.088, 0.075, 0.22);
      frame.rotation.z = side * 0.24;
      frame.rotation.y = side * 0.16;
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.048, 0.028), eyeWhite);
      lens.position.set(side * 0.088, 0.075, 0.224);
      lens.rotation.z = side * 0.24;
      lens.rotation.y = side * 0.16;
      headGroup.add(frame, lens);
    }

    arms = buildArms(torsoGroup, suitMat, redMat, redMat, 0.56, 0.39);
    for (const elbow of [arms.leftElbow, arms.rightElbow]) {
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.11, 12), webShMat);
      cuff.position.y = -0.25;
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.1, 8), webShMat);
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.set(0, -0.27, 0.09);
      elbow.add(cuff, nozzle);
    }
    legs = buildLegs(bodyPivot, blueMat, redMat);
  } else if (heroId === "superman") {
    accentHex = 0x2563eb;
    const blueMat = makeClothMaterial(0x1d4ed8);
    const redMat = makeClothMaterial(0xdc2626, true);
    const goldMat = makeMetalMaterial(0xfacc15, 0.92, 0.16);

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.37, 0.26, 0.28, 0.74), blueMat);
    const crestGeo = new THREE.ExtrudeGeometry(createPentagonShieldShape(0.155), {
      depth: 0.03,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.012,
    });
    crestGeo.center();
    const crestBg = new THREE.Mesh(crestGeo, goldMat);
    crestBg.position.set(0, 0.48, 0.28);
    const crestS = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.052, 0.05), redMat);
    crestS.position.set(0, 0.48, 0.295);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 16), goldMat);
    belt.scale.set(1.06, 1, 0.8);
    belt.position.y = 0.09;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, 0.06), goldMat);
    buckle.position.set(0, 0.09, 0.23);
    const trunks = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.27, 0.16, 16), redMat);
    trunks.scale.set(1.06, 1, 0.8);
    trunks.position.y = -0.02;
    torsoGroup.add(chest, crestBg, crestS, belt, buckle, trunks);

    cape = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.48, 6, 8), redMat);
    cape.position.set(0, 0.04, -0.26);
    cape.rotation.x = 0.18;
    torsoGroup.add(cape);
    for (const side of [-1, 1]) {
      const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), goldMat);
      clasp.position.set(side * 0.25, 0.68, -0.14);
      torsoGroup.add(clasp);
    }

    addHeadFeatures(headGroup, 0xd9aa88, 0x38bdf8, { hairColor: 0x0f172a, hairStyle: "swept" });
    const curl = new THREE.Mesh(
      new THREE.TorusGeometry(0.045, 0.018, 6, 10, Math.PI * 1.4),
      makeClothMaterial(0x0f172a)
    );
    curl.position.set(0.02, 0.21, 0.23);
    headGroup.add(curl);

    arms = buildArms(torsoGroup, blueMat, blueMat, makeSkinMaterial(0xd9aa88), 0.58, 0.44);
    legs = buildLegs(bodyPivot, blueMat, redMat);
  } else if (heroId === "batman") {
    accentHex = 0xfacc15;
    const darkArmor = makeMetalMaterial(0x18181b, 0.65, 0.3);
    const greySuit = makeClothMaterial(0x27272a);
    const capeMat = makeClothMaterial(0x09090b, true);
    const goldMat = makeMetalMaterial(0xeab308, 0.94, 0.18);

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.36, 0.26, 0.28, 0.74), greySuit);
    const pecL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.08), darkArmor);
    pecL.position.set(-0.11, 0.49, 0.23);
    const pecR = pecL.clone();
    pecR.position.x = 0.11;
    const batSymbol = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.06), goldMat);
    batSymbol.position.set(0, 0.5, 0.27);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.11, 16), goldMat);
    belt.scale.set(1.06, 1, 0.8);
    belt.position.y = 0.09;
    torsoGroup.add(chest, pecL, pecR, batSymbol, belt);

    for (const px of [-0.22, -0.1, 0.1, 0.22]) {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.08), goldMat);
      pouch.position.set(px, 0.09, 0.24);
      torsoGroup.add(pouch);
    }

    cape = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.5, 6, 8), capeMat);
    cape.position.set(0, 0.04, -0.25);
    cape.rotation.x = 0.2;
    torsoGroup.add(cape);

    const makeWing = (side: number) => {
      const w = new THREE.Group();
      w.position.set(side * 0.24, 0.48, -0.24);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.82, 0.04), capeMat);
      panel.position.set(side * 0.48, -0.18, -0.05);
      panel.rotation.z = side * 0.28;
      w.add(panel);
      torsoGroup.add(w);
      return w;
    };
    wings = [makeWing(-1), makeWing(1)];

    addHeadFeatures(headGroup, 0xd8a888, 0xf8fafc);
    const cowl = new THREE.Mesh(
      new THREE.SphereGeometry(0.262, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
      darkArmor
    );
    cowl.position.y = 0.07;
    headGroup.add(cowl);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.26, 4), darkArmor);
      ear.position.set(side * 0.15, 0.35, -0.02);
      ear.rotation.z = -side * 0.08;
      headGroup.add(ear);
    }

    arms = buildArms(torsoGroup, greySuit, darkArmor, darkArmor, 0.56, 0.42);
    for (const elbow of [arms.leftElbow, arms.rightElbow]) {
      for (let f = 0; f < 3; f++) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.14, 0.11), darkArmor);
        fin.position.set(0, -0.12 - f * 0.09, -0.1);
        elbow.add(fin);
      }
    }
    legs = buildLegs(bodyPivot, greySuit, darkArmor);
  } else if (heroId === "ironman") {
    accentHex = 0x38bdf8;
    const redMetal = makeMetalMaterial(0xb91c1c, 0.96, 0.14);
    const goldMetal = makeMetalMaterial(0xfbbf24, 0.96, 0.15);
    const arcMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.37, 0.25, 0.28, 0.75), redMetal);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.045, 8, 20), goldMetal);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.71;
    const pauldrons = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.2, 0.36), redMetal);
    pauldrons.position.y = 0.62;
    const abPlates = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.26, 0.22, 12), goldMetal);
    abPlates.scale.set(1.06, 1, 0.8);
    abPlates.position.y = 0.24;
    const arcRing = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.025, 8, 18), goldMetal);
    arcRing.position.set(0, 0.48, 0.28);
    const arcCore = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.08, 6), arcMat);
    arcCore.rotation.x = Math.PI / 2;
    arcCore.position.set(0, 0.48, 0.27);
    torsoGroup.add(chest, collar, pauldrons, abPlates, arcRing, arcCore);

    // Dorsal flight thrusters
    for (const side of [-1, 1]) {
      const thruster = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.26, 10), goldMetal);
      thruster.position.set(side * 0.15, 0.5, -0.24);
      thruster.rotation.x = 0.25;
      const jet = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), arcMat);
      jet.position.set(side * 0.15, 0.36, -0.28);
      torsoGroup.add(thruster, jet);
    }

    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.255, 18, 14), redMetal);
    helmet.position.y = 0.07;
    helmet.scale.set(0.95, 1.08, 1.04);
    const faceplate = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.12), goldMetal);
    faceplate.position.set(0, 0.05, 0.205);
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.032, 0.04), arcMat);
    eyeL.position.set(-0.08, 0.095, 0.255);
    eyeL.rotation.z = -0.14;
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.08;
    eyeR.rotation.z = 0.14;
    headGroup.add(helmet, faceplate, eyeL, eyeR);

    const flapMat = makeMetalMaterial(0xdc2626, 0.94, 0.18);
    const makeFlap = (side: number) => {
      const f = new THREE.Group();
      f.position.set(side * 0.18, 0.48, -0.26);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.05), flapMat);
      blade.position.set(side * 0.23, 0, -0.08);
      blade.rotation.z = side * 0.35;
      f.add(blade);
      torsoGroup.add(f);
      return f;
    };
    wings = [makeFlap(-1), makeFlap(1)];

    arms = buildArms(torsoGroup, redMetal, goldMetal, redMetal, 0.56, 0.44);
    for (const elbow of [arms.leftElbow, arms.rightElbow]) {
      const palm = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), arcMat);
      palm.position.set(0, -0.37, 0.07);
      elbow.add(palm);
    }
    legs = buildLegs(bodyPivot, redMetal, goldMetal);
  } else if (heroId === "cap") {
    accentHex = 0x3b82f6;
    const navyMat = makeClothMaterial(0x1e3a8a);
    const silverMat = makeMetalMaterial(0xcbd5e1, 0.9, 0.2);
    const leatherMat = makeClothMaterial(0x78350f);
    const redMat = makeClothMaterial(0xb91c1c);

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.35, 0.25, 0.27, 0.74), navyMat);
    const starGeo = new THREE.ExtrudeGeometry(createStarShape(0.115, 0.05, 5), {
      depth: 0.025,
      bevelEnabled: true,
      bevelSize: 0.008,
      bevelThickness: 0.008,
    });
    starGeo.center();
    const star = new THREE.Mesh(starGeo, silverMat);
    star.position.set(0, 0.49, 0.265);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.11, 16), leatherMat);
    belt.scale.set(1.06, 1, 0.8);
    belt.position.y = 0.09;
    // Red-white abdomen stripes
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.265, 0.16, 14), redMat);
    stripe.scale.set(1.06, 1, 0.8);
    stripe.position.y = 0.24;
    torsoGroup.add(chest, star, belt, stripe);

    addHeadFeatures(headGroup, 0xd8a888, 0x38bdf8);
    const helm = new THREE.Mesh(
      new THREE.SphereGeometry(0.262, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
      navyMat
    );
    helm.position.y = 0.07;
    const aLogo = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.095, 0.03), silverMat);
    aLogo.position.set(0, 0.2, 0.24);
    headGroup.add(helm, aLogo);

    arms = buildArms(torsoGroup, navyMat, silverMat, leatherMat, 0.56, 0.42);
    const shield = buildShieldMesh(0.56);
    shield.position.set(-0.19, -0.22, 0.12);
    shield.rotation.y = -Math.PI / 2;
    arms.leftElbow.add(shield);
    legs = buildLegs(bodyPivot, navyMat, leatherMat);
  } else if (heroId === "thor") {
    accentHex = 0x38bdf8;
    const armorMat = makeMetalMaterial(0x1f2937, 0.9, 0.22);
    const silverMat = makeMetalMaterial(0xe2e8f0, 0.96, 0.15);
    const redCape = makeClothMaterial(0x991b1b, true);

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.39, 0.27, 0.29, 0.76), armorMat);
    torsoGroup.add(chest);
    for (const sx of [-0.14, 0.14]) {
      for (const sy of [0.3, 0.52]) {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 14), silverMat);
        disc.rotation.x = Math.PI / 2;
        disc.position.set(sx, sy, 0.275);
        torsoGroup.add(disc);
      }
    }
    cape = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 1.4, 6, 8), redCape);
    cape.position.set(0, 0.04, -0.26);
    cape.rotation.x = 0.18;
    torsoGroup.add(cape);

    addHeadFeatures(headGroup, 0xd9aa88, 0x38bdf8, {
      hairColor: 0xfbbf24,
      hairStyle: "long",
      hasBeard: true,
      beardColor: 0xd97706,
    });

    arms = buildArms(torsoGroup, armorMat, silverMat, armorMat, 0.58, 0.44);
    hammerProp = new THREE.Group();
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.045, 0.62, 10),
      makeClothMaterial(0x78350f)
    );
    handle.rotation.x = Math.PI / 2;
    handle.position.set(0, -0.35, 0.24);
    const hammerHead = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.48), silverMat);
    hammerHead.position.set(0, -0.35, 0.54);
    const glowRing = new THREE.Mesh(
      new THREE.RingGeometry(0.36, 0.46, 18),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
    );
    glowRing.position.set(0, -0.35, 0.54);
    hammerProp.add(handle, hammerHead, glowRing);
    arms.rightElbow.add(hammerProp);
    legs = buildLegs(bodyPivot, armorMat, armorMat);
  } else if (heroId === "hulk") {
    accentHex = 0x22c55e;
    const s = 1.32;
    const skinMat = makeSkinMaterial(0x2f855a);
    const grooveSkinMat = makeSkinMaterial(0x276749);
    const pantsMat = makeClothMaterial(0x581c87);

    // Massive sculpted V-tapered muscular torso
    const chest = new THREE.Mesh(
      createSculptedTorsoGeometry(0.49 * s, 0.31 * s, 0.34 * s, 0.8 * s, 20),
      skinMat
    );
    torsoGroup.add(chest);

    // Trapezius neck-to-shoulder muscle slopes
    for (const side of [-1, 1]) {
      const trap = new THREE.Mesh(new THREE.SphereGeometry(0.21 * s, 12, 10), grooveSkinMat);
      trap.scale.set(1.25, 0.85, 0.95);
      trap.position.set(side * 0.21 * s, 0.72 * s, -0.03 * s);
      trap.rotation.z = -side * 0.42;
      torsoGroup.add(trap);

      // Thick pectoral slab
      const pec = new THREE.Mesh(new THREE.SphereGeometry(0.2 * s, 14, 12), skinMat);
      pec.scale.set(1.12, 0.86, 0.68);
      pec.position.set(side * 0.175 * s, 0.52 * s, 0.21 * s);
      pec.rotation.y = side * 0.18;
      torsoGroup.add(pec);

      // Broad back latissimus flare
      const lat = new THREE.Mesh(new THREE.SphereGeometry(0.21 * s, 12, 10), grooveSkinMat);
      lat.scale.set(0.95, 1.35, 0.65);
      lat.position.set(side * 0.28 * s, 0.44 * s, -0.14 * s);
      torsoGroup.add(lat);
    }

    // 6-pack abdominal muscle blocks + obliques
    for (let row = 0; row < 3; row++) {
      for (const side of [-1, 1]) {
        const ab = new THREE.Mesh(new THREE.SphereGeometry(0.085 * s, 10, 8), grooveSkinMat);
        ab.scale.set(1.1, 0.75, 0.55);
        ab.position.set(side * 0.085 * s, (0.35 - row * 0.095) * s, 0.215 * s);
        torsoGroup.add(ab);
      }
    }

    // Ripped purple shorts waist & jagged hem tabs
    const shortsWaist = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35 * s, 0.36 * s, 0.18 * s, 16),
      pantsMat
    );
    shortsWaist.scale.set(1.08, 1, 0.82);
    shortsWaist.position.y = 0.04 * s;
    torsoGroup.add(shortsWaist);

    torsoGroup.position.y = 0.9 * s;
    headGroup.position.y = 0.92 * s;
    addHeadFeatures(headGroup, 0x2f855a, 0xa3e635, {
      hairColor: 0x0f172a,
      hairStyle: "wild",
      scale: 1.15,
    });
    // Heavy brow ridge & powerful jaw emphasis
    const hulkBrow = new THREE.Mesh(new THREE.BoxGeometry(0.33 * s, 0.055 * s, 0.09 * s), grooveSkinMat);
    hulkBrow.position.set(0, 0.125 * s, 0.22 * s);
    headGroup.add(hulkBrow);

    // Extra-wide muscular arms with bulging deltoids, biceps, triceps, forearms & heavy fists
    const makeHulkArm = (side: number) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.52 * s, 0.65 * s, 0);

      const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.195 * s, 14, 12), skinMat);
      deltoid.scale.set(1.1, 1.15, 1.08);
      shoulder.add(deltoid);

      const upperCore = new THREE.Mesh(
        new THREE.CylinderGeometry(0.148 * s, 0.128 * s, 0.38 * s, 12),
        skinMat
      );
      upperCore.position.y = -0.19 * s;
      const bicep = new THREE.Mesh(new THREE.SphereGeometry(0.132 * s, 12, 10), skinMat);
      bicep.scale.set(0.95, 1.45, 1.05);
      bicep.position.set(0, -0.18 * s, 0.055 * s);
      const tricep = new THREE.Mesh(new THREE.SphereGeometry(0.118 * s, 10, 8), grooveSkinMat);
      tricep.scale.set(0.9, 1.35, 0.95);
      tricep.position.set(0, -0.19 * s, -0.055 * s);
      shoulder.add(upperCore, bicep, tricep);

      const elbow = new THREE.Group();
      elbow.position.y = -0.37 * s;
      const joint = new THREE.Mesh(new THREE.SphereGeometry(0.124 * s, 10, 8), grooveSkinMat);
      const forearm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.142 * s, 0.102 * s, 0.44 * s, 12),
        skinMat
      );
      forearm.position.y = -0.22 * s;
      const forearmBulge = new THREE.Mesh(new THREE.SphereGeometry(0.122 * s, 10, 8), skinMat);
      forearmBulge.scale.set(1.0, 1.5, 1.05);
      forearmBulge.position.set(side * 0.02 * s, -0.16 * s, 0.03 * s);

      const fist = new THREE.Mesh(
        new THREE.BoxGeometry(0.175 * s, 0.19 * s, 0.19 * s),
        skinMat
      );
      fist.position.y = -0.49 * s;
      const knuckles = new THREE.Mesh(
        new THREE.BoxGeometry(0.185 * s, 0.065 * s, 0.08 * s),
        grooveSkinMat
      );
      knuckles.position.set(0, -0.53 * s, 0.085 * s);
      const thumb = new THREE.Mesh(
        new THREE.BoxGeometry(0.068 * s, 0.11 * s, 0.075 * s),
        skinMat
      );
      thumb.position.set(-side * 0.095 * s, -0.47 * s, 0.06 * s);

      elbow.add(joint, forearm, forearmBulge, fist, knuckles, thumb);
      shoulder.add(elbow);
      torsoGroup.add(shoulder);
      return { shoulder, elbow };
    };
    const hL = makeHulkArm(-1);
    const hR = makeHulkArm(1);
    arms = {
      leftArm: hL.shoulder,
      rightArm: hR.shoulder,
      leftElbow: hL.elbow,
      rightElbow: hR.elbow,
    };

    // Massive muscular legs with ripped shorts thighs, quad sweeps, calves & heavy bare feet
    const makeHulkLeg = (side: number) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.22 * s, 0.88 * s, 0);

      const shortsLeg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.185 * s, 0.155 * s, 0.36 * s, 12),
        pantsMat
      );
      shortsLeg.position.y = -0.16 * s;
      const quad = new THREE.Mesh(new THREE.SphereGeometry(0.155 * s, 12, 10), skinMat);
      quad.scale.set(1.0, 1.55, 1.08);
      quad.position.set(0, -0.26 * s, 0.04 * s);
      hip.add(shortsLeg, quad);

      const knee = new THREE.Group();
      knee.position.y = -0.44 * s;
      const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.132 * s, 10, 8), grooveSkinMat);
      const shin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.138 * s, 0.108 * s, 0.38 * s, 12),
        skinMat
      );
      shin.position.y = -0.19 * s;
      const calf = new THREE.Mesh(new THREE.SphereGeometry(0.125 * s, 10, 8), grooveSkinMat);
      calf.scale.set(0.95, 1.45, 1.05);
      calf.position.set(0, -0.17 * s, -0.055 * s);
      const foot = new THREE.Mesh(
        new THREE.BoxGeometry(0.24 * s, 0.12 * s, 0.38 * s),
        skinMat
      );
      foot.position.set(0, -0.39 * s, 0.07 * s);

      knee.add(kneeCap, shin, calf, foot);
      hip.add(knee);
      bodyPivot.add(hip);
      return { hip, knee };
    };
    const hlL = makeHulkLeg(-1);
    const hlR = makeHulkLeg(1);
    legs = {
      leftLeg: hlL.hip,
      rightLeg: hlR.hip,
      leftKnee: hlL.knee,
      rightKnee: hlR.knee,
    };
  } else if (heroId === "black_panther") {
    accentHex = 0xa855f7;
    const vibMat = makeMetalMaterial(0x111827, 0.82, 0.22);
    const purpleMat = new THREE.MeshBasicMaterial({ color: 0xa855f7 });
    const clawMat = makeMetalMaterial(0xe2e8f0, 0.98, 0.12);

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.34, 0.24, 0.26, 0.72), vibMat);
    const necklace = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 8, 20), purpleMat);
    necklace.rotation.x = Math.PI / 2.2;
    necklace.position.set(0, 0.62, 0.05);
    const coreLine = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 0.04), purpleMat);
    coreLine.position.set(0, 0.42, 0.24);
    torsoGroup.add(chest, necklace, coreLine);

    addHeadFeatures(headGroup, 0x111827, 0xf8fafc, { hasMask: true, maskColor: 0x111827 });
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 4), vibMat);
      ear.position.set(side * 0.16, 0.27, 0);
      const eye = new THREE.Mesh(
        new THREE.BoxGeometry(0.085, 0.026, 0.022),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc })
      );
      eye.position.set(side * 0.088, 0.075, 0.225);
      eye.rotation.z = side * 0.22;
      headGroup.add(ear, eye);
    }

    arms = buildArms(torsoGroup, vibMat, vibMat, vibMat, 0.56, 0.4);
    for (const elbow of [arms.leftElbow, arms.rightElbow]) {
      for (const offset of [-0.04, 0, 0.04]) {
        const claw = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, 0.24), clawMat);
        claw.position.set(offset, -0.38, 0.16);
        elbow.add(claw);
      }
    }
    legs = buildLegs(bodyPivot, vibMat, vibMat);
  } else if (heroId === "doctor_strange") {
    accentHex = 0xf59e0b;
    const blueRobe = makeClothMaterial(0x1e3a8a);
    const cloakMat = makeClothMaterial(0x991b1b, true);
    const goldMat = makeMetalMaterial(0xf59e0b, 0.92, 0.18, 0xf59e0b, 0.45);
    const magicMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, wireframe: true });

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.34, 0.26, 0.29, 0.74), blueRobe);
    const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.28, 0.12, 14), cloakMat);
    sash.scale.set(1.06, 1, 0.8);
    sash.position.y = 0.1;
    const eyeAg = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 10), goldMat);
    eyeAg.position.set(0, 0.48, 0.27);
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.24, 0.22, 12, 1, true, Math.PI * 0.65, Math.PI * 0.7),
      cloakMat
    );
    collar.position.set(0, 0.76, -0.05);
    torsoGroup.add(chest, sash, eyeAg, collar);

    cape = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.44, 6, 8), cloakMat);
    cape.position.set(0, 0.04, -0.26);
    cape.rotation.x = 0.18;
    torsoGroup.add(cape);

    addHeadFeatures(headGroup, 0xd9aa88, 0x38bdf8, {
      hairColor: 0x1f2937,
      hairStyle: "swept",
      hasBeard: true,
      beardColor: 0x1f2937,
    });

    arms = buildArms(torsoGroup, blueRobe, blueRobe, makeSkinMaterial(0xd9aa88), 0.56, 0.38);
    for (const elbow of [arms.leftElbow, arms.rightElbow]) {
      const mandala = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.025, 6, 18), magicMat);
      mandala.position.set(0, -0.38, 0.12);
      elbow.add(mandala);
    }
    legs = buildLegs(bodyPivot, blueRobe, makeClothMaterial(0x111827));
  } else if (heroId === "black_widow") {
    accentHex = 0x06b6d4;
    const suitMat = makeMetalMaterial(0x18181b, 0.52, 0.34);
    const goldMat = makeMetalMaterial(0xeab308, 0.92, 0.18);
    const shockMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.3, 0.21, 0.25, 0.7), suitMat);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.25, 0.09, 14), goldMat);
    belt.scale.set(1.06, 1, 0.8);
    belt.position.y = 0.09;
    const buckle = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.08, 0.04),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    buckle.position.set(0, 0.09, 0.21);
    torsoGroup.add(chest, belt, buckle);

    addHeadFeatures(headGroup, 0xe8bfa0, 0x38bdf8, {
      hairColor: 0x991b1b,
      hairStyle: "long",
    });
    arms = buildArms(torsoGroup, suitMat, suitMat, suitMat, 0.54, 0.36);
    for (const elbow of [arms.leftElbow, arms.rightElbow]) {
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 10), goldMat);
      cuff.position.y = -0.24;
      const baton = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.58, 8), suitMat);
      baton.rotation.x = Math.PI / 2;
      baton.position.set(0, -0.35, 0.25);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), shockMat);
      tip.position.set(0, -0.35, 0.54);
      elbow.add(cuff, baton, tip);
    }
    legs = buildLegs(bodyPivot, suitMat, suitMat);
  } else if (heroId === "scarlet_witch") {
    accentHex = 0xf43f5e;
    const crimsonMat = makeClothMaterial(0x991b1b, true);
    const blackMat = makeClothMaterial(0x18181b);
    const chaosMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.3, 0.21, 0.25, 0.7), crimsonMat);
    const corset = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.23, 0.22, 12), blackMat);
    corset.scale.set(1.06, 1, 0.8);
    corset.position.y = 0.22;
    torsoGroup.add(chest, corset);
    cape = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.38, 6, 8), crimsonMat);
    cape.position.set(0, 0.04, -0.24);
    torsoGroup.add(cape);

    addHeadFeatures(headGroup, 0xebd1ba, 0xf43f5e, {
      hairColor: 0x78350f,
      hairStyle: "long",
    });
    const tiara = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.22, 4),
      makeMetalMaterial(0xdc2626, 0.78, 0.2, 0xe11d48, 0.85)
    );
    tiara.position.set(0, 0.24, 0.17);
    headGroup.add(tiara);

    arms = buildArms(torsoGroup, blackMat, blackMat, makeSkinMaterial(0xebd1ba), 0.54, 0.37);
    for (const elbow of [arms.leftElbow, arms.rightElbow]) {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), chaosMat);
      orb.position.set(0, -0.38, 0.1);
      elbow.add(orb);
    }
    legs = buildLegs(bodyPivot, blackMat, crimsonMat);
  } else {
    // Hawkeye
    accentHex = 0xc084fc;
    const purpleCloth = makeClothMaterial(0x3b0764);
    const blackArmor = makeMetalMaterial(0x18181b, 0.55, 0.35);
    const skinMat = makeSkinMaterial(0xd9aa88);
    const arrowTipMat = new THREE.MeshBasicMaterial({ color: 0xc084fc });

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.34, 0.24, 0.26, 0.72), purpleCloth);
    const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.08, 0.65, 10), blackArmor);
    quiver.position.set(0.16, 0.44, -0.24);
    quiver.rotation.z = -0.35;
    torsoGroup.add(chest, quiver);

    for (let a = -1; a <= 1; a++) {
      const fletch = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.14, 0.04), arrowTipMat);
      fletch.position.set(0.24 + a * 0.03, 0.76, -0.22);
      fletch.rotation.z = -0.35;
      torsoGroup.add(fletch);
    }

    addHeadFeatures(headGroup, 0xd9aa88, 0xc084fc, {
      hairColor: 0x292524,
      hairStyle: "swept",
    });
    arms = buildArms(torsoGroup, purpleCloth, skinMat, blackArmor, 0.56, 0.4);

    const bow = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.032, 6, 18, Math.PI * 1.15),
      blackArmor
    );
    bow.position.set(0, -0.35, 0.12);
    bow.rotation.y = Math.PI / 2;
    bow.rotation.z = -Math.PI * 0.57;
    arms.leftElbow.add(bow);

    const arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.68, 6), arrowTipMat);
    arrow.rotation.x = Math.PI / 2;
    arrow.position.set(0, -0.36, 0.3);
    arms.rightElbow.add(arrow);

    legs = buildLegs(bodyPivot, blackArmor, blackArmor);
  }

  const { auraMesh, parryShield } = addAuraAndParry(group, accentHex, heroId === "hulk" ? 1.26 : 1);

  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh && !obj.userData.noShadow) {
      obj.castShadow = true;
      hitMeshes.push(obj as THREE.Mesh);
    }
  });

  return {
    group,
    bodyPivot,
    torsoGroup,
    headGroup,
    leftArm: arms.leftArm,
    rightArm: arms.rightArm,
    leftElbow: arms.leftElbow,
    rightElbow: arms.rightElbow,
    leftLeg: legs.leftLeg,
    rightLeg: legs.rightLeg,
    leftKnee: legs.leftKnee,
    rightKnee: legs.rightKnee,
    cape,
    wings,
    auraMesh,
    parryShield,
    hammerProp,
    hitMeshes,
  };
}

export function buildProjectileMesh(toolKind: string, accentHex: number): THREE.Group {
  const g = new THREE.Group();
  const silverMat = makeMetalMaterial(0xe2e8f0, 0.94, 0.16);
  const glowMat = new THREE.MeshBasicMaterial({ color: accentHex });

  if (toolKind === "web_shot") {
    const webWire = new THREE.MeshBasicMaterial({ color: 0xf8fafc, wireframe: true });
    const webCore = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), webCore);
    const net = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 1), webWire);
    net.scale.set(1.2, 0.35, 1.2);
    g.add(ball, net);
  } else if (toolKind === "freeze_breath") {
    const iceWire = new THREE.MeshBasicMaterial({ color: 0xbae6fd, wireframe: true });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.4, 8), iceWire);
    cone.rotation.x = Math.PI / 2;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    g.add(cone, core);
  } else if (toolKind === "batarang") {
    const batMat = makeMetalMaterial(0x18181b, 0.9, 0.18);
    const goldMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const w1 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 0.24), batMat);
    w1.position.set(-0.28, 0, -0.06);
    w1.rotation.y = 0.38;
    const w2 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 0.24), batMat);
    w2.position.set(0.28, 0, -0.06);
    w2.rotation.y = -0.38;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 4), goldMat);
    tip.rotation.x = Math.PI / 2;
    tip.position.z = 0.14;
    g.add(w1, w2, tip);
  } else if (toolKind === "vibranium_shield") {
    g.add(buildShieldMesh(0.62));
  } else if (toolKind === "mjolnir") {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.72, 8), makeClothMaterial(0x78350f));
    handle.rotation.x = Math.PI / 2;
    handle.position.z = -0.22;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.56), silverMat);
    head.position.z = 0.24;
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.62, 14), glowMat);
    ring.rotation.x = -Math.PI / 2;
    g.add(handle, head, ring);
  } else if (toolKind === "eldritch_ring") {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.06, 8, 20), glowMat);
    ring.rotation.x = Math.PI / 2;
    const sq = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.05, 0.75), glowMat);
    g.add(ring, sq);
  } else if (toolKind === "boulder_throw") {
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.55, 0),
      new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.9, normalMap: getStoneNormal() })
    );
    g.add(rock);
  } else if (toolKind === "explosive_arrow") {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.15, 6), silverMat);
    shaft.rotation.x = Math.PI / 2;
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 6), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    head.rotation.x = Math.PI / 2;
    head.position.z = 0.65;
    g.add(shaft, head);
  } else {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.44, 0), glowMat);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.06, 8, 18), glowMat);
    halo.rotation.x = Math.PI / 2;
    g.add(gem, halo);
  }
  return g;
}

function createHpBar(group: THREE.Group, y: number, width: number): { hpBarGroup: THREE.Group; hpBarFill: THREE.Mesh } {
  const hpBarGroup = new THREE.Group();
  hpBarGroup.position.y = y;
  hpBarGroup.visible = false;

  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(width, 0.14),
    new THREE.MeshBasicMaterial({ color: 0x111827, side: THREE.DoubleSide })
  );
  const fill = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.06, 0.09),
    new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide })
  );
  fill.position.z = 0.01;
  bg.userData.noShadow = true;
  fill.userData.noShadow = true;
  hpBarGroup.add(bg, fill);
  group.add(hpBarGroup);
  return { hpBarGroup, hpBarFill: fill };
}

export type EnemyKind = "draugr" | "hound" | "shield" | "cultist" | "minotaur" | "titan";

export function buildEnemyRig(kind: EnemyKind): CharacterRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);
  const hitMeshes: THREE.Mesh[] = [];

  if (kind === "cultist") {
    const cloak = makeMetalMaterial(0x475569, 0.92, 0.22);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    const torsoGroup = new THREE.Group();
    torsoGroup.position.y = 1.25;
    bodyPivot.add(torsoGroup);

    const robe = new THREE.Mesh(createSculptedTorsoGeometry(0.34, 0.2, 0.26, 0.78), cloak);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), coreMat);
    eye.position.set(0, 0.5, 0.22);
    const helmCrown = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 8, 16), cloak);
    helmCrown.rotation.x = Math.PI / 2;
    helmCrown.position.y = 0.85;
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 6, 16), coreMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = -0.35;
    torsoGroup.add(robe, eye, helmCrown, halo);

    const arms = buildArms(torsoGroup, cloak, cloak, coreMat, 0.28, 0.42);
    const { hpBarGroup, hpBarFill } = createHpBar(group, 2.4, 1.15);
    group.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && !o.userData.noShadow) {
        o.castShadow = true;
        hitMeshes.push(o as THREE.Mesh);
      }
    });
    return {
      group,
      bodyPivot,
      torsoGroup,
      leftArm: arms.leftArm,
      rightArm: arms.rightArm,
      leftLeg: new THREE.Group(),
      rightLeg: new THREE.Group(),
      hitMeshes,
      hpBarGroup,
      hpBarFill,
    };
  }

  if (kind === "hound") {
    const furMat = makeMetalMaterial(0x18181b, 0.65, 0.35);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.72, 6, 12), furMat);
    body.rotation.x = Math.PI / 2;
    body.position.y = 0.8;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.42), furMat);
    head.position.set(0, 0.94, 0.58);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.04), eyeMat);
    visor.position.set(0, 0.98, 0.79);
    bodyPivot.add(body, head, visor);

    for (let s = 0; s < 4; s++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 5), furMat);
      spike.position.set(0, 1.06, 0.24 - s * 0.2);
      spike.rotation.x = -0.35;
      bodyPivot.add(spike);
    }

    const makePaw = (px: number, pz: number) => {
      const leg = new THREE.Group();
      leg.position.set(px, 0.62, pz);
      const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.46, 6, 8), furMat);
      limb.position.y = -0.28;
      leg.add(limb);
      bodyPivot.add(leg);
      return leg;
    };

    const leftLeg = makePaw(-0.22, -0.35);
    const rightLeg = makePaw(0.22, -0.35);
    const leftArm = makePaw(-0.22, 0.35);
    const rightArm = makePaw(0.22, 0.35);
    const { hpBarGroup, hpBarFill } = createHpBar(group, 1.6, 1.05);

    group.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && !o.userData.noShadow) {
        o.castShadow = true;
        hitMeshes.push(o as THREE.Mesh);
      }
    });
    return {
      group,
      bodyPivot,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      hitMeshes,
      hpBarGroup,
      hpBarFill,
    };
  }

  const s = kind === "titan" ? 1.85 : kind === "minotaur" ? 1.38 : kind === "shield" ? 1.08 : 1;
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.9 * s;
  bodyPivot.add(torsoGroup);

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.88 * s;
  torsoGroup.add(headGroup);

  if (kind === "titan") {
    const goldArmor = makeMetalMaterial(0xd97706, 0.95, 0.18);
    const purpleSkin = makeSkinMaterial(0x6b21a8);

    const chest = new THREE.Mesh(
      createSculptedTorsoGeometry(0.42 * s, 0.28 * s, 0.31 * s, 0.76 * s),
      goldArmor
    );
    const pauldrons = new THREE.Mesh(new THREE.BoxGeometry(1.06 * s, 0.24 * s, 0.44 * s), goldArmor);
    pauldrons.position.y = 0.64 * s;
    torsoGroup.add(chest, pauldrons);

    addHeadFeatures(headGroup, 0x6b21a8, 0xfef08a, { scale: s * 0.88 });
    const helm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.26, 0.25, 14, 1, false, Math.PI * 0.25, Math.PI * 1.5),
      goldArmor
    );
    helm.position.set(0, 0.14 * s, -0.02 * s);
    helm.scale.setScalar(s * 0.88);
    headGroup.add(helm);

    const arms = buildArms(torsoGroup, purpleSkin, goldArmor, goldArmor, 0.58, 0.46, s);
    const stoneColors = [0xfacc15, 0x3b82f6, 0xef4444, 0xa855f7, 0x22c55e];
    stoneColors.forEach((sc, idx) => {
      const gem = new THREE.Mesh(
        new THREE.SphereGeometry(0.055 * s, 8, 6),
        new THREE.MeshBasicMaterial({ color: sc })
      );
      gem.position.set((idx - 2) * 0.045 * s, -0.4 * s, 0.08 * s);
      arms.leftElbow.add(gem);
    });

    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.14 * s, 0.06 * s, 1.42 * s),
      makeMetalMaterial(0xe2e8f0, 0.96, 0.14)
    );
    blade.position.set(0, -0.36 * s, 0.45 * s);
    arms.rightElbow.add(blade);
    const legs = buildLegs(bodyPivot, goldArmor, goldArmor, s);

    group.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && !o.userData.noShadow) {
        o.castShadow = true;
        hitMeshes.push(o as THREE.Mesh);
      }
    });
    return {
      group,
      bodyPivot,
      torsoGroup,
      headGroup,
      leftArm: arms.leftArm,
      rightArm: arms.rightArm,
      leftElbow: arms.leftElbow,
      rightElbow: arms.rightElbow,
      leftLeg: legs.leftLeg,
      rightLeg: legs.rightLeg,
      leftKnee: legs.leftKnee,
      rightKnee: legs.rightKnee,
      hitMeshes,
    };
  }

  if (kind === "minotaur") {
    const heavyMetal = makeMetalMaterial(0x334155, 0.92, 0.22);
    const redGlow = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const chest = new THREE.Mesh(
      createSculptedTorsoGeometry(0.4 * s, 0.28 * s, 0.31 * s, 0.74 * s),
      heavyMetal
    );
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.16 * s, 10, 8), redGlow);
    core.position.set(0, 0.46 * s, 0.34 * s);
    torsoGroup.add(chest, core);

    for (const side of [-1, 1]) {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.26 * s, 0.22 * s, 0.32 * s), heavyMetal);
      pod.position.set(side * 0.4 * s, 0.78 * s, -0.05 * s);
      torsoGroup.add(pod);
    }

    const helm = new THREE.Mesh(new THREE.BoxGeometry(0.42 * s, 0.38 * s, 0.42 * s), heavyMetal);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36 * s, 0.08 * s, 0.05 * s), redGlow);
    visor.position.set(0, 0.04 * s, 0.22 * s);
    headGroup.add(helm, visor);

    const arms = buildArms(torsoGroup, heavyMetal, heavyMetal, heavyMetal, 0.56, 0.45, s);
    const legs = buildLegs(bodyPivot, heavyMetal, heavyMetal, s);
    const { hpBarGroup, hpBarFill } = createHpBar(group, 3, 1.5);

    group.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && !o.userData.noShadow) {
        o.castShadow = true;
        hitMeshes.push(o as THREE.Mesh);
      }
    });
    return {
      group,
      bodyPivot,
      torsoGroup,
      headGroup,
      leftArm: arms.leftArm,
      rightArm: arms.rightArm,
      leftElbow: arms.leftElbow,
      rightElbow: arms.rightElbow,
      leftLeg: legs.leftLeg,
      rightLeg: legs.rightLeg,
      leftKnee: legs.leftKnee,
      rightKnee: legs.rightKnee,
      hitMeshes,
      hpBarGroup,
      hpBarFill,
    };
  }

  // draugr & shield trooper
  const baseArmor = makeMetalMaterial(0x1f2937, 0.74, 0.32);
  const accentMat = makeMetalMaterial(kind === "shield" ? 0x1e293b : 0x27272a, 0.68, 0.34);
  const chest = new THREE.Mesh(
    createSculptedTorsoGeometry(0.32 * s, 0.23 * s, 0.25 * s, 0.7 * s),
    baseArmor
  );
  torsoGroup.add(chest);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24 * s, 14, 12), accentMat);
  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.26 * s, 0.08 * s, 0.1 * s),
    new THREE.MeshBasicMaterial({ color: kind === "shield" ? 0x38bdf8 : 0xef4444 })
  );
  visor.position.set(0, 0.04 * s, 0.21 * s);
  headGroup.add(head, visor);

  const arms = buildArms(torsoGroup, baseArmor, accentMat, accentMat, 0.56, 0.4, s);
  if (kind === "shield") {
    const shMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      metalness: 0.8,
      roughness: 0.2,
      clearcoat: 0.7,
    });
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.38, 0.1), shMat);
    sh.position.set(-0.22, -0.18, 0.2);
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.22, 0.12),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    bar.position.set(-0.22, 0.16, 0.2);
    arms.leftElbow.add(sh, bar);
  }
  const rifle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.88, 8),
    makeMetalMaterial(0x94a3b8, 0.92, 0.18)
  );
  rifle.rotation.x = Math.PI / 2;
  rifle.position.set(0, -0.35 * s, 0.35);
  arms.rightElbow.add(rifle);

  const legs = buildLegs(bodyPivot, baseArmor, accentMat, s);
  const { hpBarGroup, hpBarFill } = createHpBar(group, 2.45 * s, 1.2);

  group.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && !o.userData.noShadow) {
      o.castShadow = true;
      hitMeshes.push(o as THREE.Mesh);
    }
  });
  return {
    group,
    bodyPivot,
    torsoGroup,
    headGroup,
    leftArm: arms.leftArm,
    rightArm: arms.rightArm,
    leftElbow: arms.leftElbow,
    rightElbow: arms.rightElbow,
    leftLeg: legs.leftLeg,
    rightLeg: legs.rightLeg,
    leftKnee: legs.leftKnee,
    rightKnee: legs.rightKnee,
    hitMeshes,
    hpBarGroup,
    hpBarFill,
  };
}

export function buildAllyRig(role: "oracle" | "spartan_ally"): CharacterRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.9;
  bodyPivot.add(torsoGroup);
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.88;
  torsoGroup.add(headGroup);

  const hitMeshes: THREE.Mesh[] = [];
  if (role === "oracle") {
    const labCoat = makeClothMaterial(0xf8fafc);
    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.29, 0.22, 0.24, 0.7), labCoat);
    torsoGroup.add(chest);
    addHeadFeatures(headGroup, 0xd8a888, 0x38bdf8, { hairColor: 0x334155, hairStyle: "long" });
    const arms = buildArms(torsoGroup, labCoat, labCoat, makeSkinMaterial(0xd8a888), 0.52, 0.36);
    const legs = buildLegs(bodyPivot, makeClothMaterial(0x1e293b), makeClothMaterial(0x0f172a));
    group.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
        hitMeshes.push(o as THREE.Mesh);
      }
    });
    return {
      group,
      bodyPivot,
      torsoGroup,
      headGroup,
      leftArm: arms.leftArm,
      rightArm: arms.rightArm,
      leftLeg: legs.leftLeg,
      rightLeg: legs.rightLeg,
      hitMeshes,
    };
  } else {
    const agentSuit = makeMetalMaterial(0x1e293b, 0.72, 0.28);
    const shieldBlue = makeMetalMaterial(0x0284c7, 0.85, 0.22);
    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.32, 0.23, 0.25, 0.7), agentSuit);
    torsoGroup.add(chest);
    addHeadFeatures(headGroup, 0xd8a888, 0x38bdf8, { hairColor: 0x0f172a, hairStyle: "swept" });
    const arms = buildArms(torsoGroup, agentSuit, shieldBlue, agentSuit, 0.54, 0.38);
    const blaster = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.58), shieldBlue);
    blaster.position.set(0, -0.35, 0.25);
    arms.rightElbow.add(blaster);
    const legs = buildLegs(bodyPivot, agentSuit, agentSuit);
    group.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
        hitMeshes.push(o as THREE.Mesh);
      }
    });
    return {
      group,
      bodyPivot,
      torsoGroup,
      headGroup,
      leftArm: arms.leftArm,
      rightArm: arms.rightArm,
      leftLeg: legs.leftLeg,
      rightLeg: legs.rightLeg,
      hitMeshes,
    };
  }
}

// Shared geometry & material pools so 140+ residents render at 60fps with crisp detail
let pedCache: {
  torsoGeo: THREE.LatheGeometry;
  headGeo: THREE.SphereGeometry;
  hairGeo: THREE.SphereGeometry;
  capBrimGeo: THREE.BoxGeometry;
  bagGeo: THREE.BoxGeometry;
  armGeo: THREE.CylinderGeometry;
  foreGeo: THREE.CylinderGeometry;
  legGeo: THREE.CylinderGeometry;
  bootGeo: THREE.BoxGeometry;
  shirtMats: THREE.MeshPhysicalMaterial[];
  pantsMats: THREE.MeshPhysicalMaterial[];
  skinMats: THREE.MeshPhysicalMaterial[];
  hairMats: THREE.MeshPhysicalMaterial[];
  shoeMat: THREE.MeshStandardMaterial;
  bagMat: THREE.MeshStandardMaterial;
} | null = null;

function getPedCache() {
  if (pedCache) return pedCache;
  pedCache = {
    torsoGeo: createSculptedTorsoGeometry(0.24, 0.18, 0.2, 0.58, 10),
    headGeo: new THREE.SphereGeometry(0.2, 10, 8),
    hairGeo: new THREE.SphereGeometry(0.212, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
    capBrimGeo: new THREE.BoxGeometry(0.22, 0.03, 0.14),
    bagGeo: new THREE.BoxGeometry(0.28, 0.34, 0.14),
    armGeo: new THREE.CylinderGeometry(0.068, 0.056, 0.3, 8),
    foreGeo: new THREE.CylinderGeometry(0.055, 0.046, 0.26, 8),
    legGeo: new THREE.CylinderGeometry(0.082, 0.064, 0.56, 8),
    bootGeo: new THREE.BoxGeometry(0.14, 0.09, 0.24),
    shirtMats: [0x3b82f6, 0xeab308, 0xef4444, 0x10b981, 0x8b5cf6, 0xf97316, 0xec4899, 0x64748b].map(
      (c) => makeClothMaterial(c)
    ),
    pantsMats: [0x1f2937, 0x1e3a8a, 0x334155, 0x451a03].map((c) => makeClothMaterial(c)),
    skinMats: [0xe8bfa0, 0xd8a888, 0x9a6b4c, 0x6b4226].map((c) => makeSkinMaterial(c)),
    hairMats: [0x0f172a, 0x451a03, 0x92400e, 0xd97706].map((c) => makeClothMaterial(c)),
    shoeMat: new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 }),
    bagMat: new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 }),
  };
  return pedCache;
}

export function buildPedestrianRig(seed: number): CharacterRig {
  const c = getPedCache();
  const shirtMat = c.shirtMats[seed % c.shirtMats.length];
  const pantsMat = c.pantsMats[(seed * 3) % c.pantsMats.length];
  const skinMat = c.skinMats[(seed * 5) % c.skinMats.length];
  const hairMat = c.hairMats[(seed * 7) % c.hairMats.length];

  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.76;
  bodyPivot.add(torsoGroup);

  const torso = new THREE.Mesh(c.torsoGeo, shirtMat);
  torsoGroup.add(torso);

  if (seed % 3 === 0) {
    const backpack = new THREE.Mesh(c.bagGeo, c.bagMat);
    backpack.position.set(0, 0.32, -0.18);
    torsoGroup.add(backpack);
  }

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.74;
  const head = new THREE.Mesh(c.headGeo, skinMat);
  const hair = new THREE.Mesh(c.hairGeo, hairMat);
  hair.position.y = 0.02;
  headGroup.add(head, hair);
  if (seed % 4 === 0) {
    const brim = new THREE.Mesh(c.capBrimGeo, shirtMat);
    brim.position.set(0, 0.1, 0.18);
    headGroup.add(brim);
  }
  torsoGroup.add(headGroup);

  const makeArm = (side: number) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.27, 0.5, 0);
    const upper = new THREE.Mesh(c.armGeo, shirtMat);
    upper.position.y = -0.14;
    const fore = new THREE.Mesh(c.foreGeo, skinMat);
    fore.position.y = -0.38;
    arm.add(upper, fore);
    torsoGroup.add(arm);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  const makeLeg = (side: number) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.12, 0.76, 0);
    const limb = new THREE.Mesh(c.legGeo, pantsMat);
    limb.position.y = -0.34;
    const boot = new THREE.Mesh(c.bootGeo, c.shoeMat);
    boot.position.set(0, -0.68, 0.04);
    leg.add(limb, boot);
    bodyPivot.add(leg);
    return leg;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  return {
    group,
    bodyPivot,
    torsoGroup,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    hitMeshes: [],
  };
}

export function buildUrnMesh(kind: "health" | "rage"): THREE.Group {
  const g = new THREE.Group();
  const color = kind === "health" ? 0x10b981 : 0xf59e0b;
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.26, 0.72, 10),
    makeMetalMaterial(0x334155, 0.8, 0.25)
  );
  body.position.y = 0.38;
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 10, 8),
    new THREE.MeshBasicMaterial({ color })
  );
  core.position.y = 0.78;
  g.add(body, core);
  return g;
}

export function buildTargetStructure(kind: "shrine" | "gate" | "altar"): THREE.Group {
  const g = new THREE.Group();
  const metal = makeMetalMaterial(0x334155, 0.88, 0.22);
  const color = kind === "shrine" ? 0x38bdf8 : kind === "gate" ? 0xa855f7 : 0xef4444;
  const glow = new THREE.MeshBasicMaterial({ color });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.35, 0.6, 8), metal);
  base.position.y = 0.3;
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 2.5, 8), metal);
  pillar.position.y = 1.65;
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), glow);
  core.position.y = 3.2;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.08, 8, 20), glow);
  ring.position.y = 3.2;

  g.add(base, pillar, core, ring);
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.castShadow = true;
  });
  return g;
}

export function buildVehicleMesh(
  variant: "taxi" | "police" | "bus" | "truck",
  policeLights: { red: THREE.Mesh; blue: THREE.Mesh }[]
): THREE.Group {
  const g = new THREE.Group();
  const glassMat = makeMetalMaterial(0x1e293b, 0.1, 0.85);
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.9 });

  if (variant === "bus") {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 2.6, 8.2),
      makeMetalMaterial(0x2563eb, 0.4, 0.45)
    );
    body.position.y = 1.65;
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(2.44, 0.4, 8.22),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    stripe.position.y = 1.3;
    g.add(body, stripe);
  } else if (variant === "truck") {
    const cab = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.1, 2.2),
      makeMetalMaterial(0xdc2626, 0.5, 0.35)
    );
    cab.position.set(0, 1.35, 2.2);
    const cargo = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 2.4, 4.8),
      makeMetalMaterial(0xe2e8f0, 0.35, 0.5)
    );
    cargo.position.set(0, 1.5, -1.4);
    g.add(cab, cargo);
  } else {
    const isPolice = variant === "police";
    const bodyColor = isPolice ? 0x0f172a : 0xfacc15;
    const bodyMat = makeMetalMaterial(bodyColor, 0.38, 0.28);
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.72, 4.2), bodyMat);
    chassis.position.y = 0.65;
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.68, 0.6, 2.1),
      isPolice ? makeMetalMaterial(0xf8fafc, 0.4, 0.3) : bodyMat
    );
    cabin.position.set(0, 1.25, -0.15);
    const wind = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.45, 2.15), glassMat);
    wind.position.set(0, 1.25, -0.15);
    g.add(chassis, cabin, wind);

    if (isPolice) {
      const red = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.16, 0.25),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      red.position.set(-0.28, 1.62, -0.15);
      const blue = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.16, 0.25),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      blue.position.set(0.28, 1.62, -0.15);
      g.add(red, blue);
      policeLights.push({ red, blue });
    } else {
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.22, 0.3),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      sign.position.set(0, 1.65, -0.15);
      g.add(sign);
    }
  }

  for (const wx of [-0.95, 0.95]) {
    for (const wz of [-1.45, 1.45]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 12), tireMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.36, wz);
      g.add(wheel);
    }
  }

  return g;
}

export { getStoneNormal, getWoodNormal, getMetalNormal };
