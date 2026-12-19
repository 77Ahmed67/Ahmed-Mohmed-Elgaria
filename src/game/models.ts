import * as THREE from "three";
import {
  getMetalNormal,
  getPantherMaskTexture,
  getShieldTexture,
  getSpidermanMaskTexture,
  getSpidermanNormal,
  getSpidermanTexture,
  getStoneNormal,
  getSuitTexture,
  getWoodNormal,
  makeClothMaterial,
  makeHairMaterial,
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
  weaponProp?: THREE.Group;
  thrusterFlames?: THREE.Mesh[];
  laserSight?: THREE.Mesh;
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
  radialSegments = 22
): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(hipR * 0.94, height * 0.04),
    new THREE.Vector2(hipR, height * 0.14),
    new THREE.Vector2(waistR, height * 0.36),
    new THREE.Vector2((waistR + shoulderR) * 0.54, height * 0.58),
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

// Anatomical Lathe limb (organic bicep/forearm/thigh/calf taper)
function createContouredLimbGeometry(
  topR: number,
  bellyR: number,
  botR: number,
  height: number,
  bellyAt = 0.45,
  radialSegments = 14
): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.005, -height * 0.5),
    new THREE.Vector2(botR, -height * 0.46),
    new THREE.Vector2((botR + bellyR) * 0.52, -height * 0.18),
    new THREE.Vector2(bellyR, height * (bellyAt - 0.5)),
    new THREE.Vector2((topR + bellyR) * 0.54, height * 0.25),
    new THREE.Vector2(topR, height * 0.46),
    new THREE.Vector2(0.005, height * 0.5),
  ];
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  geo.computeVertexNormals();
  return geo;
}

