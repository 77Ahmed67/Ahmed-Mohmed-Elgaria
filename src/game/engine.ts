import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { AvengersAudio } from "./audio";
import { getContactShadowTexture } from "./textures";
import {
  buildAllyRig,
  buildEnemyRig,
  buildHeroRig,
  buildPedestrianRig,
  buildProjectileMesh,
  buildTargetStructure,
  buildUrnMesh,
  CharacterRig,
  EnemyKind,
} from "./models";
import {
  CHAPTERS,
  ComboRank,
  Difficulty,
  GameState,
  HEROES,
  HeroId,
  HudState,
  INITIAL_HUD,
  MapTheme,
  MISSIONS,
  MissionDef,
  MobileSettings,
  SECTORS,
  isMobileDevice,
  loadMobileSettings,
} from "./types";
import {
  BuildingCollider,
  BuildingInterior,
  buildWorldEnvironment,
  WorldEnvironment,
} from "./world";

const HIGH_SCORE_KEY = "avengers_3d_high_v1";
const _upAxis = new THREE.Vector3(0, 1, 0);
const _beamDir = new THREE.Vector3();
const _beamStart = new THREE.Vector3();
const _beamEnd = new THREE.Vector3();

export interface EngineCallbacks {
  onHudChange: (hud: HudState) => void;
  onStateChange: (state: GameState) => void;
  onMissionVictory: (missionId: number, isBoss: boolean, isFinal: boolean) => void;
}

interface EnemyEntity {
  id: number;
  kind: EnemyKind;
  rig: CharacterRig;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rotY: number;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  radius: number;
  attackCooldown: number;
  staggerTimer: number;
  freezeTimer: number;
  burnTimer: number;
  levitateTimer: number;
  bleedTimer: number;
  slowTimer: number;
  weakenTimer: number;
  blindTimer: number;
  aiPhase: number;
  isBoss: boolean;
  finisherReady: boolean;
}

interface AllyEntity {
  role: "oracle" | "spartan_ally";
  rig: CharacterRig;
  x: number;
  z: number;
  rotY: number;
  hp: number;
  maxHp: number;
  rescued: boolean;
  attackCooldown: number;
}

interface StructureEntity {
  kind: "shrine" | "gate" | "altar";
  mesh: THREE.Group;
  x: number;
  z: number;
  hp: number;
  maxHp: number;
  radius: number;
}

interface UrnEntity {
  kind: "health" | "rage";
  mesh: THREE.Group;
  x: number;
  z: number;
  active: boolean;
}

interface OrbEntity {
  kind: "health" | "rage";
  mesh: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  vy: number;
  life: number;
}

interface ProjectileEntity {
  mesh: THREE.Group;
  fromPlayer: boolean;
  toolKind: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  damage: number;
  life: number;
  bouncesLeft: number;
  returning: boolean;
  hitIds: Set<number>;
  pierce: boolean;
  explodeRadius: number;
  freezeDur: number;
  slowDur?: number;
  weakenDur?: number;
  blindDur?: number;
  pullTarget: boolean;
  homingTarget?: EnemyEntity;
}

interface VfxMesh {
  mesh: THREE.Object3D;
  life: number;
  maxLife: number;
  growSpeed?: number;
  riseSpeed?: number;
  fade?: boolean;
}

interface PedestrianEntity {
  rig: CharacterRig;
  x: number;
  z: number;
  axis: "x" | "z";
  dir: 1 | -1;
  speed: number;
  limit: number;
  phase: number;
}

export class AvengersGameEngine {
  private container: HTMLElement;
  private audio: AvengersAudio;
  private callbacks: EngineCallbacks;

  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private isSoftwareGl = false;
  private hemiLight: THREE.HemisphereLight;
  private keyLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;

  private worldEnv: WorldEnvironment | null = null;
  private worldContainer = new THREE.Group();
  private entitiesContainer = new THREE.Group();
  private vfxContainer = new THREE.Group();

  private playerRig: CharacterRig | null = null;
  private playerShadowDisc: THREE.Mesh | null = null;
  private webLine: THREE.Line | null = null;
  private webAnchor: THREE.Vector3 | null = null;
  private pedestrianList: PedestrianEntity[] = [];

  private gameState: GameState = "TITLE_MENU";
  private difficulty: Difficulty = "spartan";
  private currentHeroId: HeroId = "ironman";
  private currentMapTheme: MapTheme = "newyork";
  private currentMissionId = 1;
  private currentMission: MissionDef = MISSIONS[0];
  private hitStopTimer = 0;
  private missionElapsed = 0;
  private missionTimeLimit = 180;
  private previewZoomTimer = 0;
  private cutsceneMode: "none" | "chapter" | "finale" = "none";
  private cutsceneSquadGroup = new THREE.Group();
  private cutsceneSquadRigs: CharacterRig[] = [];

  // Player Physics & Combat State
  private px = 0;
  private py = 0;
  private pz = 14;
  private pvx = 0;
  private pvy = 0;
  private pvz = 0;
  private pRotY = Math.PI;
  private prevRotY = Math.PI;
  private flightBlend = 0;
  private flightBank = 0;
  private flightPitch = 0;
  private flightTrailTimer = 0;
  private sonicRingTimer = 0;
  private peakFallSpeed = 0;
  private landingTimer = 0;
  private landingDuration = 0.28;
  private landingIntensity = 0;
  private fallStreakTimer = 0;
  private onGround = true;
  private isFlying = false;
  private isSwinging = false;
  private wallClimbing = false;
  private wallJumpOffTimer = 0;
  private wallFaceX = 0;
  private wallFaceZ = 0;
  private descendHeld = false;
  private ascendHeld = false;

  private hp = 138;
  private maxHp = 138;
  private rage = 35;
  private maxRage = 100;
  private rageActiveTimer = 0;
  private comboStep = 0;
  private attackAnimTimer = 0;
  private attackKind: "light" | "heavy" | "signature" | "throw" | "finisher" | "none" = "none";
  private lightCooldown = 0;
  private heavyCooldown = 0;
  private heavyMaxCooldown = 3.2;
  private signatureCooldown = 0;
  private signatureMaxCooldown = 0.18;
  private heroPowerCooldown = 0;
  private heroPowerMaxCooldown = 7.5;
  private heroBuffTimer = 0;
  private solarRegenTimer = 0;
  private vibraniumCharge = 0;
  private magicShieldHp = 0;
  private hulkQuakeTimer = 0;
  private hulkQuakeTick = 0;
  private webStormTimer = 0;
  private webStormTick = 0;
  private webStormCenter = { x: 0, z: 0 };
  private solarDiveTimer = 0;
  private parryCooldown = 0;
  private parryMaxCooldown = 0;
  private parryActiveTimer = 0;
  private defensePulseTimer = 0;
  private defenseHeld = false;

  private dashCharges = 2;
  private maxDashCharges = 2;
  private dashRechargeTimer = 0;
  private dashTimer = 0;

  // Upgrades
  private damageMultiplier = 1;
  private reachMultiplier = 1;
  private speedMultiplier = 1;
  private rageGainMultiplier = 1;
  private toolMultiplier = 1;
  private burnOnHit = false;
  private lifeStealOnKill = 0;

  // Score & Combo
  private score = 0;
  private highScore = 0;
  private kills = 0;
  private comboCount = 0;
  private comboDecayTimer = 0;

  // Mission Tracking
  private enemies: EnemyEntity[] = [];
  private allies: AllyEntity[] = [];
  private structures: StructureEntity[] = [];
  private urns: UrnEntity[] = [];
  private orbs: OrbEntity[] = [];
  private projectiles: ProjectileEntity[] = [];
  private vfx: VfxMesh[] = [];
  private nextEnemyId = 1;

  private missionWave = 1;
  private objectiveCurrent = 0;
  private objectiveTarget = 3;
  private objectiveText = "";
  private meteorTimer = 0;
  private pendingMeteors: { x: number; z: number; timer: number }[] = [];
  private bannerText: string | null = null;
  private bannerTimer = 0;
  private currentInteriorName: string | null = null;

  // Open-world Roaming Portal (between cleared zones)
  private isRoaming = false;
  private sectorPortal: THREE.Group | null = null;
  private nextZoneCoord: { x: number; z: number; name: string } | null = null;
  private pendingNextMissionId = 2;

  // Camera & Input
  private cameraMode: "shoulder" | "tactical" = "shoulder";
  private camYaw = 0;
  private camPitch = 0.24;
  private screenShake = 0;
  private pointerDrag = false;
  private pointerDragged = false;
  private pointerDownButton = 0;
  private pointerDownX = 0;
  private pointerDownY = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private touchCamId: number | null = null;
  private lastTouchCamX = 0;
  private lastTouchCamY = 0;
  private touchCamSensitivity = 1.15;
  private keys = new Set<string>();
  private touchMove = { x: 0, y: 0 };

  private animFrameId = 0;
  private clock = new THREE.Clock();
  private hudThrottle = 0;
  private animTime = 0;
  private resizeObserver: ResizeObserver | null = null;

