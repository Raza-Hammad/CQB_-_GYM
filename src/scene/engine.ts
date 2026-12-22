import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  detectZone,
  EYE_HEIGHT,
  FT,
  ft,
  PLAYER_RADIUS,
  SPAWN_PITCH,
  SPAWN_POS,
  SPAWN_YAW,
  SPRINT_SPEED,
  WALK_SPEED,
  ZoneDef,
} from './constants';
import { CollisionWorld } from './collisions';
import { createTextureLibrary } from './textures';
import { buildArchitecture } from './builders/architecture';
import { buildGymZone } from './builders/gym';
import { buildLobbyZone } from './builders/lobby';
import { buildArenaZone } from './builders/arena';

export interface Telemetry {
  xFt: number;
  zFt: number;
  yFt: number;
  yaw: number;
  zone: ZoneDef;
}

export interface EngineCallbacks {
  onProgress: (pct: number, label: string) => void;
  onTelemetry: (t: Telemetry) => void;
  onPauseChange: (paused: boolean) => void;
  onTransitionDone: () => void;
}

type Mode = 'landing' | 'transition' | 'active' | 'paused';

export class WalkthroughEngine {
  private container: HTMLElement;
  private cb: EngineCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private composer: EffectComposer;
  private collider = new CollisionWorld();
  private rafId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private disposed = false;

  private mode: Mode = 'landing';
  private transitionT = 0;
  private transitionDuration = 1.65;

  // Player state
  private pos = new THREE.Vector3(SPAWN_POS.x, SPAWN_POS.y, SPAWN_POS.z);
  private footY = 0;
  private velY = 0;
  private grounded = true;
  private yaw = SPAWN_YAW;
  private pitch = SPAWN_PITCH;
  private bobPhase = 0;

  // Landing camera swoop start (high corner overlooking Boutique Gym interior)
  private startCamPos = new THREE.Vector3(ft(28.0), ft(10.6), ft(53.0));
  private startYaw = 1.2;
  private startPitch = -0.34;

  // Input state
  private keys = new Set<string>();
  private isDragging = false;
  private lastMouseX = 0;
  private lastMouseY = 0;
  private lastTelemetryTime = 0;
  private lastCCTVTime = 0;