// Shoulder-hinged cape geometry: y=0 at shoulder clasps, hanging down to y=-height,
// flared downward and pre-curved toward -Z so rotating around X never clips the torso.
function createAnchoredCapeGeometry(
  width: number,
  height: number,
  segX = 8,
  segY = 12
): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  geo.translate(0, -height / 2, 0);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const v = THREE.MathUtils.clamp(-y / height, 0, 1); // 0 = shoulder top, 1 = bottom hem
    const widthScale = THREE.MathUtils.lerp(0.62, 1.08, Math.pow(v, 0.72));
    // Gentle backward curve (-Z) plus subtle concave shoulder wrap so edges never poke chest
    const edgeLift = Math.pow(Math.abs(x) / Math.max(0.01, width * 0.5), 2) * 0.04;
    const zOffset = -0.02 - 0.08 * Math.pow(v, 1.1) - edgeLift;
    pos.setXYZ(i, x * widthScale, y, zOffset);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.userData.capeBasePos = new Float32Array(pos.array);
  geo.userData.capeHeight = height;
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
    maskMap?: THREE.Texture;
    hairColor?: number;
    hairStyle?: "short" | "swept" | "long" | "wild";
    hasBeard?: boolean;
    beardColor?: number;
    hideEyes?: boolean;
    scale?: number;
  } = {}
) {
  const s = opts.scale ?? 1;
  const headMat = opts.hasMask
    ? makeClothMaterial(opts.maskColor ?? skinColor, false, true, opts.maskMap)
    : makeSkinMaterial(skinColor);

  // Anatomical Neck with subtle collar taper
  const neck = new THREE.Mesh(
    createContouredLimbGeometry(0.088 * s, 0.094 * s, 0.108 * s, 0.16 * s, 0.5, 14),
    headMat
  );
  neck.position.y = -0.14 * s;
  headGroup.add(neck);

  // Cranium + sculpted cheekbones & rounded jaw
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.238 * s, 22, 16), headMat);
  cranium.position.y = 0.065 * s;
  cranium.scale.set(0.94, 1.06, 1.02);
  headGroup.add(cranium);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.175 * s, 16, 12), headMat);
  jaw.position.set(0, -0.065 * s, 0.055 * s);
  jaw.scale.set(0.92, 0.85, 1.05);
  headGroup.add(jaw);

  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.075 * s, 12, 8), headMat);
  chin.position.set(0, -0.14 * s, 0.145 * s);
  chin.scale.set(1.15, 0.72, 0.85);
  headGroup.add(chin);

  if (!opts.hasMask) {
    // Sculpted nose bridge + tip + nostrils
    const noseBridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.018 * s, 0.065 * s, 6, 8), headMat);
    noseBridge.rotation.x = -0.24;
    noseBridge.position.set(0, 0.032 * s, 0.232 * s);
    const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.025 * s, 10, 8), headMat);
    noseTip.position.set(0, -0.002 * s, 0.248 * s);
    headGroup.add(noseBridge, noseTip);

    // Sculpted cheek & brow contour
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.022 * s, 0.18 * s, 6, 8), headMat);
    brow.rotation.z = Math.PI / 2;
    brow.position.set(0, 0.108 * s, 0.214 * s);
    headGroup.add(brow);

    // Lips contour
    const lipMat = makeSkinMaterial(new THREE.Color(skinColor).lerp(new THREE.Color(0x9f1239), 0.24).getHex());
    const lips = new THREE.Mesh(new THREE.CapsuleGeometry(0.015 * s, 0.065 * s, 6, 8), lipMat);
    lips.rotation.z = Math.PI / 2;
    lips.position.set(0, -0.062 * s, 0.224 * s);
    headGroup.add(lips);

    // Detailed Ears
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.044 * s, 10, 8), headMat);
      ear.scale.set(0.5, 1.25, 0.8);
      ear.position.set(side * 0.225 * s, 0.035 * s, 0.01 * s);
      headGroup.add(ear);
    }

    // Photorealistic Multi-Part Spherical Eyes (skipped when custom cowl lenses cover the sockets)
    if (!opts.hideEyes) {
      const scleraMat = new THREE.MeshPhysicalMaterial({
        color: 0xf8fafc,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      });
      const irisMat = new THREE.MeshPhysicalMaterial({
        color: eyeColor,
        roughness: 0.22,
        clearcoat: 0.9,
        emissive: eyeColor,
        emissiveIntensity: 0.12,
      });
      const pupilMat = new THREE.MeshBasicMaterial({ color: 0x050508 });
      const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const browHairMat = makeHairMaterial(opts.hairColor ?? 0x1e293b);

      for (const side of [-1, 1]) {
        const ex = side * 0.078 * s;
        const ey = 0.064 * s;
        const ez = 0.205 * s;

        const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.032 * s, 14, 10), scleraMat);
        eyeball.scale.set(1.08, 0.82, 0.88);
        eyeball.position.set(ex, ey, ez);

        const iris = new THREE.Mesh(new THREE.SphereGeometry(0.018 * s, 12, 8), irisMat);
        iris.scale.set(1, 1, 0.5);
        iris.position.set(ex, ey, ez + 0.023 * s);

        const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0095 * s, 8, 6), pupilMat);
        pupil.scale.set(1, 1, 0.5);
        pupil.position.set(ex, ey, ez + 0.029 * s);

        const glint = new THREE.Mesh(new THREE.SphereGeometry(0.004 * s, 6, 6), glintMat);
        glint.position.set(ex + 0.006 * s, ey + 0.006 * s, ez + 0.032 * s);

        const eyelid = new THREE.Mesh(
          new THREE.SphereGeometry(0.034 * s, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.48),
          headMat
        );
        eyelid.scale.set(1.12, 0.86, 0.94);
        eyelid.position.set(ex, ey + 0.004 * s, ez);

        const eyebrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.008 * s, 0.056 * s, 4, 6), browHairMat);
        eyebrow.rotation.z = Math.PI / 2 - side * 0.1;
        eyebrow.position.set(ex, ey + 0.044 * s, ez + 0.018 * s);

        headGroup.add(eyeball, iris, pupil, glint, eyelid, eyebrow);
      }
    }
  }

  if (opts.hairColor !== undefined) {
    const hairMat = makeHairMaterial(opts.hairColor);
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.252 * s, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    crown.position.y = 0.075 * s;
    crown.scale.set(0.96, 1.05, 1.05);
    headGroup.add(crown);

    if (opts.hairStyle === "swept") {
      for (let i = -2; i <= 2; i++) {
        const strand = new THREE.Mesh(new THREE.CapsuleGeometry(0.044 * s, 0.14 * s, 6, 8), hairMat);
        strand.position.set(i * 0.045 * s, 0.255 * s, 0.03 * s - Math.abs(i) * 0.015 * s);
        strand.rotation.x = -0.35;
        strand.rotation.z = -i * 0.08;
        headGroup.add(strand);
      }
    } else if (opts.hairStyle === "long") {
      for (let i = -2; i <= 2; i++) {
        const backStrand = new THREE.Mesh(new THREE.CapsuleGeometry(0.068 * s, 0.38 * s, 6, 10), hairMat);
        backStrand.position.set(i * 0.072 * s, -0.04 * s, -0.175 * s + Math.abs(i) * 0.02 * s);
        backStrand.rotation.x = 0.14;
        headGroup.add(backStrand);
      }
      for (const side of [-1, 1]) {
        const sideLock = new THREE.Mesh(new THREE.CapsuleGeometry(0.056 * s, 0.34 * s, 6, 8), hairMat);
        sideLock.position.set(side * 0.205 * s, -0.04 * s, 0.02 * s);
        headGroup.add(sideLock);
      }
    } else if (opts.hairStyle === "wild") {
      for (let i = -2; i <= 2; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.068 * s, 0.18 * s, 8), hairMat);
        spike.position.set(i * 0.065 * s, 0.28 * s, (i % 2) * 0.05 * s);
        spike.rotation.z = -i * 0.18;
        headGroup.add(spike);
      }
    }
  }

  if (opts.hasBeard) {
    const beardMat = makeHairMaterial(opts.beardColor ?? 0x92400e);
    const goatee = new THREE.Mesh(new THREE.SphereGeometry(0.18 * s, 14, 10), beardMat);
    goatee.scale.set(0.92, 0.85, 1.05);
    goatee.position.set(0, -0.08 * s, 0.062 * s);
    const stache = new THREE.Mesh(new THREE.CapsuleGeometry(0.018 * s, 0.11 * s, 6, 8), beardMat);
    stache.rotation.z = Math.PI / 2;
    stache.position.set(0, -0.03 * s, 0.228 * s);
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
    shoulder.position.set(side * 0.41 * scale, 0.64 * scale, 0);

    // Sculpted deltoid cap
    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.122 * scale, 14, 12), upperMat);
    deltoid.scale.set(1.04, 1.16, 1.02);
    shoulder.add(deltoid);

    const upper = new THREE.Mesh(
      createContouredLimbGeometry(0.102 * scale, 0.112 * scale, 0.082 * scale, upperLen * 0.58 * scale, 0.52, 14),
      upperMat
    );
    upper.position.y = -upperLen * 0.28 * scale;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -upperLen * 0.56 * scale;

    // Articulated elbow joint sphere
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.084 * scale, 12, 10), forearmMat);
    elbow.add(joint);

    const fore = new THREE.Mesh(
      createContouredLimbGeometry(0.092 * scale, 0.096 * scale, 0.064 * scale, foreLen * scale, 0.64, 14),
      forearmMat
    );
    fore.position.y = -foreLen * 0.48 * scale;

    // Sculpted rounded hand + finger fist cluster + articulated thumb
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.068 * scale, 12, 10), handMat);
    palm.scale.set(0.88, 1.12, 1.04);
    palm.position.y = -foreLen * 0.96 * scale;

    const fingers = new THREE.Mesh(new THREE.CapsuleGeometry(0.044 * scale, 0.055 * scale, 6, 8), handMat);
    fingers.rotation.z = Math.PI / 2;
    fingers.position.set(0, -foreLen * 1.04 * scale, 0.032 * scale);

    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.025 * scale, 0.055 * scale, 6, 8), handMat);
    thumb.rotation.x = 0.45;
    thumb.position.set(-side * 0.056 * scale, -foreLen * 0.96 * scale, 0.048 * scale);

    elbow.add(fore, palm, fingers, thumb);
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

    const hipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.122 * scale, 12, 10), thighMat);
    hip.add(hipJoint);

    const thigh = new THREE.Mesh(
      createContouredLimbGeometry(0.132 * scale, 0.14 * scale, 0.098 * scale, 0.45 * scale, 0.56, 14),
      thighMat
    );
    thigh.position.y = -0.22 * scale;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.44 * scale;

    // Armored kneecap guard
    const kneeGuard = new THREE.Mesh(new THREE.SphereGeometry(0.104 * scale, 12, 10), bootMat);
    kneeGuard.scale.set(0.96, 1.05, 1.12);
    kneeGuard.position.z = 0.02 * scale;
    knee.add(kneeGuard);

    const shin = new THREE.Mesh(
      createContouredLimbGeometry(0.102 * scale, 0.112 * scale, 0.078 * scale, 0.37 * scale, 0.6, 14),
      bootMat
    );
    shin.position.y = -0.18 * scale;

    const bootTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.112 * scale, 0.105 * scale, 0.08 * scale, 14),
      bootMat
    );
    bootTop.position.y = -0.12 * scale;

    // Contoured rounded boot arch + rounded toe cap + treaded sole
    const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.088 * scale, 0.16 * scale, 8, 12), bootMat);
    foot.rotation.x = Math.PI / 2;
    foot.scale.set(1.06, 1.0, 0.68);
    foot.position.set(0, -0.382 * scale, 0.075 * scale);

    const heel = new THREE.Mesh(new THREE.SphereGeometry(0.09 * scale, 10, 8), bootMat);
    heel.scale.set(0.98, 0.72, 1.05);
    heel.position.set(0, -0.385 * scale, -0.04 * scale);

    const sole = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.095 * scale, 0.18 * scale, 6, 10),
      new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.92 })
    );
    sole.rotation.x = Math.PI / 2;
    sole.scale.set(1.08, 1.0, 0.34);
    sole.position.set(0, -0.436 * scale, 0.07 * scale);

    knee.add(shin, bootTop, foot, heel, sole);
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
  let thrusterFlames: THREE.Mesh[] | undefined;
  let accentHex = 0xef4444;
  let arms: ReturnType<typeof buildArms>;
  let legs: ReturnType<typeof buildLegs>;

  if (heroId === "spiderman") {
    accentHex = 0xef4444;
    const suitMat = new THREE.MeshPhysicalMaterial({
      map: getSpidermanTexture(),
      normalMap: getSpidermanNormal(),
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.42,
      metalness: 0.14,
      sheen: 0.38,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color(0xfca5a5),
      clearcoat: 0.28,
      clearcoatRoughness: 0.35,
    });
    const blueMat = makeClothMaterial(0x172554, false, true);
    const redMat = makeClothMaterial(0xb91c1c, false, true);
    const webShMat = makeMetalMaterial(0xe2e8f0, 0.92, 0.2);

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.32, 0.22, 0.25, 0.72), suitMat);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.245, 0.065, 18), redMat);
    belt.scale.set(1.06, 1, 0.8);
    belt.position.y = 0.09;
    torsoGroup.add(chest, belt);

    addHeadFeatures(headGroup, 0xb91c1c, 0xffffff, {
      hasMask: true,
      maskColor: 0xb91c1c,
      maskMap: getSpidermanMaskTexture(),
    });
    const eyeTrim = makeMetalMaterial(0x09090b, 0.65, 0.24);
    const eyeWhite = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.16,
      clearcoat: 1.0,
      emissive: 0xe2e8f0,
      emissiveIntensity: 0.22,
    });
    for (const side of [-1, 1]) {
      const frame = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), eyeTrim);
      frame.scale.set(1.22, 0.66, 0.36);
      frame.position.set(side * 0.088, 0.076, 0.214);
      frame.rotation.z = side * 0.3;
      frame.rotation.y = side * 0.25;
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.054, 14, 10), eyeWhite);
      lens.scale.set(1.16, 0.56, 0.38);
      lens.position.set(side * 0.088, 0.076, 0.224);
      lens.rotation.z = side * 0.3;
      lens.rotation.y = side * 0.25;
      headGroup.add(frame, lens);
    }

    arms = buildArms(torsoGroup, suitMat, redMat, redMat, 0.56, 0.39);
    for (const elbow of [arms.leftElbow, arms.rightElbow]) {
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.086, 0.11, 14), webShMat);
      cuff.position.y = -0.25;
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.1, 10), webShMat);
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.set(0, -0.27, 0.088);
      elbow.add(cuff, nozzle);
    }

    // Retractable underarm Web-Wings for Spider-Man aerial glide & flight
    const webWingMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      emissive: 0xe2e8f0,
      emissiveIntensity: 0.15,
      roughness: 0.45,
      metalness: 0.08,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const webStrutMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const makeWebWing = (side: number) => {
      const w = new THREE.Group();
      w.position.set(side * 0.24, 0.56, -0.05);
      w.userData.isWebWing = true;
      w.userData.noShadow = true;

      const shape = new THREE.Shape();
      shape.moveTo(0, 0.08);
      shape.lineTo(side * 0.72, 0.04);
      shape.quadraticCurveTo(side * 0.56, -0.24, side * 0.32, -0.42);
      shape.quadraticCurveTo(side * 0.12, -0.48, 0, -0.52);
      shape.closePath();

      const membrane = new THREE.Mesh(new THREE.ShapeGeometry(shape, 8), webWingMat);
      membrane.rotation.x = -0.14;
      membrane.userData.noShadow = true;
      w.add(membrane);

      const ribDefs = [
        { angle: 0.02, len: 0.64 },
        { angle: -0.35, len: 0.56 },
        { angle: -0.72, len: 0.48 },
        { angle: -1.08, len: 0.42 },
      ];
      for (const { angle: ribAngle, len } of ribDefs) {
        const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, len, 6), webStrutMat);
        rib.rotation.z = side * (Math.PI / 2 + ribAngle);
        const half = len * 0.48;
        rib.position.set(
          side * half * Math.cos(ribAngle),
          half * Math.sin(ribAngle) - 0.01,
          0.004
        );
        rib.userData.noShadow = true;
        w.add(rib);
      }

      w.visible = false;
      torsoGroup.add(w);
      return w;
    };
    wings = [makeWebWing(-1), makeWebWing(1)];

    legs = buildLegs(bodyPivot, blueMat, redMat);
  } else if (heroId === "superman") {
    accentHex = 0x2563eb;
    const blueMat = makeClothMaterial(0x1d4ed8, false, true);
    const redMat = makeClothMaterial(0xdc2626, true, true);
    const goldMat = makeMetalMaterial(0xfacc15, 0.92, 0.2);

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.37, 0.26, 0.28, 0.74), blueMat);
    const crestGeo = new THREE.ExtrudeGeometry(createPentagonShieldShape(0.155), {
      depth: 0.028,
      bevelEnabled: true,
      bevelSize: 0.014,
      bevelThickness: 0.014,
    });
    crestGeo.center();
    const crestBg = new THREE.Mesh(crestGeo, goldMat);
    crestBg.position.set(0, 0.48, 0.275);
    const crestTrimGeo = new THREE.ExtrudeGeometry(createPentagonShieldShape(0.168), {
      depth: 0.018,
      bevelEnabled: false,
    });
    crestTrimGeo.center();
    const crestBorder = new THREE.Mesh(crestTrimGeo, redMat);
    crestBorder.position.set(0, 0.48, 0.264);
    // Stylized 3-bar crimson 'S' emblem inside crest
    const sTop = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.11, 5, 8), redMat);
    sTop.rotation.z = Math.PI / 2 - 0.12;
    sTop.position.set(0, 0.535, 0.296);
    const sMid = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.095, 5, 8), redMat);
    sMid.rotation.z = -0.78;
    sMid.position.set(0, 0.48, 0.296);
    const sBot = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.085, 5, 8), redMat);
    sBot.rotation.z = Math.PI / 2 + 0.12;
    sBot.position.set(0, 0.425, 0.296);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 18), goldMat);
    belt.scale.set(1.06, 1, 0.8);
    belt.position.y = 0.09;
    const buckle = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.06, 6), goldMat);
    buckle.rotation.x = Math.PI / 2;
    buckle.position.set(0, 0.09, 0.232);
    const trunks = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.27, 0.16, 18), redMat);
    trunks.scale.set(1.06, 1, 0.8);
    trunks.position.y = -0.02;
    torsoGroup.add(chest, crestBorder, crestBg, sTop, sMid, sBot, belt, buckle, trunks);

    cape = new THREE.Mesh(createAnchoredCapeGeometry(0.94, 1.48, 8, 12), redMat);
    cape.position.set(0, 0.7, -0.25);
    cape.rotation.x = 0.14;
    torsoGroup.add(cape);
    for (const side of [-1, 1]) {
      const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), goldMat);
      clasp.position.set(side * 0.25, 0.68, -0.14);
      torsoGroup.add(clasp);
    }

    addHeadFeatures(headGroup, 0xd9aa88, 0x38bdf8, { hairColor: 0x0f172a, hairStyle: "swept" });
    const curl = new THREE.Mesh(
      new THREE.TorusGeometry(0.042, 0.016, 6, 12, Math.PI * 1.35),
      makeHairMaterial(0x0f172a)
    );
    curl.position.set(0.02, 0.21, 0.23);
    headGroup.add(curl);

    arms = buildArms(torsoGroup, blueMat, blueMat, makeSkinMaterial(0xd9aa88), 0.58, 0.44);
    legs = buildLegs(bodyPivot, blueMat, redMat);
  } else if (heroId === "batman") {
    accentHex = 0xfacc15;
    const darkArmor = makeMetalMaterial(0x18181b, 0.72, 0.32);
    const greySuit = makeClothMaterial(0x27272a, false, true);
    const capeMat = makeClothMaterial(0x09090b, true, true);
    const goldMat = makeMetalMaterial(0xeab308, 0.94, 0.2);

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.36, 0.26, 0.28, 0.74), greySuit);
    for (const side of [-1, 1]) {
      const pec = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10), darkArmor);
      pec.scale.set(1.05, 0.85, 0.48);
      pec.position.set(side * 0.125, 0.5, 0.22);
      pec.rotation.y = side * 0.18;
      torsoGroup.add(pec);
    }
    const batWing = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.22, 6, 8), goldMat);
    batWing.rotation.z = Math.PI / 2;
    batWing.position.set(0, 0.5, 0.278);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.11, 18), goldMat);
    belt.scale.set(1.06, 1, 0.8);
    belt.position.y = 0.09;
    torsoGroup.add(chest, batWing, belt);

    for (const px of [-0.22, -0.1, 0.1, 0.22]) {
      const pouch = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.06, 6, 8), goldMat);
      pouch.position.set(px, 0.09, 0.235);
      torsoGroup.add(pouch);
    }

    cape = new THREE.Mesh(createAnchoredCapeGeometry(1.0, 1.5, 8, 12), capeMat);
    cape.position.set(0, 0.7, -0.25);
    cape.rotation.x = 0.14;
    torsoGroup.add(cape);

    const makeWing = (side: number) => {
      const w = new THREE.Group();
      w.position.set(side * 0.24, 0.48, -0.24);
      w.userData.isBatWing = true;
      w.visible = false;
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.82), capeMat);
      panel.position.set(side * 0.48, -0.18, -0.05);
      panel.rotation.z = side * 0.28;
      panel.userData.noShadow = true;
      w.add(panel);
      torsoGroup.add(w);
      return w;
    };
    wings = [makeWing(-1), makeWing(1)];

    addHeadFeatures(headGroup, 0xd8a888, 0xf8fafc, { hideEyes: true });
    // Full sculpted Batman cowl wrapping cranium, temples, nose bridge & jaw frame
    const cowl = new THREE.Mesh(
      new THREE.SphereGeometry(0.258, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.64),
      darkArmor
    );
    cowl.position.y = 0.072;
    cowl.scale.set(0.97, 1.08, 1.05);
    const cowlBack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.21, 0.24, 16, 1, false, Math.PI * 0.55, Math.PI * 0.9),
      darkArmor
    );
    cowlBack.position.set(0, -0.02, -0.02);
    const noseGuard = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.09, 6, 8), darkArmor);
    noseGuard.rotation.x = -0.24;
    noseGuard.position.set(0, 0.036, 0.238);
    headGroup.add(cowl, cowlBack, noseGuard);
    for (const side of [-1, 1]) {
      const cheekGuard = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.12, 6, 8), darkArmor);
      cheekGuard.rotation.x = 0.25;
      cheekGuard.position.set(side * 0.16, -0.02, 0.12);
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.046, 0.27, 8), darkArmor);
      ear.position.set(side * 0.155, 0.34, -0.025);
      ear.rotation.z = -side * 0.07;
      const eyeTrim = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), darkArmor);
      eyeTrim.scale.set(1.25, 0.5, 0.35);
      eyeTrim.position.set(side * 0.082, 0.074, 0.226);
      eyeTrim.rotation.z = side * 0.24;
      const eyeSlit = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc })
      );
      eyeSlit.scale.set(1.18, 0.4, 0.36);
      eyeSlit.position.set(side * 0.082, 0.074, 0.234);
      eyeSlit.rotation.z = side * 0.24;
      headGroup.add(cheekGuard, ear, eyeTrim, eyeSlit);
    }

    arms = buildArms(torsoGroup, greySuit, darkArmor, darkArmor, 0.56, 0.42);
    for (const elbow of [arms.leftElbow, arms.rightElbow]) {
      for (let f = 0; f < 3; f++) {
        const fin = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 4), darkArmor);
        fin.rotation.x = -Math.PI / 2;
        fin.position.set(0, -0.12 - f * 0.09, -0.11);
        elbow.add(fin);
      }
    }
    legs = buildLegs(bodyPivot, greySuit, darkArmor);
  } else if (heroId === "ironman") {
    accentHex = 0x38bdf8;
    const redMetal = makeMetalMaterial(0xb91c1c, 0.94, 0.18, 0, 0, getSuitTexture("ironman"));
    const goldMetal = makeMetalMaterial(0xfbbf24, 0.95, 0.18);
    const arcMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.37, 0.25, 0.28, 0.75), redMetal);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.045, 10, 22), goldMetal);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.71;
    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), redMetal);
      pauldron.scale.set(1.25, 0.75, 1.05);
      pauldron.position.set(side * 0.36, 0.65, 0);
      torsoGroup.add(pauldron);
    }
    const abPlates = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.26, 0.22, 16), goldMetal);
    abPlates.scale.set(1.06, 1, 0.8);
    abPlates.position.y = 0.24;
    const arcRing = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.025, 10, 20), goldMetal);
    arcRing.position.set(0, 0.48, 0.278);
    const arcCore = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.08, 6), arcMat);
    arcCore.rotation.x = Math.PI / 2;
    arcCore.position.set(0, 0.48, 0.27);
    torsoGroup.add(chest, collar, abPlates, arcRing, arcCore);

    // Dorsal flight thrusters
    for (const side of [-1, 1]) {
      const thruster = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.26, 12), goldMetal);
      thruster.position.set(side * 0.15, 0.5, -0.24);
      thruster.rotation.x = 0.25;
      const jet = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), arcMat);
      jet.position.set(side * 0.15, 0.36, -0.28);
      torsoGroup.add(thruster, jet);
    }

    // Sculpted contoured Iron Man helmet + curved faceplate + glowing slits
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.252, 22, 16), redMetal);
    helmet.position.y = 0.07;
    helmet.scale.set(0.94, 1.08, 1.04);
    const faceplate = new THREE.Mesh(new THREE.SphereGeometry(0.215, 18, 14), goldMetal);
    faceplate.scale.set(0.74, 0.98, 0.52);
    faceplate.position.set(0, 0.05, 0.155);
    const chinPlate = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), goldMetal);
    chinPlate.scale.set(1.02, 0.72, 0.8);
    chinPlate.position.set(0, -0.115, 0.17);
    const eyeL = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.062, 6, 8), arcMat);
    eyeL.rotation.z = Math.PI / 2 - 0.16;
    eyeL.position.set(-0.078, 0.09, 0.245);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.078;
    eyeR.rotation.z = Math.PI / 2 + 0.16;
    headGroup.add(helmet, faceplate, chinPlate, eyeL, eyeR);

    const flapMat = makeMetalMaterial(0xdc2626, 0.94, 0.2);
    const makeFlap = (side: number) => {
      const f = new THREE.Group();
      f.position.set(side * 0.18, 0.48, -0.26);
      const blade = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.34, 6, 8), flapMat);
      blade.rotation.z = Math.PI / 2 + side * 0.35;
      blade.scale.set(1, 1, 0.35);
      blade.position.set(side * 0.23, 0, -0.08);
      f.add(blade);
      torsoGroup.add(f);
      return f;
    };
    wings = [makeFlap(-1), makeFlap(1)];

    arms = buildArms(torsoGroup, redMetal, goldMetal, redMetal, 0.56, 0.44);
    for (const elbow of [arms.leftElbow, arms.rightElbow]) {
      const palm = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), arcMat);
      palm.position.set(0, -0.37, 0.068);
      elbow.add(palm);
    }
    legs = buildLegs(bodyPivot, redMetal, goldMetal);

    // Dynamic boot repulsor ion flames for flight (positioned cleanly beneath sole)
    const bootFlameMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const bootFlameL = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.38, 8), bootFlameMat);
    bootFlameL.rotation.x = Math.PI;
    bootFlameL.position.set(0, -0.62, 0);
    bootFlameL.visible = false;
    bootFlameL.userData.noShadow = true;
    legs.leftKnee.add(bootFlameL);

    const bootFlameR = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.38, 8), bootFlameMat);
    bootFlameR.rotation.x = Math.PI;
    bootFlameR.position.set(0, -0.62, 0);
    bootFlameR.visible = false;
    bootFlameR.userData.noShadow = true;
    legs.rightKnee.add(bootFlameR);

    thrusterFlames = [bootFlameL, bootFlameR];
  } else if (heroId === "cap") {
    accentHex = 0x3b82f6;
    const navyMat = makeClothMaterial(0x1e3a8a, false, true, getSuitTexture("cap"));
    const silverMat = makeMetalMaterial(0xcbd5e1, 0.9, 0.2);
    const leatherMat = makeClothMaterial(0x78350f, false, true);
    const redMat = makeClothMaterial(0xb91c1c, false, true);

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.35, 0.25, 0.27, 0.74), navyMat);
    const starGeo = new THREE.ExtrudeGeometry(createStarShape(0.115, 0.05, 5), {
      depth: 0.025,
      bevelEnabled: true,
      bevelSize: 0.01,
      bevelThickness: 0.01,
    });
    starGeo.center();
    const star = new THREE.Mesh(starGeo, silverMat);
    star.position.set(0, 0.49, 0.265);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.11, 18), leatherMat);
    belt.scale.set(1.06, 1, 0.8);
    belt.position.y = 0.09;
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.265, 0.16, 16), redMat);
    stripe.scale.set(1.06, 1, 0.8);
    stripe.position.y = 0.24;
    torsoGroup.add(chest, star, belt, stripe);

    addHeadFeatures(headGroup, 0xd8a888, 0x38bdf8);
    const helm = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
      makeClothMaterial(0x1e3a8a, false, true)
    );
    helm.position.y = 0.07;
    const aLogo = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.095, 4), silverMat);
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
    const armorMat = makeMetalMaterial(0x1f2937, 0.88, 0.24, 0, 0, getSuitTexture("thor"));
    const silverMat = makeMetalMaterial(0xe2e8f0, 0.96, 0.18);
    const redCape = makeClothMaterial(0x991b1b, true, true);

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.39, 0.27, 0.29, 0.76), armorMat);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.11, 18), makeClothMaterial(0x451a03, false, true));
    belt.scale.set(1.06, 1, 0.8);
    belt.position.y = 0.09;
    const buckle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 6), silverMat);
    buckle.rotation.x = Math.PI / 2;
    buckle.position.set(0, 0.09, 0.235);
    torsoGroup.add(chest, belt, buckle);
    for (const sx of [-0.14, 0.14]) {
      const clasp = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.05, 14), silverMat);
      clasp.rotation.x = Math.PI / 2;
      clasp.position.set(sx * 1.9, 0.67, -0.14);
      torsoGroup.add(clasp);
      for (const sy of [0.3, 0.52]) {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.074, 0.05, 16), silverMat);
        disc.rotation.x = Math.PI / 2;
        disc.position.set(sx, sy, 0.275);
        torsoGroup.add(disc);
      }
    }
    cape = new THREE.Mesh(createAnchoredCapeGeometry(0.9, 1.46, 8, 12), redCape);
    cape.position.set(0, 0.71, -0.26);
    cape.rotation.x = 0.14;
    torsoGroup.add(cape);

    addHeadFeatures(headGroup, 0xd9aa88, 0x38bdf8, {
      hairColor: 0xfbbf24,
      hairStyle: "long",
      hasBeard: true,
      beardColor: 0xd97706,
    });

    arms = buildArms(torsoGroup, armorMat, silverMat, armorMat, 0.58, 0.44);
    hammerProp = new THREE.Group();
    const leatherMat = makeClothMaterial(0x78350f, false, true);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 0.66, 12), leatherMat);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(0, -0.35, 0.24);
    const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.046, 0.06, 12), silverMat);
    pommel.rotation.x = Math.PI / 2;
    pommel.position.set(0, -0.35, -0.09);
    const wristLoop = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.014, 6, 14), leatherMat);
    wristLoop.position.set(0, -0.35, -0.15);
    const hammerHead = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.3, 0.52), silverMat);
    hammerHead.position.set(0, -0.35, 0.54);
    const trimBand = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.32, 0.12),
      makeMetalMaterial(0x38bdf8, 0.9, 0.18, 0x38bdf8, 0.6)
    );
    trimBand.position.set(0, -0.35, 0.54);
    const glowRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.024, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78 })
    );
    glowRing.position.set(0, -0.35, 0.54);
    hammerProp.add(handle, pommel, wristLoop, hammerHead, trimBand, glowRing);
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
    // Heavy contoured brow ridge
    const hulkBrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.036 * s, 0.22 * s, 6, 8), grooveSkinMat);
    hulkBrow.rotation.z = Math.PI / 2;
    hulkBrow.position.set(0, 0.125 * s, 0.225 * s);
    headGroup.add(hulkBrow);

    // Extra-wide muscular arms with bulging deltoids, biceps, triceps, forearms & sculpted rounded fists
    const makeHulkArm = (side: number) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.52 * s, 0.65 * s, 0);

      const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.195 * s, 14, 12), skinMat);
      deltoid.scale.set(1.1, 1.15, 1.08);
      shoulder.add(deltoid);

      const upperCore = new THREE.Mesh(
        createContouredLimbGeometry(0.148 * s, 0.158 * s, 0.124 * s, 0.38 * s, 0.52, 12),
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
        createContouredLimbGeometry(0.138 * s, 0.146 * s, 0.1 * s, 0.44 * s, 0.62, 12),
        skinMat
      );
      forearm.position.y = -0.22 * s;
      const forearmBulge = new THREE.Mesh(new THREE.SphereGeometry(0.122 * s, 10, 8), skinMat);
      forearmBulge.scale.set(1.0, 1.5, 1.05);
      forearmBulge.position.set(side * 0.02 * s, -0.16 * s, 0.03 * s);

      const fist = new THREE.Mesh(new THREE.SphereGeometry(0.118 * s, 12, 10), skinMat);
      fist.scale.set(0.94, 1.05, 1.08);
      fist.position.y = -0.48 * s;
      const knuckles = new THREE.Mesh(new THREE.CapsuleGeometry(0.058 * s, 0.09 * s, 6, 8), grooveSkinMat);
      knuckles.rotation.z = Math.PI / 2;
      knuckles.position.set(0, -0.525 * s, 0.068 * s);
      const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.036 * s, 0.078 * s, 6, 8), skinMat);
      thumb.rotation.x = 0.48;
      thumb.position.set(-side * 0.095 * s, -0.47 * s, 0.062 * s);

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

    // Massive muscular legs with ripped shorts thighs, quad sweeps, calves & sculpted bare feet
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
        createContouredLimbGeometry(0.138 * s, 0.144 * s, 0.106 * s, 0.38 * s, 0.58, 12),
        skinMat
      );
      shin.position.y = -0.19 * s;
      const calf = new THREE.Mesh(new THREE.SphereGeometry(0.125 * s, 10, 8), grooveSkinMat);
      calf.scale.set(0.95, 1.45, 1.05);
      calf.position.set(0, -0.17 * s, -0.055 * s);
      const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.115 * s, 0.19 * s, 8, 12), skinMat);
      foot.rotation.x = Math.PI / 2;
      foot.scale.set(1.12, 1.0, 0.58);
      foot.position.set(0, -0.375 * s, 0.08 * s);
      const heel = new THREE.Mesh(new THREE.SphereGeometry(0.115 * s, 10, 8), grooveSkinMat);
      heel.scale.set(1.0, 0.65, 1.0);
      heel.position.set(0, -0.375 * s, -0.045 * s);

      knee.add(kneeCap, shin, calf, foot, heel);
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
    const vibMat = makeMetalMaterial(0x111827, 0.84, 0.24, 0, 0, getSuitTexture("panther"));
    const purpleMat = new THREE.MeshBasicMaterial({ color: 0xa855f7 });
    const clawMat = makeMetalMaterial(0xe2e8f0, 0.98, 0.18);

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.34, 0.24, 0.26, 0.72), vibMat);
    const necklace = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 10, 22), clawMat);
    necklace.rotation.x = Math.PI / 2.2;
    necklace.position.set(0, 0.62, 0.05);
    const coreLine = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.34, 6, 8), purpleMat);
    coreLine.position.set(0, 0.42, 0.235);
    torsoGroup.add(chest, necklace, coreLine);

    addHeadFeatures(headGroup, 0x111827, 0xf8fafc, {
      hasMask: true,
      maskColor: 0x111827,
      maskMap: getPantherMaskTexture(),
    });
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.16, 8), vibMat);
      ear.position.set(side * 0.16, 0.27, 0);
      const browAcc = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.065, 4, 6), clawMat);
      browAcc.rotation.z = Math.PI / 2 - side * 0.22;
      browAcc.position.set(side * 0.09, 0.12, 0.22);
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.04, 12, 8),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc })
      );
      eye.scale.set(1.25, 0.38, 0.35);
      eye.position.set(side * 0.088, 0.075, 0.225);
      eye.rotation.z = side * 0.22;
      headGroup.add(ear, browAcc, eye);
    }

    arms = buildArms(torsoGroup, vibMat, vibMat, vibMat, 0.56, 0.4);
    for (const elbow of [arms.leftElbow, arms.rightElbow]) {
      for (const offset of [-0.04, 0, 0.04]) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.24, 5), clawMat);
        claw.rotation.x = Math.PI / 2;
        claw.position.set(offset, -0.38, 0.16);
        elbow.add(claw);
      }
    }
    legs = buildLegs(bodyPivot, vibMat, vibMat);
  } else if (heroId === "doctor_strange") {
    accentHex = 0xf59e0b;
    const blueRobe = makeClothMaterial(0x1e3a8a, false, true);
    const cloakMat = makeClothMaterial(0x991b1b, true, true);
    const goldMat = makeMetalMaterial(0xf59e0b, 0.94, 0.18, 0xf59e0b, 0.35);
    const timeStoneMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const magicMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      wireframe: true,
      side: THREE.DoubleSide,
    });

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.34, 0.26, 0.29, 0.74), blueRobe);
    const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.28, 0.13, 16), cloakMat);
    sash.scale.set(1.06, 1, 0.8);
    sash.position.y = 0.1;
    // Sculpted Eye of Agamotto housing + glowing Time Stone
    const eyeHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.04, 8), goldMat);
    eyeHousing.rotation.x = Math.PI / 2;
    eyeHousing.position.set(0, 0.48, 0.272);
    const eyeStone = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), timeStoneMat);
    eyeStone.position.set(0, 0.48, 0.292);
    // Standing Cloak of Levitation high collar + gold clasps
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.275, 0.245, 0.24, 16, 1, true, Math.PI * 0.62, Math.PI * 0.76),
      cloakMat
    );
    collar.position.set(0, 0.76, -0.05);
    const collarRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.272, 0.016, 8, 20, Math.PI * 0.76),
      goldMat
    );
    collarRim.rotation.x = Math.PI / 2;
    collarRim.rotation.z = Math.PI * 0.12;
    collarRim.position.set(0, 0.88, -0.05);
    torsoGroup.add(chest, sash, eyeHousing, eyeStone, collar, collarRim);
    for (const side of [-1, 1]) {
      const strap = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.36, 6, 8), goldMat);
      strap.rotation.z = side * 0.35;
      strap.position.set(side * 0.12, 0.56, 0.24);
      torsoGroup.add(strap);
    }

    cape = new THREE.Mesh(createAnchoredCapeGeometry(0.96, 1.48, 8, 12), cloakMat);
    cape.position.set(0, 0.71, -0.26);
    cape.rotation.x = 0.14;
    torsoGroup.add(cape);

    addHeadFeatures(headGroup, 0xd9aa88, 0x38bdf8, {
      hairColor: 0x1f2937,
      hairStyle: "swept",
      hasBeard: true,
      beardColor: 0x1f2937,
    });

    arms = buildArms(torsoGroup, blueRobe, blueRobe, makeSkinMaterial(0xd9aa88), 0.56, 0.38);
    for (const elbow of [arms.leftElbow, arms.rightElbow]) {
      const mandala = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.024, 6, 20), magicMat);
      mandala.position.set(0, -0.38, 0.12);
      const innerMandala = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.16, 6), magicMat);
      innerMandala.position.set(0, -0.38, 0.12);
      elbow.add(mandala, innerMandala);
    }
    legs = buildLegs(bodyPivot, blueRobe, makeClothMaterial(0x111827, false, true));
  } else if (heroId === "black_widow") {
    accentHex = 0x06b6d4;
    const suitMat = makeClothMaterial(0x18181b, false, true);
    const goldMat = makeMetalMaterial(0xeab308, 0.94, 0.18);
    const shockMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.3, 0.21, 0.25, 0.7), suitMat);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.25, 0.09, 16), goldMat);
    belt.scale.set(1.06, 1, 0.8);
    belt.position.y = 0.09;
    const buckle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.04, 6),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    buckle.rotation.x = Math.PI / 2;
    buckle.position.set(0, 0.09, 0.21);
    torsoGroup.add(chest, belt, buckle);
    for (const side of [-1, 1]) {
      const holster = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.12, 6, 8), goldMat);
      holster.position.set(side * 0.25, -0.08, 0.04);
      torsoGroup.add(holster);
    }

    addHeadFeatures(headGroup, 0xe8bfa0, 0x38bdf8, {
      hairColor: 0x991b1b,
      hairStyle: "long",
    });
    arms = buildArms(torsoGroup, suitMat, suitMat, suitMat, 0.54, 0.36);
    for (const elbow of [arms.leftElbow, arms.rightElbow]) {
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.086, 0.11, 12), goldMat);
      cuff.position.y = -0.24;
      const emitter = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), shockMat);
      emitter.position.set(0, -0.24, 0.088);
      const baton = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.58, 10), suitMat);
      baton.rotation.x = Math.PI / 2;
      baton.position.set(0, -0.35, 0.25);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), shockMat);
      tip.position.set(0, -0.35, 0.54);
      elbow.add(cuff, emitter, baton, tip);
    }
    legs = buildLegs(bodyPivot, suitMat, suitMat);
  } else if (heroId === "scarlet_witch") {
    accentHex = 0xf43f5e;
    const crimsonMat = makeClothMaterial(0x991b1b, true, true);
    const blackMat = makeClothMaterial(0x18181b, false, true);
    const chaosMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    const crownMat = makeMetalMaterial(0xdc2626, 0.85, 0.18, 0xe11d48, 0.85);

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.3, 0.21, 0.25, 0.7), crimsonMat);
    const corset = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.23, 0.22, 14), blackMat);
    corset.scale.set(1.06, 1, 0.8);
    corset.position.y = 0.22;
    torsoGroup.add(chest, corset);
    cape = new THREE.Mesh(createAnchoredCapeGeometry(0.9, 1.42, 8, 12), crimsonMat);
    cape.position.set(0, 0.67, -0.24);
    cape.rotation.x = 0.14;
    torsoGroup.add(cape);

    addHeadFeatures(headGroup, 0xebd1ba, 0xf43f5e, {
      hairColor: 0x78350f,
      hairStyle: "long",
    });
    // 5-point sculpted Chaos Crown tiara
    const crownBand = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.018, 8, 16, Math.PI * 1.15), crownMat);
    crownBand.rotation.x = Math.PI / 2;
    crownBand.rotation.z = -Math.PI * 0.075;
    crownBand.position.set(0, 0.17, 0.02);
    const centerPeak = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.22, 4), crownMat);
    centerPeak.position.set(0, 0.26, 0.22);
    headGroup.add(crownBand, centerPeak);
    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.17, 4), crownMat);
      horn.position.set(side * 0.11, 0.24, 0.18);
      horn.rotation.z = -side * 0.42;
      headGroup.add(horn);
    }

    arms = buildArms(torsoGroup, blackMat, blackMat, makeSkinMaterial(0xebd1ba), 0.54, 0.37);
    for (const elbow of [arms.leftElbow, arms.rightElbow]) {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), chaosMat);
      orb.position.set(0, -0.38, 0.1);
      const wispRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.145, 0.018, 6, 16),
        new THREE.MeshBasicMaterial({ color: 0xfb7185 })
      );
      wispRing.position.set(0, -0.38, 0.1);
      wispRing.rotation.x = Math.PI / 3;
      elbow.add(orb, wispRing);
    }
    legs = buildLegs(bodyPivot, blackMat, crimsonMat);
  } else {
    // Hawkeye
    accentHex = 0xc084fc;
    const purpleCloth = makeClothMaterial(0x3b0764, false, true);
    const blackArmor = makeMetalMaterial(0x18181b, 0.62, 0.32);
    const skinMat = makeSkinMaterial(0xd9aa88);
    const arrowTipMat = new THREE.MeshBasicMaterial({ color: 0xc084fc });

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.34, 0.24, 0.26, 0.72), purpleCloth);
    const harness = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.68, 6, 8), blackArmor);
    harness.rotation.z = -0.58;
    harness.position.set(0, 0.46, 0.22);
    const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.08, 0.68, 12), blackArmor);
    quiver.position.set(0.16, 0.44, -0.24);
    quiver.rotation.z = -0.35;
    torsoGroup.add(chest, harness, quiver);

    for (let a = -2; a <= 2; a++) {
      const fletch = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.11, 4, 6), arrowTipMat);
      fletch.position.set(0.24 + a * 0.024, 0.77, -0.22 + (a % 2) * 0.02);
      fletch.rotation.z = -0.35;
      torsoGroup.add(fletch);
    }

    addHeadFeatures(headGroup, 0xd9aa88, 0xc084fc, {
      hairColor: 0x292524,
      hairStyle: "swept",
    });
    arms = buildArms(torsoGroup, purpleCloth, skinMat, blackArmor, 0.56, 0.4);

    const bow = new THREE.Mesh(
      new THREE.TorusGeometry(0.5, 0.032, 8, 20, Math.PI * 1.15),
      blackArmor
    );
    bow.position.set(0, -0.35, 0.12);
    bow.rotation.y = -Math.PI / 2;
    bow.rotation.z = -Math.PI * 0.575;
    const bowstring = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.96, 6),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
    );
    bowstring.position.set(0, -0.35, 0.0);
    arms.leftElbow.add(bow, bowstring);

    const arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.72, 6), arrowTipMat);
    arrow.rotation.x = Math.PI / 2;
    arrow.position.set(0, -0.36, 0.3);
    const arrowTip = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.1, 6), arrowTipMat);
    arrowTip.rotation.x = Math.PI / 2;
    arrowTip.position.set(0, -0.36, 0.68);
    arms.rightElbow.add(arrow, arrowTip);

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
    thrusterFlames,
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
    const leather = makeClothMaterial(0x78350f, false, true);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.72, 10), leather);
    handle.rotation.x = Math.PI / 2;
    handle.position.z = -0.22;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.56), silverMat);
    head.position.z = 0.24;
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.34, 0.14), glowMat);
    band.position.z = 0.24;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.032, 8, 18), glowMat);
    ring.rotation.x = Math.PI / 2;
    g.add(handle, head, band, ring);
  } else if (toolKind === "eldritch_ring") {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.055, 8, 22), glowMat);
    ring.rotation.x = Math.PI / 2;
    const inner = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.44, 6), glowMat);
    inner.rotation.x = Math.PI / 2;
    g.add(ring, inner);
  } else if (toolKind === "boulder_throw") {
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.55, 0),
      new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.9, normalMap: getStoneNormal() })
    );
    g.add(rock);
  } else if (toolKind === "explosive_arrow") {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.18, 8), silverMat);
    shaft.rotation.x = Math.PI / 2;
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.32, 6), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    head.rotation.x = Math.PI / 2;
    head.position.z = 0.65;
    const fletch = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.22), glowMat);
    fletch.position.z = -0.48;
    g.add(shaft, head, fletch);
  } else {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), glowMat);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.055, 8, 18), glowMat);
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