  constructor(container: HTMLElement, audio: AvengersAudio, callbacks: EngineCallbacks) {
    this.container = container;
    this.audio = audio;
    this.callbacks = callbacks;

    try {
      const saved = localStorage.getItem(HIGH_SCORE_KEY);
      if (saved) this.highScore = Number(saved) || 0;
    } catch {
      this.highScore = 0;
    }

    // Software GL detection
    const testCanvas = document.createElement("canvas");
    const gl = testCanvas.getContext("webgl2") || testCanvas.getContext("webgl");
    let isSoftwareGl = false;
    if (gl) {
      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      const rendererName = dbg
        ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
        : String(gl.getParameter(gl.RENDERER));
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererName);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
    this.isSoftwareGl = isSoftwareGl;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0f172a);
    this.scene.fog = new THREE.FogExp2(0x1e293b, 0.00085);

    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    this.camera = new THREE.PerspectiveCamera(58, w / h, 0.1, 1650);
    this.camera.position.set(0, 6, 22);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: "high-performance",
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = !isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(this.renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.62;
    pmrem.dispose();

    this.hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.48);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff7ed, 1.38);
    this.keyLight.position.set(35, 65, 28);
    this.keyLight.castShadow = !isSoftwareGl;
    this.keyLight.shadow.mapSize.set(isSoftwareGl ? 1024 : 2048, isSoftwareGl ? 1024 : 2048);
    this.keyLight.shadow.camera.near = 5;
    this.keyLight.shadow.camera.far = 210;
    this.keyLight.shadow.bias = -0.0004;
    this.keyLight.shadow.normalBias = 0.025;
    this.keyLight.shadow.radius = 2.4;
    const d = 62;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    this.rimLight = new THREE.DirectionalLight(0x38bdf8, 0.32);
    this.rimLight.position.set(-40, 32, -35);
    this.scene.add(this.rimLight);

    // Contact shadow disc grounded under hero
    this.playerShadowDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 2.6),
      new THREE.MeshBasicMaterial({
        map: getContactShadowTexture(),
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    );
    this.playerShadowDisc.rotation.x = -Math.PI / 2;
    this.playerShadowDisc.position.set(this.px, 0.03, this.pz);
    this.scene.add(this.playerShadowDisc);

    this.scene.add(this.worldContainer, this.entitiesContainer, this.vfxContainer, this.cutsceneSquadGroup);

    this.loadWorld(this.currentMapTheme);
    this.spawnPlayer(this.currentHeroId);

    if (!isSoftwareGl) {
      this.composer = new EffectComposer(this.renderer);
      this.composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.composer.setSize(w, h);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.18, 0.32, 0.94);
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(new OutputPass());
    }

    this.bindInputs();
    this.applyMobileSettings(loadMobileSettings());

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);
    window.addEventListener("resize", this.handleResize);

    this.emitHud();
    this.loop();
  }

  public applyMobileSettings(settings: MobileSettings) {
    this.touchCamSensitivity = settings.cameraSensitivity;
    const isBalanced =
      settings.graphics === "balanced" || (settings.graphics === "auto" && isMobileDevice());
    const dprCap = this.isSoftwareGl ? 1 : isBalanced ? 1.35 : 2;
    const targetDpr = Math.min(window.devicePixelRatio || 1, dprCap);
    this.renderer.setPixelRatio(targetDpr);
    if (this.composer) {
      this.composer.setPixelRatio(targetDpr);
    }
    if (this.bloomPass) {
      this.bloomPass.enabled = !isBalanced;
    }
    const targetShadowSize = this.isSoftwareGl || isBalanced ? 1024 : 2048;
    if (this.keyLight.shadow.mapSize.width !== targetShadowSize) {
      this.keyLight.shadow.mapSize.set(targetShadowSize, targetShadowSize);
      if (this.keyLight.shadow.map) {
        this.keyLight.shadow.map.dispose();
        this.keyLight.shadow.map = null;
      }
    }
    this.handleResize();
  }

  private handleResize = () => {
    if (!this.container) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (this.composer) {
      this.composer.setSize(w, h);
    }
    if (this.bloomPass) {
      this.bloomPass.setSize(w, h);
    }
  };

  private bindInputs() {
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    const dom = this.renderer.domElement;
    dom.style.touchAction = "none";
    dom.addEventListener("mousedown", this.onMouseDown);
    window.addEventListener("mousemove", this.onMouseMove);
    window.addEventListener("mouseup", this.onMouseUp);
    dom.addEventListener("touchstart", this.onCanvasTouchStart, { passive: true });
    dom.addEventListener("touchmove", this.onCanvasTouchMove, { passive: true });
    dom.addEventListener("touchend", this.onCanvasTouchEnd);
    dom.addEventListener("touchcancel", this.onCanvasTouchEnd);
    dom.addEventListener("contextmenu", this.onContextMenu);
  }

  private unbindInputs() {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    const dom = this.renderer.domElement;
    dom.removeEventListener("mousedown", this.onMouseDown);
    window.removeEventListener("mousemove", this.onMouseMove);
    window.removeEventListener("mouseup", this.onMouseUp);
    dom.removeEventListener("touchstart", this.onCanvasTouchStart);
    dom.removeEventListener("touchmove", this.onCanvasTouchMove);
    dom.removeEventListener("touchend", this.onCanvasTouchEnd);
    dom.removeEventListener("touchcancel", this.onCanvasTouchEnd);
    dom.removeEventListener("contextmenu", this.onContextMenu);
  }

  private onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  private onCanvasTouchStart = (e: TouchEvent) => {
    this.audio.unlock();
    if (this.gameState !== "PLAYING" || this.touchCamId !== null) return;
    const t = e.changedTouches[0];
    if (!t) return;
    this.touchCamId = t.identifier;
    this.lastTouchCamX = t.clientX;
    this.lastTouchCamY = t.clientY;
  };

  private onCanvasTouchMove = (e: TouchEvent) => {
    if (this.gameState !== "PLAYING" || this.touchCamId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === this.touchCamId) {
        const dx = t.clientX - this.lastTouchCamX;
        const dy = t.clientY - this.lastTouchCamY;
        this.lastTouchCamX = t.clientX;
        this.lastTouchCamY = t.clientY;
        this.camYaw -= dx * 0.006 * this.touchCamSensitivity;
        this.camPitch = THREE.MathUtils.clamp(
          this.camPitch + dy * 0.0045 * this.touchCamSensitivity,
          -0.35,
          0.85
        );
        break;
      }
    }
  };

  private onCanvasTouchEnd = (e: TouchEvent) => {
    if (this.touchCamId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === this.touchCamId) {
        this.touchCamId = null;
        break;
      }
    }
  };

  private onMouseDown = (e: MouseEvent) => {
    if (this.gameState !== "PLAYING") return;
    this.audio.unlock();
    if (e.button === 0 || e.button === 2) {
      this.pointerDrag = true;
      this.pointerDragged = false;
      this.pointerDownButton = e.button;
      this.pointerDownX = e.clientX;
      this.pointerDownY = e.clientY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    } else if (e.button === 1) {
      e.preventDefault();
      this.triggerToolThrow();
    }
  };

  private onMouseMove = (e: MouseEvent) => {
    if (this.gameState !== "PLAYING") return;
    if (document.pointerLockElement === this.renderer.domElement) {
      this.camYaw -= e.movementX * 0.0032;
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + e.movementY * 0.0024, -0.35, 0.85);
    } else if (this.pointerDrag) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      if (Math.hypot(e.clientX - this.pointerDownX, e.clientY - this.pointerDownY) > 6) {
        this.pointerDragged = true;
      }
      this.camYaw -= dx * 0.0055;
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.0042, -0.35, 0.85);
    }
  };

  private onMouseUp = (e: MouseEvent) => {
    if (this.pointerDrag && !this.pointerDragged && this.gameState === "PLAYING") {
      if (this.pointerDownButton === 0 && e.button === 0) {
        this.triggerLightAttack();
      } else if (this.pointerDownButton === 2 && e.button === 2) {
        this.triggerHeavyAttack();
      }
    }
    this.pointerDrag = false;
    this.pointerDragged = false;
  };

  private onKeyDown = (e: KeyboardEvent) => {
    const code = e.code;
    if (code === "Escape") {
      if (this.gameState === "PLAYING") {
        this.pause();
      } else if (this.gameState === "PAUSED") {
        this.resume();
      }
      return;
    }

    if (this.gameState !== "PLAYING") return;
    if (
      ["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(code)
    ) {
      e.preventDefault();
    }

    const wasDown = this.keys.has(code);
    this.keys.add(code);
    this.audio.unlock();

    if (wasDown) return;

    if (code === "Space") this.toggleFlightOrSwing(true);
    else if (code === "KeyC") this.toggleDescend(true);
    else if (code === "KeyJ") this.triggerLightAttack();
    else if (code === "KeyK") this.triggerHeavyAttack();
    else if (code === "KeyQ") this.triggerToolThrow();
    else if (code === "KeyE") this.triggerDefense(true);
    else if (code === "KeyG") this.triggerSignatureSkill();
    else if (code === "KeyH") this.triggerHeroPower();
    else if (code === "KeyR") this.triggerRage();
    else if (code === "KeyF") this.triggerFinisher();
    else if (code === "ShiftLeft" || code === "ShiftRight") this.triggerDash();
    else if (code === "KeyV") this.toggleCamera();
  };

  private onKeyUp = (e: KeyboardEvent) => {
    const code = e.code;
    this.keys.delete(code);
    if (code === "KeyE") this.triggerDefense(false);
    if (code === "KeyC") this.toggleDescend(false);
    if (code === "Space" && this.isSwinging) {
      this.releaseWebSwing();
    }
  };

  private loadWorld(theme: MapTheme) {
    this.currentMapTheme = theme;
    this.worldContainer.clear();
    this.pedestrianList = [];

    const env = buildWorldEnvironment(theme);
    this.worldEnv = env;
    this.worldContainer.add(env.worldGroup);

    this.scene.background = new THREE.Color(env.bgColor);
    this.scene.fog = new THREE.FogExp2(env.fogColor, env.fogDensity);
    this.hemiLight.color.setHex(env.hemiSky);
    this.hemiLight.groundColor.setHex(env.hemiGround);
    this.hemiLight.intensity = env.hemiIntensity;
    this.keyLight.color.setHex(env.keyColor);
    this.keyLight.intensity = env.keyIntensity;
    this.rimLight.color.setHex(env.rimColor);
    this.rimLight.intensity = env.rimIntensity;

    // Spawn 140 diverse residents across city avenues, parks, and waterfront promenades
    if (theme === "newyork" || theme === "wakanda") {
      const avenues = [
        -440, -396, -352, -308, -264, -220, -176, -132, -88, -44,
        0, 44, 88, 132, 176, 220, 264, 308, 352,
      ];
      for (let i = 0; i < 140; i++) {
        const pedRig = buildPedestrianRig(i);
        const axis: "x" | "z" = i % 2 === 0 ? "z" : "x";
        const avenue = avenues[i % avenues.length];
        const sideOffset = (i % 2 === 0 ? 1 : -1) * 9.5;
        const pos = -400 + ((i * 67) % 800);
        const x = axis === "z" ? avenue + sideOffset : pos;
        const z = axis === "z" ? pos : avenue + sideOffset;
        pedRig.group.position.set(x, this.getStreetGroundY(x, z), z);
        this.worldContainer.add(pedRig.group);
        this.pedestrianList.push({
          rig: pedRig,
          x,
          z,
          axis,
          dir: i % 3 === 0 ? -1 : 1,
          speed: 2.1 + (i % 4) * 0.4,
          limit: 395,
          phase: i * 1.1,
        });
      }
    }
  }

  private getStreetGroundY(x: number, z: number): number {
    const onRoadX = Math.abs(Math.round(x / 44) * 44 - x) < 7.08;
    const onRoadZ = Math.abs(Math.round(z / 44) * 44 - z) < 7.08;
    return !onRoadX && !onRoadZ ? 0.28 : 0.05;
  }

  private spawnPlayer(heroId: HeroId) {
    this.currentHeroId = heroId;
    if (this.playerRig) {
      this.entitiesContainer.remove(this.playerRig.group);
    }
    if (this.webLine) {
      this.vfxContainer.remove(this.webLine);
      this.webLine = null;
    }

    const rig = buildHeroRig(heroId);
    rig.group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh && !obj.userData.noShadow) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    this.playerRig = rig;
    this.entitiesContainer.add(rig.group);

    const def = HEROES[heroId];
    this.maxHp = def.maxHp;
    this.hp = def.maxHp;
    rig.group.position.set(this.px, this.py, this.pz);
  }

  public previewHero(heroId: HeroId) {
    this.spawnPlayer(heroId);
    this.emitHud();
  }

  public previewMap(mapTheme: MapTheme, missionId: number) {
    this.currentMissionId = missionId;
    const m = MISSIONS[missionId - 1] || MISSIONS[0];
    this.currentMission = m;
    if (mapTheme !== this.currentMapTheme) {
      this.loadWorld(mapTheme);
    }
    this.emitHud();
  }

  public startNewCampaign(heroId: HeroId, difficulty: Difficulty, mapTheme: MapTheme) {
    this.difficulty = difficulty;
    this.currentHeroId = heroId;
    this.score = 0;
    this.kills = 0;
    this.comboCount = 0;
    this.rage = 35;
    this.rageActiveTimer = 0;
    this.heroPowerCooldown = 0;
    this.heroBuffTimer = 0;
    this.solarRegenTimer = 0;
    this.vibraniumCharge = 0;
    this.magicShieldHp = 0;
    this.hulkQuakeTimer = 0;
    this.webStormTimer = 0;
    this.solarDiveTimer = 0;
    this.damageMultiplier = 1;
    this.reachMultiplier = 1;
    this.speedMultiplier = 1;
    this.rageGainMultiplier = 1;
    this.toolMultiplier = 1;
    this.burnOnHit = false;
    this.lifeStealOnKill = 0;

    if (mapTheme !== this.currentMapTheme) {
      this.loadWorld(mapTheme);
    }
    this.spawnPlayer(heroId);
    this.startMission(this.currentMissionId || 1, true);
  }

  public triggerHeroSelectZoom() {
    this.previewZoomTimer = 0.36;
  }

  private addShake(amount: number) {
    this.screenShake = Math.min(0.24, Math.max(this.screenShake, amount));
  }

  public startChapterCutscene(completedChapter: number) {
    this.cutsceneMode = "chapter";
    this.cutsceneSquadGroup.clear();
    this.cutsceneSquadRigs = [];

    const ch = CHAPTERS[Math.max(0, Math.min(CHAPTERS.length - 1, completedChapter - 1))];
    const partnerIds = ch.squadHeroIds.filter((id) => id !== this.currentHeroId).slice(0, 5);
    const groundY = this.worldEnv ? this.worldEnv.groundHeightAt(this.px, this.pz) : 0;
    partnerIds.forEach((hid, idx) => {
      const rig = buildHeroRig(hid);
      const angle = ((idx - 2) * 0.48) + this.pRotY + Math.PI;
      const dist = 3.6 + Math.abs(idx - 2) * 0.85;
      const hx = this.px + Math.sin(angle) * dist;
      const hz = this.pz + Math.cos(angle) * dist;
      const hy = this.worldEnv ? this.worldEnv.groundHeightAt(hx, hz) : groundY;
      rig.group.position.set(hx, hy, hz);
      rig.group.rotation.y = this.pRotY;
      this.cutsceneSquadGroup.add(rig.group);
      this.cutsceneSquadRigs.push(rig);
    });

    const restoreRatio = Math.min(1, completedChapter / 6);
    const dusk = new THREE.Color(0x0f172a);
    const clearedSky = new THREE.Color(0x0e7490).lerp(new THREE.Color(0x10b981), restoreRatio * 0.55);
    const blendedBg = dusk.clone().lerp(clearedSky, 0.35 + restoreRatio * 0.45);
    this.scene.background = blendedBg;
    this.scene.fog = new THREE.FogExp2(blendedBg.getHex(), 0.00068);
    this.hemiLight.color.setHex(0xa7f3d0).lerp(new THREE.Color(0xbae6fd), 1 - restoreRatio);
    this.keyLight.intensity = 1.35 + restoreRatio * 0.35;
    this.rimLight.color.setHex(0x34d399);
    this.rimLight.intensity = 0.55;
  }

  public endChapterCutscene() {
    this.cutsceneMode = "none";
    this.cutsceneSquadGroup.clear();
    this.cutsceneSquadRigs = [];
    if (this.worldEnv) {
      this.scene.background = new THREE.Color(this.worldEnv.bgColor);
      this.scene.fog = new THREE.FogExp2(this.worldEnv.fogColor, this.worldEnv.fogDensity);
      this.hemiLight.color.setHex(this.worldEnv.hemiSky);
      this.hemiLight.groundColor.setHex(this.worldEnv.hemiGround);
      this.hemiLight.intensity = this.worldEnv.hemiIntensity;
      this.keyLight.color.setHex(this.worldEnv.keyColor);
      this.keyLight.intensity = this.worldEnv.keyIntensity;
      this.rimLight.color.setHex(this.worldEnv.rimColor);
      this.rimLight.intensity = this.worldEnv.rimIntensity;
    }
  }

  public applyGreenRestorationLighting() {
    this.cutsceneMode = "finale";
    this.cutsceneSquadGroup.clear();
    this.cutsceneSquadRigs = [];

    const ch = CHAPTERS[CHAPTERS.length - 1];
    const allyIds = ch.squadHeroIds.filter((id) => id !== this.currentHeroId).slice(0, 11);
    allyIds.forEach((hid, idx) => {
      const rig = buildHeroRig(hid);
      const row = Math.floor(idx / 6);
      const col = (idx % 6) - 2.5;
      const sideAngle = this.pRotY + Math.PI + col * 0.36;
      const dist = 4.2 + row * 2.4;
      const hx = this.px + Math.sin(sideAngle) * dist;
      const hz = this.pz + Math.cos(sideAngle) * dist;
      const hy = this.worldEnv ? this.worldEnv.groundHeightAt(hx, hz) : 0;
      rig.group.position.set(hx, hy, hz);
      rig.group.rotation.y = this.pRotY;
      this.cutsceneSquadGroup.add(rig.group);
      this.cutsceneSquadRigs.push(rig);
    });

    this.scene.background = new THREE.Color(0x064e3b);
    this.scene.fog = new THREE.FogExp2(0x10b981, 0.00055);
    this.hemiLight.color.setHex(0x6ee7b7);
    this.hemiLight.groundColor.setHex(0x064e3b);
    this.hemiLight.intensity = 0.85;
    this.keyLight.color.setHex(0xd1fae5);
    this.keyLight.intensity = 1.65;
    this.rimLight.color.setHex(0x34d399);
    this.rimLight.intensity = 0.9;
  }

  public startMission(missionId: number, resetPos = false) {
    this.endChapterCutscene();
    this.hitStopTimer = 0;
    this.missionElapsed = 0;
    const clamped = Math.max(1, Math.min(120, missionId));
    this.currentMissionId = clamped;
    this.currentMission = MISSIONS[clamped - 1];
    this.missionTimeLimit = this.currentMission.isBossMission ? 240 : 180;
    this.clearMissionEntities();

    const sector = SECTORS[(this.currentMission.chapter - 1) % SECTORS.length];
    if (resetPos || this.isRoaming) {
      const safeStart = this.resolvePointOutsideBuildings(sector.x, 0, sector.z - 16, 0.85);
      this.px = safeStart.x;
      this.pz = safeStart.z;
      this.py = this.worldEnv ? this.worldEnv.groundHeightAt(this.px, this.pz) : 0;
      this.pvx = 0;
      this.pvy = 0;
      this.pvz = 0;
      this.pRotY = 0;
      this.camYaw = 0;
      this.isFlying = false;
      this.isSwinging = false;
      this.onGround = true;
      this.currentInteriorName = null;
    }

    this.isRoaming = false;
    this.heroPowerCooldown = 0;
    this.heroBuffTimer = 0;
    this.vibraniumCharge = 0;
    this.magicShieldHp = 0;
    this.hulkQuakeTimer = 0;
    this.webStormTimer = 0;
    this.solarDiveTimer = 0;
    this.nextZoneCoord = null;
    if (this.sectorPortal) {
      this.vfxContainer.remove(this.sectorPortal);
      this.sectorPortal = null;
    }

    this.setupMissionEntities(sector.x, sector.z);
    this.setState("PLAYING");
    this.showBanner(
      `الفصل ${this.currentMission.chapter} (${this.currentMission.chapterName}) — ${this.currentMission.title}`,
      3.8
    );
    this.emitHud();
  }

  private clearMissionEntities() {
    for (const e of this.enemies) this.entitiesContainer.remove(e.rig.group);
    for (const a of this.allies) this.entitiesContainer.remove(a.rig.group);
    for (const s of this.structures) this.entitiesContainer.remove(s.mesh);
    for (const u of this.urns) this.entitiesContainer.remove(u.mesh);
    for (const o of this.orbs) this.entitiesContainer.remove(o.mesh);
    for (const p of this.projectiles) this.vfxContainer.remove(p.mesh);
    for (const v of this.vfx) this.vfxContainer.remove(v.mesh);

    this.enemies = [];
    this.allies = [];
    this.structures = [];
    this.urns = [];
    this.orbs = [];
    this.projectiles = [];
    this.vfx = [];
    this.pendingMeteors = [];
    this.meteorTimer = 0;
    this.wallClimbing = false;
    this.parryActiveTimer = 0;
    this.defensePulseTimer = 0;
    this.defenseHeld = false;
    this.releaseWebSwing();
  }

  private resolvePointOutsideBuildings(
    x: number,
    y: number,
    z: number,
    radius: number
  ): { x: number; z: number } {
    if (!this.worldEnv) return { x, z };
    let rx = x;
    let rz = z;
    for (let pass = 0; pass < 2; pass++) {
      for (const b of this.worldEnv.buildings) {
        const bMinY = b.minY ?? 0;
        if (y >= b.height - 0.35 || y + 1.75 <= bMinY) continue;
        if (rx > b.minX - radius && rx < b.maxX + radius && rz > b.minZ - radius && rz < b.maxZ + radius) {
          const dLeft = Math.abs(rx - (b.minX - radius));
          const dRight = Math.abs(b.maxX + radius - rx);
          const dTop = Math.abs(rz - (b.minZ - radius));
          const dBot = Math.abs(b.maxZ + radius - rz);
          const m = Math.min(dLeft, dRight, dTop, dBot);
          if (m === dLeft) rx = b.minX - radius;
          else if (m === dRight) rx = b.maxX + radius;
          else if (m === dTop) rz = b.minZ - radius;
          else rz = b.maxZ + radius;
        }
      }
      if (y < 4.5) {
        for (const p of this.worldEnv.pillars) {
          const dxP = rx - p.x;
          const dzP = rz - p.z;
          const minR = p.r + radius;
          const dSq = dxP * dxP + dzP * dzP;
          if (dSq > 0.0001 && dSq < minR * minR) {
            const dP = Math.sqrt(dSq);
            rx = p.x + (dxP / dP) * minR;
            rz = p.z + (dzP / dP) * minR;
          }
        }
      }
    }
    return {
      x: THREE.MathUtils.clamp(rx, -545, 650),
      z: THREE.MathUtils.clamp(rz, -530, 495),
    };
  }

  private findSafeSpot(cx: number, cz: number, radius: number, angle: number): { x: number; z: number } {
    let x = cx + Math.cos(angle) * radius;
    let z = cz + Math.sin(angle) * radius;
    if (this.worldEnv) {
      for (const intr of this.worldEnv.interiors) {
        if (x > intr.minX - 2 && x < intr.maxX + 2 && z > intr.minZ - 2 && z < intr.maxZ + 2) {
          x = cx + (x - cx) * 0.35;
          z = cz + (z - cz) * 0.35;
        }
      }
      for (const b of this.worldEnv.buildings) {
        const bMinY = b.minY ?? 0;
        if (bMinY > 2.2) continue;
        if (x > b.minX - 2 && x < b.maxX + 2 && z > b.minZ - 2 && z < b.maxZ + 2) {
          x = cx + (x - cx) * 0.45;
          z = cz + (z - cz) * 0.45;
        }
      }
    }
    return { x, z };
  }

  private setupMissionEntities(cx: number, cz: number) {
    const m = this.currentMission;
    const diffScale = this.difficulty === "god" ? 1.38 : 1;
    const chapterScale = 1 + (m.chapter - 1) * 0.08;
    const scale = diffScale * chapterScale;

    this.missionWave = 1;
    this.objectiveCurrent = 0;

    // Spawn 6 destructible energy urns around sector
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.35;
      const spot = this.findSafeSpot(cx, cz, 22, ang);
      const kind: "health" | "rage" = i % 2 === 0 ? "health" : "rage";
      const mesh = buildUrnMesh(kind);
      mesh.position.set(spot.x, 0, spot.z);
      this.entitiesContainer.add(mesh);
      this.urns.push({ kind, mesh, x: spot.x, z: spot.z, active: true });
    }

    const chapterActionObjs: Record<number, {
      shrine: string;
      meteor: string;
      rescue: string;
      gates: string;
      phalanx: string;
      warlord: string;
      ambush: string;
    }> = {
      1: {
        shrine: "دمّر أجهزة التشويش وأمّن محيط المقر",
        meteor: "عطّل أبراج التشويش تحت القصف الأولي",
        rescue: "أنقذ كشّاف الفريق وحدّد نقاط الخطر",
        gates: "أغلق بوابات التسلل حول برج الأفنجرز",
        phalanx: "اكسر طوق الحصار الأمامي للمقر (6 وحدات)",
        warlord: "اسحق وحدات النخبة المهددة للمقر",
        ambush: "صدّ موجات التشويش الأولى بالتنسيق مع الأبطال",
      },
      2: {
        shrine: "دمّر حواجز الإغلاق وافتح مسار القوافل",
        meteor: "احمِ شحنة الإمدادات تحت القصف الجوي",
        rescue: "أنقذ مسؤول الإمداد اللوجستي وأمّن القافلة",
        gates: "افتح ممرات الإمداد الثلاث مع فريق الدعم",
        phalanx: "حطّم فرقة الدروع التي تغلق الطريق الرئيسي",
        warlord: "اقضِ على قاذفات الحصار على خط الإمداد",
        ambush: "تصدَّ لكمائن الطريق وحافظ على خطوط الإمداد",
      },
      3: {
        shrine: "فعّل أبراج الإشارة وشغّل قنوات الطوارئ",
        meteor: "حافظ على ربط الأبراج وسط القصف الجوي",
        rescue: "أنقذ مهندس الاتصالات في ميناء مانهاتن",
        gates: "دمّر مشوّشات الإشارة عند الموانئ والأبراج",
        phalanx: "طهر سطح البرج من فرقة الدروع التكتيكية",
        warlord: "اهزم حراس محطة البث المركزية",
        ambush: "احمِ أرصفة الميناء حتى تستقر قنوات الطوارئ",
      },
      4: {
        shrine: "أغلق بؤر الفوضى وامنع تمدد الانهيار",
        meteor: "صُدّ القصف الجوي فوق منطقة الإخلاء",
        rescue: "أجلِ المحاصرين في الضواحي المنهارة",
        gates: "حطّم بوابات الغزو المهددة لمناطق الإخلاء",
        phalanx: "احتوِ فرقة الاقتحام عند حزام الضاحية",
        warlord: "اهزم قادة موجات الفوضى الثقيلة",
        ambush: "احتوِ الموجات المتلاحقة واحمِ منطقة الإخلاء",
      },
      5: {
        shrine: "اخترق عقد الحماية واستخرج مفاتيح التشفير",
        meteor: "تجاوز كمائن القبو الرقمي تحت القصف",
        rescue: "أنقذ محلل الشيفرات واسترجع بيانات الاختراق",
        gates: "كسر طبقات الجدار الرقمي مع عميل الاختراق",
        phalanx: "اخترق فرقة الحراسة الرقمية المصفحة",
        warlord: "أسقط الحراس المدرعين في ممر القبو",
        ambush: "تصدَّ لكمائن القبو الرقمي المتلاحقة",
      },
      6: {
        shrine: "ثبّت صمامات النواة واكبح ارتفاع الطاقة",
        meteor: "امنع انهيار المفاعل وسط القصف العنيف",
        rescue: "أجلِ مهندس الإغلاق داخل قلب المفاعل",
        gates: "عطّل مسرّعات الانفجار حول نواة المفاعل",
        phalanx: "اكسر حرس النواة المدرع لفتح ممر النجاة",
        warlord: "اهزم نخبة الحرس داخل قلب المفاعل",
        ambush: "تصدَّ لموجات الانهيار باتحاد الأبطال الـ 12",
      },
    };
    const chObj = chapterActionObjs[m.chapter] || chapterActionObjs[1];

    if (m.pattern === "shrines_minotaur" || m.pattern === "meteor_altar") {
      const count = m.pattern === "meteor_altar" ? 4 : 3;
      const kind = m.pattern === "meteor_altar" ? "altar" : "shrine";
      this.objectiveTarget = count;
      this.objectiveText = m.pattern === "meteor_altar" ? chObj.meteor : chObj.shrine;

      for (let i = 0; i < count; i++) {
        const spot = this.findSafeSpot(cx, cz, 24, (i / count) * Math.PI * 2);
        const mesh = buildTargetStructure(kind);
        mesh.position.set(spot.x, 0, spot.z);
        this.entitiesContainer.add(mesh);
        this.structures.push({
          kind,
          mesh,
          x: spot.x,
          z: spot.z,
          hp: Math.round(130 * scale),
          maxHp: Math.round(130 * scale),
          radius: 1.8,
        });
      }
      this.spawnWaveEnemies(cx, cz, 4 + Math.min(3, Math.floor(m.chapter / 2)), scale, false);
    } else if (m.pattern === "rescue_oracle") {
      const spot = this.findSafeSpot(cx, cz, 24, -Math.PI / 2);
      const allyRig = buildAllyRig("oracle");
      allyRig.group.position.set(spot.x, 0, spot.z);
      this.entitiesContainer.add(allyRig.group);
      this.allies.push({
        role: "oracle",
        rig: allyRig,
        x: spot.x,
        z: spot.z,
        rotY: 0,
        hp: 250,
        maxHp: 250,
        rescued: false,
        attackCooldown: 0,
      });
      this.objectiveTarget = 6;
      this.objectiveText = chObj.rescue;
      this.spawnWaveEnemies(spot.x, spot.z, 6, scale, false);
    } else if (m.pattern === "gates_ally") {
      const allySpot = this.findSafeSpot(cx, cz, 8, 0.8);
      const allyRig = buildAllyRig("spartan_ally");
      allyRig.group.position.set(allySpot.x, 0, allySpot.z);
      this.entitiesContainer.add(allyRig.group);
      this.allies.push({
        role: "spartan_ally",
        rig: allyRig,
        x: allySpot.x,
        z: allySpot.z,
        rotY: 0,
        hp: 340,
        maxHp: 340,
        rescued: true,
        attackCooldown: 0,
      });

      this.objectiveTarget = 3;
      this.objectiveText = chObj.gates;
      for (let i = 0; i < 3; i++) {
        const spot = this.findSafeSpot(cx, cz, 26, (i / 3) * Math.PI * 2 + 0.5);
        const mesh = buildTargetStructure("gate");
        mesh.position.set(spot.x, 0, spot.z);
        this.entitiesContainer.add(mesh);
        this.structures.push({
          kind: "gate",
          mesh,
          x: spot.x,
          z: spot.z,
          hp: Math.round(145 * scale),
          maxHp: Math.round(145 * scale),
          radius: 1.9,
        });
      }
      this.spawnWaveEnemies(cx, cz, 5, scale, false);
    } else if (m.pattern === "phalanx_break") {
      this.objectiveTarget = 6;
      this.objectiveText = chObj.phalanx;
      for (let i = 0; i < 6; i++) {
        const spot = this.findSafeSpot(cx, cz, 19, (i / 6) * Math.PI * 2);
        this.spawnEnemy(i < 4 ? "shield" : "cultist", spot.x, spot.z, scale);
      }
    } else if (m.pattern === "warlord_gauntlet") {
      const allySpot = this.findSafeSpot(cx, cz, 7, -0.8);
      const allyRig = buildAllyRig("spartan_ally");
      allyRig.group.position.set(allySpot.x, 0, allySpot.z);
      this.entitiesContainer.add(allyRig.group);
      this.allies.push({
        role: "spartan_ally",
        rig: allyRig,
        x: allySpot.x,
        z: allySpot.z,
        rotY: 0,
        hp: 360,
        maxHp: 360,
        rescued: true,
        attackCooldown: 0,
      });
      this.objectiveTarget = 6;
      this.objectiveText = chObj.warlord;
      for (let i = 0; i < 2; i++) {
        const s = this.findSafeSpot(cx, cz, 20, i * Math.PI);
        this.spawnEnemy("minotaur", s.x, s.z, scale);
      }
      this.spawnWaveEnemies(cx, cz, 4, scale, false);
    } else if (m.pattern === "boss_titan") {
      const allySpot = this.findSafeSpot(cx, cz, 7, 1.1);
      const allyRig = buildAllyRig("spartan_ally");
      allyRig.group.position.set(allySpot.x, 0, allySpot.z);
      this.entitiesContainer.add(allyRig.group);
      this.allies.push({
        role: "spartan_ally",
        rig: allyRig,
        x: allySpot.x,
        z: allySpot.z,
        rotY: 0,
        hp: 420,
        maxHp: 420,
        rescued: true,
        attackCooldown: 0,
      });
      this.objectiveTarget = 4;
      this.objectiveText = `اتحد مع الفريق واهزم زعيم الفصل: ${m.title}`;
      this.spawnWaveEnemies(cx, cz, 3, scale, false);
      const bossSpot = this.findSafeSpot(cx, cz, 26, -Math.PI / 2);
      this.spawnEnemy("titan", bossSpot.x, bossSpot.z, scale, true);
    } else {
      // ambush_wave
      this.objectiveTarget = 8;
      this.objectiveText = chObj.ambush;
      this.spawnWaveEnemies(cx, cz, 4, scale, false);
    }
  }

  private spawnWaveEnemies(cx: number, cz: number, count: number, scale: number, includeMinotaur: boolean) {
    const kinds: EnemyKind[] = ["draugr", "hound", "cultist", "shield"];
    for (let i = 0; i < count; i++) {
      const ang = (i / Math.max(1, count)) * Math.PI * 2 + Math.random() * 0.4;
      const spot = this.findSafeSpot(cx, cz, 18 + (i % 3) * 5, ang);
      const kind: EnemyKind =
        includeMinotaur && i === 0 ? "minotaur" : kinds[i % kinds.length];
      this.spawnEnemy(kind, spot.x, spot.z, scale);
    }
  }

  private spawnEnemy(kind: EnemyKind, x: number, z: number, scale: number, isBoss = false) {
    const safe = this.resolvePointOutsideBuildings(x, 0, z, 1.1);
    const sx = safe.x;
    const sz = safe.z;
    const spawnY = (this.worldEnv ? this.worldEnv.groundHeightAt(sx, sz) : 0) + (kind === "cultist" ? 0.6 : 0);
    const rig = buildEnemyRig(kind);
    rig.group.position.set(sx, spawnY, sz);
    this.entitiesContainer.add(rig.group);

    const baseHp =
      kind === "titan"
        ? 460
        : kind === "minotaur"
        ? 195
        : kind === "shield"
        ? 110
        : kind === "cultist"
        ? 80
        : kind === "hound"
        ? 72
        : 92;
    const hp = Math.round(baseHp * scale);

    this.enemies.push({
      id: this.nextEnemyId++,
      kind,
      rig,
      x: sx,
      y: spawnY,
      z: sz,
      vx: 0,
      vy: 0,
      vz: 0,
      rotY: 0,
      hp,
      maxHp: hp,
      speed:
        kind === "hound"
          ? 7.8
          : kind === "titan"
          ? 4.4
          : kind === "minotaur"
          ? 4.8
          : 5.5,
      damage:
        kind === "titan"
          ? 24
          : kind === "minotaur"
          ? 18
          : kind === "hound"
          ? 11
          : 13,
      radius: kind === "titan" ? 1.55 : kind === "minotaur" ? 1.15 : 0.72,
      attackCooldown: 0.9 + Math.random() * 1.1,
      staggerTimer: 0,
      freezeTimer: 0,
      burnTimer: 0,
      levitateTimer: 0,
      bleedTimer: 0,
      slowTimer: 0,
      weakenTimer: 0,
      blindTimer: 0,
      aiPhase: Math.random() * Math.PI * 2,
      isBoss,
      finisherReady: false,
    });
  }

  // ==================== ACTIONS ====================

  public toggleFlightOrSwing(active?: boolean) {
    if (this.gameState !== "PLAYING") return;
    const def = HEROES[this.currentHeroId];

    if (def.locomotion === "fly") {
      if (active === false) return;
      this.isFlying = !this.isFlying;
      if (this.isFlying && this.py < 2.2) {
        this.pvy = 11.5;
      }
      this.audio.playDash();
    } else if (def.locomotion === "web_swing") {
      const pushingForward =
        this.keys.has("KeyW") || this.keys.has("ArrowUp") || this.touchMove.y < -0.15;
      if (this.wallClimbing) {
        if (pushingForward) {
          // Boost upward while climbing into a wall
          this.pvy = 24;
          return;
        }
        // Leap / web-swing cleanly off the wall
        this.wallClimbing = false;
        this.wallJumpOffTimer = 0.32;
        this.px -= this.wallFaceX * 0.65;
        this.pz -= this.wallFaceZ * 0.65;
        this.pvy = 16.5;
        this.pvx = -this.wallFaceX * 14 + Math.sin(this.pRotY) * 8;
        this.pvz = -this.wallFaceZ * 14 + Math.cos(this.pRotY) * 8;
        this.audio.playDash();
        const anchor = this.findWebAnchor();
        if (anchor) {
          this.isSwinging = true;
          this.webAnchor = anchor;
        }
        return;
      }

      // Find nearest skyscraper anchor in front/above to swing!
      const anchor = this.findWebAnchor();
      if (anchor && (this.py > 0.5 || !this.onGround)) {
        this.isSwinging = true;
        this.webAnchor = anchor;
        this.pvy = Math.max(this.pvy, 11);
        this.pvx += Math.sin(this.pRotY) * 14;
        this.pvz += Math.cos(this.pRotY) * 14;
        this.audio.playBladeThrow(false);
      } else if (this.onGround) {
        // Initial Spider-Man big leap + latch if airborne
        this.pvy = 14.5;
        this.onGround = false;
        this.audio.playDash();
        if (anchor) {
          this.isSwinging = true;
          this.webAnchor = anchor;
        }
      }
    } else if (def.locomotion === "bat_glide") {
      if (this.onGround) {
        this.pvy = 15.5;
        this.pvx += Math.sin(this.pRotY) * 10;
        this.pvz += Math.cos(this.pRotY) * 10;
        this.onGround = false;
        this.isFlying = true;
        this.audio.playBladeThrow(false);
      } else {
        this.isFlying = !this.isFlying;
      }
    } else if (def.locomotion === "super_leap") {
      if (this.onGround) {
        this.pvy = this.currentHeroId === "hulk" ? 20.5 : 16.5;
        this.pvx += Math.sin(this.pRotY) * 13;
        this.pvz += Math.cos(this.pRotY) * 13;
        this.onGround = false;
        this.audio.playHeavySlam();
      }
    } else {
      if (this.onGround) {
        this.pvy = 12.2;
        this.onGround = false;
        this.audio.playDash();
      }
    }
  }

  private findWebAnchor(): THREE.Vector3 | null {
    if (!this.worldEnv) return null;
    let best: THREE.Vector3 | null = null;
    let bestScore = Infinity;
    const fx = Math.sin(this.pRotY);
    const fz = Math.cos(this.pRotY);

    for (const b of this.worldEnv.buildings) {
      if (b.height < 14) continue;
      const dx = b.cx - this.px;
      const dz = b.cz - this.pz;
      const dist = Math.hypot(dx, dz);
      if (dist < 6 || dist > 68) continue;
      const dot = (dx * fx + dz * fz) / dist;
      const score = dist - dot * 22;
      if (score < bestScore) {
        bestScore = score;
        best = new THREE.Vector3(b.cx, Math.max(18, b.height * 0.85), b.cz);
      }
    }
    return best ?? new THREE.Vector3(this.px + fx * 22, this.py + 28, this.pz + fz * 22);
  }

  private releaseWebSwing() {
    this.isSwinging = false;
    this.webAnchor = null;
    if (this.webLine) {
      this.vfxContainer.remove(this.webLine);
      this.webLine = null;
    }
  }

  public toggleDescend(active: boolean) {
    this.descendHeld = active;
  }

  public setAscendHeld(active: boolean) {
    this.ascendHeld = active;
    if (active) {
      const def = HEROES[this.currentHeroId];
      if (def.locomotion === "fly" && !this.isFlying) {
        this.toggleFlightOrSwing(true);
      } else if (def.locomotion !== "fly") {
        this.toggleFlightOrSwing(true);
      }
    } else if (this.isSwinging) {
      this.releaseWebSwing();
    }
  }

  public rotateCamera(deltaYaw: number, deltaPitch = 0) {
    this.camYaw += deltaYaw;
    if (deltaPitch !== 0) {
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + deltaPitch, -0.35, 0.85);
    }
  }

  public triggerDash() {
    if (this.gameState !== "PLAYING" || this.dashCharges <= 0) return;
    this.dashCharges--;
    this.dashTimer = 0.22;
    this.wallClimbing = false;
    const dirX = Math.sin(this.pRotY);
    const dirZ = Math.cos(this.pRotY);
    this.pvx = dirX * 32;
    this.pvz = dirZ * 32;
    this.audio.playDash();
    this.spawnRingVfx(this.px, this.py + 0.8, this.pz, Number(HEROES[this.currentHeroId].accentHex.replace("#", "0x")) || 0x38bdf8, 2.2, 0.26);
  }

  public triggerLightAttack() {
    if (this.gameState !== "PLAYING" || this.lightCooldown > 0) return;
    const def = HEROES[this.currentHeroId];
    this.comboStep = (this.comboStep % 3) + 1;
    this.lightCooldown = 0.24;
    this.attackAnimTimer = 0.26;
    this.attackKind = "light";

    const rageBonus = this.currentHeroId === "hulk" ? 1 + (1 - this.hp / Math.max(1, this.maxHp)) * 0.95 : 1;
    const dmg =
      def.baseDamage *
      this.damageMultiplier *
      rageBonus *
      (this.comboStep === 3 ? 1.35 : 1) *
      (this.rageActiveTimer > 0 ? 1.45 : 1) *
      (this.heroBuffTimer > 0 ? 1.3 : 1);

    // Ranged heroes shoot bolts on light attack; melee heroes lunge & cleave
    const isRangedHero =
      this.currentHeroId === "ironman" ||
      this.currentHeroId === "doctor_strange" ||
      this.currentHeroId === "scarlet_witch" ||
      this.currentHeroId === "black_widow" ||
      this.currentHeroId === "hawkeye";

    this.audio.playBladeSlash(this.comboStep);

    if (isRangedHero) {
      const rangeSpeed = this.currentHeroId === "hawkeye" ? 50 : 38;
      const nearest = this.enemies.length > 0
        ? [...this.enemies].sort((a, b) => Math.hypot(a.x - this.px, a.z - this.pz) - Math.hypot(b.x - this.px, b.z - this.pz))[0]
        : undefined;
      this.spawnPlayerProjectile(def.toolKind, dmg * 0.92, rangeSpeed, {
        life: this.currentHeroId === "hawkeye" ? 0.9 : 0.78,
        pierce: this.currentHeroId === "hawkeye",
        homingTarget: this.currentHeroId === "scarlet_witch" ? nearest : undefined,
        explodeRadius: this.comboStep === 3 || this.currentHeroId === "scarlet_witch" ? 2.5 : 0,
      });
    }

    // Also run close-range melee hit check so fighting up close always feels crisp
    const reach = def.reach * this.reachMultiplier;
    this.performMeleeCone(dmg, reach, 1.85, this.comboStep === 3 ? 9 : 4);
  }

  public triggerHeavyAttack() {
    if (this.gameState !== "PLAYING" || this.heavyCooldown > 0) return;
    const def = HEROES[this.currentHeroId];
    this.heavyCooldown = this.heavyMaxCooldown;
    this.attackAnimTimer = 0.42;
    this.attackKind = "heavy";
    this.audio.playHeavySlam();
    this.addShake(0.14);
    this.hitStopTimer = Math.max(this.hitStopTimer, 0.065);

    const hulkMissingHpMult =
      this.currentHeroId === "hulk" ? 1 + (1 - this.hp / Math.max(1, this.maxHp)) * 1.0 : 1;
    const dmg =
      def.baseDamage *
      2.15 *
      this.damageMultiplier *
      hulkMissingHpMult *
      (this.rageActiveTimer > 0 ? 1.4 : 1) *
      (this.heroBuffTimer > 0 ? 1.3 : 1);
    const reach = def.reach * 1.65 * this.reachMultiplier;
    const color = parseInt(def.accentHex.replace("#", ""), 16);

    if (this.currentHeroId === "ironman") {
      // Repulsor explosive dash blast
      this.spawnBeamVfx(color, 18, 0.42);
      this.performLineDamage(dmg, 20 * this.reachMultiplier, 2.8);
    } else if (this.currentHeroId === "hawkeye") {
      // Rope / Tether Arrow: slows & binds enemies from afar
      for (let i = -1; i <= 1; i++) {
        this.spawnPlayerProjectile("explosive_arrow", dmg * 0.65, 44, {
          yawOffset: i * 0.14,
          explodeRadius: 3.6,
          freezeDur: 1.5,
          slowDur: 5.0,
          life: 1.0,
        });
      }
    } else if (this.currentHeroId === "doctor_strange") {
      // Dimensional Portals: teleport behind nearest cluster and strike from an unexpected angle!
      this.spawnRingVfx(this.px, this.py + 0.5, this.pz, 0xf59e0b, 4.5, 0.4);
      if (this.enemies.length > 0) {
        const t = this.enemies[0];
        const ang = Math.atan2(t.x - this.px, t.z - this.pz);
        const safeTP = this.resolvePointOutsideBuildings(
          t.x + Math.sin(ang) * 2.8,
          this.py,
          t.z + Math.cos(ang) * 2.8,
          0.75
        );
        this.px = safeTP.x;
        this.pz = safeTP.z;
        this.pRotY = ang + Math.PI;
      }
      this.spawnRingVfx(this.px, this.py + 0.5, this.pz, 0xfbbf24, reach * 1.45, 0.45);
      this.performRadialDamage(this.px, this.pz, reach * 1.45, dmg * 1.15, {
        knockback: 14,
        slowDur: 3.5,
      });
    } else if (this.currentHeroId === "black_widow") {
      // Lateral dodge jump + dual precision shock shot
      const sideX = Math.cos(this.pRotY);
      const sideZ = -Math.sin(this.pRotY);
      this.pvx = sideX * 24;
      this.pvz = sideZ * 24;
      this.pvy = Math.max(this.pvy, 7.5);
      this.dashTimer = 0.25;
      for (const off of [-0.08, 0.08]) {
        this.spawnPlayerProjectile("widow_sting", dmg * 0.65, 42, {
          yawOffset: off,
          freezeDur: 1.4,
          explodeRadius: 2.8,
          life: 0.9,
        });
      }
      this.spawnRingVfx(this.px, this.py + 0.5, this.pz, 0x06b6d4, 6.5, 0.35);
    } else if (this.currentHeroId === "batman") {
      // Grapple hook + counter parry window
      this.parryActiveTimer = Math.max(this.parryActiveTimer, 0.55);
      this.spawnRingVfx(this.px, this.py + 0.4, this.pz, 0xfacc15, reach * 1.3, 0.42);
      this.performRadialDamage(this.px, this.pz, reach * 1.35, dmg, {
        knockback: 10,
        blindDur: 2.5,
      });
    } else {
      // AoE slam / Hulk Leap Smash / Vibranium Claw Leap / Spider-Web Pin / Cap Shield Rush
      if (this.currentHeroId === "hulk" || this.currentHeroId === "spiderman") {
        this.pvy = Math.max(this.pvy, 11.5);
        this.pvx += Math.sin(this.pRotY) * 16;
        this.pvz += Math.cos(this.pRotY) * 16;
      } else if (this.currentHeroId === "cap") {
        this.parryActiveTimer = Math.max(this.parryActiveTimer, 0.65);
        this.pvx = Math.sin(this.pRotY) * 28;
        this.pvz = Math.cos(this.pRotY) * 28;
        this.dashTimer = 0.24;
      }
      this.spawnRingVfx(this.px, this.py + 0.3, this.pz, color, reach * 1.3, 0.42);
      this.performRadialDamage(this.px, this.pz, reach * 1.35, dmg, {
        knockback: 14,
        freezeDur: this.currentHeroId === "spiderman" ? 1.8 : 0,
        levitateDur: this.currentHeroId === "scarlet_witch" ? 1.8 : 0,
      });
    }
  }

  public triggerToolThrow() {
    if (this.gameState !== "PLAYING" || this.projectiles.some((p) => p.fromPlayer && p.returning)) return;
    const def = HEROES[this.currentHeroId];
    this.attackAnimTimer = 0.28;
    this.attackKind = "throw";
    this.audio.playBladeThrow(false);

    const dmg = def.baseDamage * 1.35 * this.damageMultiplier * this.toolMultiplier;

    if (this.currentHeroId === "batman") {
      // Batarangs that hit & distract/blind enemies
      for (const offset of [-0.24, 0, 0.24]) {
        this.spawnPlayerProjectile("batarang", dmg * 0.65, 34, {
          yawOffset: offset,
          life: 1.1,
          bouncesLeft: 1,
          blindDur: 2.2,
        });
      }
    } else if (this.currentHeroId === "cap") {
      // Vibranium Shield bounces up to 5 enemies then returns
      this.spawnPlayerProjectile("vibranium_shield", dmg, 35, {
        bouncesLeft: 5,
        returning: true,
        life: 3.0,
      });
    } else if (this.currentHeroId === "thor") {
      // Mjolnir boomerang with shock stun
      this.spawnPlayerProjectile("mjolnir", dmg * 1.15, 36, {
        bouncesLeft: 3,
        returning: true,
        freezeDur: 1.4,
        life: 2.8,
      });
    } else if (this.currentHeroId === "superman") {
      // Freeze breath
      this.spawnPlayerProjectile("freeze_breath", dmg * 0.75, 28, {
        freezeDur: 3.6,
        slowDur: 5.0,
        explodeRadius: 3.8,
        life: 0.78,
      });
    } else if (this.currentHeroId === "spiderman") {
      // Web shot that pulls enemies & pins them
      this.spawnPlayerProjectile("web_shot", dmg * 0.85, 38, {
        pullTarget: true,
        freezeDur: 1.6,
        life: 0.9,
      });
    } else if (this.currentHeroId === "hawkeye") {
      // Shock / Explosive Arrow
      this.spawnPlayerProjectile("explosive_arrow", dmg * 1.35, 45, {
        explodeRadius: 4.5,
        freezeDur: 1.2,
        life: 1.0,
      });
    } else if (this.currentHeroId === "scarlet_witch") {
      const target = this.enemies[0];
      this.spawnPlayerProjectile(def.toolKind, dmg * 1.1, 32, {
        homingTarget: target,
        explodeRadius: 3.2,
        weakenDur: 3.0,
        life: 1.35,
      });
    } else {
      this.spawnPlayerProjectile(def.toolKind, dmg, 34, {
        explodeRadius: 2.6,
        freezeDur: this.currentHeroId === "black_widow" ? 1.8 : 0,
        life: 1.0,
      });
    }
  }

  public triggerDefense(active: boolean) {
    if (this.gameState !== "PLAYING") {
      this.defenseHeld = false;
      return;
    }
    this.defenseHeld = active;
    if (active) {
      this.parryCooldown = 0;
      this.parryActiveTimer = 0.78;
      this.defensePulseTimer = 1.05;
      this.audio.playShieldClang();
      if (this.playerRig?.parryShield) {
        (this.playerRig.parryShield.material as THREE.MeshBasicMaterial).opacity = 0.85;
      }
    }
  }

  public triggerSignatureSkill() {
    if (this.gameState !== "PLAYING" || this.signatureCooldown > 0) return;
    const def = HEROES[this.currentHeroId];
    this.signatureCooldown = this.signatureMaxCooldown;
    this.attackAnimTimer = 0.5;
    this.attackKind = "signature";
    this.audio.playExplosion(1.1);
    this.addShake(0.18);

    const buffMult = (this.rageActiveTimer > 0 ? 1.45 : 1) * (this.heroBuffTimer > 0 ? 1.3 : 1);
    const dmg = def.baseDamage * 2.9 * this.damageMultiplier * buffMult;
    const color = parseInt(def.accentHex.replace("#", ""), 16);
    const reach = this.reachMultiplier;

    switch (this.currentHeroId) {
      case "superman": {
        // Precision Auto-Locked Twin-Eye Heat Vision Laser
        this.fireSupermanHeatVision(dmg * 1.25, 42 * reach);
        break;
      }
      case "ironman": {
        // Missile Barrage across wide area
        this.spawnRingVfx(this.px, this.py + 0.6, this.pz, 0x38bdf8, 8.5, 0.4);
        for (let i = 0; i < 6; i++) {
          const target = this.enemies.length > 0 ? this.enemies[i % this.enemies.length] : undefined;
          this.spawnPlayerProjectile("repulsor", dmg * 0.42, 40, {
            yawOffset: -0.5 + i * 0.2,
            homingTarget: target,
            explodeRadius: 4.0,
            life: 1.5,
          });
        }
        break;
      }
      case "scarlet_witch": {
        // Chaos Manipulation: weaken enemy defense & disrupt attacks
        const rad = 14 * reach;
        this.spawnBeamVfx(0xec4899, 24, 0.5);
        this.spawnRingVfx(this.px, this.py + 0.5, this.pz, 0xec4899, rad, 0.55);
        this.performLineDamage(dmg * 0.85, 24 * reach, 3.2);
        this.performRadialDamage(this.px, this.pz, rad, dmg * 0.72, {
          weakenDur: 5.5,
          blindDur: 3.5,
        });
        break;
      }
      case "thor": {
        // Lightning Strike directly on enemies + stun
        const targets = this.enemies.slice(0, 7);
        targets.forEach((e) => {
          this.spawnLightningBolt(e.x, e.y, e.z);
          e.freezeTimer = Math.max(e.freezeTimer, 1.8);
          this.damageEnemy(e, dmg * 1.05, 9);
        });
        this.spawnRingVfx(this.px, this.py + 0.3, this.pz, 0x38bdf8, 11, 0.45);
        break;
      }
      case "spiderman": {
        // Web Pull + Pin
        const rad = 13 * reach;
        this.spawnRingVfx(this.px, this.py + 0.4, this.pz, 0x38bdf8, rad, 0.55);
        for (const e of [...this.enemies]) {
          if (Math.hypot(e.x - this.px, e.z - this.pz) <= rad) {
            e.x = THREE.MathUtils.lerp(e.x, this.px + Math.sin(this.pRotY) * 2.6, 0.68);
            e.z = THREE.MathUtils.lerp(e.z, this.pz + Math.cos(this.pRotY) * 2.6, 0.68);
          }
        }
        this.performRadialDamage(this.px, this.pz, rad, dmg * 0.92, { freezeDur: 2.8, knockback: 4 });
        break;
      }
      case "batman": {
        // Grapple Hook pull/dash + Batarang counter
        this.pvx = Math.sin(this.pRotY) * 32;
        this.pvz = Math.cos(this.pRotY) * 32;
        this.dashTimer = 0.24;
        this.parryActiveTimer = Math.max(this.parryActiveTimer, 0.55);
        this.spawnRingVfx(this.px, this.py + 0.4, this.pz, 0xfacc15, 10, 0.5);
        for (const e of [...this.enemies]) {
          if (Math.hypot(e.x - this.px, e.z - this.pz) <= 15 * reach) {
            e.x = THREE.MathUtils.lerp(e.x, this.px + Math.sin(this.pRotY) * 3, 0.55);
            e.z = THREE.MathUtils.lerp(e.z, this.pz + Math.cos(this.pRotY) * 3, 0.55);
          }
        }
        this.performRadialDamage(this.px, this.pz, 11 * reach, dmg * 0.95, { knockback: 10, blindDur: 2.5 });
        break;
      }
      case "hulk": {
        // Fist of Fury (missing HP scales damage!) + Leap Smash
        const missingMult = 1 + (1 - this.hp / Math.max(1, this.maxHp)) * 1.0;
        const rad = 13.5 * reach;
        this.spawnRingVfx(this.px, this.py + 0.4, this.pz, 0x22c55e, rad, 0.52);
        this.performLineDamage(dmg * 1.15 * missingMult, 16 * reach, 5.2);
        this.performRadialDamage(this.px, this.pz, rad, dmg * 0.88 * missingMult, {
          knockback: 24,
          weakenDur: 3.5,
        });
        break;
      }
      case "cap": {
        // Shield Dash blocking front attacks & slamming enemy
        this.pvx = Math.sin(this.pRotY) * 36;
        this.pvz = Math.cos(this.pRotY) * 36;
        this.dashTimer = 0.28;
        this.parryActiveTimer = Math.max(this.parryActiveTimer, 0.75);
        this.spawnRingVfx(this.px, this.py + 0.4, this.pz, 0x3b82f6, 11.5 * reach, 0.5);
        this.performRadialDamage(this.px, this.pz, 11.5 * reach, dmg * 1.05, { knockback: 18 });
        break;
      }
      case "black_panther": {
        // Vibranium Discharge + Bleed
        const storedBonus = 1 + this.vibraniumCharge * 0.012;
        this.vibraniumCharge = Math.round(this.vibraniumCharge * 0.4);
        const rad = 13 * reach;
        this.spawnRingVfx(this.px, this.py + 0.5, this.pz, 0xa855f7, rad, 0.55);
        this.performRadialDamage(this.px, this.pz, rad, dmg * 1.15 * storedBonus, { knockback: 17 });
        break;
      }
      case "doctor_strange": {
        // Energy Shields granting temporary magic barrier + golden blasts
        this.magicShieldHp = Math.min(80, this.magicShieldHp + 50);
        this.spawnRingVfx(this.px, this.py + 0.6, this.pz, 0xf59e0b, 10.5 * reach, 0.55);
        for (let i = -2; i <= 2; i++) {
          this.spawnPlayerProjectile("magic_disc", dmg * 0.46, 38, {
            yawOffset: i * 0.16,
            pierce: true,
            explodeRadius: 2.8,
            life: 1.05,
          });
        }
        this.performRadialDamage(this.px, this.pz, 10 * reach, dmg * 0.55, { freezeDur: 1.6, knockback: 10 });
        break;
      }
      case "black_widow": {
        // Widow's Bite close electric paralysis
        this.spawnBeamVfx(0x06b6d4, 18, 0.42);
        this.performLineDamage(dmg * 0.9, 18 * reach, 2.8);
        this.spawnRingVfx(this.px, this.py + 0.4, this.pz, 0x38bdf8, 10.5 * reach, 0.5);
        this.performRadialDamage(this.px, this.pz, 10.5 * reach, dmg * 0.85, { freezeDur: 2.6, knockback: 8 });
        break;
      }
      case "hawkeye":
      default: {
        // Shock / Explosive Arrow Spread
        for (let i = -3; i <= 3; i++) {
          this.spawnPlayerProjectile("explosive_arrow", dmg * 0.46, 46, {
            yawOffset: i * 0.14,
            explodeRadius: 4.4,
            freezeDur: 1.1,
            life: 1.05,
          });
        }
        this.spawnRingVfx(this.px, this.py + 0.4, this.pz, color, 7, 0.35);
        break;
      }
    }
  }

  public triggerHeroPower() {
    if (this.gameState !== "PLAYING" || this.heroPowerCooldown > 0) return;
    const def = HEROES[this.currentHeroId];
    this.heroPowerCooldown = this.heroPowerMaxCooldown;
    this.attackAnimTimer = 0.55;
    this.attackKind = "signature";
    this.audio.playExplosion(1.25);
    this.addShake(0.2);

    const buffMult = (this.rageActiveTimer > 0 ? 1.45 : 1) * (this.heroBuffTimer > 0 ? 1.3 : 1);
    const dmg = def.baseDamage * 3.35 * this.damageMultiplier * buffMult;
    const reach = this.reachMultiplier;

    switch (this.currentHeroId) {
      case "spiderman": {
        // Web Storm: Jump high into the air & drop wide net pinning enemies with ticking damage
        this.py += 2.0;
        this.pvy = 14.5;
        this.onGround = false;
        this.webStormTimer = 3.5;
        this.webStormTick = 0.2;
        this.webStormCenter = { x: this.px, z: this.pz };
        const rad = 16.5 * reach;
        this.spawnRingVfx(this.px, this.py + 0.4, this.pz, 0xf8fafc, rad, 0.75);
        this.spawnRingVfx(this.px, this.py + 1.1, this.pz, 0x38bdf8, rad * 0.85, 0.65);
        for (let i = 0; i < 8; i++) {
          this.spawnPlayerProjectile("web_shot", dmg * 0.28, 38, {
            yawOffset: (i / 8) * Math.PI * 2,
            pullTarget: true,
            freezeDur: 3.5,
            life: 0.75,
          });
        }
        this.performRadialDamage(this.px, this.pz, rad, dmg * 0.75, { freezeDur: 3.5, knockback: 2 });
        this.showBanner("عاصفة الشباك!", 1.8);
        break;
      }
      case "superman": {
        // Sun Strike: Fly high up then slam down with massive solar wave
        this.isFlying = true;
        this.py += 3.5;
        this.pvy = 24;
        this.solarDiveTimer = 0.55;
        this.spawnRingVfx(this.px, this.py + 0.6, this.pz, 0xf59e0b, 12, 0.55);
        this.spawnSkyPillarVfx(this.px, this.py, this.pz, 0xfef08a, 2.2, 0.65);
        this.showBanner("ضربة الشمس — انقضاض جوي!", 1.8);
        break;
      }
      case "batman": {
        // Tactical Control: Rapid counter strikes + Smoke bomb blinding enemies & reducing accuracy
        const rad = 15.5 * reach;
        this.heroBuffTimer = Math.max(this.heroBuffTimer, 4.5);
        this.parryActiveTimer = Math.max(this.parryActiveTimer, 1.2);
        this.spawnRingVfx(this.px, this.py + 0.4, this.pz, 0x64748b, rad, 0.85);
        this.spawnRingVfx(this.px, this.py + 0.9, this.pz, 0xfacc15, rad * 0.75, 0.6);
        for (let i = 0; i < 8; i++) {
          const target = this.enemies.length > 0 ? this.enemies[i % this.enemies.length] : undefined;
          this.spawnPlayerProjectile("batarang", dmg * 0.42, 36, {
            yawOffset: (i / 8) * Math.PI * 2,
            homingTarget: target,
            explodeRadius: 3.2,
            blindDur: 4.5,
            life: 1.5,
          });
        }
        for (const e of this.enemies) {
          if (Math.hypot(e.x - this.px, e.z - this.pz) <= rad && !e.isBoss) {
            e.finisherReady = true;
          }
        }
        this.performRadialDamage(this.px, this.pz, rad, dmg * 0.9, {
          blindDur: 4.8,
          slowDur: 4.0,
          knockback: 8,
        });
        this.showBanner("السيطرة التكتيكية — قنبلة دخان!", 1.8);
        break;
      }
      case "thor": {
        // Thunder Storm: Calls storm hitting multiple targets + offensive surge
        this.heroBuffTimer = Math.max(this.heroBuffTimer, 5.5);
        this.spawnSkyPillarVfx(this.px, this.py, this.pz, 0x38bdf8, 2.8, 0.75);
        this.spawnRingVfx(this.px, this.py + 0.4, this.pz, 0xfacc15, 16 * reach, 0.65);
        const targets = this.enemies.slice(0, 8);
        targets.forEach((e) => {
          this.spawnLightningBolt(e.x, e.y, e.z);
          e.freezeTimer = Math.max(e.freezeTimer, 2.0);
          this.damageEnemy(e, dmg * 1.15, 12);
        });
        this.performRadialDamage(this.px, this.pz, 12 * reach, dmg * 0.65, { knockback: 18 });
        this.showBanner("عاصفة الرعد!", 1.8);
        break;
      }
      case "ironman": {
        // Unibeam Chest Laser: Concentrated piercing chest beam + energy shield
        this.magicShieldHp = Math.min(70, this.magicShieldHp + 35);
        this.heroBuffTimer = Math.max(this.heroBuffTimer, 4.0);
        this.spawnBeamVfx(0x38bdf8, 36, 0.75);
        this.spawnBeamVfx(0xe0f2fe, 34, 0.6);
        this.spawnRingVfx(this.px, this.py + 0.8, this.pz, 0x38bdf8, 9.5, 0.48);
        this.performLineDamage(dmg * 1.55, 36 * reach, 4.2, 3.0);
        this.showBanner("شعاع الصدر — Unibeam!", 1.8);
        break;
      }
      case "hulk": {
        // Rage Revolution: Boosts attack speed & defense + repeating seismic quakes around Hulk
        this.heroBuffTimer = Math.max(this.heroBuffTimer, 5.2);
        this.hulkQuakeTimer = 5.0;
        this.hulkQuakeTick = 0.05;
        const rad = 16.5 * reach;
        this.spawnRingVfx(this.px, this.py + 0.3, this.pz, 0x22c55e, rad, 0.7);
        this.performRadialDamage(this.px, this.pz, rad, dmg * 1.05, { knockback: 22 });
        for (const s of [...this.structures]) {
          if (Math.hypot(s.x - this.px, s.z - this.pz) <= rad + s.radius) {
            this.damageStructure(s, dmg * 0.9);
          }
        }
        this.showBanner("ثورة الغضب — زلزال متكرر!", 1.8);
        break;
      }
      case "cap": {
        // Captain's Call: Temporary shield, attack buff, bouncing shields, and weakens enemies
        this.magicShieldHp = Math.min(80, this.magicShieldHp + 45);
        this.hp = Math.min(this.maxHp, this.hp + 25);
        this.heroBuffTimer = Math.max(this.heroBuffTimer, 5.0);
        this.spawnRingVfx(this.px, this.py + 0.4, this.pz, 0x3b82f6, 14 * reach, 0.65);
        this.spawnRingVfx(this.px, this.py + 0.9, this.pz, 0xfacc15, 10 * reach, 0.5);
        for (const offset of [-0.35, 0, 0.35]) {
          this.spawnPlayerProjectile("vibranium_shield", dmg * 0.62, 36, {
            yawOffset: offset,
            bouncesLeft: 4,
            returning: true,
            life: 2.6,
          });
        }
        this.performRadialDamage(this.px, this.pz, 14 * reach, dmg * 0.8, {
          knockback: 14,
          weakenDur: 5.5,
        });
        this.showBanner("نداء القائد — درع وتعزيز!", 1.8);
        break;
      }
      case "black_panther": {
        // Vibranium Pulse: Discharge all stored Vibranium energy in wide purple shockwave
        const storedMult = 1 + this.vibraniumCharge * 0.018;
        this.vibraniumCharge = 0;
        this.rage = Math.min(this.maxRage, this.rage + 20);
        this.spawnRingVfx(this.px, this.py + 0.5, this.pz, 0xa855f7, 16 * reach, 0.68);
        const chainTargets = [...this.enemies]
          .sort((a, b) => Math.hypot(a.x - this.px, a.z - this.pz) - Math.hypot(b.x - this.px, b.z - this.pz))
          .slice(0, 6);
        for (const t of chainTargets) {
          this.spawnRingVfx(t.x, t.y + 1, t.z, 0xc084fc, 4.5, 0.35);
          this.damageEnemy(t, dmg * 1.15 * storedMult, 14);
        }
        this.performRadialDamage(this.px, this.pz, 15 * reach, dmg * 0.85 * storedMult, { knockback: 20 });
        this.showBanner("نبضة الفيبراينيوم!", 1.8);
        break;
      }
      case "doctor_strange": {
        // Parallel Dimensions: Traps enemies in time-magic ring slowing & dealing heavy damage
        const rad = 18 * reach;
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          this.spawnRingVfx(
            this.px + Math.sin(ang) * 5.5,
            this.py + 1.5,
            this.pz + Math.cos(ang) * 5.5,
            0xf59e0b,
            4.5,
            0.8
          );
        }
        this.magicShieldHp = Math.min(80, this.magicShieldHp + 30);
        this.spawnRingVfx(this.px, this.py + 0.3, this.pz, 0xfbbf24, rad, 0.75);
        this.performRadialDamage(this.px, this.pz, rad, dmg * 1.25, {
          freezeDur: 3.5,
          slowDur: 6.0,
          knockback: 4,
        });
        this.showBanner("الأبعاد الموازية!", 1.8);
        break;
      }
      case "black_widow": {
        // Blitz Strike: Hyper-fast combo flurry disorienting targets & exposing finishers
        this.dashCharges = this.maxDashCharges;
        this.heroBuffTimer = Math.max(this.heroBuffTimer, 4.5);
        const rad = 13.5 * reach;
        this.spawnRingVfx(this.px, this.py + 0.5, this.pz, 0x06b6d4, rad, 0.55);
        for (let i = 0; i < 6; i++) {
          this.spawnPlayerProjectile("widow_sting", dmg * 0.52, 42, {
            yawOffset: (i / 6) * Math.PI * 2,
            freezeDur: 2.8,
            blindDur: 3.5,
            explodeRadius: 3.4,
            life: 1.05,
          });
        }
        for (const e of this.enemies) {
          if (Math.hypot(e.x - this.px, e.z - this.pz) <= rad && !e.isBoss) {
            e.finisherReady = true;
          }
        }
        this.performRadialDamage(this.px, this.pz, rad, dmg * 1.1, {
          freezeDur: 2.6,
          blindDur: 3.5,
          knockback: 12,
        });
        this.showBanner("الضربة الخاطفة!", 1.8);
        break;
      }
      case "scarlet_witch": {
        // Chaos Explosion: Massive crimson wave knocking enemies far away
        const rad = 17.5 * reach;
        this.spawnRingVfx(this.px, this.py + 0.5, this.pz, 0xf43f5e, rad, 0.72);
        this.spawnSkyPillarVfx(this.px, this.py, this.pz, 0xec4899, 2.0, 0.58);
        let hits = 0;
        for (const e of this.enemies) {
          if (Math.hypot(e.x - this.px, e.z - this.pz) <= rad) hits++;
        }
        this.hp = Math.min(this.maxHp, this.hp + hits * 8);
        this.performRadialDamage(this.px, this.pz, rad, dmg * 1.4, {
          levitateDur: 2.4,
          weakenDur: 5.0,
          knockback: 26,
        });
        this.showBanner("انفجار الفوضى!", 1.8);
        break;
      }
      case "hawkeye":
      default: {
        // Arrow Rain Volley: Rapid explosive precision barrage over wide zone
        this.spawnRingVfx(this.px, this.py + 0.5, this.pz, 0xa855f7, 8, 0.45);
        for (let i = 0; i < 10; i++) {
          const target = this.enemies.length > 0 ? this.enemies[i % this.enemies.length] : undefined;
          this.spawnPlayerProjectile("explosive_arrow", dmg * 0.46, 46, {
            yawOffset: (i / 10) * Math.PI * 2,
            homingTarget: target,
            explodeRadius: 4.6,
            slowDur: 3.5,
            life: 1.5,
          });
        }
        this.showBanner("وابل الأسهم!", 1.8);
        break;
      }
    }
  }

  public triggerRage() {
    if (this.gameState !== "PLAYING" || this.rage < this.maxRage) return;
    this.rage = 0;
    this.rageActiveTimer = 10.0;
    this.hp = Math.min(this.maxHp, this.hp + Math.round(this.maxHp * 0.25));
    this.audio.playRageActivate();
    this.addShake(0.2);
    const color = parseInt(HEROES[this.currentHeroId].accentHex.replace("#", ""), 16);
    this.spawnRingVfx(this.px, this.py + 0.5, this.pz, color, 12, 0.65);
    this.showBanner(`${HEROES[this.currentHeroId].specialName} مفعّل!`, 2.4);
  }

  public triggerFinisher() {
    if (this.gameState !== "PLAYING") return;
    const target = this.enemies.find(
      (e) =>
        e.finisherReady &&
        Math.hypot(e.x - this.px, e.z - this.pz) < 6.5
    );
    if (!target) return;

    this.attackAnimTimer = 0.55;
    this.attackKind = "finisher";
    const safeFin = this.resolvePointOutsideBuildings(
      target.x - Math.sin(this.pRotY) * 1.8,
      this.py,
      target.z - Math.cos(this.pRotY) * 1.8,
      0.75
    );
    this.px = safeFin.x;
    this.pz = safeFin.z;
    this.audio.playFinisherExecution();
    this.addShake(0.22);
    this.hitStopTimer = Math.max(this.hitStopTimer, 0.075);
    this.spawnRingVfx(target.x, target.y + 1, target.z, 0xfacc15, 7, 0.45);
    this.damageEnemy(target, target.hp + 999, 14);
    this.hp = Math.min(this.maxHp, this.hp + 22);
    this.rage = Math.min(this.maxRage, this.rage + 18);
  }

  public toggleCamera() {
    this.cameraMode = this.cameraMode === "shoulder" ? "tactical" : "shoulder";
    this.emitHud();
  }

  public setTouchMove(x: number, y: number) {
    this.touchMove.x = x;
    this.touchMove.y = y;
  }

  public applyUpgrade(upgradeId: string) {
    if (upgradeId === "chaos_flames") {
      this.damageMultiplier += 0.28;
      this.burnOnHit = true;
    } else if (upgradeId === "whirlwind_chain") {
      this.reachMultiplier += 0.28;
    } else if (upgradeId === "spartan_vitality") {
      this.maxHp += 45;
      this.hp = this.maxHp;
    } else if (upgradeId === "hermes_step") {
      this.maxDashCharges += 1;
      this.dashCharges = this.maxDashCharges;
      this.speedMultiplier += 0.16;
    } else if (upgradeId === "wrath_of_ares") {
      this.rageGainMultiplier += 0.45;
      this.rage = Math.min(this.maxRage, this.rage + 40);
    } else if (upgradeId === "leviathan_edge") {
      this.toolMultiplier += 0.5;
    } else if (upgradeId === "blood_siphon") {
      this.lifeStealOnKill += 9;
    }

    // Advance to roaming or next mission
    if (this.currentMissionId < 120) {
      this.enterRoamingMode(this.currentMissionId + 1);
    } else {
      this.setState("VICTORY");
    }
  }

  private enterRoamingMode(nextMissionId: number) {
    this.isRoaming = true;
    this.pendingNextMissionId = nextMissionId;
    const nextMission = MISSIONS[nextMissionId - 1];
    const sector = SECTORS[(nextMission.chapter - 1) % SECTORS.length];
    this.nextZoneCoord = { x: sector.x, z: sector.z, name: sector.name };

    if (this.sectorPortal) {
      this.vfxContainer.remove(this.sectorPortal);
    }
    const portal = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.22, 10, 28),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    ring.position.y = 2.8;
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(2.3, 24),
      new THREE.MeshBasicMaterial({
        color: 0x0284c7,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      })
    );
    disc.position.y = 2.8;
    const beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.35, 85, 8),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.32 })
    );
    beacon.position.y = 42.5;
    portal.add(ring, disc, beacon);
    portal.position.set(sector.x, 0, sector.z);
    this.vfxContainer.add(portal);
    this.sectorPortal = portal;

    this.setState("PLAYING");
    this.showBanner(`تجوّل حر في نيويورك! اتجه نحو البوابة الزرقاء لبدء المهمة ${nextMissionId}`, 4.2);
  }

  public pause() {
    if (this.gameState === "PLAYING") this.setState("PAUSED");
  }

  public resume() {
    if (this.gameState === "PAUSED") this.setState("PLAYING");
  }

  public returnToTitle() {
    this.endChapterCutscene();
    this.hitStopTimer = 0;
    this.previewZoomTimer = 0;
    this.clearMissionEntities();
    this.isRoaming = false;
    this.nextZoneCoord = null;
    if (this.sectorPortal) {
      this.vfxContainer.remove(this.sectorPortal);
      this.sectorPortal = null;
    }
    this.px = 0;
    this.py = 0;
    this.pz = 14;
    this.setState("TITLE_MENU");
  }

  private setState(state: GameState) {
    this.gameState = state;
    this.callbacks.onStateChange(state);
    this.emitHud();
  }

  // ==================== COMBAT HELPERS ====================

  private spawnPlayerProjectile(
    toolKind: string,
    damage: number,
    speed: number,
    opts: {
      yawOffset?: number;
      life?: number;
      bouncesLeft?: number;
      returning?: boolean;
      pierce?: boolean;
      explodeRadius?: number;
      freezeDur?: number;
      slowDur?: number;
      weakenDur?: number;
      blindDur?: number;
      pullTarget?: boolean;
      homingTarget?: EnemyEntity;
    } = {}
  ) {
    const def = HEROES[this.currentHeroId];
    const color = parseInt(def.accentHex.replace("#", ""), 16);
    const mesh = buildProjectileMesh(toolKind, color);
    const yaw = this.pRotY + (opts.yawOffset ?? 0);
    const dirX = Math.sin(yaw);
    const dirZ = Math.cos(yaw);

    const startX = this.px + dirX * 1.1;
    const startY = this.py + 1.35;
    const startZ = this.pz + dirZ * 1.1;
    mesh.position.set(startX, startY, startZ);
    mesh.rotation.y = yaw;
    this.vfxContainer.add(mesh);

    this.projectiles.push({
      mesh,
      fromPlayer: true,
      toolKind,
      x: startX,
      y: startY,
      z: startZ,
      vx: dirX * speed,
      vy: 0,
      vz: dirZ * speed,
      damage,
      life: opts.life ?? 1.2,
      bouncesLeft: opts.bouncesLeft ?? 0,
      returning: opts.returning ?? false,
      hitIds: new Set(),
      pierce: opts.pierce ?? false,
      explodeRadius: opts.explodeRadius ?? 0,
      freezeDur: opts.freezeDur ?? 0,
      slowDur: opts.slowDur ?? 0,
      weakenDur: opts.weakenDur ?? 0,
      blindDur: opts.blindDur ?? 0,
      pullTarget: opts.pullTarget ?? false,
      homingTarget: opts.homingTarget,
    });
  }

  private performMeleeCone(damage: number, reach: number, widthRadius: number, knockback: number) {
    const fx = Math.sin(this.pRotY);
    const fz = Math.cos(this.pRotY);

    for (const e of [...this.enemies]) {
      const dx = e.x - this.px;
      const dz = e.z - this.pz;
      const dist = Math.hypot(dx, dz);
      if (dist <= reach + e.radius) {
        const dot = dist > 0.01 ? (dx * fx + dz * fz) / dist : 1;
        if (dot > 0.15 || dist < widthRadius) {
          this.damageEnemy(e, damage, knockback);
        }
      }
    }

    for (const s of [...this.structures]) {
      const dist = Math.hypot(s.x - this.px, s.z - this.pz);
      if (dist <= reach + s.radius) {
        this.damageStructure(s, damage);
      }
    }

    for (const u of this.urns) {
      if (!u.active) continue;
      if (Math.hypot(u.x - this.px, u.z - this.pz) <= reach + 0.9) {
        this.breakUrn(u);
      }
    }
  }

  private performRadialDamage(
    cx: number,
    cz: number,
    radius: number,
    damage: number,
    opts: {
      knockback?: number;
      freezeDur?: number;
      levitateDur?: number;
      burnDur?: number;
      slowDur?: number;
      weakenDur?: number;
      blindDur?: number;
    } = {}
  ) {
    for (const e of [...this.enemies]) {
      const dist = Math.hypot(e.x - cx, e.z - cz);
      if (dist <= radius + e.radius) {
        if (opts.freezeDur) e.freezeTimer = Math.max(e.freezeTimer, opts.freezeDur);
        if (opts.burnDur) e.burnTimer = Math.max(e.burnTimer, opts.burnDur);
        if (opts.slowDur) e.slowTimer = Math.max(e.slowTimer, opts.slowDur);
        if (opts.weakenDur) e.weakenTimer = Math.max(e.weakenTimer, opts.weakenDur);
        if (opts.blindDur) e.blindTimer = Math.max(e.blindTimer, opts.blindDur);
        if (opts.levitateDur) {
          e.levitateTimer = Math.max(e.levitateTimer, opts.levitateDur);
          e.vy = 8;
        }
        this.damageEnemy(e, damage, opts.knockback ?? 10);
      }
    }
    for (const s of [...this.structures]) {
      if (Math.hypot(s.x - cx, s.z - cz) <= radius + s.radius) {
        this.damageStructure(s, damage);
      }
    }
    for (const u of this.urns) {
      if (u.active && Math.hypot(u.x - cx, u.z - cz) <= radius + 1) {
        this.breakUrn(u);
      }
    }
  }

  private performLineDamage(damage: number, length: number, halfWidth: number, burnDur = 0) {
    const fx = Math.sin(this.pRotY);
    const fz = Math.cos(this.pRotY);
    for (const e of [...this.enemies]) {
      const dx = e.x - this.px;
      const dz = e.z - this.pz;
      const along = dx * fx + dz * fz;
      const perp = Math.abs(dx * -fz + dz * fx);
      if (along >= -1 && along <= length && perp <= halfWidth + e.radius) {
        if (burnDur > 0) e.burnTimer = Math.max(e.burnTimer, burnDur);
        this.damageEnemy(e, damage, 12);
      }
    }
    for (const s of [...this.structures]) {
      const dx = s.x - this.px;
      const dz = s.z - this.pz;
      const along = dx * fx + dz * fz;
      const perp = Math.abs(dx * -fz + dz * fx);
      if (along >= -1 && along <= length && perp <= halfWidth + s.radius) {
        this.damageStructure(s, damage);
      }
    }
  }

  private fireSupermanHeatVision(damage: number, maxRange: number) {
    const fx = Math.sin(this.pRotY);
    const fz = Math.cos(this.pRotY);

    // Smart auto-lock onto best forward or close-range enemy/structure for pinpoint accuracy
    let lockedEnemy: EnemyEntity | null = null;
    let bestScore = Infinity;
    for (const e of this.enemies) {
      const dx = e.x - this.px;
      const dz = e.z - this.pz;
      const dist = Math.hypot(dx, dz);
      if (dist > maxRange) continue;
      const dot = dist > 0.01 ? (dx * fx + dz * fz) / dist : 1;
      if (dot < 0.25 && dist > 16) continue;
      const score = dist - dot * 22;
      if (score < bestScore) {
        bestScore = score;
        lockedEnemy = e;
      }
    }

    let lockedStructure: StructureEntity | null = null;
    if (!lockedEnemy) {
      for (const s of this.structures) {
        const dx = s.x - this.px;
        const dz = s.z - this.pz;
        const dist = Math.hypot(dx, dz);
        if (dist > maxRange) continue;
        const dot = dist > 0.01 ? (dx * fx + dz * fz) / dist : 1;
        if (dot < 0.25 && dist > 14) continue;
        const score = dist - dot * 20;
        if (score < bestScore) {
          bestScore = score;
          lockedStructure = s;
        }
      }
    }

    if (lockedEnemy) {
      this.pRotY = Math.atan2(lockedEnemy.x - this.px, lockedEnemy.z - this.pz);
    } else if (lockedStructure) {
      this.pRotY = Math.atan2(lockedStructure.x - this.px, lockedStructure.z - this.pz);
    }

    const dirX = Math.sin(this.pRotY);
    const dirZ = Math.cos(this.pRotY);
    const rightX = Math.cos(this.pRotY);
    const rightZ = -Math.sin(this.pRotY);
    const eyeY = this.py + 1.84;

    if (lockedEnemy) {
      _beamEnd.set(lockedEnemy.x, lockedEnemy.y + 1.15, lockedEnemy.z);
    } else if (lockedStructure) {
      _beamEnd.set(lockedStructure.x, 1.4, lockedStructure.z);
    } else {
      _beamEnd.set(
        this.px + dirX * maxRange,
        Math.max(0.5, eyeY - 1.0),
        this.pz + dirZ * maxRange
      );
    }

    // Extend ray slightly past primary target so piercing beam still hits lined-up enemies behind
    _beamStart.set(this.px + dirX * 0.25, eyeY, this.pz + dirZ * 0.25);
    _beamDir.subVectors(_beamEnd, _beamStart);
    const targetDist = Math.max(2, _beamDir.length());
    _beamDir.normalize();
    const beamLen = Math.min(maxRange, targetDist + 6);
    _beamEnd.copy(_beamStart).addScaledVector(_beamDir, beamLen);

    // Twin precision crimson-plasma eye beams + white-hot laser cores
    for (const side of [-1, 1]) {
      const ox = _beamStart.x + rightX * (0.088 * side);
      const oz = _beamStart.z + rightZ * (0.088 * side);
      const eyeStart = new THREE.Vector3(ox, eyeY, oz);
      const rayVec = new THREE.Vector3().subVectors(_beamEnd, eyeStart);
      const len = rayVec.length();
      const unitDir = rayVec.clone().normalize();

      // Eye glow spark
      const eyeFlare = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      eyeFlare.position.copy(eyeStart);
      this.vfxContainer.add(eyeFlare);
      this.vfx.push({ mesh: eyeFlare, life: 0.45, maxLife: 0.45, fade: true });

      const outerBeam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.115, len, 8),
        new THREE.MeshBasicMaterial({
          color: 0xef4444,
          transparent: true,
          opacity: 0.88,
          depthWrite: false,
        })
      );
      outerBeam.position.copy(eyeStart).addScaledVector(unitDir, len * 0.5);
      outerBeam.quaternion.setFromUnitVectors(_upAxis, unitDir);

      const coreBeam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.045, len, 6),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.96,
          depthWrite: false,
        })
      );
      coreBeam.position.copy(outerBeam.position);
      coreBeam.quaternion.copy(outerBeam.quaternion);

      this.vfxContainer.add(outerBeam, coreBeam);
      this.vfx.push({ mesh: outerBeam, life: 0.48, maxLife: 0.48, fade: true });
      this.vfx.push({ mesh: coreBeam, life: 0.4, maxLife: 0.4, fade: true });
    }

    // Impact burst flash directly on target
    const impactPoint = lockedEnemy
      ? new THREE.Vector3(lockedEnemy.x, lockedEnemy.y + 1.15, lockedEnemy.z)
      : lockedStructure
      ? new THREE.Vector3(lockedStructure.x, 1.4, lockedStructure.z)
      : _beamEnd.clone();

    const flash = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9, depthWrite: false })
    );
    flash.position.copy(impactPoint);
    this.vfxContainer.add(flash);
    this.vfx.push({ mesh: flash, life: 0.35, maxLife: 0.35, growSpeed: 4.5, fade: true });
    this.spawnRingVfx(impactPoint.x, Math.max(0.25, impactPoint.y - 0.8), impactPoint.z, 0xef4444, 4.2, 0.38);

    // 3D Segment Ray Hit Detection (accurate in both ground & aerial combat!)
    const segLenSq = Math.max(0.001, _beamStart.distanceToSquared(_beamEnd));
    for (const e of [...this.enemies]) {
      const ex = e.x - _beamStart.x;
      const ey = e.y + 1.1 - _beamStart.y;
      const ez = e.z - _beamStart.z;
      const proj =
        (ex * (_beamEnd.x - _beamStart.x) +
          ey * (_beamEnd.y - _beamStart.y) +
          ez * (_beamEnd.z - _beamStart.z)) /
        segLenSq;
      const clampedT = Math.max(0, Math.min(1, proj));
      const cx = _beamStart.x + clampedT * (_beamEnd.x - _beamStart.x);
      const cy = _beamStart.y + clampedT * (_beamEnd.y - _beamStart.y);
      const cz = _beamStart.z + clampedT * (_beamEnd.z - _beamStart.z);
      const distToRay = Math.hypot(e.x - cx, e.y + 1.1 - cy, e.z - cz);
      if (distToRay <= 1.7 + e.radius) {
        e.burnTimer = Math.max(e.burnTimer, 5.0);
        const focusBonus = e === lockedEnemy ? 1.25 : 1.0;
        this.damageEnemy(e, damage * focusBonus, 14);
      }
    }
    for (const s of [...this.structures]) {
      const sx = s.x - _beamStart.x;
      const sy = 1.4 - _beamStart.y;
      const sz = s.z - _beamStart.z;
      const proj =
        (sx * (_beamEnd.x - _beamStart.x) +
          sy * (_beamEnd.y - _beamStart.y) +
          sz * (_beamEnd.z - _beamStart.z)) /
        segLenSq;
      const clampedT = Math.max(0, Math.min(1, proj));
      const cx = _beamStart.x + clampedT * (_beamEnd.x - _beamStart.x);
      const cy = _beamStart.y + clampedT * (_beamEnd.y - _beamStart.y);
      const cz = _beamStart.z + clampedT * (_beamEnd.z - _beamStart.z);
      const distToRay = Math.hypot(s.x - cx, 1.4 - cy, s.z - cz);
      if (distToRay <= 1.8 + s.radius) {
        this.damageStructure(s, damage * 1.15);
      }
    }
  }

  private damageEnemy(e: EnemyEntity, rawDamage: number, knockback: number) {
    const weakenMult = e.weakenTimer > 0 ? 1.35 : 1;
    const distFromHero = Math.hypot(e.x - this.px, e.z - this.pz);
    const sniperMult = this.currentHeroId === "hawkeye" && distFromHero > 12 ? 1.3 : 1;
    const dmg = Math.round(rawDamage * weakenMult * sniperMult);
    e.hp -= dmg;
    e.staggerTimer = Math.max(e.staggerTimer, 0.25);
    if (this.burnOnHit) e.burnTimer = 2.5;
    if (this.currentHeroId === "black_panther") e.bleedTimer = Math.max(e.bleedTimer, 3.8);
    if (this.currentHeroId === "scarlet_witch") {
      e.weakenTimer = Math.max(e.weakenTimer, 2.5);
      this.hp = Math.min(this.maxHp, this.hp + 4);
    }
    if (this.currentHeroId === "doctor_strange") {
      this.hp = Math.min(this.maxHp, this.hp + 3);
    }

    const dx = e.x - this.px;
    const dz = e.z - this.pz;
    const dist = Math.max(0.01, Math.hypot(dx, dz));
    e.vx += (dx / dist) * knockback;
    e.vz += (dz / dist) * knockback;

    this.comboCount++;
    this.comboDecayTimer = 3.2;
    this.score += Math.round(dmg * (1 + Math.min(3, this.comboCount * 0.1)));
    const passiveRageBonus =
      this.currentHeroId === "hulk"
        ? 2.5
        : this.currentHeroId === "thor" || this.currentHeroId === "black_panther"
        ? 2.0
        : 0;
    this.rage = Math.min(this.maxRage, this.rage + (5.5 + passiveRageBonus) * this.rageGainMultiplier);
    this.audio.playFleshHit(dmg > 50);

    if (rawDamage >= 45 || knockback >= 11 || e.isBoss) {
      this.hitStopTimer = Math.max(this.hitStopTimer, 0.07);
      this.addShake(e.isBoss ? 0.16 : 0.11);
    }

    if (e.rig.hpBarGroup && e.rig.hpBarFill) {
      e.rig.hpBarGroup.visible = true;
      const ratio = Math.max(0, e.hp / e.maxHp);
      e.rig.hpBarFill.scale.x = Math.max(0.001, ratio);
    }

    if (e.hp > 0 && e.hp <= e.maxHp * 0.26 && !e.isBoss) {
      e.finisherReady = true;
    }

    if (e.hp <= 0) {
      this.killEnemy(e);
    }
  }

  private killEnemy(e: EnemyEntity) {
    const idx = this.enemies.indexOf(e);
    if (idx === -1) return;
    this.enemies.splice(idx, 1);
    this.entitiesContainer.remove(e.rig.group);
    this.kills++;
    this.score += e.isBoss ? 1200 : 180;
    this.rage = Math.min(this.maxRage, this.rage + 10 * this.rageGainMultiplier);

    if (this.lifeStealOnKill > 0) {
      this.hp = Math.min(this.maxHp, this.hp + this.lifeStealOnKill);
    }

    this.spawnRingVfx(e.x, e.y + 0.9, e.z, 0xfacc15, 2.8, 0.35);
    this.spawnOrb(e.x, e.z, Math.random() > 0.45 ? "health" : "rage");

    if (
      this.currentMission.pattern === "ambush_wave" ||
      this.currentMission.pattern === "phalanx_break" ||
      this.currentMission.pattern === "rescue_oracle" ||
      this.currentMission.pattern === "warlord_gauntlet" ||
      this.currentMission.pattern === "boss_titan"
    ) {
      this.objectiveCurrent = Math.min(this.objectiveTarget, this.objectiveCurrent + 1);
    }

    this.checkMissionCompletion();
  }

  private damageStructure(s: StructureEntity, rawDamage: number) {
    s.hp -= Math.round(rawDamage);
    this.audio.playShieldClang();
    this.spawnRingVfx(s.x, 1.4, s.z, 0x38bdf8, 2.4, 0.25);
    if (s.hp <= 0) {
      const idx = this.structures.indexOf(s);
      if (idx !== -1) this.structures.splice(idx, 1);
      this.entitiesContainer.remove(s.mesh);
      this.audio.playExplosion(1.0);
      this.score += 350;
      this.objectiveCurrent = Math.min(this.objectiveTarget, this.objectiveCurrent + 1);
      this.spawnOrb(s.x, s.z, "health");
      this.checkMissionCompletion();
    }
  }

  private breakUrn(u: UrnEntity) {
    u.active = false;
    this.entitiesContainer.remove(u.mesh);
    this.audio.playShieldClang();
    this.spawnOrb(u.x, u.z, u.kind);
  }

  private spawnOrb(x: number, z: number, kind: "health" | "rage") {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 10, 8),
      new THREE.MeshBasicMaterial({ color: kind === "health" ? 0x10b981 : 0xf59e0b })
    );
    mesh.position.set(x, 0.7, z);
    this.entitiesContainer.add(mesh);
    this.orbs.push({ kind, mesh, x, y: 0.7, z, vy: 5.2, life: 16 });
  }

  private checkMissionCompletion() {
    if (this.gameState !== "PLAYING" || this.isRoaming) return;

    const m = this.currentMission;
    const sector = SECTORS[(m.chapter - 1) % SECTORS.length];
    const diffScale = (this.difficulty === "god" ? 1.38 : 1) * (1 + (m.chapter - 1) * 0.08);

    // Spawn wave 2 if ambush_wave & wave 1 cleared
    if (
      m.pattern === "ambush_wave" &&
      this.missionWave === 1 &&
      this.enemies.length === 0 &&
      this.objectiveCurrent < this.objectiveTarget
    ) {
      this.missionWave = 2;
      this.spawnWaveEnemies(sector.x, sector.z, 4, diffScale, true);
      this.showBanner("الموجة الثانية من الغزاة!", 2.5);
      return;
    }

    // Spawn minotaur mini-boss when shrines are cleared
    if (
      m.pattern === "shrines_minotaur" &&
      this.structures.length === 0 &&
      this.missionWave === 1
    ) {
      this.missionWave = 2;
      this.objectiveText = "اهزم قائد الآليات المدرع";
      const spot = this.findSafeSpot(sector.x, sector.z, 18, 0);
      this.spawnEnemy("minotaur", spot.x, spot.z, diffScale);
      this.showBanner("ظهر قائد الآليات المدرع!", 2.6);
      return;
    }

    // Check mission cleared!
    const structuresCleared = this.structures.length === 0;
    const enemiesCleared = this.enemies.length === 0;
    if (structuresCleared && enemiesCleared) {
      this.audio.playMissionClear();
      this.saveHighScore();
      const isFinal = this.currentMissionId >= 120;
      if (isFinal) {
        this.applyGreenRestorationLighting();
        this.setState("VICTORY");
      } else {
        this.setState("UPGRADE_SELECT");
      }
      this.callbacks.onMissionVictory(this.currentMissionId, m.isBossMission, isFinal);
    }
  }

  private saveHighScore() {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      try {
        localStorage.setItem(HIGH_SCORE_KEY, String(this.highScore));
      } catch {
        // ignore storage errors
      }
    }
  }

  // ==================== VFX ====================

  private spawnRingVfx(x: number, y: number, z: number, color: number, maxRadius: number, dur: number) {
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.95, 24), mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, y, z);
    this.vfxContainer.add(ring);
    this.vfx.push({
      mesh: ring,
      life: dur,
      maxLife: dur,
      growSpeed: maxRadius / dur,
      fade: true,
    });
  }

  private spawnBeamVfx(color: number, length: number, dur: number) {
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, length, 10), mat);
    beam.rotation.x = Math.PI / 2;
    const fx = Math.sin(this.pRotY);
    const fz = Math.cos(this.pRotY);
    beam.position.set(
      this.px + fx * (length * 0.5 + 0.8),
      this.py + 1.45,
      this.pz + fz * (length * 0.5 + 0.8)
    );
    beam.rotation.y = this.pRotY;
    this.vfxContainer.add(beam);
    this.vfx.push({ mesh: beam, life: dur, maxLife: dur, fade: true });
  }

  private spawnLightningBolt(x: number, y: number, z: number) {
    const bolt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.45, 36, 6),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.95 })
    );
    bolt.position.set(x, y + 18, z);
    this.vfxContainer.add(bolt);
    this.vfx.push({ mesh: bolt, life: 0.3, maxLife: 0.3, fade: true });
  }

  private spawnSkyPillarVfx(x: number, y: number, z: number, color: number, radius: number, dur: number) {
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.85, radius * 1.25, 48, 12),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.68, depthWrite: false })
    );
    pillar.position.set(x, y + 24, z);
    this.vfxContainer.add(pillar);
    this.vfx.push({ mesh: pillar, life: dur, maxLife: dur, fade: true });
  }

  private showBanner(text: string, duration: number) {
    this.bannerText = text;
    this.bannerTimer = duration;
  }

  // ==================== LOOP & PHYSICS ====================

  private loop = () => {
    this.animFrameId = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, this.clock.getDelta());
    this.animTime += dt;

    if (this.worldEnv) {
      this.worldEnv.animateMap(this.animTime, dt);
      const posAttr = this.worldEnv.ambientParticles.geometry.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        let ny = posAttr.getY(i) + this.worldEnv.particleRiseSpeed * dt;
        if (ny > 64) ny = 0.5;
        posAttr.setY(i, ny);
      }
      posAttr.needsUpdate = true;
    }

    this.updatePedestrians(dt);

    if (this.gameState === "TITLE_MENU") {
      if (this.previewZoomTimer > 0) {
        this.previewZoomTimer = Math.max(0, this.previewZoomTimer - dt);
      }
      this.updateTitlePreviewCamera();
    } else if (this.cutsceneMode !== "none") {
      for (const sRig of this.cutsceneSquadRigs) {
        this.applyBiomechanicsPose(sRig, 0, false, false, 0, "none");
      }
      if (this.playerRig) {
        this.applyBiomechanicsPose(this.playerRig, 0, false, false, 0, "none");
      }
      const orbitAng = this.pRotY + this.animTime * 0.42;
      const camDist = this.cutsceneMode === "finale" ? 9.5 : 7.2;
      const targetX = this.px + Math.sin(orbitAng) * camDist;
      const targetZ = this.pz + Math.cos(orbitAng) * camDist;
      const targetY = this.py + (this.cutsceneMode === "finale" ? 3.4 : 2.6);
      this.camera.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), Math.min(1, dt * 4));
      this.camera.lookAt(this.px, this.py + 1.45, this.pz);
      this.updateVfx(dt);
    } else if (this.gameState === "PLAYING") {
      this.missionElapsed += dt;
      if (this.hitStopTimer > 0) {
        this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
        this.updateVfx(dt);
        this.updateGameplayCamera(dt);
      } else {
        this.updatePlayer(dt);
        this.updateEnemies(dt);
        this.updateAllies(dt);
        this.updateProjectiles(dt);
        this.updateOrbs(dt);
        this.updateVfx(dt);
        this.updateMeteors(dt);
        this.updateRoamingPortal(dt);
        this.updateGameplayCamera(dt);
      }

      this.hudThrottle += dt;
      if (this.hudThrottle >= 0.06) {
        this.hudThrottle = 0;
        this.emitHud();
      }
    }

    if (this.composer && !this.isSoftwareGl) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  };

  private updateTitlePreviewCamera() {
    if (!this.playerRig) return;
    const def = HEROES[this.currentHeroId];
    const isFlyer = def.locomotion === "fly";
    const bobY = isFlyer ? 0.55 + Math.sin(this.animTime * 2.2) * 0.14 : 0;
    this.playerRig.group.position.set(0, bobY, 14);
    this.playerRig.group.rotation.y = Math.sin(this.animTime * 0.72) * 0.42 + Math.PI * 0.08;
    this.applyBiomechanicsPose(this.playerRig, 0, isFlyer, false, 0, "none");

    const zoomBoost = this.previewZoomTimer > 0 ? (1 - this.previewZoomTimer / 0.36) * 2.2 : 0;
    const dist = 5.2 - zoomBoost;
    const angle = Math.sin(this.animTime * 0.25) * 0.32;
    this.camera.position.set(Math.sin(angle) * dist, 2.35 - zoomBoost * 0.25, 14 + Math.cos(angle) * dist);
    this.camera.lookAt(0, 1.35 + bobY * 0.5, 14);
  }

  private updatePlayer(dt: number) {
    const def = HEROES[this.currentHeroId];

    // Cooldowns & timers
    if (this.lightCooldown > 0) this.lightCooldown = Math.max(0, this.lightCooldown - dt);
    if (this.heavyCooldown > 0) this.heavyCooldown = Math.max(0, this.heavyCooldown - dt);
    if (this.signatureCooldown > 0) this.signatureCooldown = Math.max(0, this.signatureCooldown - dt);
    if (this.heroPowerCooldown > 0) this.heroPowerCooldown = Math.max(0, this.heroPowerCooldown - dt);
    if (this.heroBuffTimer > 0) this.heroBuffTimer = Math.max(0, this.heroBuffTimer - dt);
    this.parryCooldown = 0;
    if (this.defensePulseTimer > 0) {
      this.defensePulseTimer = Math.max(0, this.defensePulseTimer - dt);
    }
    if (this.parryActiveTimer > 0) {
      this.parryActiveTimer = Math.max(0, this.parryActiveTimer - dt);
    }
    if (this.playerRig?.parryShield) {
      const shieldMat = this.playerRig.parryShield.material as THREE.MeshBasicMaterial;
      if (this.parryActiveTimer > 0) {
        shieldMat.opacity = 0.82;
      } else if (this.defenseHeld || this.defensePulseTimer > 0) {
        shieldMat.opacity = 0.48;
      } else {
        shieldMat.opacity = 0;
      }
    }
    if (this.wallJumpOffTimer > 0) {
      this.wallJumpOffTimer = Math.max(0, this.wallJumpOffTimer - dt);
    }
    if (this.attackAnimTimer > 0) {
      this.attackAnimTimer = Math.max(0, this.attackAnimTimer - dt);
      if (this.attackAnimTimer === 0) this.attackKind = "none";
    }
    if (this.rageActiveTimer > 0) {
      this.rageActiveTimer = Math.max(0, this.rageActiveTimer - dt);
    }
    // Hero Passive: Superman Solar Regen
    if (this.currentHeroId === "superman" && this.hp < this.maxHp) {
      this.solarRegenTimer += dt;
      if (this.solarRegenTimer >= 1.2) {
        this.solarRegenTimer = 0;
        this.hp = Math.min(this.maxHp, this.hp + 2);
      }
    }
    // Superman Sun Strike Dive Bomb
    if (this.solarDiveTimer > 0) {
      this.solarDiveTimer -= dt;
      if (this.solarDiveTimer <= 0) {
        this.pvy = -42;
        this.isFlying = false;
      }
    }
    // Hulk Rage Revolution repeating quakes
    if (this.hulkQuakeTimer > 0) {
      this.hulkQuakeTimer -= dt;
      this.hulkQuakeTick -= dt;
      if (this.hulkQuakeTick <= 0) {
        this.hulkQuakeTick = 0.85;
        this.audio.playHeavySlam();
        this.addShake(0.15);
        this.spawnRingVfx(this.px, this.py + 0.3, this.pz, 0x22c55e, 14, 0.42);
        this.performRadialDamage(this.px, this.pz, 14, HEROES.hulk.baseDamage * 1.15 * this.damageMultiplier, {
          knockback: 16,
        });
      }
    }
    // Spider-Man Web Storm ticking AoE net
    if (this.webStormTimer > 0) {
      this.webStormTimer -= dt;
      this.webStormTick -= dt;
      if (this.webStormTick <= 0) {
        this.webStormTick = 0.65;
        this.spawnRingVfx(this.webStormCenter.x, 0.4, this.webStormCenter.z, 0xf8fafc, 14, 0.4);
        this.performRadialDamage(
          this.webStormCenter.x,
          this.webStormCenter.z,
          15,
          HEROES.spiderman.baseDamage * 0.85 * this.damageMultiplier,
          { freezeDur: 1.5, knockback: 2 }
        );
      }
    }
    if (this.dashTimer > 0) this.dashTimer = Math.max(0, this.dashTimer - dt);
    if (this.dashCharges < this.maxDashCharges) {
      this.dashRechargeTimer += dt;
      const rechargeSec =
        this.currentHeroId === "black_widow" ||
        this.currentHeroId === "batman" ||
        this.currentHeroId === "ironman"
          ? 1.45
          : 2.2;
      if (this.dashRechargeTimer >= rechargeSec) {
        this.dashRechargeTimer = 0;
        this.dashCharges++;
      }
    }
    if (this.comboDecayTimer > 0) {
      this.comboDecayTimer -= dt;
      if (this.comboDecayTimer <= 0) this.comboCount = 0;
    }
    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) this.bannerText = null;
    }

    // Optional keyboard camera rotation (Z / X)
    if (this.keys.has("KeyZ")) this.camYaw += 2.1 * dt;
    if (this.keys.has("KeyX")) this.camYaw -= 2.1 * dt;

    // Input movement vector relative to camera yaw
    let ix = this.touchMove.x;
    let iz = this.touchMove.y;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) iz -= 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) iz += 1;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) ix -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) ix += 1;

    const mag = Math.hypot(ix, iz);
    let moveSpeed = def.speed * this.speedMultiplier * (this.heroBuffTimer > 0 ? 1.22 : 1);
    if (this.isFlying) moveSpeed *= 1.95;
    if (this.isSwinging) moveSpeed *= 1.75;
    if (this.defenseHeld) moveSpeed *= 0.55;

    if (mag > 0.05 && this.dashTimer <= 0) {
      // forwardInput: +1 = away from camera (W / ArrowUp / Joystick Up)
      // rightInput:   +1 = right of screen    (D / ArrowRight / Joystick Right)
      const fwdNorm = -iz / Math.max(1, mag);
      const rightNorm = ix / Math.max(1, mag);
      const sinY = Math.sin(this.camYaw);
      const cosY = Math.cos(this.camYaw);
      // Camera looks along (sinY, cosY); screen-right = fwd x up = (-cosY, sinY)
      const worldX = sinY * fwdNorm - cosY * rightNorm;
      const worldZ = cosY * fwdNorm + sinY * rightNorm;

      this.pvx = THREE.MathUtils.lerp(this.pvx, worldX * moveSpeed, Math.min(1, dt * 10));
      this.pvz = THREE.MathUtils.lerp(this.pvz, worldZ * moveSpeed, Math.min(1, dt * 10));
      const targetRot = Math.atan2(worldX, worldZ);
      let diff = targetRot - this.pRotY;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.pRotY += diff * Math.min(1, dt * 12);
    } else if (this.dashTimer <= 0) {
      const drag = this.onGround ? 12 : 3.2;
      this.pvx = THREE.MathUtils.lerp(this.pvx, 0, Math.min(1, dt * drag));
      this.pvz = THREE.MathUtils.lerp(this.pvz, 0, Math.min(1, dt * drag));
    }

    // Vertical physics (Flight / Web Swing / Spider Wall-Climb / Bat Glide / Super Leap / Gravity)
    const ascendActive = this.ascendHeld || this.keys.has("Space");
    const descendActive = this.descendHeld || this.keys.has("KeyC");
    const climbingForward = iz < -0.15;
    const climbingDown = descendActive || iz > 0.28;

    const startFloor = this.worldEnv ? this.worldEnv.groundHeightAt(this.px, this.pz) : 0;

    if (this.isFlying && def.locomotion === "fly") {
      if (ascendActive) {
        this.pvy = THREE.MathUtils.lerp(this.pvy, 18, dt * 8);
      } else if (descendActive) {
        this.pvy = THREE.MathUtils.lerp(this.pvy, -18, dt * 8);
      } else {
        this.pvy = THREE.MathUtils.lerp(this.pvy, 0, dt * 6);
      }
      this.py = Math.min(160, this.py + this.pvy * dt);
      if (this.py <= startFloor + 0.08 && descendActive) {
        this.isFlying = false;
        this.py = startFloor;
        this.pvy = 0;
      }
    } else if (this.isSwinging && this.webAnchor) {
      this.pvy -= 14 * dt;
      // Pendulum pull toward anchor
      const toAx = this.webAnchor.x - this.px;
      const toAy = this.webAnchor.y - this.py;
      const toAz = this.webAnchor.z - this.pz;
      const len = Math.max(1, Math.hypot(toAx, toAy, toAz));
      if (len > 14) {
        this.pvx += (toAx / len) * 26 * dt;
        this.pvy += (toAy / len) * 26 * dt;
        this.pvz += (toAz / len) * 26 * dt;
      }
      this.py += this.pvy * dt;
      this.drawWebTether(this.webAnchor);
      if (this.py <= startFloor + 0.05) {
        this.releaseWebSwing();
      }
    } else if (this.currentHeroId === "spiderman" && this.wallClimbing) {
      // Spider-Man vertical wall-climb & wall-cling (zero gravity fall)
      if (ascendActive) {
        this.pvy = 24;
      } else if (climbingForward) {
        this.pvy = 20;
      } else if (climbingDown) {
        this.pvy = -17;
      } else {
        this.pvy = 0;
      }
      this.py = Math.min(160, this.py + this.pvy * dt);
    } else if (this.isFlying && def.locomotion === "bat_glide") {
      // Bat-cape slow glide (or dive when descend is held)
      if (descendActive) {
        this.pvy = THREE.MathUtils.lerp(this.pvy, -14, dt * 6);
      } else {
        this.pvy = Math.max(-3.6, this.pvy - 9 * dt);
      }
      this.py += this.pvy * dt;
    } else {
      this.pvy -= 30 * dt;
      this.py += this.pvy * dt;
    }

    const prevOnGround = this.onGround;
    const prevPy = this.py;
    let floorHeight = this.worldEnv ? this.worldEnv.groundHeightAt(this.px, this.pz) : 0;

    // Collide with buildings (separated X-then-Z axis resolution + minY overhang support) & walkable rooftops
    const wasWallClimbing = this.wallClimbing;
    let climbedBuilding: BuildingCollider | null = null;
    let wallFaceX = 0;
    let wallFaceZ = 0;
    if (this.worldEnv) {
      const r = 0.72;
      const rWall = r + 0.42;
      let blockedX = false;
      let blockedZ = false;

      // X-axis movement & resolution
      const prevX = this.px;
      this.px += this.pvx * dt;
      for (const b of this.worldEnv.buildings) {
        const bMinY = b.minY ?? 0;
        if (this.py >= b.height - 0.35 || this.py + 1.75 <= bMinY) continue;
        if (
          this.px > b.minX - r &&
          this.px < b.maxX + r &&
          this.pz > b.minZ - r &&
          this.pz < b.maxZ + r
        ) {
          blockedX = true;
          climbedBuilding = b;
          if (Math.abs(prevX - (b.minX - r)) <= Math.abs(prevX - (b.maxX + r))) {
            this.px = Math.min(prevX, b.minX - r);
            wallFaceX = 1;
          } else {
            this.px = Math.max(prevX, b.maxX + r);
            wallFaceX = -1;
          }
          wallFaceZ = 0;
          this.pvx = 0;
        }
      }

      // Z-axis movement & resolution
      const prevZ = this.pz;
      this.pz += this.pvz * dt;
      for (const b of this.worldEnv.buildings) {
        const bMinY = b.minY ?? 0;
        if (this.py >= b.height - 0.35 || this.py + 1.75 <= bMinY) continue;
        if (
          this.px > b.minX - r &&
          this.px < b.maxX + r &&
          this.pz > b.minZ - r &&
          this.pz < b.maxZ + r
        ) {
          blockedZ = true;
          climbedBuilding = b;
          if (Math.abs(prevZ - (b.minZ - r)) <= Math.abs(prevZ - (b.maxZ + r))) {
            this.pz = Math.min(prevZ, b.minZ - r);
            wallFaceZ = 1;
          } else {
            this.pz = Math.max(prevZ, b.maxZ + r);
            wallFaceZ = -1;
          }
          wallFaceX = 0;
          this.pvz = 0;
        }
      }

      // Shallowest-edge de-penetration pass (prevents corner/teleport/dash clipping)
      for (const b of this.worldEnv.buildings) {
        const bMinY = b.minY ?? 0;
        if (this.py >= b.height - 0.35 || this.py + 1.75 <= bMinY) continue;
        if (
          this.px > b.minX - r &&
          this.px < b.maxX + r &&
          this.pz > b.minZ - r &&
          this.pz < b.maxZ + r
        ) {
          const dLeft = Math.abs(this.px - (b.minX - r));
          const dRight = Math.abs(b.maxX + r - this.px);
          const dTop = Math.abs(this.pz - (b.minZ - r));
          const dBot = Math.abs(b.maxZ + r - this.pz);
          const m = Math.min(dLeft, dRight, dTop, dBot);
          if (m === dLeft) this.px = b.minX - r;
          else if (m === dRight) this.px = b.maxX + r;
          else if (m === dTop) this.pz = b.minZ - r;
          else this.pz = b.maxZ + r;
        }
      }

      // Detect active building interior & clamp player strictly below lobby ceiling
      let activeInterior: BuildingInterior | null = null;
      for (const intr of this.worldEnv.interiors) {
        if (
          this.px >= intr.minX - 0.15 &&
          this.px <= intr.maxX + 0.15 &&
          this.pz >= intr.minZ - 0.15 &&
          this.pz <= intr.maxZ + 0.15 &&
          this.py < intr.ceilingY + 0.15
        ) {
          activeInterior = intr;
          break;
        }
      }
      this.currentInteriorName = activeInterior ? activeInterior.name : null;

      if (activeInterior) {
        const maxIndoorY = activeInterior.ceilingY - 1.85;
        if (this.py > maxIndoorY) {
          this.py = maxIndoorY;
          if (this.pvy > 0) this.pvy = 0;
        }
        if (this.isSwinging) this.releaseWebSwing();
      } else if (this.currentHeroId === "spiderman" && this.wallJumpOffTimer <= 0 && !climbedBuilding) {
        // Proximity cling check for Spider-Man outdoors so he stays stuck on exterior walls
        for (const b of this.worldEnv.buildings) {
          const bMinY = b.minY ?? 0;
          if (this.py >= b.height - 0.35 || this.py + 1.75 <= bMinY) continue;
          if (
            this.px > b.minX - rWall &&
            this.px < b.maxX + rWall &&
            this.pz > b.minZ - rWall &&
            this.pz < b.maxZ + rWall
          ) {
            const dMinX = Math.abs(this.px - (b.minX - r));
            const dMaxX = Math.abs(this.px - (b.maxX + r));
            const dMinZ = Math.abs(this.pz - (b.minZ - r));
            const dMaxZ = Math.abs(this.pz - (b.maxZ + r));
            const minDist = Math.min(dMinX, dMaxX, dMinZ, dMaxZ);
            climbedBuilding = b;
            if (minDist === dMinX) {
              wallFaceX = 1;
              wallFaceZ = 0;
            } else if (minDist === dMaxX) {
              wallFaceX = -1;
              wallFaceZ = 0;
            } else if (minDist === dMinZ) {
              wallFaceX = 0;
              wallFaceZ = 1;
            } else {
              wallFaceX = 0;
              wallFaceZ = -1;
            }
            break;
          }
        }
      }

      if (this.py < 4.5) {
        for (const p of this.worldEnv.pillars) {
          const dxP = this.px - p.x;
          const dzP = this.pz - p.z;
          const minR = p.r + 0.65;
          const dSq = dxP * dxP + dzP * dzP;
          if (dSq > 0.0001 && dSq < minR * minR) {
            const dP = Math.sqrt(dSq);
            this.px = p.x + (dxP / dP) * minR;
            this.pz = p.z + (dzP / dP) * minR;
          }
        }
      }

      // Re-compute floorHeight at resolved (px, pz) + walkable decks
      floorHeight = this.worldEnv.groundHeightAt(this.px, this.pz);
      for (const deck of this.worldEnv.walkableDecks) {
        if (
          this.px >= deck.minX - 0.4 &&
          this.px <= deck.maxX + 0.4 &&
          this.pz >= deck.minZ - 0.4 &&
          this.pz <= deck.maxZ + 0.4 &&
          this.py >= deck.y - 0.48
        ) {
          floorHeight = Math.max(floorHeight, deck.y);
        }
      }

      if (!activeInterior && this.currentHeroId === "spiderman" && climbedBuilding && this.wallJumpOffTimer <= 0) {
        const shouldAttach =
          ((blockedX || blockedZ) && (mag > 0.05 || ascendActive || !this.onGround)) ||
          (wasWallClimbing && (this.py > floorHeight + 0.15 || ascendActive || climbingForward)) ||
          (!this.onGround && this.py > floorHeight + 0.3 && this.pvy <= 6);

        if (shouldAttach) {
          this.wallClimbing = true;
          this.wallFaceX = wallFaceX;
          this.wallFaceZ = wallFaceZ;
          if (this.isSwinging) this.releaseWebSwing();
          this.pRotY = Math.atan2(wallFaceX, wallFaceZ);

          // Smooth rooftop vault when reaching the top of the building
          if (
            this.py >= climbedBuilding.height - 0.65 &&
            (this.pvy > 0 || ascendActive || climbingForward)
          ) {
            this.py = climbedBuilding.height + 0.08;
            this.pvy = 4;
            this.px += wallFaceX * 1.45;
            this.pz += wallFaceZ * 1.45;
            this.wallClimbing = false;
            this.wallJumpOffTimer = 0.25;
          } else if (this.py <= floorHeight + 0.12 && climbingDown) {
            // Smoothly step off the bottom of the wall back onto the street
            this.wallClimbing = false;
            this.pvy = 0;
          }
        } else {
          this.wallClimbing = false;
        }
      } else {
        if (wasWallClimbing && !activeInterior && (this.pvy > 0 || ascendActive || climbingForward)) {
          this.pvx += this.wallFaceX * 9;
          this.pvz += this.wallFaceZ * 9;
          this.pvy = Math.max(this.pvy, 7);
        }
        this.wallClimbing = false;
      }
    } else {
      this.currentInteriorName = null;
      this.wallClimbing = false;
      this.px += this.pvx * dt;
      this.pz += this.pvz * dt;
    }

    // 360-degree Island & Surrounding Sea open-world bounds
    this.px = THREE.MathUtils.clamp(this.px, -545, 650);
    this.pz = THREE.MathUtils.clamp(this.pz, -530, 495);

    if (this.landingTimer > 0) {
      this.landingTimer = Math.max(0, this.landingTimer - dt);
    }

    // Smooth step-up over curbs & lobby thresholds when grounded
    if (prevOnGround && floorHeight > prevPy && floorHeight - prevPy <= 0.45 && this.pvy <= 0.5) {
      this.py = floorHeight;
      this.pvy = 0;
    }

    if (this.py <= floorHeight) {
      const impactSpeed = Math.max(this.peakFallSpeed, Math.abs(this.pvy));
      if (!prevOnGround && impactSpeed > 6.8) {
        const isHeavyDrop = impactSpeed >= 13.5;
        this.landingDuration = isHeavyDrop ? 0.44 : 0.22;
        this.landingTimer = this.landingDuration;
        this.landingIntensity = THREE.MathUtils.clamp(impactSpeed / 26, 0.35, 1.0);
        this.spawnRingVfx(
          this.px,
          floorHeight + 0.14,
          this.pz,
          isHeavyDrop ? 0xe2e8f0 : 0x94a3b8,
          isHeavyDrop ? 4.4 : 1.9,
          isHeavyDrop ? 0.34 : 0.22
        );
        if (isHeavyDrop) {
          this.audio.playHeavySlam();
          this.addShake(0.14 * this.landingIntensity);
        }
      }
      if (!prevOnGround && this.pvy < -16 && (def.locomotion === "super_leap" || this.currentHeroId === "superman")) {
        // Hulk Leap Smash / Superman Sun Strike seismic landing
        this.audio.playExplosion(1.1);
        this.addShake(0.2);
        const slamColor = this.currentHeroId === "superman" ? 0xf59e0b : 0x22c55e;
        const slamRad = this.currentHeroId === "superman" ? 17.5 : 9.5;
        const slamDmg = this.currentHeroId === "superman" ? def.baseDamage * 3.4 : def.baseDamage * 1.45;
        this.spawnRingVfx(this.px, floorHeight + 0.25, this.pz, slamColor, slamRad, 0.52);
        this.performRadialDamage(this.px, this.pz, slamRad, slamDmg * this.damageMultiplier, {
          knockback: 22,
          burnDur: this.currentHeroId === "superman" ? 4.5 : 0,
        });
      }
      this.py = floorHeight;
      this.pvy = 0;
      this.peakFallSpeed = 0;
      this.onGround = true;
      if (!climbingForward && !ascendActive) {
        this.wallClimbing = false;
      }
      if (def.locomotion === "bat_glide") this.isFlying = false;
      this.releaseWebSwing();
    } else {
      this.onGround = false;
    }

    if (this.playerShadowDisc) {
      const alt = Math.max(0, this.py - floorHeight);
      const discScale = Math.max(0.42, 1 - alt * 0.025);
      this.playerShadowDisc.position.set(this.px, floorHeight + 0.03, this.pz);
      this.playerShadowDisc.scale.set(discScale, discScale, 1);
      (this.playerShadowDisc.material as THREE.MeshBasicMaterial).opacity = Math.max(
        0.1,
        0.55 - alt * 0.018
      );
    }

    // Smooth Flight, Freefall & Landing Kinematics + VFX
    const horizSpeed = Math.hypot(this.pvx, this.pvz);
    const activeFlight = (this.isFlying || this.isSwinging) && !this.wallClimbing;
    const isFalling = !this.onGround && !activeFlight && !this.wallClimbing;
    if (isFalling && this.pvy < 0) {
      this.peakFallSpeed = Math.max(this.peakFallSpeed, -this.pvy);
      if (this.pvy < -14) {
        this.fallStreakTimer -= dt;
        if (this.fallStreakTimer <= 0) {
          this.fallStreakTimer = 0.065;
          const streak = new THREE.Mesh(
            new THREE.CylinderGeometry(0.03, 0.03, 2.2, 6),
            new THREE.MeshBasicMaterial({
              color: 0xe2e8f0,
              transparent: true,
              opacity: 0.45,
              depthWrite: false,
            })
          );
          streak.position.set(
            this.px + (Math.random() - 0.5) * 1.6,
            this.py + 0.8 + Math.random() * 1.2,
            this.pz + (Math.random() - 0.5) * 1.6
          );
          this.vfxContainer.add(streak);
          this.vfx.push({ mesh: streak, life: 0.2, maxLife: 0.2, riseSpeed: 12, fade: true });
        }
      }
    }
    this.flightBlend = THREE.MathUtils.damp(this.flightBlend, activeFlight ? 1 : 0, 10, dt);

    let yawDelta = this.pRotY - this.prevRotY;
    while (yawDelta > Math.PI) yawDelta -= Math.PI * 2;
    while (yawDelta < -Math.PI) yawDelta += Math.PI * 2;
    this.prevRotY = this.pRotY;
    const turnRate = yawDelta / Math.max(0.008, dt);

    const targetBank = activeFlight
      ? THREE.MathUtils.clamp(-turnRate * 0.14, -0.54, 0.54)
      : 0;
    this.flightBank = THREE.MathUtils.damp(this.flightBank, targetBank, 9, dt);

    const speedRatio = THREE.MathUtils.clamp(horizSpeed / 22, 0, 1.25);
    const verticalTilt = THREE.MathUtils.clamp(-this.pvy * 0.025, -0.45, 0.55);
    const targetPitch = activeFlight
      ? (def.locomotion === "bat_glide" ? 0.88 : 0.14 + speedRatio * 1.05 + verticalTilt)
      : 0;
    this.flightPitch = THREE.MathUtils.damp(this.flightPitch, targetPitch, 8, dt);

    if (activeFlight && (horizSpeed > 5.5 || Math.abs(this.pvy) > 4)) {
      this.flightTrailTimer -= dt;
      this.sonicRingTimer -= dt;
      const fx = Math.sin(this.pRotY);
      const fz = Math.cos(this.pRotY);
      if (this.flightTrailTimer <= 0) {
        this.flightTrailTimer = 0.065;
        const trailColor =
          this.currentHeroId === "ironman"
            ? 0x38bdf8
            : this.currentHeroId === "superman"
            ? 0x60a5fa
            : this.currentHeroId === "thor"
            ? 0x7dd3fc
            : this.currentHeroId === "scarlet_witch"
            ? 0xf43f5e
            : this.currentHeroId === "doctor_strange"
            ? 0xf59e0b
            : 0xe2e8f0;
        const trail = new THREE.Mesh(
          new THREE.SphereGeometry(this.currentHeroId === "ironman" ? 0.24 : 0.2, 8, 6),
          new THREE.MeshBasicMaterial({
            color: trailColor,
            transparent: true,
            opacity: 0.72,
            depthWrite: false,
          })
        );
        trail.position.set(
          this.px - fx * (0.9 + speedRatio * 0.6) + (Math.random() - 0.5) * 0.35,
          this.py + 0.95 - this.pvy * 0.02,
          this.pz - fz * (0.9 + speedRatio * 0.6) + (Math.random() - 0.5) * 0.35
        );
        this.vfxContainer.add(trail);
        this.vfx.push({ mesh: trail, life: 0.24, maxLife: 0.24, growSpeed: -0.6, fade: true });
      }
      if (this.sonicRingTimer <= 0 && horizSpeed > 15 && def.locomotion === "fly") {
        this.sonicRingTimer = 0.28;
        const ringColor = parseInt(def.accentHex.replace("#", ""), 16) || 0x38bdf8;
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.9, 0.055, 8, 24),
          new THREE.MeshBasicMaterial({
            color: ringColor,
            transparent: true,
            opacity: 0.65,
            depthWrite: false,
          })
        );
        ring.position.set(this.px - fx * 0.4, this.py + 1.0, this.pz - fz * 0.4);
        ring.rotation.y = this.pRotY;
        ring.rotation.x = Math.max(-0.4, Math.min(0.4, -this.pvy * 0.025));
        this.vfxContainer.add(ring);
        this.vfx.push({ mesh: ring, life: 0.28, maxLife: 0.28, growSpeed: 3.5, fade: true });
      }
    }

    const landingEnv =
      this.landingTimer > 0 && this.onGround
        ? Math.sin((this.landingTimer / Math.max(0.01, this.landingDuration)) * Math.PI) *
          this.landingIntensity
        : 0;

    if (this.playerRig) {
      this.playerRig.group.position.set(this.px, this.py, this.pz);
      this.playerRig.group.rotation.y = this.pRotY;
      this.applyBiomechanicsPose(
        this.playerRig,
        horizSpeed,
        activeFlight,
        this.defenseHeld || this.defensePulseTimer > 0,
        this.attackAnimTimer,
        this.attackKind,
        this.wallClimbing,
        isFalling,
        landingEnv
      );
      if (this.playerRig.auraMesh) {
        (this.playerRig.auraMesh.material as THREE.MeshBasicMaterial).opacity =
          this.rageActiveTimer > 0 ? 0.55 + Math.sin(this.animTime * 12) * 0.2 : 0;
      }
    }
  }

  private drawWebTether(anchor: THREE.Vector3) {
    if (this.webLine) {
      this.vfxContainer.remove(this.webLine);
    }
    const pts = [
      new THREE.Vector3(this.px, this.py + 1.5, this.pz),
      anchor,
    ];
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    this.webLine = new THREE.Line(
      geo,
      new THREE.LineBasicMaterial({ color: 0xf8fafc })
    );
    this.vfxContainer.add(this.webLine);
  }

  private applyBiomechanicsPose(
    rig: CharacterRig,
    speed: number,
    airborne: boolean,
    guarding: boolean,
    atkTimer: number,
    atkKind: string,
    wallClimbing = false,
    isFalling = false,
    landingEnv = 0
  ) {
    const t = this.animTime;
    const isMoving = speed > 0.6;
    const stride = isMoving ? Math.sin(t * 11) * 0.72 : 0;

    // Reset auxiliary joints before applying state pose
    rig.bodyPivot.position.y = 0;
    rig.bodyPivot.rotation.x = 0;
    rig.bodyPivot.rotation.z = 0;
    rig.leftArm.rotation.z = 0;
    rig.rightArm.rotation.z = 0;
    if (rig.leftElbow) rig.leftElbow.rotation.x = 0;
    if (rig.rightElbow) rig.rightElbow.rotation.x = 0;
    if (rig.leftKnee) rig.leftKnee.rotation.x = 0;
    if (rig.rightKnee) rig.rightKnee.rotation.x = 0;
    if (rig.cape) {
      rig.cape.scale.x = 1;
      rig.cape.rotation.z = 0;
    }

    if (wallClimbing) {
      const crawling = Math.abs(this.pvy) > 0.8 || isMoving;
      const crawlCycle = crawling ? Math.sin(t * 16) : 0;
      rig.bodyPivot.rotation.x = -0.18;
      rig.leftArm.rotation.x = -1.75 + crawlCycle * 0.55;
      rig.rightArm.rotation.x = -1.75 - crawlCycle * 0.55;
      rig.leftLeg.rotation.x = -0.45 - crawlCycle * 0.55;
      rig.rightLeg.rotation.x = -0.45 + crawlCycle * 0.55;
      if (rig.leftKnee) rig.leftKnee.rotation.x = 0.55 + crawlCycle * 0.25;
      if (rig.rightKnee) rig.rightKnee.rotation.x = 0.55 - crawlCycle * 0.25;
    } else if (airborne) {
      const speedNorm = THREE.MathUtils.clamp(speed / 18, 0, 1);
      const hoverBob = Math.sin(t * 3.6) * 0.085 * (1 - speedNorm * 0.65);

      rig.bodyPivot.position.y = hoverBob;
      rig.bodyPivot.rotation.x = this.flightPitch;
      rig.bodyPivot.rotation.z = this.flightBank;

      if (this.isSwinging) {
        // Spider-Man acrobatic web-swing arc
        rig.bodyPivot.rotation.x = 0.68;
        rig.rightArm.rotation.x = -2.65;
        rig.leftArm.rotation.x = 0.35;
        rig.leftArm.rotation.z = -0.35;
        rig.leftLeg.rotation.x = -0.55;
        rig.rightLeg.rotation.x = 0.28;
        if (rig.leftKnee) rig.leftKnee.rotation.x = 1.1;
        if (rig.rightKnee) rig.rightKnee.rotation.x = 0.45;
      } else if (this.currentHeroId === "batman") {
        // Batman dramatic Bat-Cape Glide
        rig.bodyPivot.rotation.x = 0.92;
        rig.leftArm.rotation.x = -0.35;
        rig.rightArm.rotation.x = -0.35;
        rig.leftArm.rotation.z = -1.05;
        rig.rightArm.rotation.z = 1.05;
        rig.leftLeg.rotation.x = 0.12;
        rig.rightLeg.rotation.x = 0.28;
        if (rig.rightKnee) rig.rightKnee.rotation.x = 0.35;
        if (rig.cape) rig.cape.scale.x = 1.65;
      } else if (this.currentHeroId === "ironman") {
        // Iron Man streamlined jet-flight / hover stabilizer pose
        rig.leftArm.rotation.x = THREE.MathUtils.lerp(-0.18, 0.52, speedNorm);
        rig.rightArm.rotation.x = THREE.MathUtils.lerp(-0.18, 0.52, speedNorm);
        rig.leftArm.rotation.z = -0.36 - speedNorm * 0.16;
        rig.rightArm.rotation.z = 0.36 + speedNorm * 0.16;
        if (rig.leftElbow) rig.leftElbow.rotation.x = -0.25 * (1 - speedNorm);
        if (rig.rightElbow) rig.rightElbow.rotation.x = -0.25 * (1 - speedNorm);
        rig.leftLeg.rotation.x = 0.08 + speedNorm * 0.14;
        rig.rightLeg.rotation.x = -0.08 + speedNorm * 0.12;
        if (rig.leftKnee) rig.leftKnee.rotation.x = (1 - speedNorm) * 0.42;
      } else if (
        this.currentHeroId === "doctor_strange" ||
        this.currentHeroId === "scarlet_witch"
      ) {
        // Mystical levitation & spell-glide flight
        rig.bodyPivot.rotation.x = 0.16 + speedNorm * 0.68;
        const floatWave = Math.sin(t * 4.5) * 0.12;
        rig.leftArm.rotation.x = -0.55 + floatWave;
        rig.rightArm.rotation.x = -0.55 - floatWave;
        rig.leftArm.rotation.z = -0.52;
        rig.rightArm.rotation.z = 0.52;
        if (rig.leftElbow) rig.leftElbow.rotation.x = -0.55;
        if (rig.rightElbow) rig.rightElbow.rotation.x = -0.55;
        rig.leftLeg.rotation.x = 0.25;
        rig.rightLeg.rotation.x = -0.15;
        if (rig.leftKnee) rig.leftKnee.rotation.x = 0.72;
        if (rig.rightKnee) rig.rightKnee.rotation.x = 0.22;
      } else {
        // Classic Heroic Superman / Thor Fist-Forward Flight
        const fistForward = -2.85 * speedNorm - 0.35 * (1 - speedNorm);
        rig.rightArm.rotation.x = fistForward;
        rig.leftArm.rotation.x = speedNorm > 0.75 ? fistForward * 0.85 : 0.28 * speedNorm - 0.15;
        rig.leftArm.rotation.z = -0.26 * (1 - speedNorm * 0.5);
        rig.rightArm.rotation.z = 0.14;
        if (rig.leftElbow) rig.leftElbow.rotation.x = -0.28 * (1 - speedNorm);
        rig.leftLeg.rotation.x = 0.12;
        rig.rightLeg.rotation.x = -0.06;
        if (rig.leftKnee) rig.leftKnee.rotation.x = (1 - speedNorm) * 0.68;
        if (rig.rightKnee) rig.rightKnee.rotation.x = (1 - speedNorm) * 0.18;
      }

      if (rig.wings) {
        rig.wings.forEach((w, idx) => {
          w.rotation.y = (idx === 0 ? -1 : 1) * (0.35 + Math.sin(t * 10) * 0.14);
        });
      }
    } else if (isFalling) {
      if (this.pvy > 1.5) {
        // Rising jump / leap ascent pose
        rig.bodyPivot.rotation.x = -0.1;
        rig.leftLeg.rotation.x = -0.72;
        rig.rightLeg.rotation.x = 0.28;
        if (rig.leftKnee) rig.leftKnee.rotation.x = 1.05;
        if (rig.rightKnee) rig.rightKnee.rotation.x = 0.25;
        rig.leftArm.rotation.x = -0.95;
        rig.rightArm.rotation.x = -0.45;
        rig.leftArm.rotation.z = -0.28;
        rig.rightArm.rotation.z = 0.28;
      } else {
        // Dynamic Freefall / Skydiving brace scaling with downward speed
        const fallRatio = THREE.MathUtils.clamp(-this.pvy / 26, 0, 1);
        const airWobble = Math.sin(t * 16) * (0.04 + fallRatio * 0.08);
        rig.bodyPivot.rotation.x = 0.22 + fallRatio * 0.45;
        rig.bodyPivot.rotation.z = airWobble * 0.5;
        rig.leftArm.rotation.x = -0.55 - fallRatio * 0.42;
        rig.rightArm.rotation.x = -0.55 - fallRatio * 0.42;
        rig.leftArm.rotation.z = -0.52 - fallRatio * 0.48;
        rig.rightArm.rotation.z = 0.52 + fallRatio * 0.48;
        if (rig.leftElbow) rig.leftElbow.rotation.x = -0.55;
        if (rig.rightElbow) rig.rightElbow.rotation.x = -0.55;
        rig.leftLeg.rotation.x = -0.35 - Math.sin(t * 12) * 0.14 * fallRatio;
        rig.rightLeg.rotation.x = 0.22 + Math.sin(t * 12) * 0.14 * fallRatio;
        if (rig.leftKnee) rig.leftKnee.rotation.x = 0.78;
        if (rig.rightKnee) rig.rightKnee.rotation.x = 0.48;
      }
    } else if (landingEnv > 0.01) {
      // Superhero 3-point impact landing & crouch recovery
      const heavy = this.landingIntensity >= 0.55;
      rig.bodyPivot.position.y = -(heavy ? 0.44 : 0.2) * landingEnv;
      rig.bodyPivot.rotation.x = (heavy ? 0.56 : 0.26) * landingEnv;
      rig.leftLeg.rotation.x = -(heavy ? 1.05 : 0.55) * landingEnv;
      rig.rightLeg.rotation.x = (heavy ? 0.45 : 0.25) * landingEnv;
      if (rig.leftKnee) rig.leftKnee.rotation.x = (heavy ? 1.5 : 0.9) * landingEnv;
      if (rig.rightKnee) rig.rightKnee.rotation.x = (heavy ? 1.25 : 0.75) * landingEnv;
      if (heavy) {
        rig.rightArm.rotation.x = -1.12 * landingEnv;
        rig.leftArm.rotation.x = 0.55 * landingEnv;
        rig.leftArm.rotation.z = -0.42 * landingEnv;
        if (rig.rightElbow) rig.rightElbow.rotation.x = -0.35 * landingEnv;
      } else {
        rig.leftArm.rotation.x = -0.45 * landingEnv;
        rig.rightArm.rotation.x = -0.45 * landingEnv;
      }
    } else {
      rig.bodyPivot.rotation.x = isMoving ? 0.08 : 0;
      rig.leftLeg.rotation.x = stride;
      rig.rightLeg.rotation.x = -stride;
      rig.leftArm.rotation.x = -stride * 0.75;
      rig.rightArm.rotation.x = stride * 0.75;
      if (isMoving) {
        if (rig.leftKnee) rig.leftKnee.rotation.x = Math.max(0, -stride * 0.45);
        if (rig.rightKnee) rig.rightKnee.rotation.x = Math.max(0, stride * 0.45);
      }
    }

    if (guarding && !wallClimbing) {
      rig.leftArm.rotation.x = -1.15;
      rig.leftArm.rotation.z = 0.45;
      rig.rightArm.rotation.x = -1.0;
    } else if (!airborne && !isFalling && landingEnv <= 0.01) {
      rig.leftArm.rotation.z = 0;
    }

    if (atkTimer > 0) {
      const swing = Math.sin((atkTimer / 0.35) * Math.PI);
      if (atkKind === "heavy" || atkKind === "signature" || atkKind === "finisher") {
        rig.rightArm.rotation.x = -2.2 * swing;
        rig.leftArm.rotation.x = -1.8 * swing;
      } else {
        rig.rightArm.rotation.x = -1.85 * swing;
      }
    }

    if (rig.cape) {
      const speedNorm = THREE.MathUtils.clamp(speed / 18, 0, 1);
      const fallRatio = isFalling ? THREE.MathUtils.clamp(-this.pvy / 24, 0, 1) : 0;
      rig.cape.rotation.x = airborne
        ? 0.45 + speedNorm * 0.75 + Math.sin(t * (12 + speedNorm * 10)) * 0.16
        : isFalling
        ? 1.05 + fallRatio * 0.55 + Math.sin(t * 20) * 0.18
        : landingEnv > 0.01
        ? 0.65 * landingEnv + 0.18
        : 0.18 + (isMoving ? 0.25 + Math.sin(t * 10) * 0.06 : 0);
      rig.cape.rotation.z = airborne ? -this.flightBank * 0.55 + Math.sin(t * 9) * 0.07 : 0;
    }
  }

  private updateEnemies(dt: number) {
    for (const e of [...this.enemies]) {
      if (e.burnTimer > 0) {
        e.burnTimer -= dt;
        e.hp -= 12 * dt;
        if (e.hp <= 0) {
          this.killEnemy(e);
          continue;
        }
      }
      if (e.bleedTimer > 0) {
        e.bleedTimer -= dt;
        e.hp -= 14 * dt;
        if (e.hp <= 0) {
          this.killEnemy(e);
          continue;
        }
      }
      if (e.slowTimer > 0) e.slowTimer = Math.max(0, e.slowTimer - dt);
      if (e.weakenTimer > 0) e.weakenTimer = Math.max(0, e.weakenTimer - dt);
      if (e.blindTimer > 0) e.blindTimer = Math.max(0, e.blindTimer - dt);

      if (e.levitateTimer > 0) {
        e.levitateTimer -= dt;
        e.y = THREE.MathUtils.lerp(e.y, 4.2, dt * 5);
        e.rig.group.position.set(e.x, e.y, e.z);
        e.rig.group.rotation.y += dt * 4;
        continue;
      } else {
        const eGround = this.worldEnv ? this.worldEnv.groundHeightAt(e.x, e.z) : 0;
        const targetGroundY = e.kind === "cultist" ? eGround + 0.6 : eGround;
        if (e.y > targetGroundY) {
          e.y = Math.max(targetGroundY, e.y - 16 * dt);
        } else {
          e.y = targetGroundY;
        }
      }

      if (e.freezeTimer > 0) {
        e.freezeTimer -= dt;
        e.rig.group.position.set(e.x, e.y, e.z);
        continue;
      }

      if (e.staggerTimer > 0) {
        e.staggerTimer -= dt;
      }

      e.vx *= Math.max(0, 1 - dt * 6);
      e.vz *= Math.max(0, 1 - dt * 6);

      const dx = this.px - e.x;
      const dz = this.pz - e.z;
      const dist = Math.hypot(dx, dz);
      const targetRot = Math.atan2(dx, dz);
      e.rotY = targetRot;

      const speedFactor = e.slowTimer > 0 ? 0.35 : e.blindTimer > 0 ? 0.55 : 1;
      const engageDist = e.kind === "cultist" ? 13 : e.radius + 1.45;
      let moveVx = e.vx;
      let moveVz = e.vz;
      if (e.staggerTimer <= 0 && dist > engageDist) {
        const moveSpd = e.speed * speedFactor;
        moveVx += (dx / dist) * moveSpd;
        moveVz += (dz / dist) * moveSpd;
      }

      // Solid separated-axis AABB building avoidance respecting minY overhangs & open doorways
      if (this.worldEnv) {
        const er = Math.max(0.7, e.radius * 0.65);
        const prevEX = e.x;
        e.x += moveVx * dt;
        for (const b of this.worldEnv.buildings) {
          const bMinY = b.minY ?? 0;
          if (e.y >= b.height - 0.35 || e.y + 1.75 <= bMinY) continue;
          if (e.x > b.minX - er && e.x < b.maxX + er && e.z > b.minZ - er && e.z < b.maxZ + er) {
            e.x = Math.abs(prevEX - (b.minX - er)) <= Math.abs(prevEX - (b.maxX + er))
              ? Math.min(prevEX, b.minX - er)
              : Math.max(prevEX, b.maxX + er);
          }
        }
        const prevEZ = e.z;
        e.z += moveVz * dt;
        for (const b of this.worldEnv.buildings) {
          const bMinY = b.minY ?? 0;
          if (e.y >= b.height - 0.35 || e.y + 1.75 <= bMinY) continue;
          if (e.x > b.minX - er && e.x < b.maxX + er && e.z > b.minZ - er && e.z < b.maxZ + er) {
            e.z = Math.abs(prevEZ - (b.minZ - er)) <= Math.abs(prevEZ - (b.maxZ + er))
              ? Math.min(prevEZ, b.minZ - er)
              : Math.max(prevEZ, b.maxZ + er);
          }
        }
        const eSafe = this.resolvePointOutsideBuildings(e.x, e.y, e.z, er);
        e.x = eSafe.x;
        e.z = eSafe.z;
      } else {
        e.x += moveVx * dt;
        e.z += moveVz * dt;
      }

      // Enemy Attack (Blinded/Weakened enemies miss or deal reduced damage)
      e.attackCooldown -= dt;
      if (e.staggerTimer <= 0 && e.attackCooldown <= 0 && dist <= engageDist + 1.4 && Math.abs(this.py - e.y) < 5) {
        e.attackCooldown = (e.kind === "hound" ? 1.15 : e.isBoss ? 1.35 : 1.75) * (e.blindTimer > 0 ? 1.6 : 1);
        if (e.blindTimer > 0 && Math.random() < 0.65) {
          // Blinded miss!
          this.spawnRingVfx(e.x, e.y + 1.6, e.z, 0x94a3b8, 1.8, 0.25);
        } else {
          const dmgOut = e.weakenTimer > 0 ? Math.round(e.damage * 0.6) : e.damage;
          if (e.kind === "cultist" || e.isBoss) {
            this.spawnEnemyProjectile(e);
          } else {
            this.applyDamageToPlayer(dmgOut, e);
          }
        }
      }

      e.rig.group.position.set(e.x, e.y + (e.kind === "cultist" ? Math.sin(this.animTime * 4 + e.aiPhase) * 0.25 : 0), e.z);
      e.rig.group.rotation.y = e.rotY;
      this.applyBiomechanicsPose(e.rig, dist > engageDist ? e.speed * speedFactor : 0, e.kind === "cultist", false, 0, "none");

      if (e.rig.hpBarGroup) {
        e.rig.hpBarGroup.lookAt(this.camera.position);
      }
    }
  }

  private spawnEnemyProjectile(e: EnemyEntity) {
    const mesh = new THREE.Group();
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 8, 8),
      new THREE.MeshBasicMaterial({ color: e.isBoss ? 0xfacc15 : 0xf43f5e })
    );
    mesh.add(orb);
    const dx = this.px - e.x;
    const dy = this.py + 1.2 - (e.y + 1.4);
    const dz = this.pz - e.z;
    const len = Math.max(0.01, Math.hypot(dx, dy, dz));
    const speed = 22;
    mesh.position.set(e.x, e.y + 1.4, e.z);
    this.vfxContainer.add(mesh);

    this.projectiles.push({
      mesh,
      fromPlayer: false,
      toolKind: "enemy_bolt",
      x: e.x,
      y: e.y + 1.4,
      z: e.z,
      vx: (dx / len) * speed,
      vy: (dy / len) * speed,
      vz: (dz / len) * speed,
      damage: e.damage,
      life: 2.2,
      bouncesLeft: 0,
      returning: false,
      hitIds: new Set(),
      pierce: false,
      explodeRadius: 0,
      freezeDur: 0,
      pullTarget: false,
    });
  }

  private applyDamageToPlayer(amount: number, attacker?: EnemyEntity) {
    if (this.parryActiveTimer > 0) {
      // Timed Parry Reflection!
      this.audio.playParrySuccess();
      this.rage = Math.min(this.maxRage, this.rage + 16);
      this.score += 120;
      this.spawnRingVfx(this.px, this.py + 1.1, this.pz, 0xfde047, 4.5, 0.3);
      if (attacker) {
        this.damageEnemy(attacker, 42 * this.damageMultiplier, 12);
      }
      return;
    }

    // Hero Passive: Spider-Sense auto-evade
    if (this.currentHeroId === "spiderman" && Math.random() < 0.24) {
      this.spawnRingVfx(this.px, this.py + 1.5, this.pz, 0x38bdf8, 2.5, 0.25);
      return;
    }

    let armorFactor = 1;
    if (this.currentHeroId === "hulk") {
      armorFactor = this.hulkQuakeTimer > 0 ? 0.62 : 0.78;
    } else if (
      this.currentHeroId === "cap" ||
      this.currentHeroId === "black_panther" ||
      this.currentHeroId === "superman" ||
      this.currentHeroId === "thor"
    ) {
      armorFactor = 0.82;
    } else if (this.currentHeroId === "ironman" && (this.isFlying || this.heroBuffTimer > 0)) {
      armorFactor = 0.8;
    }

    const isGuarding = this.defenseHeld || this.defensePulseTimer > 0;
    if (isGuarding && attacker) {
      this.damageEnemy(attacker, 16 * this.damageMultiplier, 8);
    }
    let finalDmg = Math.max(
      1,
      Math.round((isGuarding ? amount * 0.16 : amount) * armorFactor)
    );

    // Black Panther Passive: Vibranium Absorption stores 35% of incoming damage
    if (this.currentHeroId === "black_panther") {
      const absorbed = Math.round(finalDmg * 0.35);
      finalDmg = Math.max(1, finalDmg - absorbed);
      this.vibraniumCharge = Math.min(100, this.vibraniumCharge + absorbed * 1.8);
      this.spawnRingVfx(this.px, this.py + 1.0, this.pz, 0xa855f7, 2.0, 0.2);
    }

    // Doctor Strange / Cap Temporary Magic/Leadership Shield absorbs damage first
    if (this.magicShieldHp > 0) {
      const shieldAbsorb = Math.min(this.magicShieldHp, finalDmg);
      this.magicShieldHp -= shieldAbsorb;
      finalDmg -= shieldAbsorb;
      this.spawnRingVfx(this.px, this.py + 1.1, this.pz, 0xf59e0b, 2.4, 0.22);
    }

    this.hp = Math.max(0, this.hp - finalDmg);
    this.addShake(0.1);

    if (this.hp <= 0) {
      this.saveHighScore();
      this.setState("GAME_OVER");
    }
  }

  private updateAllies(dt: number) {
    for (const a of this.allies) {
      if (a.role === "oracle" && !a.rescued) {
        if (Math.hypot(this.px - a.x, this.pz - a.z) < 4.5) {
          a.rescued = true;
          this.audio.playOrbPickup();
          this.showBanner("تم تأمين عالم شيلد! دافع عنه حتى انتهاء الغزو", 2.5);
        }
        continue;
      }

      // Spartan/SHIELD ally follows player and fires at closest enemy
      const targetX = this.px - Math.sin(this.pRotY) * 4.5 + 2.2;
      const targetZ = this.pz - Math.cos(this.pRotY) * 4.5;
      const dx = targetX - a.x;
      const dz = targetZ - a.z;
      const d = Math.hypot(dx, dz);
      if (d > 2.5) {
        a.x += (dx / d) * 8.5 * dt;
        a.z += (dz / d) * 8.5 * dt;
        a.rotY = Math.atan2(dx, dz);
      }
      const aGround = this.worldEnv ? this.worldEnv.groundHeightAt(a.x, a.z) : 0;
      const aSafe = this.resolvePointOutsideBuildings(a.x, aGround, a.z, 0.72);
      a.x = aSafe.x;
      a.z = aSafe.z;
      a.rig.group.position.set(a.x, aGround, a.z);
      a.rig.group.rotation.y = a.rotY;
      this.applyBiomechanicsPose(a.rig, d > 2.5 ? 8.5 : 0, false, false, 0, "none");

      a.attackCooldown -= dt;
      if (a.attackCooldown <= 0 && this.enemies.length > 0) {
        let nearest = this.enemies[0];
        let bestD = Math.hypot(nearest.x - a.x, nearest.z - a.z);
        for (const e of this.enemies) {
          const ed = Math.hypot(e.x - a.x, e.z - a.z);
          if (ed < bestD) {
            bestD = ed;
            nearest = e;
          }
        }
        if (bestD < 16) {
          a.attackCooldown = 1.25;
          a.rotY = Math.atan2(nearest.x - a.x, nearest.z - a.z);
          this.damageEnemy(nearest, 16, 3);
          this.spawnRingVfx(nearest.x, nearest.y + 1, nearest.z, 0x38bdf8, 1.5, 0.2);
        }
      }
    }
  }

  private updateProjectiles(dt: number) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.mesh.position.set(p.x, p.y, p.z);
      p.mesh.rotation.y += dt * 14;

      let remove = p.life <= 0;

      if (p.fromPlayer) {
        // Homing steering for Iron Man Smart Missiles / Hawkeye Trick Arrows / Batman Swarm
        if (p.homingTarget && p.homingTarget.hp > 0) {
          const tx = p.homingTarget.x - p.x;
          const ty = p.homingTarget.y + 1.2 - p.y;
          const tz = p.homingTarget.z - p.z;
          const d = Math.max(0.01, Math.hypot(tx, ty, tz));
          const spd = Math.max(30, Math.hypot(p.vx, p.vy, p.vz));
          p.vx = THREE.MathUtils.lerp(p.vx, (tx / d) * spd, Math.min(1, dt * 8));
          p.vy = THREE.MathUtils.lerp(p.vy, (ty / d) * spd, Math.min(1, dt * 8));
          p.vz = THREE.MathUtils.lerp(p.vz, (tz / d) * spd, Math.min(1, dt * 8));
        }
        // Returning phase for Cap's Shield / Thor's Mjolnir
        if (p.returning && p.bouncesLeft <= 0) {
          const tx = this.px - p.x;
          const ty = this.py + 1.3 - p.y;
          const tz = this.pz - p.z;
          const d = Math.hypot(tx, ty, tz);
          if (d < 1.8) {
            remove = true;
          } else {
            p.vx = (tx / d) * 38;
            p.vy = (ty / d) * 38;
            p.vz = (tz / d) * 38;
          }
        }

        for (const e of [...this.enemies]) {
          if (p.hitIds.has(e.id)) continue;
          if (Math.hypot(e.x - p.x, e.z - p.z) <= e.radius + 1.1 && Math.abs(e.y + 1 - p.y) < 3.2) {
            p.hitIds.add(e.id);
            if (p.freezeDur > 0) e.freezeTimer = Math.max(e.freezeTimer, p.freezeDur);
            if (p.slowDur) e.slowTimer = Math.max(e.slowTimer, p.slowDur);
            if (p.weakenDur) e.weakenTimer = Math.max(e.weakenTimer, p.weakenDur);
            if (p.blindDur) e.blindTimer = Math.max(e.blindTimer, p.blindDur);
            if (p.pullTarget) {
              e.x = THREE.MathUtils.lerp(e.x, this.px + Math.sin(this.pRotY) * 2.5, 0.72);
              e.z = THREE.MathUtils.lerp(e.z, this.pz + Math.cos(this.pRotY) * 2.5, 0.72);
            }
            this.damageEnemy(e, p.damage, 6);

            if (p.explodeRadius > 0) {
              this.audio.playExplosion(0.65);
              this.spawnRingVfx(p.x, p.y, p.z, 0xf97316, p.explodeRadius, 0.35);
              this.performRadialDamage(p.x, p.z, p.explodeRadius, p.damage * 0.65, {
                freezeDur: p.freezeDur,
                slowDur: p.slowDur,
                weakenDur: p.weakenDur,
                blindDur: p.blindDur,
              });
            }

            if (p.bouncesLeft > 0) {
              p.bouncesLeft--;
              const nextTarget = this.enemies.find(
                (other) => other.id !== e.id && !p.hitIds.has(other.id) && Math.hypot(other.x - p.x, other.z - p.z) < 22
              );
              if (nextTarget) {
                const dx = nextTarget.x - p.x;
                const dz = nextTarget.z - p.z;
                const len = Math.max(0.01, Math.hypot(dx, dz));
                p.vx = (dx / len) * 34;
                p.vz = (dz / len) * 34;
                this.audio.playBladeThrow(true);
              } else if (p.returning) {
                p.bouncesLeft = 0;
              } else {
                remove = true;
              }
            } else if (!p.returning && !p.pierce) {
              remove = true;
            }
            break;
          }
        }

        if (!remove) {
          for (const s of [...this.structures]) {
            if (Math.hypot(s.x - p.x, s.z - p.z) <= s.radius + 1.0) {
              this.damageStructure(s, p.damage);
              if (!p.returning && !p.pierce) remove = true;
              break;
            }
          }
        }
      } else {
        // Enemy projectile vs player
        if (Math.hypot(this.px - p.x, this.pz - p.z) <= 1.2 && Math.abs(this.py + 1.1 - p.y) < 1.8) {
          this.applyDamageToPlayer(p.damage);
          remove = true;
        }
      }

      // Projectile vs building wall collision (respecting open doorways & upper tower overhangs)
      if (!remove && !p.returning && this.worldEnv) {
        for (const b of this.worldEnv.buildings) {
          const bMinY = b.minY ?? 0;
          if (
            p.y < b.height &&
            p.y > bMinY &&
            p.x > b.minX - 0.25 &&
            p.x < b.maxX + 0.25 &&
            p.z > b.minZ - 0.25 &&
            p.z < b.maxZ + 0.25
          ) {
            this.spawnRingVfx(p.x, p.y, p.z, p.fromPlayer ? 0x38bdf8 : 0xf43f5e, 1.4, 0.22);
            remove = true;
            break;
          }
        }
      }

      if (remove) {
        this.vfxContainer.remove(p.mesh);
        this.projectiles.splice(i, 1);
      }
    }
  }

  private updateOrbs(dt: number) {
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const o = this.orbs[i];
      o.life -= dt;
      o.vy -= 18 * dt;
      const orbFloor = (this.worldEnv ? this.worldEnv.groundHeightAt(o.x, o.z) : 0) + 0.55;
      o.y = Math.max(orbFloor, o.y + o.vy * dt);
      if (o.y <= orbFloor + 0.01) o.vy = 0;

      const d = Math.hypot(this.px - o.x, this.pz - o.z);
      if (d < 5.5) {
        o.x = THREE.MathUtils.lerp(o.x, this.px, dt * 8);
        o.z = THREE.MathUtils.lerp(o.z, this.pz, dt * 8);
      }
      o.mesh.position.set(o.x, o.y + Math.sin(this.animTime * 5) * 0.14, o.z);

      if (d < 1.6) {
        this.audio.playOrbPickup();
        if (o.kind === "health") {
          this.hp = Math.min(this.maxHp, this.hp + 20);
        } else {
          this.rage = Math.min(this.maxRage, this.rage + 16);
        }
        this.entitiesContainer.remove(o.mesh);
        this.orbs.splice(i, 1);
      } else if (o.life <= 0) {
        this.entitiesContainer.remove(o.mesh);
        this.orbs.splice(i, 1);
      }
    }
  }

  private updateVfx(dt: number) {
    for (let i = this.vfx.length - 1; i >= 0; i--) {
      const v = this.vfx[i];
      v.life -= dt;
      if (v.growSpeed) {
        v.mesh.scale.addScalar(v.growSpeed * dt);
      }
      if (v.riseSpeed) {
        v.mesh.position.y += v.riseSpeed * dt;
      }
      if (v.fade && (v.mesh as THREE.Mesh).material) {
        const mat = (v.mesh as THREE.Mesh).material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, v.life / v.maxLife);
      }
      if (v.life <= 0) {
        this.vfxContainer.remove(v.mesh);
        this.vfx.splice(i, 1);
      }
    }
  }

  private updateMeteors(dt: number) {
    for (let i = this.pendingMeteors.length - 1; i >= 0; i--) {
      const m = this.pendingMeteors[i];
      m.timer -= dt;
      if (m.timer <= 0) {
        this.pendingMeteors.splice(i, 1);
        if (this.gameState === "PLAYING") {
          this.audio.playExplosion(0.8);
          this.spawnRingVfx(m.x, 0.35, m.z, 0xf97316, 4.6, 0.35);
          if (Math.hypot(this.px - m.x, this.pz - m.z) < 4.5 && this.py < 4) {
            this.applyDamageToPlayer(16);
          }
        }
      }
    }

    if (this.currentMission.pattern !== "meteor_altar" || this.isRoaming) return;
    this.meteorTimer += dt;
    if (this.meteorTimer >= 3.2) {
      this.meteorTimer = 0;
      const mx = this.px + (Math.random() - 0.5) * 14;
      const mz = this.pz + (Math.random() - 0.5) * 14;
      this.spawnRingVfx(mx, 0.25, mz, 0xef4444, 4.5, 0.9);
      this.pendingMeteors.push({ x: mx, z: mz, timer: 0.85 });
    }
  }

  private updateRoamingPortal(dt: number) {
    if (!this.isRoaming || !this.sectorPortal || !this.nextZoneCoord) return;
    this.sectorPortal.rotation.y += dt * 1.4;
    const dist = Math.hypot(this.px - this.nextZoneCoord.x, this.pz - this.nextZoneCoord.z);
    if (dist < 4.2) {
      this.startMission(this.pendingNextMissionId, false);
    }
  }

  private updatePedestrians(dt: number) {
    for (const p of this.pedestrianList) {
      if (p.axis === "z") {
        p.z += p.dir * p.speed * dt;
        if (p.z > p.limit || p.z < -p.limit) p.dir = (p.dir * -1) as 1 | -1;
        p.rig.group.rotation.y = p.dir > 0 ? 0 : Math.PI;
      } else {
        p.x += p.dir * p.speed * dt;
        if (p.x > p.limit || p.x < -p.limit) p.dir = (p.dir * -1) as 1 | -1;
        p.rig.group.rotation.y = p.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      }
      p.rig.group.position.set(p.x, this.getStreetGroundY(p.x, p.z), p.z);
      const stride = Math.sin(this.animTime * 6 + p.phase) * 0.45;
      p.rig.leftLeg.rotation.x = stride;
      p.rig.rightLeg.rotation.x = -stride;
      p.rig.leftArm.rotation.x = -stride * 0.6;
      p.rig.rightArm.rotation.x = stride * 0.6;
    }
  }

  private updateGameplayCamera(dt: number) {
    const horizSpeed = Math.hypot(this.pvx, this.pvz);
    const activeFlight = (this.isFlying || this.isSwinging) && !this.wallClimbing;
    const isPortrait = this.camera.aspect < 1;
    const baseFov = isPortrait ? 65 + Math.min(11, (1 - this.camera.aspect) * 18) : 58;
    const targetFov =
      activeFlight && horizSpeed > 8 ? baseFov + Math.min(9, (horizSpeed - 8) * 0.55) : baseFov;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 6, dt);
      this.camera.updateProjectionMatrix();
    }

    const portraitDistBoost = isPortrait ? 1.4 : 0;
    let dist =
      (this.cameraMode === "shoulder" ? (activeFlight ? 8.6 : 6.4) : 13.5) + portraitDistBoost;
    let height = this.cameraMode === "shoulder" ? 2.8 + Math.sin(this.camPitch) * 3.5 : 8.5;

    let activeInterior: BuildingInterior | null = null;
    if (this.worldEnv) {
      for (const intr of this.worldEnv.interiors) {
        if (
          this.px >= intr.minX - 0.3 &&
          this.px <= intr.maxX + 0.3 &&
          this.pz >= intr.minZ - 0.3 &&
          this.pz <= intr.maxZ + 0.3 &&
          this.py < intr.ceilingY + 0.2
        ) {
          activeInterior = intr;
          break;
        }
      }
    }

    if (activeInterior) {
      dist = 3.35;
      height = 1.85 + Math.sin(this.camPitch) * 1.1;
    }

    const rawCamX = this.px - Math.sin(this.camYaw) * dist;
    const rawCamZ = this.pz - Math.cos(this.camYaw) * dist;
    const rawCamY = activeInterior
      ? THREE.MathUtils.clamp(this.py + height, activeInterior.floorY + 1.0, activeInterior.ceilingY - 0.35)
      : Math.max(1.2, this.py + height);

    let targetCamX = rawCamX;
    let targetCamY = rawCamY;
    let targetCamZ = rawCamZ;

    // Camera wall-occlusion ray check so camera never clips inside buildings
    if (this.worldEnv) {
      const originY = this.py + 1.5;
      const steps = 10;
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const sx = this.px + (rawCamX - this.px) * t;
        const sy = originY + (rawCamY - originY) * t;
        const sz = this.pz + (rawCamZ - this.pz) * t;
        let hit = false;
        for (const b of this.worldEnv.buildings) {
          const bMinY = b.minY ?? 0;
          if (
            sy < b.height &&
            sy > bMinY &&
            sx > b.minX - 0.35 &&
            sx < b.maxX + 0.35 &&
            sz > b.minZ - 0.35 &&
            sz < b.maxZ + 0.35
          ) {
            hit = true;
            break;
          }
        }
        if (hit) {
          const tSafe = Math.max(0.24, (s - 0.85) / steps);
          targetCamX = this.px + (rawCamX - this.px) * tSafe;
          targetCamY = originY + (rawCamY - originY) * tSafe;
          targetCamZ = this.pz + (rawCamZ - this.pz) * tSafe;
          break;
        }
      }
    }

    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, targetCamX, Math.min(1, dt * 10));
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, targetCamY, Math.min(1, dt * 10));
    this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, targetCamZ, Math.min(1, dt * 10));

    if (this.screenShake > 0) {
      const clampedShake = Math.min(0.24, this.screenShake);
      const waveX = Math.sin(this.animTime * 46) * clampedShake * 0.65;
      const waveY = Math.cos(this.animTime * 38) * clampedShake * 0.45;
      this.camera.position.x += waveX;
      this.camera.position.y += waveY;
      this.screenShake = Math.max(0, this.screenShake - dt * 1.9);
    }

    this.camera.lookAt(
      this.px + Math.sin(this.camYaw) * 2.2,
      this.py + 1.55,
      this.pz + Math.cos(this.camYaw) * 2.2
    );

    this.keyLight.position.set(this.px + 30, this.py + 62, this.pz + 24);
    this.keyLight.target.position.set(this.px, this.py, this.pz);
  }

  private computeComboRank(): ComboRank {
    if (this.comboCount >= 32) return "LEGEND";
    if (this.comboCount >= 22) return "SS";
    if (this.comboCount >= 15) return "S";
    if (this.comboCount >= 9) return "A";
    if (this.comboCount >= 4) return "B";
    return "C";
  }

  private emitHud() {
    const boss = this.enemies.find((e) => e.isBoss);
    const canExecuteFinisher = this.enemies.some(
      (e) => e.finisherReady && Math.hypot(e.x - this.px, e.z - this.pz) < 6.5
    );
    const hasReturning = this.projectiles.some((p) => p.fromPlayer && p.returning);

    let nextZoneDist = 0;
    let nextZoneBearing = 0;
    if (this.nextZoneCoord) {
      const dx = this.nextZoneCoord.x - this.px;
      const dz = this.nextZoneCoord.z - this.pz;
      nextZoneDist = Math.round(Math.hypot(dx, dz));
      nextZoneBearing = (Math.atan2(dx, dz) - this.pRotY) * (180 / Math.PI);
    }

    const hud: HudState = {
      ...INITIAL_HUD,
      hp: Math.round(this.hp),
      maxHp: this.maxHp,
      rage: Math.round(this.rage),
      maxRage: this.maxRage,
      rageActive: this.rageActiveTimer > 0,
      heroId: this.currentHeroId,
      mapTheme: this.currentMapTheme,
      missionId: this.currentMissionId,
      totalMissions: 120,
      chapterNumber: this.currentMission.chapter,
      chapterName: this.currentMission.chapterName,
      storyArc: this.currentMission.storyArc,
      missionTitle: this.currentMission.title,
      objectiveText: this.isRoaming && this.nextZoneCoord
        ? `تجوّل مفتوح — اتجه نحو بوابة ${this.nextZoneCoord.name}`
        : this.objectiveText,
      objectiveCurrent: this.objectiveCurrent,
      objectiveTarget: this.objectiveTarget,
      missionElapsed: Math.floor(this.missionElapsed),
      missionTimeLimit: this.missionTimeLimit,
      score: this.score,
      highScore: this.highScore,
      kills: this.kills,
      combo: this.comboCount,
      comboRank: this.computeComboRank(),
      dashCharges: this.dashCharges,
      maxDashCharges: this.maxDashCharges,
      isFlying: this.isFlying || this.isSwinging,
      altitude: Math.round(this.py),
      heavyCooldownRatio: this.heavyCooldown / this.heavyMaxCooldown,
      signatureCooldownRatio: 0,
      heroPowerCooldownRatio: this.heroPowerCooldown / this.heroPowerMaxCooldown,
      parryCooldownRatio: 0,
      defenseActive: this.defenseHeld || this.defensePulseTimer > 0 || this.parryActiveTimer > 0,
      throwState: hasReturning ? "returning" : "ready",
      cameraMode: this.cameraMode,
      canExecuteFinisher,
      bossHp: boss ? Math.max(0, Math.round(boss.hp)) : 0,
      bossMaxHp: boss ? boss.maxHp : 0,
      bossName: boss ? this.currentMission.title : null,
      bannerText: this.bannerText,
      allyActive: this.allies.some((a) => a.rescued),
      isRoaming: this.isRoaming,
      nextZoneDist,
      nextZoneBearing,
      nextZoneName: this.nextZoneCoord ? this.nextZoneCoord.name : null,
      heroStatusText:
        this.currentHeroId === "spiderman" && this.wallClimbing
          ? "تسلق الجدران نشط!"
          : this.currentInteriorName
          ? `داخل: ${this.currentInteriorName}`
          : this.currentHeroId === "black_panther" && this.vibraniumCharge > 0
          ? `طاقة فيبراينيوم: ${Math.round(this.vibraniumCharge)}%`
          : this.magicShieldHp > 0
          ? `درع طاقة: ${Math.round(this.magicShieldHp)}`
          : this.hulkQuakeTimer > 0
          ? "ثورة الغضب نشطة!"
          : this.heroBuffTimer > 0
          ? "تعزيز هجومي نشط!"
          : null,
    };

    this.callbacks.onHudChange(hud);
  }

  public destroy() {
    cancelAnimationFrame(this.animFrameId);
    this.unbindInputs();
    this.resizeObserver?.disconnect();
    window.removeEventListener("resize", this.handleResize);
    this.composer?.dispose();
    this.renderer.dispose();
    this.container.innerHTML = "";
  }
}