  // Animated materials / particles
  private updateCCTV: (time: number) => void = () => {};
  private consoleScreenMat: THREE.MeshStandardMaterial | null = null;
  private objLight: THREE.PointLight | null = null;
  private dustPoints: THREE.Points | null = null;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.cb = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x101318);
    this.scene.fog = new THREE.FogExp2(0x14181f, 0.0085);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(68, w / h, 0.1, 140);
    this.camera.rotation.order = 'YXZ';

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.84;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    // Post-processing bloom & tone-mapped output (subtle realistic glow, no glare!)
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.09, 0.38, 1.05);
    this.composer.addPass(bloom);
    this.composer.addPass(new OutputPass());

    this.buildAsync();
    this.bindEvents();
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private async buildAsync(): Promise<void> {
    const tick = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

    this.cb.onProgress(12, 'Generating procedural PBR textures & signage…');
    await tick();
    const tex = createTextureLibrary();
    this.updateCCTV = tex.updateCCTV;

    this.cb.onProgress(32, 'Constructing L-shaped architecture & ceilings…');
    await tick();
    const arch = buildArchitecture(tex, this.collider);
    this.scene.add(arch.group);

    this.cb.onProgress(52, 'Equipping Boutique Gym Zone…');
    await tick();
    this.scene.add(buildGymZone(tex, this.collider));

    this.cb.onProgress(70, 'Furnishing Lobby, Lounge, Armory & Briefing…');
    await tick();
    this.scene.add(buildLobbyZone(tex, this.collider));

    this.cb.onProgress(86, 'Building Tactical CQB Maze Arena & Lookout…');
    await tick();
    const arena = buildArenaZone(tex, this.collider);
    this.scene.add(arena.group);
    this.consoleScreenMat = arena.consoleScreenMat;

    this.cb.onProgress(95, 'Calibrating dual-zone lighting & volumetric haze…');
    await tick();
    this.setupLighting();
    this.setupArenaDust();

    // Set initial camera at landing preview
    this.camera.position.copy(this.startCamPos);
    this.camera.rotation.set(this.startPitch, this.startYaw, 0);

    this.cb.onProgress(100, 'Facility ready.');
    this.emitTelemetry(true);
  }

  private setupLighting(): void {
    // Grounded hemisphere base for realistic shadow depth without washing out walls
    const hemi = new THREE.HemisphereLight(0xcbd8eb, 0x1e2228, 0.24);
    this.scene.add(hemi);

    // ---- BOUTIQUE GYM (4500K-5000K balanced crisp lighting + gentle south window fill) ----
    const gymLights: Array<[number, number, number, number, number]> = [
      [10, 10.6, 58, 0xeaf2ff, 8.5],
      [22, 10.6, 58, 0xeaf2ff, 8.5],
      [10, 10.6, 72, 0xedf4ff, 8.5],
      [22, 10.6, 72, 0xedf4ff, 8.5],
      [14.5, 6.2, 82.0, 0xd4e6ff, 10.5], // natural south window daylight
    ];
    gymLights.forEach(([x, y, z, color, intensity]) => {
      const pl = new THREE.PointLight(color, intensity, ft(32), 1.75);
      pl.position.set(ft(x), ft(y), ft(z));
      this.scene.add(pl);
    });

    // ---- CQB LOBBY, LOUNGE, ARMORY, BRIEFING, AIRLOCK (realistic interior balance) ----
    const lobbyLights: Array<[number, number, number, number, number]> = [
      [7.5, 10.6, 9.0, 0xeef3fb, 8.0],  // Armory
      [22.5, 10.6, 9.0, 0xe7f0fc, 7.5], // Briefing
      [9.0, 10.6, 28.0, 0xffe8c8, 7.2], // Fuel & Coffee Lounge warm wood glow
      [18.0, 10.6, 41.0, 0xedf2f8, 8.2],// Lobby main
      [25.5, 10.4, 23.8, 0xffd5ce, 4.8],// Safety Airlock subtle red warning tint
    ];
    lobbyLights.forEach(([x, y, z, color, intensity]) => {
      const pl = new THREE.PointLight(color, intensity, ft(26), 1.78);
      pl.position.set(ft(x), ft(y), ft(z));
      this.scene.add(pl);
    });

    // ---- TACTICAL CQB MAZE ARENA (2700K-3000K moody amber pools + industrial floods) ----
    const arenaFloods: Array<[number, number, number, number, number]> = [
      [36, 13.8, 8, 0xffd6a5, 10.5],
      [54, 13.8, 8, 0xffca8a, 12.5],
      [64, 13.8, 19, 0xffdbb0, 12.0],
      [38, 13.8, 28, 0xffc47e, 10.5],
      [56, 13.8, 38, 0xffca8a, 11.5],
      [65, 13.8, 44, 0xffbe70, 9.5],
    ];
    arenaFloods.forEach(([x, y, z, color, intensity], i) => {
      const pl = new THREE.PointLight(color, intensity, ft(32), 1.75);
      pl.position.set(ft(x), ft(y), ft(z));
      if (i === 1) {
        pl.castShadow = true;
        pl.shadow.mapSize.set(1024, 1024);
      }
      this.scene.add(pl);
    });

    // Warm amber wall sconce pools
    const amberPools: Array<[number, number, number]> = [
      [32.5, 8.2, 6.2],
      [44.5, 8.2, 2.2],
      [58.5, 8.2, 2.2],
      [40.0, 8.2, 47.8],
      [55.5, 8.2, 47.8],
    ];
    amberPools.forEach(([x, y, z]) => {
      const pl = new THREE.PointLight(0xff9c2a, 5.2, ft(18), 1.85);
      pl.position.set(ft(x), ft(y), ft(z));
      this.scene.add(pl);
    });

    // Dramatic cyan glow from Central Objective / Capture Point console
    this.objLight = new THREE.PointLight(0x22d3ee, 10.5, ft(18), 1.75);
    this.objLight.position.set(ft(50.0), ft(5.2), ft(25.0));
    this.scene.add(this.objLight);
  }

  private setupArenaDust(): void {
    const count = 260;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3 + 0] = ft(31 + Math.random() * 38);
      positions[i * 3 + 1] = ft(1.5 + Math.random() * 14.5);
      positions[i * 3 + 2] = ft(1 + Math.random() * 48);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffe4b8,
      size: 0.09,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    });
    this.dustPoints = new THREE.Points(geo, mat);
    this.scene.add(this.dustPoints);
  }

  // =========================================================
  // PUBLIC CONTROLS
  // =========================================================
  public enterFacility(): void {
    if (this.mode === 'landing') {
      this.mode = 'transition';
      this.transitionT = 0;
      this.requestLock();
    } else if (this.mode === 'paused') {
      this.resume();
    }
  }

  public resume(): void {
    this.mode = 'active';
    this.cb.onPauseChange(false);
    this.requestLock();
  }

  public resetToSpawn(): void {
    this.pos.set(SPAWN_POS.x, SPAWN_POS.y, SPAWN_POS.z);
    this.footY = 0;
    this.yaw = SPAWN_YAW;
    this.pitch = SPAWN_PITCH;
    this.bobPhase = 0;
    this.emitTelemetry(true);
    if (this.mode === 'paused') {
      this.resume();
    }
  }

  public returnToLanding(): void {
    this.mode = 'landing';
    this.keys.clear();
    if (document.pointerLockElement === this.renderer.domElement) {
      document.exitPointerLock();
    }
    this.camera.position.copy(this.startCamPos);
    this.camera.rotation.set(this.startPitch, this.startYaw, 0);
    this.cb.onPauseChange(false);
  }

  private requestLock(): void {
    try {
      this.renderer.domElement.requestPointerLock?.();
    } catch {
      // Fallback mouse-drag works seamlessly even if pointer lock is blocked
    }
  }

  // =========================================================
  // EVENTS
  // =========================================================
  private onResize = (): void => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (e.code === 'Escape' && (this.mode === 'active' || this.mode === 'paused')) {
      if (this.mode === 'active') {
        this.mode = 'paused';
        this.keys.clear();
        this.cb.onPauseChange(true);
      } else {
        this.resume();
      }
      return;
    }
    this.keys.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private onMouseMove = (e: MouseEvent): void => {
    if (this.mode !== 'active') return;
    if (document.pointerLockElement === this.renderer.domElement) {
      const sens = 0.0021;
      this.yaw -= e.movementX * sens;
      this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch - e.movementY * sens));
    } else if (this.isDragging) {
      const dx = e.clientX - this.lastMouseX;
      const dy = e.clientY - this.lastMouseY;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      this.yaw -= dx * 0.004;
      this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch - dy * 0.004));
    }
  };

  private onMouseDown = (e: MouseEvent): void => {
    if (this.mode !== 'active') return;
    this.isDragging = true;
    this.lastMouseX = e.clientX;
    this.lastMouseY = e.clientY;
    if (document.pointerLockElement !== this.renderer.domElement) {
      this.requestLock();
    }
  };

  private onMouseUp = (): void => {
    this.isDragging = false;
  };

  private onPointerLockChange = (): void => {
    const locked = document.pointerLockElement === this.renderer.domElement;
    if (!locked && this.mode === 'active') {
      // Gently pause when user exits pointer lock with ESC
      this.mode = 'paused';
      this.keys.clear();
      this.cb.onPauseChange(true);
    }
  };

  private bindEvents(): void {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('mousemove', this.onMouseMove);
    this.renderer.domElement.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
  }

  private emitTelemetry(force = false): void {
    const now = performance.now();
    if (!force && now - this.lastTelemetryTime < 75) return;
    this.lastTelemetryTime = now;
    const zone = detectZone(this.pos.x, this.pos.y, this.pos.z);
    this.cb.onTelemetry({
      xFt: this.pos.x / FT,
      zFt: this.pos.z / FT,
      yFt: this.footY / FT,
      yaw: this.yaw,
      zone,
    });
  }

  // =========================================================
  // MAIN 60 FPS LOOP
  // =========================================================
  private loop = (now: number): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);

    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsed += dt;

    // Animated CCTV feeds (~12 Hz for crisp smoothness without wasting CPU)
    if (this.elapsed - this.lastCCTVTime > 0.085) {
      this.lastCCTVTime = this.elapsed;
      this.updateCCTV(this.elapsed);
    }

    // Subtle objective console glow pulse
    if (this.consoleScreenMat && this.objLight) {
      const p = 0.85 + Math.sin(this.elapsed * 2.4) * 0.15;
      this.consoleScreenMat.emissiveIntensity = 1.15 * p;
      this.objLight.intensity = 10.5 * p;
    }

    // Subtle dust drift in arena
    if (this.dustPoints) {
      this.dustPoints.position.y = Math.sin(this.elapsed * 0.25) * 0.18;
    }

    if (this.mode === 'transition') {
      this.transitionT = Math.min(1, this.transitionT + dt / this.transitionDuration);
      const ease = 1 - Math.pow(1 - this.transitionT, 3);
      this.camera.position.lerpVectors(this.startCamPos, new THREE.Vector3(SPAWN_POS.x, SPAWN_POS.y, SPAWN_POS.z), ease);
      this.camera.rotation.set(
        THREE.MathUtils.lerp(this.startPitch, SPAWN_PITCH, ease),
        THREE.MathUtils.lerp(this.startYaw, SPAWN_YAW, ease),
        0
      );
      if (this.transitionT >= 1) {
        this.pos.set(SPAWN_POS.x, SPAWN_POS.y, SPAWN_POS.z);
        this.yaw = SPAWN_YAW;
        this.pitch = SPAWN_PITCH;
        this.footY = 0;
        this.mode = 'active';
        this.cb.onTransitionDone();
        this.emitTelemetry(true);
      }
    } else if (this.mode === 'active') {
      this.updatePlayer(dt);
    }

    this.composer.render();
  };

  private updatePlayer(dt: number): void {
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const move = new THREE.Vector3();

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) move.add(forward);
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) move.sub(forward);
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) move.add(right);
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) move.sub(right);

    const sprinting = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    const speed = sprinting ? SPRINT_SPEED : WALK_SPEED;

    let moving = false;
    if (move.lengthSq() > 0) {
      moving = true;
      move.normalize().multiplyScalar(speed * dt);
      const nextX = this.pos.x + move.x;
      const nextZ = this.pos.z + move.z;
      const resolved = this.collider.resolveHorizontal(nextX, nextZ, this.footY, PLAYER_RADIUS, EYE_HEIGHT);
      this.pos.x = resolved.x;
      this.pos.z = resolved.z;
    }

    // Spacebar Jump + Gravity + Smooth Stair / Prop Landing Physics
    const targetFloorY = this.collider.getFloorHeight(this.pos.x, this.pos.z, this.footY);
    if (this.keys.has('Space') && this.grounded) {
      this.velY = 6.2; // ~1.04m jump height to clear crates, benches, sandbags & plyo boxes
      this.grounded = false;
    }

    if (!this.grounded) {
      this.velY -= 18.5 * dt;
      this.footY += this.velY * dt;
      if (this.footY <= targetFloorY) {
        this.footY = targetFloorY;
        this.velY = 0;
        this.grounded = true;
      }
    } else {
      // Smoothly follow walkable stairs up/down or drop if stepping off a prop/platform
      if (targetFloorY < this.footY - 0.35) {
        this.grounded = false;
      } else {
        this.footY = THREE.MathUtils.lerp(this.footY, targetFloorY, Math.min(1, dt * 16));
      }
    }

    // Gentle head-bob while walking on ground
    if (moving && this.grounded) {
      this.bobPhase += dt * (sprinting ? 11.5 : 7.8);
    }
    const bobOffset = moving && this.grounded ? Math.sin(this.bobPhase) * 0.032 : 0;

    this.pos.y = this.footY + EYE_HEIGHT + bobOffset;
    this.camera.position.copy(this.pos);
    this.camera.rotation.set(this.pitch, this.yaw, 0);
    this.emitTelemetry();
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    this.renderer.domElement.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mouseup', this.onMouseUp);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