export type EnemyKind =
  | "draugr"
  | "hound"
  | "shield"
  | "cultist"
  | "minotaur"
  | "titan"
  | "flying_drone"
  | "rooftop_sniper"
  | "sky_raider";

export function buildEnemyRig(kind: EnemyKind): CharacterRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);
  const hitMeshes: THREE.Mesh[] = [];

  if (kind === "flying_drone") {
    const hullMat = makeMetalMaterial(0x1e293b, 0.94, 0.2);
    const armorMat = makeMetalMaterial(0x0f172a, 0.92, 0.24);
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const thrusterMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const thrusterFlames: THREE.Mesh[] = [];

    const torsoGroup = new THREE.Group();
    torsoGroup.position.y = 0;
    bodyPivot.add(torsoGroup);

    // Aerodynamic central fuselage (faceted stealth fighter shape)
    const fuselage = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.45, 6), hullMat);
    fuselage.rotation.x = Math.PI / 2;
    fuselage.scale.set(1.4, 0.7, 1);
    torsoGroup.add(fuselage);

    // Cockpit / Sensor Eye Cluster (menacing glowing visor)
    const sensorDome = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), eyeMat);
    sensorDome.scale.set(1.1, 0.55, 1.2);
    sensorDome.position.set(0, 0.08, 0.42);
    const visorRim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.035, 8, 16), armorMat);
    visorRim.rotation.x = Math.PI / 2;
    visorRim.position.set(0, 0.08, 0.42);
    torsoGroup.add(sensorDome, visorRim);

    // Swept delta wings
    for (const side of [-1, 1]) {
      const wingGroup = new THREE.Group();
      wingGroup.position.set(side * 0.45, 0, -0.15);

      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.05, 0.75), armorMat);
      wing.position.set(side * 0.38, 0, 0);
      wing.rotation.y = side * 0.28;
      wing.rotation.z = side * -0.06;

      // Wingtip strobe / navigation light anchored on outer wing edge
      const wingStrobe = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), glowMat);
      wingStrobe.position.set(side * 0.425, 0.03, -0.15);
      wing.add(wingStrobe);

      // Jet Turbine Engine Nacelle
      const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.62, 12), hullMat);
      nacelle.rotation.x = Math.PI / 2;
      nacelle.position.set(side * 0.22, -0.08, -0.12);

      // Plasma Thruster Flame Cone pointing straight aft (-Y in nacelle local = -Z in world)
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.48, 8), thrusterMat);
      flame.rotation.x = Math.PI;
      flame.position.set(0, -0.52, 0);
      flame.userData.noShadow = true;
      nacelle.add(flame);
      thrusterFlames.push(flame);

      // Underwing Rotary Plasma Cannon
      const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.78, 8), hullMat);
      cannon.rotation.x = Math.PI / 2;
      cannon.position.set(side * 0.52, -0.12, 0.18);
      const cannonMuzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 8), glowMat);
      cannonMuzzle.rotation.x = Math.PI / 2;
      cannonMuzzle.position.set(side * 0.52, -0.12, 0.58);

      wingGroup.add(wing, nacelle, cannon, cannonMuzzle);
      torsoGroup.add(wingGroup);
    }

    // Swept dorsal rudder / stabilizer fin
    const rudder = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.35, 0.42), armorMat);
    rudder.position.set(0, 0.24, -0.45);
    rudder.rotation.x = 0.35;
    torsoGroup.add(rudder);

    const { hpBarGroup, hpBarFill } = createHpBar(group, 1.35, 1.35);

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
      leftArm: new THREE.Group(),
      rightArm: new THREE.Group(),
      leftLeg: new THREE.Group(),
      rightLeg: new THREE.Group(),
      thrusterFlames,
      hitMeshes,
      hpBarGroup,
      hpBarFill,
    };
  }

  if (kind === "rooftop_sniper") {
    const suitMat = makeMetalMaterial(0x18181b, 0.78, 0.32);
    const plateMat = makeMetalMaterial(0x334155, 0.92, 0.22);
    const laserMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.75, depthWrite: false });
    const lensGlow = new THREE.MeshBasicMaterial({ color: 0xef4444 });

    const s = 1.05;
    const torsoGroup = new THREE.Group();
    torsoGroup.position.y = 0.9 * s;
    bodyPivot.add(torsoGroup);

    const headGroup = new THREE.Group();
    headGroup.position.y = 0.88 * s;
    torsoGroup.add(headGroup);

    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.33 * s, 0.23 * s, 0.26 * s, 0.72 * s), suitMat);
    const vest = new THREE.Mesh(new THREE.BoxGeometry(0.52 * s, 0.44 * s, 0.38 * s), plateMat);
    vest.position.set(0, 0.38 * s, 0);
    for (let p = 0; p < 3; p++) {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.09 * s, 0.12 * s, 0.08 * s), plateMat);
      pouch.position.set((p - 1) * 0.14 * s, 0.22 * s, 0.21 * s);
      torsoGroup.add(pouch);
    }
    torsoGroup.add(chest, vest);

    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.235 * s, 16, 12), plateMat);
    helm.scale.set(0.96, 1.05, 1.04);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.24 * s, 0.08 * s, 0.15 * s), suitMat);
    visor.position.set(0, 0.04 * s, 0.18 * s);
    const ocular = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * s, 0.045 * s, 0.12 * s, 10), plateMat);
    ocular.rotation.x = Math.PI / 2;
    ocular.position.set(0.075 * s, 0.05 * s, 0.24 * s);
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.038 * s, 8, 6), lensGlow);
    lens.position.set(0.075 * s, 0.05 * s, 0.3 * s);
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.012 * s, 0.012 * s, 0.32 * s, 6), plateMat);
    antenna.position.set(-0.16 * s, 0.22 * s, -0.08 * s);
    headGroup.add(helm, visor, ocular, lens, antenna);

    const arms = buildArms(torsoGroup, suitMat, plateMat, suitMat, 0.56, 0.4, s);

    const rifleGroup = new THREE.Group();
    rifleGroup.position.set(0.08 * s, -0.32 * s, 0.25 * s);
    rifleGroup.rotation.y = 0;

    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.1 * s, 0.16 * s, 0.55 * s), plateMat);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.028 * s, 0.028 * s, 1.15 * s, 10), makeMetalMaterial(0x0f172a, 0.95, 0.15));
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.03 * s, 0.72 * s);
    const muzzleBrake = new THREE.Mesh(new THREE.BoxGeometry(0.07 * s, 0.07 * s, 0.16 * s), plateMat);
    muzzleBrake.position.set(0, 0.03 * s, 1.34 * s);
    const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * s, 0.045 * s, 0.38 * s, 10), plateMat);
    scope.rotation.x = Math.PI / 2;
    scope.position.set(0, 0.14 * s, 0.08 * s);
    const scopeLens = new THREE.Mesh(new THREE.SphereGeometry(0.035 * s, 8, 6), lensGlow);
    scopeLens.position.set(0, 0.14 * s, 0.27 * s);
    const bipod = new THREE.Mesh(new THREE.BoxGeometry(0.08 * s, 0.18 * s, 0.04 * s), plateMat);
    bipod.position.set(0, -0.07 * s, 0.65 * s);
    rifleGroup.add(receiver, barrel, muzzleBrake, scope, scopeLens, bipod);

    // Active red laser sight projecting forward from sniper rifle
    const laserSight = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 65, 6),
      laserMat
    );
    laserSight.rotation.x = Math.PI / 2;
    laserSight.position.set(0, 0.03 * s, 33.5 * s);
    laserSight.userData.noShadow = true;
    rifleGroup.add(laserSight);

    arms.rightElbow.add(rifleGroup);

    const legs = buildLegs(bodyPivot, suitMat, plateMat, s);
    const { hpBarGroup, hpBarFill } = createHpBar(group, 2.5 * s, 1.15);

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
      laserSight,
      weaponProp: rifleGroup,
      hitMeshes,
      hpBarGroup,
      hpBarFill,
    };
  }

  if (kind === "sky_raider") {
    const suitMat = makeMetalMaterial(0x1e293b, 0.84, 0.24);
    const carbonWingMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      metalness: 0.72,
      roughness: 0.28,
      clearcoat: 0.65,
      side: THREE.DoubleSide,
    });
    const crimsonArmor = makeMetalMaterial(0x991b1b, 0.86, 0.22);
    const titanium = makeMetalMaterial(0x64748b, 0.94, 0.18);
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
    const visorMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const thrusterFlames: THREE.Mesh[] = [];
    const wings: THREE.Group[] = [];

    const s = 1.06;
    const torsoGroup = new THREE.Group();
    torsoGroup.position.y = 0.92 * s;
    bodyPivot.add(torsoGroup);

    const headGroup = new THREE.Group();
    headGroup.position.y = 0.88 * s;
    torsoGroup.add(headGroup);

    // Sculpted armored flight suit torso + chest reactor + collar
    const chest = new THREE.Mesh(
      createSculptedTorsoGeometry(0.36 * s, 0.24 * s, 0.27 * s, 0.75 * s),
      suitMat
    );
    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.48 * s, 0.34 * s, 0.24 * s), crimsonArmor);
    chestPlate.position.set(0, 0.48 * s, 0.16 * s);
    chestPlate.scale.set(1, 1, 0.8);
    const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.095 * s, 0.02 * s, 8, 16), titanium);
    coreRing.position.set(0, 0.48 * s, 0.275 * s);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.072 * s, 10, 8), glowMat);
    core.position.set(0, 0.48 * s, 0.275 * s);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.2 * s, 0.042 * s, 8, 18), titanium);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.72 * s;
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.255 * s, 0.265 * s, 0.08 * s, 14), titanium);
    belt.scale.set(1.06, 1, 0.82);
    belt.position.y = 0.12 * s;
    torsoGroup.add(chest, chestPlate, coreRing, core, collar, belt);

    // Shoulder armor & mini micro-missile pods
    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.165 * s, 12, 10), crimsonArmor);
      pauldron.scale.set(1.25, 0.78, 1.05);
      pauldron.position.set(side * 0.36 * s, 0.65 * s, 0);
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.13 * s, 0.12 * s, 0.22 * s), titanium);
      pod.position.set(side * 0.31 * s, 0.79 * s, -0.06 * s);
      const warhead = new THREE.Mesh(new THREE.SphereGeometry(0.028 * s, 6, 6), visorMat);
      warhead.position.set(side * 0.31 * s, 0.79 * s, 0.055 * s);
      torsoGroup.add(pauldron, pod, warhead);
    }

    // Twin Dorsal Jetpack Turbines + articulated mechanical wings
    const jetpack = new THREE.Mesh(new THREE.BoxGeometry(0.42 * s, 0.46 * s, 0.24 * s), titanium);
    jetpack.position.set(0, 0.46 * s, -0.26 * s);
    torsoGroup.add(jetpack);

    for (const side of [-1, 1]) {
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.085 * s, 0.115 * s, 0.32 * s, 12), suitMat);
      nozzle.position.set(side * 0.15 * s, 0.28 * s, -0.3 * s);
      nozzle.rotation.x = 0.22;
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.095 * s, 0.56 * s, 8), glowMat);
      flame.position.set(side * 0.15 * s, -0.12 * s, -0.39 * s);
      flame.rotation.x = Math.PI + 0.22;
      flame.userData.noShadow = true;
      torsoGroup.add(nozzle, flame);
      thrusterFlames.push(flame);

      // Articulated Swept Carbon-Blade Mechanical Wing
      const wingGroup = new THREE.Group();
      wingGroup.position.set(side * 0.22 * s, 0.58 * s, -0.34 * s);
      const spar = new THREE.Mesh(new THREE.BoxGeometry(1.75 * s, 0.09 * s, 0.09 * s), titanium);
      spar.position.set(side * 0.85 * s, 0.14 * s, 0);
      spar.rotation.z = side * 0.18;
      wingGroup.add(spar);

      for (let f = 0; f < 5; f++) {
        const len = (1.35 - f * 0.17) * s;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24 * s, len, 0.03 * s), carbonWingMat);
        blade.position.set(side * (0.36 + f * 0.31) * s, -len * 0.38 + f * 0.08 * s, -0.02 * s);
        blade.rotation.z = side * (0.28 + f * 0.1);
        wingGroup.add(blade);
      }
      const tipLight = new THREE.Mesh(new THREE.SphereGeometry(0.055 * s, 8, 6), visorMat);
      tipLight.position.set(side * 1.72 * s, 0.3 * s, 0);
      wingGroup.add(tipLight);
      torsoGroup.add(wingGroup);
      wings.push(wingGroup);
    }

    // Tactical Aviator Flight Helmet + Dual Glowing Goggles + Respirator
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.245 * s, 18, 14), suitMat);
    helm.scale.set(0.95, 1.08, 1.05);
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.06 * s, 0.1 * s, 0.34 * s), crimsonArmor);
    crest.position.set(0, 0.22 * s, -0.02 * s);
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.2 * s, 0.14 * s, 0.14 * s), titanium);
    mask.position.set(0, -0.09 * s, 0.19 * s);
    for (const side of [-1, 1]) {
      const goggleRim = new THREE.Mesh(new THREE.CylinderGeometry(0.062 * s, 0.062 * s, 0.07 * s, 12), titanium);
      goggleRim.rotation.x = Math.PI / 2;
      goggleRim.position.set(side * 0.082 * s, 0.045 * s, 0.215 * s);
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.05 * s, 10, 8), visorMat);
      lens.scale.set(1, 1, 0.5);
      lens.position.set(side * 0.082 * s, 0.045 * s, 0.248 * s);
      headGroup.add(goggleRim, lens);
    }
    headGroup.add(helm, crest, mask);

    const arms = buildArms(torsoGroup, suitMat, crimsonArmor, titanium, 0.56, 0.42, s);
    for (const elbow of [arms.leftElbow, arms.rightElbow]) {
      const blaster = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * s, 0.062 * s, 0.28 * s, 10), titanium);
      blaster.rotation.x = Math.PI / 2;
      blaster.position.set(0, -0.34 * s, 0.14 * s);
      const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.045 * s, 8, 6), glowMat);
      muzzle.position.set(0, -0.34 * s, 0.28 * s);
      elbow.add(blaster, muzzle);
    }

    const legs = buildLegs(bodyPivot, suitMat, crimsonArmor, s);
    for (const knee of [legs.leftKnee, legs.rightKnee]) {
      const bootFlame = new THREE.Mesh(new THREE.ConeGeometry(0.065 * s, 0.34 * s, 8), glowMat);
      bootFlame.rotation.x = Math.PI;
      bootFlame.position.set(0, -0.6 * s, 0);
      bootFlame.userData.noShadow = true;
      knee.add(bootFlame);
      thrusterFlames.push(bootFlame);
    }

    const { hpBarGroup, hpBarFill } = createHpBar(group, 2.75 * s, 1.3);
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
      wings,
      thrusterFlames,
      hitMeshes,
      hpBarGroup,
      hpBarFill,
    };
  }

  if (kind === "cultist") {
    const cloak = makeClothMaterial(0x1e1b4b, false, true);
    const armorTrim = makeMetalMaterial(0x475569, 0.9, 0.22);
    const goldTrim = makeMetalMaterial(0xd97706, 0.92, 0.22);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    const torsoGroup = new THREE.Group();
    torsoGroup.position.y = 1.18;
    bodyPivot.add(torsoGroup);

    const headGroup = new THREE.Group();
    headGroup.position.y = 0.86;
    torsoGroup.add(headGroup);

    const robe = new THREE.Mesh(createSculptedTorsoGeometry(0.35, 0.22, 0.28, 0.82), cloak);
    const chestHarness = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 8, 18), goldTrim);
    chestHarness.rotation.x = Math.PI / 2 - 0.2;
    chestHarness.position.y = 0.56;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), coreMat);
    eye.position.set(0, 0.48, 0.25);
    const eyeRim = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 8, 16), goldTrim);
    eyeRim.position.set(0, 0.48, 0.24);

    // Shoulder mantle pauldrons & mystical rune halos
    for (const side of [-1, 1]) {
      const mantle = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), armorTrim);
      mantle.scale.set(1.25, 0.65, 1.05);
      mantle.position.set(side * 0.34, 0.68, 0);
      torsoGroup.add(mantle);
    }

    // Flowing dark cowl hood with glowing inner mask visor
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.255, 16, 12), cloak);
    hood.scale.set(1.04, 1.12, 1.18);
    hood.position.set(0, 0.04, -0.02);
    const faceShadow = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), makeMetalMaterial(0x020617, 0.2, 0.9));
    faceShadow.position.set(0, 0.02, 0.08);
    const visorSlit = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.16, 6, 8), coreMat);
    visorSlit.rotation.z = Math.PI / 2;
    visorSlit.position.set(0, 0.04, 0.24);
    const helmCrown = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.026, 8, 18), goldTrim);
    helmCrown.rotation.x = Math.PI / 2;
    helmCrown.position.y = 0.16;
    headGroup.add(hood, faceShadow, visorSlit, helmCrown);

    // Floating lower robe skirt ribbons
    const skirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.27, 0.42, 0.92, 12, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: 0x1e1b4b,
        roughness: 0.78,
        side: THREE.DoubleSide,
      })
    );
    skirt.position.y = -0.35;
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.036, 8, 22), coreMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = -0.5;
    torsoGroup.add(robe, chestHarness, eye, eyeRim, skirt, halo);

    const arms = buildArms(torsoGroup, cloak, armorTrim, coreMat, 0.5, 0.42);
    // Arcane energy staff in right hand
    const staffShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 1.85, 8), goldTrim);
    staffShaft.position.set(0, -0.3, 0.14);
    const staffRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 8, 16), goldTrim);
    staffRing.position.set(0, 0.65, 0.14);
    const staffOrb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), coreMat);
    staffOrb.position.set(0, 0.65, 0.14);
    arms.rightElbow.add(staffShaft, staffRing, staffOrb);

    const { hpBarGroup, hpBarFill } = createHpBar(group, 2.45, 1.2);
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
      leftLeg: new THREE.Group(),
      rightLeg: new THREE.Group(),
      hitMeshes,
      hpBarGroup,
      hpBarFill,
    };
  }

  if (kind === "hound") {
    const furMat = makeMetalMaterial(0x18181b, 0.65, 0.35);
    const plateMat = makeMetalMaterial(0x3f3f46, 0.85, 0.24);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.74, 6, 12), furMat);
    body.rotation.x = Math.PI / 2;
    body.position.y = 0.8;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), plateMat);
    head.scale.set(0.95, 0.85, 1.28);
    head.position.set(0, 0.96, 0.56);
    const snout = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.14, 6, 8), furMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 0.9, 0.76);
    const visor = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.18, 6, 8), eyeMat);
    visor.rotation.z = Math.PI / 2;
    visor.position.set(0, 1.0, 0.74);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.44, 6), plateMat);
    tail.rotation.x = -0.8;
    tail.position.set(0, 0.92, -0.58);
    bodyPivot.add(body, head, snout, visor, tail);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 6), plateMat);
      ear.position.set(side * 0.13, 1.16, 0.5);
      ear.rotation.z = -side * 0.22;
      bodyPivot.add(ear);
    }

    for (let s = 0; s < 4; s++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 5), eyeMat);
      spike.position.set(0, 1.08, 0.24 - s * 0.2);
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
    const trimArmor = makeMetalMaterial(0x475569, 0.92, 0.22);
    const purpleSkin = makeSkinMaterial(0x6b21a8);

    const chest = new THREE.Mesh(
      createSculptedTorsoGeometry(0.42 * s, 0.28 * s, 0.31 * s, 0.76 * s),
      goldArmor
    );
    const breastPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.33 * s, 0.28 * s, 0.28 * s, 14), trimArmor);
    breastPlate.scale.set(1.08, 1, 0.82);
    breastPlate.position.y = 0.48 * s;
    const waistSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.3 * s, 0.36 * s, 0.24 * s, 12), goldArmor);
    waistSkirt.scale.set(1.08, 1, 0.84);
    waistSkirt.position.y = 0.02 * s;
    torsoGroup.add(chest, breastPlate, waistSkirt);
    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.22 * s, 14, 10), goldArmor);
      pauldron.scale.set(1.3, 0.78, 1.1);
      pauldron.position.set(side * 0.44 * s, 0.68 * s, 0);
      torsoGroup.add(pauldron);
    }

    addHeadFeatures(headGroup, 0x6b21a8, 0xfef08a, { scale: s * 0.88 });
    const helmMat = makeMetalMaterial(0xd97706, 0.95, 0.18);
    helmMat.side = THREE.DoubleSide;
    const helm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.26, 0.25, 14, 1, true, Math.PI * 0.25, Math.PI * 1.5),
      helmMat
    );
    helm.position.set(0, 0.14 * s, -0.02 * s);
    helm.scale.setScalar(s * 0.88);
    const helmCrest = new THREE.Mesh(new THREE.BoxGeometry(0.06 * s, 0.16 * s, 0.28 * s), goldArmor);
    helmCrest.position.set(0, 0.26 * s, -0.02 * s);
    headGroup.add(helm, helmCrest);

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
    const mindStone = new THREE.Mesh(
      new THREE.SphereGeometry(0.075 * s, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    );
    mindStone.position.set(0, -0.35 * s, 0.095 * s);
    arms.leftElbow.add(mindStone);

    const swordMat = makeMetalMaterial(0xe2e8f0, 0.96, 0.14);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14 * s, 0.05 * s, 1.58 * s), swordMat);
    blade.position.set(0, -0.36 * s, 0.35 * s);
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * s, 0.045 * s, 0.36 * s, 8), goldArmor);
    hilt.rotation.z = Math.PI / 2;
    hilt.position.set(0, -0.36 * s, 0.12 * s);
    arms.rightElbow.add(blade, hilt);
    const legs = buildLegs(bodyPivot, goldArmor, goldArmor, s);
    const { hpBarGroup, hpBarFill } = createHpBar(group, 2.55 * s, 2.0);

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

  if (kind === "minotaur") {
    const heavyMetal = makeMetalMaterial(0x334155, 0.92, 0.22);
    const darkMetal = makeMetalMaterial(0x0f172a, 0.88, 0.25);
    const redGlow = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const chest = new THREE.Mesh(
      createSculptedTorsoGeometry(0.4 * s, 0.28 * s, 0.31 * s, 0.74 * s),
      heavyMetal
    );
    const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.56 * s, 0.36 * s, 0.22 * s), darkMetal);
    frontPlate.position.set(0, 0.46 * s, 0.2 * s);
    const reactorRing = new THREE.Mesh(new THREE.TorusGeometry(0.18 * s, 0.03 * s, 8, 16), darkMetal);
    reactorRing.position.set(0, 0.46 * s, 0.32 * s);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.14 * s, 10, 8), redGlow);
    core.position.set(0, 0.46 * s, 0.33 * s);
    const beltPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * s, 0.34 * s, 0.1 * s, 14), darkMetal);
    beltPlate.scale.set(1.06, 1, 0.84);
    beltPlate.position.y = 0.08 * s;
    const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.24 * s, 0.045 * s, 8, 18), darkMetal);
    collarRing.rotation.x = Math.PI / 2;
    collarRing.position.y = 0.74 * s;
    // Dorsal exhaust stacks on heavy mech back
    for (const side of [-1, 1]) {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.08 * s, 0.42 * s, 10), darkMetal);
      stack.position.set(side * 0.2 * s, 0.65 * s, -0.28 * s);
      stack.rotation.x = -0.2;
      const ventGlow = new THREE.Mesh(new THREE.SphereGeometry(0.05 * s, 8, 6), redGlow);
      ventGlow.position.set(side * 0.2 * s, 0.84 * s, -0.32 * s);
      torsoGroup.add(stack, ventGlow);
    }
    torsoGroup.add(chest, frontPlate, reactorRing, core, beltPlate, collarRing);

    for (const side of [-1, 1]) {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.26 * s, 0.24 * s, 0.34 * s), darkMetal);
      pod.position.set(side * 0.42 * s, 0.78 * s, -0.05 * s);
      const podLight = new THREE.Mesh(new THREE.SphereGeometry(0.04 * s, 8, 6), redGlow);
      podLight.position.set(side * 0.42 * s, 0.78 * s, 0.13 * s);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.055 * s, 0.28 * s, 8), darkMetal);
      horn.position.set(side * 0.21 * s, 0.14 * s, 0.08 * s);
      horn.rotation.z = -side * 0.65;
      horn.rotation.x = 0.35;
      torsoGroup.add(pod, podLight);
      headGroup.add(horn);
    }

    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.245 * s, 16, 12), heavyMetal);
    helm.scale.set(0.95, 1.08, 1.02);
    const visor = new THREE.Mesh(new THREE.CapsuleGeometry(0.032 * s, 0.24 * s, 6, 8), redGlow);
    visor.rotation.z = Math.PI / 2;
    visor.position.set(0, 0.04 * s, 0.22 * s);
    headGroup.add(helm, visor);

    const arms = buildArms(torsoGroup, heavyMetal, darkMetal, heavyMetal, 0.56, 0.45, s);
    const legs = buildLegs(bodyPivot, heavyMetal, darkMetal, s);
    const { hpBarGroup, hpBarFill } = createHpBar(group, 3.45, 1.5);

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
  const baseArmor = makeMetalMaterial(0x1f2937, 0.78, 0.3);
  const accentMat = makeMetalMaterial(kind === "shield" ? 0x1e293b : 0x27272a, 0.72, 0.32);
  const visorGlowMat = new THREE.MeshBasicMaterial({ color: kind === "shield" ? 0x38bdf8 : 0xef4444 });
  const chest = new THREE.Mesh(
    createSculptedTorsoGeometry(0.32 * s, 0.23 * s, 0.25 * s, 0.7 * s),
    baseArmor
  );
  // Tactical chest rig plate, utility belt & shoulder collar
  const rigPlate = new THREE.Mesh(new THREE.BoxGeometry(0.44 * s, 0.34 * s, 0.18 * s), accentMat);
  rigPlate.position.set(0, 0.44 * s, 0.16 * s);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * s, 0.255 * s, 0.075 * s, 14), accentMat);
  belt.scale.set(1.06, 1, 0.82);
  belt.position.y = 0.1 * s;
  for (let p = -1; p <= 1; p++) {
    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.085 * s, 0.1 * s, 0.07 * s), accentMat);
    pouch.position.set(p * 0.14 * s, 0.1 * s, 0.21 * s);
    torsoGroup.add(pouch);
  }
  const chestCore = new THREE.Mesh(new THREE.SphereGeometry(0.065 * s, 8, 6), visorGlowMat);
  chestCore.position.set(0, 0.48 * s, 0.26 * s);
  const neckCollar = new THREE.Mesh(new THREE.TorusGeometry(0.18 * s, 0.036 * s, 8, 16), accentMat);
  neckCollar.rotation.x = Math.PI / 2;
  neckCollar.position.y = 0.69 * s;
  torsoGroup.add(chest, rigPlate, belt, chestCore, neckCollar);
  for (const side of [-1, 1]) {
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.155 * s, 12, 10), accentMat);
    pad.scale.set(1.22, 0.75, 1.04);
    pad.position.set(side * 0.35 * s, 0.64 * s, 0);
    torsoGroup.add(pad);
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24 * s, 16, 12), accentMat);
  const helmCrest = new THREE.Mesh(new THREE.BoxGeometry(0.05 * s, 0.08 * s, 0.34 * s), baseArmor);
  helmCrest.position.set(0, 0.23 * s, -0.02 * s);
  const visorRim = new THREE.Mesh(new THREE.BoxGeometry(0.28 * s, 0.1 * s, 0.1 * s), baseArmor);
  visorRim.position.set(0, 0.04 * s, 0.18 * s);
  const visor = new THREE.Mesh(new THREE.CapsuleGeometry(0.03 * s, 0.2 * s, 6, 8), visorGlowMat);
  visor.rotation.z = Math.PI / 2;
  visor.position.set(0, 0.04 * s, 0.228 * s);
  const chinGuard = new THREE.Mesh(new THREE.BoxGeometry(0.18 * s, 0.1 * s, 0.12 * s), baseArmor);
  chinGuard.position.set(0, -0.1 * s, 0.16 * s);
  headGroup.add(head, helmCrest, visorRim, visor, chinGuard);

  const arms = buildArms(torsoGroup, baseArmor, accentMat, accentMat, 0.56, 0.4, s);
  if (kind === "shield") {
    const shMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      metalness: 0.85,
      roughness: 0.22,
      clearcoat: 0.75,
    });
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.38, 0.1), shMat);
    sh.position.set(-0.22, -0.18, 0.2);
    const bar = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.055, 0.46, 6, 8),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    bar.rotation.z = Math.PI / 2;
    bar.position.set(-0.22, 0.18, 0.23);
    arms.leftElbow.add(sh, bar);
  }
  const gunMetal = makeMetalMaterial(0x94a3b8, 0.92, 0.2);
  const rifleBody = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.65), accentMat);
  rifleBody.position.set(0, -0.35 * s, 0.24);
  const rifleMag = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.18, 0.09), gunMetal);
  rifleMag.position.set(0, -0.46 * s, 0.22);
  rifleMag.rotation.x = 0.25;
  const rifleOptic = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.16), gunMetal);
  rifleOptic.position.set(0, -0.25 * s, 0.22);
  const rifleBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.52, 10), gunMetal);
  rifleBarrel.rotation.x = Math.PI / 2;
  rifleBarrel.position.set(0, -0.33 * s, 0.62);
  arms.rightElbow.add(rifleBody, rifleMag, rifleOptic, rifleBarrel);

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
    const tacticalGrey = makeMetalMaterial(0x334155, 0.78, 0.26);
    const chest = new THREE.Mesh(createSculptedTorsoGeometry(0.32, 0.23, 0.25, 0.7), agentSuit);
    const vest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.28), tacticalGrey);
    vest.position.set(0, 0.42, 0.05);
    const badge = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    badge.position.set(-0.12, 0.5, 0.2);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.255, 0.08, 12), tacticalGrey);
    belt.scale.set(1.06, 1, 0.82);
    belt.position.y = 0.08;
    torsoGroup.add(chest, vest, badge, belt);
    addHeadFeatures(headGroup, 0xd8a888, 0x38bdf8, { hairColor: 0x0f172a, hairStyle: "swept" });
    // Tactical earpiece + comms mic
    const mic = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.09, 4, 6), tacticalGrey);
    mic.rotation.z = Math.PI / 2 - 0.35;
    mic.position.set(0.14, -0.02, 0.14);
    headGroup.add(mic);
    const arms = buildArms(torsoGroup, agentSuit, shieldBlue, agentSuit, 0.54, 0.38);
    const blaster = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.11, 0.48), tacticalGrey);
    blaster.position.set(0, -0.35, 0.22);
    const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.22, 8), shieldBlue);
    muzzle.rotation.x = Math.PI / 2;
    muzzle.position.set(0, -0.34, 0.5);
    arms.rightElbow.add(blaster, muzzle);
    const legs = buildLegs(bodyPivot, agentSuit, tacticalGrey);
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
      leftElbow: arms.leftElbow,
      rightElbow: arms.rightElbow,
      leftLeg: legs.leftLeg,
      rightLeg: legs.rightLeg,
      leftKnee: legs.leftKnee,
      rightKnee: legs.rightKnee,
      hitMeshes,
    };
  }
}

export type RooftopRole = "lookout" | "technician" | "photographer" | "ally_guard";

export function buildRooftopCharacterRig(role: RooftopRole, seed: number): CharacterRig {
  const c = getPedCache();
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.88;
  bodyPivot.add(torsoGroup);
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.82;
  torsoGroup.add(headGroup);

  const skinMat = c.skinMats[(seed * 5) % c.skinMats.length];
  const hairMat = c.hairMats[(seed * 3) % c.hairMats.length];
  const bootMat = makeMetalMaterial(0x111827, 0.55, 0.55);

  const isGuard = role === "ally_guard";
  const isTech = role === "technician";
  const isPhoto = role === "photographer";

  const topMat = isGuard
    ? makeMetalMaterial(0x1e293b, 0.7, 0.3)
    : isTech
    ? makeClothMaterial(0x1e3a8a, false, true)
    : isPhoto
    ? makeClothMaterial([0x991b1b, 0x065f46, 0x6d28d9, 0x9a3412][seed % 4], false, true)
    : makeClothMaterial(0x334155, false, true);
  const pantsMat = isGuard
    ? makeClothMaterial(0x0f172a)
    : makeClothMaterial([0x1f2937, 0x1e3a8a, 0x3f3f46][seed % 3]);

  const torso = new THREE.Mesh(createSculptedTorsoGeometry(0.28, 0.2, 0.23, 0.66, 14), topMat);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.14, 10), skinMat);
  neck.position.y = 0.72;
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.23, 0.065, 12), makeMetalMaterial(0x18181b, 0.4, 0.6));
  belt.scale.set(1.06, 1, 0.8);
  belt.position.y = 0.1;
  torsoGroup.add(torso, neck, belt);

  if (isTech) {
    // High-visibility safety vest with reflective stripes
    const vestMat = makeClothMaterial(0xf59e0b, false, true);
    const vest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.32), vestMat);
    vest.position.set(0, 0.36, 0);
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.045, 0.33), stripeMat);
    stripe.position.set(0, 0.24, 0);
    torsoGroup.add(vest, stripe);
  } else if (isGuard) {
    // Tactical S.H.I.E.L.D. armor vest + shoulder pads + glowing chest emblem
    const plate = makeMetalMaterial(0x0f172a, 0.85, 0.24);
    const vest = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.4, 0.33), plate);
    vest.position.set(0, 0.4, 0.02);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    glow.position.set(-0.12, 0.5, 0.19);
    const radio = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.04), plate);
    radio.position.set(0.14, 0.54, 0.18);
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 6), plate);
    antenna.position.set(0.14, 0.68, 0.18);
    torsoGroup.add(vest, glow, radio, antenna);
  } else if (isPhoto) {
    const backpack = new THREE.Mesh(c.bagGeo, c.bagMat);
    backpack.scale.set(1.3, 1.05, 0.78);
    backpack.position.set(0, 0.34, -0.18);
    torsoGroup.add(backpack);
  } else {
    // Lookout reflective security jacket collar + utility pack
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 8, 14), makeClothMaterial(0x475569));
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.65;
    torsoGroup.add(collar);
  }

  // Realistic head with eyes, brows, hair/hat
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), skinMat);
  head.scale.set(0.95, 1.08, 1.04);
  const eyeL = new THREE.Mesh(c.eyeGeo, c.eyeMat);
  eyeL.position.set(-0.064, 0.025, 0.182);
  const eyeR = new THREE.Mesh(c.eyeGeo, c.eyeMat);
  eyeR.position.set(0.064, 0.025, 0.182);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.212, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.y = 0.02;
  headGroup.add(head, eyeL, eyeR, hair);

  if (isTech) {
    // Yellow safety hard hat with front brim
    const hatMat = makeMetalMaterial(0xfacc15, 0.25, 0.3);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.228, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hatMat);
    dome.position.y = 0.04;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.27, 0.022, 14), hatMat);
    brim.position.set(0, 0.06, 0.02);
    headGroup.add(dome, brim);
  } else if (isGuard) {
    // Tactical headset + visor glasses
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.055, 0.06),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    visor.position.set(0, 0.03, 0.19);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.218, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), makeMetalMaterial(0x0f172a, 0.6, 0.3));
    cap.position.y = 0.05;
    headGroup.add(visor, cap);
  } else if (seed % 2 === 0) {
    const capMat = isPhoto ? makeClothMaterial(0x1f2937) : makeClothMaterial(0x0f172a);
    const dome = new THREE.Mesh(c.capDomeGeo, capMat);
    dome.position.y = 0.05;
    const brim = new THREE.Mesh(c.capBrimGeo, capMat);
    brim.position.set(0, 0.09, 0.155);
    brim.rotation.x = 0.16;
    headGroup.add(dome, brim);
  }

  const arms = buildArms(torsoGroup, topMat, topMat, skinMat, 0.5, 0.35, 0.94);

  // Role-specific realistic handheld props
  if (isPhoto) {
    const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.09), makeMetalMaterial(0x18181b, 0.6, 0.3));
    camBody.position.set(0, -0.32, 0.12);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.11, 10), makeMetalMaterial(0x334155, 0.85, 0.2));
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, -0.32, 0.19);
    arms.rightElbow.add(camBody, lens);
  } else if (isTech) {
    const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.16), makeMetalMaterial(0x0f172a, 0.6, 0.3));
    tablet.position.set(0, -0.32, 0.16);
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.12), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    screen.position.set(0, -0.315, 0.16);
    arms.leftElbow.add(tablet, screen);
  } else if (isGuard) {
    const carbine = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.11, 0.52), makeMetalMaterial(0x0f172a, 0.8, 0.25));
    carbine.position.set(0, -0.32, 0.22);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.28, 8), makeMetalMaterial(0x64748b, 0.9, 0.2));
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, -0.31, 0.52);
    arms.rightElbow.add(carbine, barrel);
  } else {
    // Lookout binoculars held up
    const binocMat = makeMetalMaterial(0x18181b, 0.75, 0.3);
    for (const side of [-0.038, 0.038]) {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.13, 8), binocMat);
      tube.rotation.x = Math.PI / 2;
      tube.position.set(side, -0.3, 0.14);
      arms.rightElbow.add(tube);
    }
  }

  const legs = buildLegs(bodyPivot, pantsMat, bootMat, 0.94);

  group.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && !o.userData.noShadow) {
      o.castShadow = true;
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
    hitMeshes: [],
  };
}

// Shared contoured geometry & PBR material pools so 140+ residents render at 60fps with realistic detail
let pedCache: {
  torsoGeo: THREE.LatheGeometry;
  headGeo: THREE.SphereGeometry;
  eyeGeo: THREE.SphereGeometry;
  hairGeo: THREE.SphereGeometry;
  capDomeGeo: THREE.SphereGeometry;
  capBrimGeo: THREE.CylinderGeometry;
  bagGeo: THREE.CapsuleGeometry;
  armGeo: THREE.LatheGeometry;
  foreGeo: THREE.LatheGeometry;
  handGeo: THREE.SphereGeometry;
  legGeo: THREE.LatheGeometry;
  bootGeo: THREE.CapsuleGeometry;
  shirtMats: THREE.MeshPhysicalMaterial[];
  pantsMats: THREE.MeshPhysicalMaterial[];
  skinMats: THREE.MeshPhysicalMaterial[];
  hairMats: THREE.MeshPhysicalMaterial[];
  eyeMat: THREE.MeshBasicMaterial;
  shoeMat: THREE.MeshStandardMaterial;
  bagMat: THREE.MeshStandardMaterial;
} | null = null;

function getPedCache() {
  if (pedCache) return pedCache;
  pedCache = {
    torsoGeo: createSculptedTorsoGeometry(0.24, 0.18, 0.2, 0.58, 12),
    headGeo: new THREE.SphereGeometry(0.195, 12, 10),
    eyeGeo: new THREE.SphereGeometry(0.02, 6, 6),
    hairGeo: new THREE.SphereGeometry(0.208, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    capDomeGeo: new THREE.SphereGeometry(0.216, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
    capBrimGeo: new THREE.CylinderGeometry(0.16, 0.18, 0.018, 10, 1, false, -Math.PI * 0.4, Math.PI * 0.8),
    bagGeo: new THREE.CapsuleGeometry(0.11, 0.16, 6, 8),
    armGeo: createContouredLimbGeometry(0.068, 0.072, 0.056, 0.3, 0.5, 8),
    foreGeo: createContouredLimbGeometry(0.058, 0.06, 0.045, 0.26, 0.6, 8),
    handGeo: new THREE.SphereGeometry(0.046, 6, 6),
    legGeo: createContouredLimbGeometry(0.088, 0.084, 0.058, 0.58, 0.68, 8),
    bootGeo: new THREE.CapsuleGeometry(0.065, 0.12, 4, 8),
    shirtMats: [0x2563eb, 0xd97706, 0xdc2626, 0x059669, 0x7c3aed, 0xea580c, 0x334155, 0x475569].map(
      (c) => makeClothMaterial(c, false, true)
    ),
    pantsMats: [0x1f2937, 0x1e3a8a, 0x334155, 0x451a03].map((c) => makeClothMaterial(c)),
    skinMats: [0xe8bfa0, 0xd8a888, 0x9a6b4c, 0x6b4226].map((c) => makeSkinMaterial(c)),
    hairMats: [0x0f172a, 0x451a03, 0x92400e, 0xd97706].map((c) => makeHairMaterial(c)),
    eyeMat: new THREE.MeshBasicMaterial({ color: 0x0f172a }),
    shoeMat: new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88 }),
    bagMat: new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78 }),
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
    backpack.scale.set(1.25, 1.0, 0.72);
    backpack.position.set(0, 0.32, -0.17);
    torsoGroup.add(backpack);
  }

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.74;
  const head = new THREE.Mesh(c.headGeo, skinMat);
  head.scale.set(0.95, 1.06, 1.02);
  const hair = new THREE.Mesh(c.hairGeo, hairMat);
  hair.position.y = 0.02;
  const eyeL = new THREE.Mesh(c.eyeGeo, c.eyeMat);
  eyeL.position.set(-0.062, 0.02, 0.175);
  const eyeR = new THREE.Mesh(c.eyeGeo, c.eyeMat);
  eyeR.position.set(0.062, 0.02, 0.175);
  headGroup.add(head, hair, eyeL, eyeR);
  if (seed % 4 === 0) {
    const capDome = new THREE.Mesh(c.capDomeGeo, shirtMat);
    capDome.position.y = 0.045;
    const brim = new THREE.Mesh(c.capBrimGeo, shirtMat);
    brim.position.set(0, 0.088, 0.155);
    brim.rotation.x = 0.16;
    headGroup.add(capDome, brim);
  }
  torsoGroup.add(headGroup);

  const makeArm = (side: number) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.265, 0.5, 0);
    const upper = new THREE.Mesh(c.armGeo, shirtMat);
    upper.position.y = -0.14;
    const fore = new THREE.Mesh(c.foreGeo, skinMat);
    fore.position.y = -0.38;
    const hand = new THREE.Mesh(c.handGeo, skinMat);
    hand.position.y = -0.52;
    arm.add(upper, fore, hand);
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
    boot.rotation.x = Math.PI / 2;
    boot.scale.set(1.0, 1.0, 0.65);
    boot.position.set(0, -0.718, 0.05);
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

let vehicleCache: {
  glassMat: THREE.MeshPhysicalMaterial;
  tireMat: THREE.MeshStandardMaterial;
  rimMat: THREE.MeshPhysicalMaterial;
  chromeMat: THREE.MeshPhysicalMaterial;
  headlightMat: THREE.MeshBasicMaterial;
  taillightMat: THREE.MeshBasicMaterial;
  sedanGeo: THREE.ExtrudeGeometry;
  wheelGeo: THREE.CylinderGeometry;
  rimGeo: THREE.CylinderGeometry;
  hubGeo: THREE.CylinderGeometry;
} | null = null;

function getVehicleCache() {
  if (vehicleCache) return vehicleCache;
  // Aerodynamic side-profile sedan silhouette extruded along X
  const s = new THREE.Shape();
  s.moveTo(-2.15, 0.34);
  s.lineTo(2.15, 0.34);
  s.lineTo(2.18, 0.62);
  s.lineTo(1.88, 0.88);
  s.lineTo(0.95, 0.96);
  s.lineTo(0.45, 1.48);
  s.lineTo(-0.78, 1.48);
  s.lineTo(-1.38, 0.98);
  s.lineTo(-2.08, 0.88);
  s.lineTo(-2.16, 0.56);
  s.closePath();

  const sedanGeo = new THREE.ExtrudeGeometry(s, {
    depth: 1.84,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  sedanGeo.center();
  sedanGeo.rotateY(-Math.PI / 2);

  vehicleCache = {
    glassMat: new THREE.MeshPhysicalMaterial({
      color: 0x0b1526,
      metalness: 0.15,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    }),
    tireMat: new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.9 }),
    rimMat: makeMetalMaterial(0xdbeafe, 0.94, 0.18),
    chromeMat: makeMetalMaterial(0xe2e8f0, 0.96, 0.18),
    headlightMat: new THREE.MeshBasicMaterial({ color: 0xfef9c3 }),
    taillightMat: new THREE.MeshBasicMaterial({ color: 0xef4444 }),
    sedanGeo,
    wheelGeo: new THREE.CylinderGeometry(0.36, 0.36, 0.26, 16),
    rimGeo: new THREE.CylinderGeometry(0.22, 0.22, 0.28, 12),
    hubGeo: new THREE.CylinderGeometry(0.08, 0.08, 0.3, 8),
  };
  return vehicleCache;
}

export function buildVehicleMesh(
  variant: "taxi" | "police" | "bus" | "truck",
  policeLights: { red: THREE.Mesh; blue: THREE.Mesh }[]
): THREE.Group {
  const g = new THREE.Group();
  const vc = getVehicleCache();

  if (variant === "bus") {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 2.55, 8.2),
      makeMetalMaterial(0x1d4ed8, 0.55, 0.32)
    );
    body.position.y = 1.66;
    const windows = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.92, 7.6), vc.glassMat);
    windows.position.set(0, 2.15, 0.1);
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(2.45, 0.24, 8.22),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    stripe.position.y = 1.25;
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.24, 0.18), vc.tireMat);
    frontBumper.position.set(0, 0.48, 4.14);
    const acPod1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.24, 1.8), vc.chromeMat);
    acPod1.position.set(0, 3.04, 1.2);
    const acPod2 = acPod1.clone();
    acPod2.position.z = -1.8;
    const destSign = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.24, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    destSign.position.set(0, 2.74, 4.12);
    g.add(body, windows, stripe, frontBumper, acPod1, acPod2, destSign);
    for (const sx of [-0.82, 0.82]) {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), vc.headlightMat);
      hl.position.set(sx, 0.82, 4.12);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.06), vc.taillightMat);
      tl.position.set(sx, 0.92, -4.12);
      g.add(hl, tl);
    }
  } else if (variant === "truck") {
    const cab = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.1, 2.2),
      makeMetalMaterial(0xdc2626, 0.62, 0.26)
    );
    cab.position.set(0, 1.38, 2.2);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.78, 0.12), vc.glassMat);
    windshield.position.set(0, 1.82, 3.28);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.58, 0.1), vc.chromeMat);
    grille.position.set(0, 0.95, 3.31);
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.24, 0.16), vc.chromeMat);
    frontBumper.position.set(0, 0.48, 3.32);
    const cargo = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 2.45, 4.9),
      makeMetalMaterial(0xe2e8f0, 0.42, 0.42)
    );
    cargo.position.set(0, 1.54, -1.4);
    const fuelTank = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.1, 10), vc.chromeMat);
    fuelTank.rotation.x = Math.PI / 2;
    fuelTank.position.set(-1.05, 0.52, 1.6);
    g.add(cab, windshield, grille, frontBumper, cargo, fuelTank);
    for (const sx of [-1.14, 1.14]) {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.85, 8), vc.chromeMat);
      stack.position.set(sx, 2.05, 1.18);
      g.add(stack);
    }
    for (const sx of [-0.82, 0.82]) {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), vc.headlightMat);
      hl.position.set(sx, 0.78, 3.32);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.06), vc.taillightMat);
      tl.position.set(sx, 0.64, -3.86);
      g.add(hl, tl);
    }
  } else {
    const isPolice = variant === "police";
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: isPolice ? 0x0f172a : 0xfacc15,
      metalness: 0.62,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const chassis = new THREE.Mesh(vc.sedanGeo, bodyMat);
    chassis.position.y = 0.92;

    // Tinted wrap-around cabin glass & sloped front/rear windshields
    const cabinGlass = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.46, 1.75), vc.glassMat);
    cabinGlass.position.set(0, 1.24, -0.15);
    const windFront = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.58, 0.08), vc.glassMat);
    windFront.position.set(0, 1.24, 0.76);
    windFront.rotation.x = -0.68;
    const windRear = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.56, 0.08), vc.glassMat);
    windRear.position.set(0, 1.24, -1.04);
    windRear.rotation.x = 0.68;

    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.08), vc.chromeMat);
    grille.position.set(0, 0.64, 2.2);
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.18, 0.12), vc.tireMat);
    rearBumper.position.set(0, 0.44, -2.16);
    g.add(chassis, cabinGlass, windFront, windRear, grille, rearBumper);

    if (isPolice) {
      // Width 1.99 > beveled chassis 1.96 so police white doors never z-fight!
      const doors = new THREE.Mesh(
        new THREE.BoxGeometry(1.99, 0.52, 1.56),
        makeMetalMaterial(0xf8fafc, 0.55, 0.24)
      );
      doors.position.set(0, 0.72, -0.08);
      const pushBar = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.34, 0.14), vc.tireMat);
      pushBar.position.set(0, 0.56, 2.25);
      const barFrame = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.08, 0.2), vc.tireMat);
      barFrame.position.set(0, 1.53, -0.15);
      const red = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.14, 0.24),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      red.position.set(-0.28, 1.58, -0.15);
      const blue = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.14, 0.24),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      blue.position.set(0.28, 1.58, -0.15);
      g.add(doors, pushBar, barFrame, red, blue);
      policeLights.push({ red, blue });
    } else {
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.2, 0.28),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      sign.position.set(0, 1.58, -0.15);
      g.add(sign);
    }

    // LED headlights + red taillights + side mirrors
    for (const sx of [-0.68, 0.68]) {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), vc.headlightMat);
      hl.scale.set(1.2, 0.85, 0.5);
      hl.position.set(sx, 0.72, 2.18);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.06), vc.taillightMat);
      tl.position.set(sx, 0.78, -2.18);
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.14), bodyMat);
      mirror.position.set(sx * 1.48, 1.04, 0.55);
      g.add(hl, tl, mirror);
    }
  }

  for (const wx of [-0.98, 0.98]) {
    for (const wz of [-1.45, 1.45]) {
      const wheel = new THREE.Mesh(vc.wheelGeo, vc.tireMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.36, wz);
      const rim = new THREE.Mesh(vc.rimGeo, vc.rimMat);
      rim.rotation.z = Math.PI / 2;
      rim.position.set(wx, 0.36, wz);
      const hub = new THREE.Mesh(vc.hubGeo, vc.chromeMat);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(wx, 0.36, wz);
      g.add(wheel, rim, hub);
    }
  }

  return g;
}

export { getStoneNormal, getWoodNormal, getMetalNormal };
