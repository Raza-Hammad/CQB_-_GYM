import * as THREE from 'three';
import { CEIL_HIGH, CEIL_LOW, ft, GYM_H, GYM_W, TOP_H, TOTAL_W } from '../constants';
import { CollisionWorld } from '../collisions';
import { TextureLibrary } from '../textures';
import { addBox, addSign } from './helpers';

export interface ArchResult {
  group: THREE.Group;
  arenaSpotFixtures: THREE.Mesh[];
}

export function buildArchitecture(
  tex: TextureLibrary,
  collider: CollisionWorld
): ArchResult {
  const group = new THREE.Group();
  group.name = 'Architecture';
  const arenaSpotFixtures: THREE.Mesh[] = [];

  // Shared materials
  const extWallMat = new THREE.MeshStandardMaterial({
    map: tex.lightWall,
    color: 0xd0d3d7,
    roughness: 0.85,
    metalness: 0.04,
  });
  const intWallMat = new THREE.MeshStandardMaterial({
    map: tex.lightWall,
    color: 0xe3e5e7,
    roughness: 0.82,
    metalness: 0.02,
  });
  const arenaWallMat = new THREE.MeshStandardMaterial({
    map: tex.arenaWall,
    bumpMap: tex.arenaWallBump,
    bumpScale: 0.025,
    roughness: 0.88,
    metalness: 0.05,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1d2128,
    roughness: 0.42,
    metalness: 0.78,
  });
  const ductMat = new THREE.MeshStandardMaterial({
    color: 0x262a31,
    roughness: 0.52,
    metalness: 0.65,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdceeff,
    transparent: true,
    opacity: 0.24,
    roughness: 0.08,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });
  const daylightGlassMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    emissive: 0x9ec5f0,
    emissiveIntensity: 0.38,
    roughness: 0.18,
  });
  const ledStripMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    emissive: 0xdce8f8,
    emissiveIntensity: 0.85,
    roughness: 0.25,
  });
  const amberBulbMat = new THREE.MeshStandardMaterial({
    color: 0xffd28a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.05,
    roughness: 0.22,
  });
  const floodLensMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xffdca2,
    emissiveIntensity: 0.92,
    roughness: 0.18,
  });

  // =========================================================
  // FLOORS
  // =========================================================
  // Boutique Gym floor: X [0..30], Z [50..85]
  const gymFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(ft(GYM_W), ft(GYM_H)),
    new THREE.MeshStandardMaterial({
      map: tex.gymRubber,
      roughnessMap: tex.gymRubberRough,
      roughness: 0.86,
      metalness: 0.06,
    })
  );
  gymFloor.rotation.x = -Math.PI / 2;
  gymFloor.position.set(ft(15), 0, ft(67.5));
  gymFloor.receiveShadow = true;
  group.add(gymFloor);

  // CQB Lobby & Support floor: X [0..30], Z [0..50]
  const lobbyFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(ft(30), ft(TOP_H)),
    new THREE.MeshStandardMaterial({
      map: tex.lobbyConcrete,
      roughnessMap: tex.lobbyConcreteRough,
      roughness: 0.34,
      metalness: 0.14,
    })
  );
  lobbyFloor.rotation.x = -Math.PI / 2;
  lobbyFloor.position.set(ft(15), 0, ft(25));
  lobbyFloor.receiveShadow = true;
  group.add(lobbyFloor);

  // Tactical CQB Maze Arena floor: X [30..70], Z [0..50]
  const arenaFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(ft(40), ft(TOP_H)),
    new THREE.MeshStandardMaterial({
      map: tex.arenaFloor,
      roughnessMap: tex.arenaFloorRough,
      roughness: 0.78,
      metalness: 0.1,
    })
  );
  arenaFloor.rotation.x = -Math.PI / 2;
  arenaFloor.position.set(ft(50), 0, ft(25));
  arenaFloor.receiveShadow = true;
  group.add(arenaFloor);

  // =========================================================
  // EXTERIOR WALLS (100% enclosed perimeter, solid collision)
  // =========================================================
  const WT = 0.65; // exterior wall thickness in ft

  // North wall (X: 0 -> 70, Z = 0)
  addBox(group, collider, 15, CEIL_LOW / 2, -WT / 2, 30.8, CEIL_LOW, WT, extWallMat, { castShadow: false });
  addBox(group, collider, 50, CEIL_HIGH / 2, -WT / 2, 40.8, CEIL_HIGH, WT, arenaWallMat, { castShadow: false });

  // Arena East wall (X = 70, Z: 0 -> 50)
  addBox(group, collider, TOTAL_W + WT / 2, CEIL_HIGH / 2, 25, WT, CEIL_HIGH, 50.8, arenaWallMat, { castShadow: false });

  // Arena South wall (X: 30 -> 70, Z = 50)
  addBox(group, collider, 50, CEIL_HIGH / 2, 50 + WT / 2, 40.8, CEIL_HIGH, WT, arenaWallMat, { castShadow: false });

  // West wall continuous (X = 0, Z: 0 -> 85)
  addBox(group, collider, -WT / 2, CEIL_LOW / 2, 42.5, WT, CEIL_LOW, 85.8, extWallMat, { castShadow: false });

  // Gym East wall (X = 30, Z: 50 -> 85) with LOCKED Gym Entrance double door
  addBox(group, collider, 30 + WT / 2, CEIL_LOW / 2, 67.5, WT, CEIL_LOW, 35.8, extWallMat, { castShadow: false });
  // Locked double glass entrance door assembly on inside face of east wall (z: 60..66)
  addBox(group, null, 29.88, 4.1, 63.0, 0.24, 8.2, 6.4, darkMetalMat, { collide: false });
  addBox(group, null, 29.84, 4.1, 61.5, 0.08, 7.5, 2.55, daylightGlassMat, { collide: false });
  addBox(group, null, 29.84, 4.1, 64.5, 0.08, 7.5, 2.55, daylightGlassMat, { collide: false });
  addBox(group, null, 29.74, 3.5, 62.65, 0.14, 1.35, 0.1, darkMetalMat, { collide: false });
  addBox(group, null, 29.74, 3.5, 63.35, 0.14, 1.35, 0.1, darkMetalMat, { collide: false });
  // Small red "LOCKED" indicator near handle
  addBox(
    group,
    null,
    29.76,
    4.6,
    63.0,
    0.05,
    0.22,
    0.75,
    new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xb91c1c, emissiveIntensity: 0.7 }),
    { collide: false }
  );

  // Gym South wall (X: 0 -> 30, Z = 85) with 3 large daylight windows
  addBox(group, collider, 15, CEIL_LOW / 2, 85 + WT / 2, 30.8, CEIL_LOW, WT, extWallMat, { castShadow: false });
  const winCentersX = [6.0, 14.5, 23.0];
  winCentersX.forEach((wx) => {
    const winW = 5.4;
    const winH = 6.2;
    const winY = 5.6;
    // Frame
    addBox(group, null, wx, winY, 84.95, winW + 0.35, winH + 0.35, 0.22, darkMetalMat, { collide: false });
    // Daylight glass pane
    addBox(group, null, wx, winY, 84.88, winW, winH, 0.06, daylightGlassMat, { collide: false });
    // Mullions
    addBox(group, null, wx, winY, 84.82, 0.12, winH, 0.16, darkMetalMat, { collide: false });
    addBox(group, null, wx, winY - 0.8, 84.82, winW, 0.1, 0.16, darkMetalMat, { collide: false });
  });

  // =========================================================
  // INTERIOR PARTITIONS (Gym / Lobby / Armory / Briefing / Airlock)
  // ALL INTERIOR DOORS ARE PERMANENTLY OPEN!
  // =========================================================
  const IWT = 0.5;

  // Partition between Gym (Z>50) and Lobby (Z<50) along Z=50, X: 0 -> 30
  // Open black-framed double glass doors at X: 14.2 -> 19.2 (width 5.0 ft, height 8.2 ft)
  addBox(group, collider, 7.1, CEIL_LOW / 2, 50, 14.2, CEIL_LOW, IWT, intWallMat);
  addBox(group, collider, 24.6, CEIL_LOW / 2, 50, 10.8, CEIL_LOW, IWT, intWallMat);
  addBox(group, null, 16.7, 10.2, 50, 5.2, 4.0, IWT, intWallMat, { collide: false }); // header above doors
  // Open double glass door frames (swung open north into lobby)
  addBox(group, null, 14.1, 4.1, 50, 0.22, 8.2, 0.62, darkMetalMat, { collide: false });
  addBox(group, null, 19.3, 4.1, 50, 0.22, 8.2, 0.62, darkMetalMat, { collide: false });
  addBox(group, null, 16.7, 8.2, 50, 5.4, 0.22, 0.62, darkMetalMat, { collide: false });
  // Left & right glass door leaves swung open 90° into lobby (NO collider!)
  const addOpenGlassLeaf = (x: number, z: number, rotY: number) => {
    const leaf = new THREE.Group();
    leaf.position.set(ft(x), ft(4.0), ft(z));
    leaf.rotation.y = rotY;
    const fMat = darkMetalMat;
    const gMesh = new THREE.Mesh(new THREE.BoxGeometry(ft(2.3), ft(7.6), ft(0.08)), glassMat);
    gMesh.position.x = ft(1.15);
    leaf.add(gMesh);
    const top = new THREE.Mesh(new THREE.BoxGeometry(ft(2.4), ft(0.16), ft(0.14)), fMat);
    top.position.set(ft(1.2), ft(3.85), 0);
    leaf.add(top);
    const bot = new THREE.Mesh(new THREE.BoxGeometry(ft(2.4), ft(0.24), ft(0.14)), fMat);
    bot.position.set(ft(1.2), -ft(3.8), 0);
    leaf.add(bot);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(ft(0.16), ft(7.9), ft(0.14)), fMat);
    edge.position.set(ft(2.35), 0, 0);
    leaf.add(edge);
    group.add(leaf);
  };
  addOpenGlassLeaf(14.25, 49.7, Math.PI * 0.48);
  addOpenGlassLeaf(19.15, 49.7, -Math.PI * 1.48);

  // Wall separating Lobby/Support (X<30) and Arena (X>30) along X=30, Z: 0 -> 50
  // Open heavy steel doorway from Safety Airlock Chamber at Z: 21.8 -> 25.8 (4 ft wide)
  addBox(group, collider, 30, CEIL_LOW / 2, 10.9, IWT, CEIL_LOW, 21.8, arenaWallMat);
  addBox(group, collider, 30, CEIL_LOW / 2, 37.9, IWT, CEIL_LOW, 24.2, arenaWallMat);
  addBox(group, null, 30, 10.1, 23.8, IWT, 4.2, 4.2, arenaWallMat, { collide: false });
  // Step-up fascia closing gap between 12.2ft lobby ceiling and 17.5ft arena ceiling
  addBox(group, null, 30, (CEIL_LOW + CEIL_HIGH) / 2, 25, IWT, CEIL_HIGH - CEIL_LOW, 50.4, arenaWallMat, {
    collide: false,
  });
  // Heavy steel doorframe on Airlock -> Arena open doorway
  addBox(group, null, 30, 4.0, 21.75, 0.72, 8.0, 0.25, darkMetalMat, { collide: false });
  addBox(group, null, 30, 4.0, 25.85, 0.72, 8.0, 0.25, darkMetalMat, { collide: false });
  addBox(group, null, 30, 8.05, 23.8, 0.72, 0.28, 4.35, darkMetalMat, { collide: false });

  // Dividing wall between Armory (X: 0..15) and Mission Briefing (X: 15..30)
  addBox(group, collider, 15, CEIL_LOW / 2, 9.0, IWT, CEIL_LOW, 18.0, intWallMat);

  // South wall of Armory & Briefing along Z = 18
  // Armory open door: X = 11.2 -> 14.2 (3 ft wide, open)
  // Briefing open door: X = 15.8 -> 18.8 (3 ft wide, open)
  addBox(group, collider, 5.6, CEIL_LOW / 2, 18, 11.2, CEIL_LOW, IWT, intWallMat);
  addBox(group, collider, 15.0, CEIL_LOW / 2, 18, 1.6, CEIL_LOW, IWT, intWallMat);
  addBox(group, collider, 24.4, CEIL_LOW / 2, 18, 11.2, CEIL_LOW, IWT, intWallMat);
  // Door headers & dark steel frames
  addBox(group, null, 12.7, 10.1, 18, 3.2, 4.2, IWT, intWallMat, { collide: false });
  addBox(group, null, 17.3, 10.1, 18, 3.2, 4.2, IWT, intWallMat, { collide: false });
  for (const dx of [11.15, 14.25, 15.75, 18.85]) {
    addBox(group, null, dx, 4.0, 18, 0.2, 8.0, 0.65, darkMetalMat, { collide: false });
  }
  addBox(group, null, 12.7, 8.05, 18, 3.3, 0.22, 0.65, darkMetalMat, { collide: false });
  addBox(group, null, 17.3, 8.05, 18, 3.3, 0.22, 0.65, darkMetalMat, { collide: false });

  // Safety Airlock Chamber walls: X [21..30], Z [18..29]
  // West wall of Airlock (X = 21, Z: 18..29) with open doorway at Z: 22.0 -> 25.5
  addBox(group, collider, 21, CEIL_LOW / 2, 20.0, IWT, CEIL_LOW, 4.0, intWallMat);
  addBox(group, collider, 21, CEIL_LOW / 2, 27.25, IWT, CEIL_LOW, 3.5, intWallMat);
  addBox(group, null, 21, 10.1, 23.75, IWT, 4.2, 3.7, intWallMat, { collide: false });
  addBox(group, null, 21, 4.0, 21.95, 0.65, 8.0, 0.2, darkMetalMat, { collide: false });
  addBox(group, null, 21, 4.0, 25.55, 0.65, 8.0, 0.2, darkMetalMat, { collide: false });
  addBox(group, null, 21, 8.05, 23.75, 0.65, 0.22, 3.8, darkMetalMat, { collide: false });
  // South wall of Airlock (Z = 29, X: 21..30)
  addBox(group, collider, 25.5, CEIL_LOW / 2, 29, 9.4, CEIL_LOW, IWT, intWallMat);

  // =========================================================
  // CEILINGS / ROOFS (100% enclosed — NO open top!)
  // =========================================================
  const acousticCeilMat = new THREE.MeshStandardMaterial({
    map: tex.acousticCeiling,
    roughness: 0.9,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  // Boutique Gym ceiling (12.2 ft)
  const gymCeil = new THREE.Mesh(new THREE.PlaneGeometry(ft(GYM_W + 0.5), ft(GYM_H + 0.5)), acousticCeilMat);
  gymCeil.rotation.x = Math.PI / 2;
  gymCeil.position.set(ft(15), ft(CEIL_LOW), ft(67.5));
  group.add(gymCeil);

  // CQB Lobby & Support ceiling (12.2 ft)
  const lobbyCeil = new THREE.Mesh(new THREE.PlaneGeometry(ft(30.5), ft(TOP_H + 0.5)), acousticCeilMat);
  lobbyCeil.rotation.x = Math.PI / 2;
  lobbyCeil.position.set(ft(15), ft(CEIL_LOW), ft(25));
  group.add(lobbyCeil);

  // Recessed linear LED strip fixtures in Gym & Lobby
  const gymLedCoords = [
    [7.5, 58],
    [21.5, 58],
    [7.5, 68],
    [21.5, 68],
    [7.5, 78],
    [21.5, 78],
  ];
  for (const [lx, lz] of gymLedCoords) {
    addBox(group, null, lx, CEIL_LOW - 0.14, lz, 6.2, 0.14, 0.45, darkMetalMat, { castShadow: false, collide: false });
    addBox(group, null, lx, CEIL_LOW - 0.22, lz, 5.9, 0.06, 0.34, ledStripMat, { castShadow: false, collide: false });
  }
  const lobbyLedCoords = [
    [7.5, 8.5],
    [22.5, 8.5],
    [9.5, 25],
    [25.5, 23.5],
    [9.5, 36],
    [20.5, 39],
    [13.5, 45],
  ];
  for (const [lx, lz] of lobbyLedCoords) {
    addBox(group, null, lx, CEIL_LOW - 0.14, lz, 5.2, 0.14, 0.42, darkMetalMat, { castShadow: false, collide: false });
    addBox(group, null, lx, CEIL_LOW - 0.22, lz, 4.9, 0.06, 0.32, ledStripMat, { castShadow: false, collide: false });
  }

  // Exposed matte-black HVAC ductwork (Gym & Lobby)
  addBox(group, null, 14.5, CEIL_LOW - 0.72, 68, 1.5, 0.85, 31, ductMat, { castShadow: false, collide: false });
  addBox(group, null, 19.5, CEIL_LOW - 0.72, 39, 1.4, 0.8, 18, ductMat, { castShadow: false, collide: false });
  addBox(group, null, 7.0, CEIL_LOW - 0.72, 9.5, 1.2, 0.75, 14, ductMat, { castShadow: false, collide: false });

  // Tactical CQB Maze Arena roof: 17.5 ft corrugated metal decking + steel trusses + conduit
  const arenaCeil = new THREE.Mesh(
    new THREE.PlaneGeometry(ft(41), ft(51)),
    new THREE.MeshStandardMaterial({
      map: tex.corrugatedDeck,
      roughness: 0.7,
      metalness: 0.45,
      side: THREE.DoubleSide,
    })
  );
  arenaCeil.rotation.x = Math.PI / 2;
  arenaCeil.position.set(ft(50), ft(CEIL_HIGH), ft(25));
  group.add(arenaCeil);

  // Dark painted steel roof trusses running E-W across Arena
  for (let tz = 6; tz <= 44; tz += 9.5) {
    addBox(group, null, 50, CEIL_HIGH - 0.9, tz, 40.0, 0.35, 0.38, darkMetalMat, { castShadow: false, collide: false });
    addBox(group, null, 50, CEIL_HIGH - 1.9, tz, 40.0, 0.28, 0.3, darkMetalMat, { castShadow: false, collide: false });
    for (let tx = 34; tx <= 66; tx += 6.4) {
      addBox(group, null, tx, CEIL_HIGH - 1.4, tz, 0.18, 0.95, 0.22, darkMetalMat, { castShadow: false, collide: false });
    }
  }
  // Exposed conduit piping running N-S under trusses
  for (const px of [36, 48, 60]) {
    addBox(group, null, px, CEIL_HIGH - 2.1, 25, 0.2, 0.2, 49, ductMat, { castShadow: false, collide: false });
  }

  // Suspended industrial floodlight fixtures inside Arena
  const floodCoords = [
    [36, 8],
    [52, 8],
    [65, 8],
    [38, 25],
    [50, 25],
    [62, 22],
    [40, 42],
    [55, 42],
    [65, 44],
  ];
  for (const [fx, fz] of floodCoords) {
    addBox(group, null, fx, CEIL_HIGH - 2.55, fz, 0.12, 1.3, 0.12, darkMetalMat, { castShadow: false, collide: false });
    addBox(group, null, fx, CEIL_HIGH - 3.3, fz, 1.9, 0.24, 1.1, darkMetalMat, { castShadow: false, collide: false });
    const lens = addBox(group, null, fx, CEIL_HIGH - 3.44, fz, 1.65, 0.06, 0.85, floodLensMat, {
      castShadow: false,
      collide: false,
    });
    arenaSpotFixtures.push(lens);
  }

  // Warm amber wall sconces along Arena perimeter walls (carefully cleared away from ALL signboards!)
  const sconces: Array<[number, number, number, number]> = [
    [30.4, 8.8, 6.2, Math.PI / 2],   // Alpha Bay west wall (clear of ALPHA TEAM SPAWN north sign)
    [44.5, 9.2, 0.35, 0],            // North perimeter (left of container)
    [58.5, 9.2, 0.35, 0],            // North perimeter (right of container)
    [66.2, 9.2, 0.35, 0],            // NE corner
    [69.65, 9.2, 9.2, -Math.PI / 2], // East wall north of Lookout sign
    [69.65, 9.2, 34.5, -Math.PI / 2],// East wall south of Lookout sign (over stairs landing)
    [40.0, 9.0, 49.65, Math.PI],     // South wall west
    [55.5, 9.0, 49.65, Math.PI],     // South wall east (clear of BRAVO TEAM SPAWN sign)
    [30.4, 8.8, 36.5, Math.PI / 2],  // Arena SW wall (clear of entry sign)
  ];
  for (const [sx, sy, sz, rot] of sconces) {
    const sg = new THREE.Group();
    sg.position.set(ft(sx), ft(sy), ft(sz));
    sg.rotation.y = rot;
    const housing = new THREE.Mesh(new THREE.BoxGeometry(ft(0.55), ft(0.9), ft(0.4)), darkMetalMat);
    sg.add(housing);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(ft(0.38), ft(0.52), ft(0.18)), amberBulbMat);
    bulb.position.z = ft(0.18);
    sg.add(bulb);
    group.add(sg);
  }

  // =========================================================
  // MANDATORY HIGH-RESOLUTION SIGNBOARDS & NAMEPLATES
  // =========================================================
  // 1. GYM ENTRANCE (above closed interior east door)
  addSign(
    group,
    tex.makeSignTexture('GYM ENTRANCE', {
      subtitle: 'MAIN ACCESS · LOCKED',
      bg: '#141920',
      accent: '#10b981',
    }),
    29.6,
    9.4,
    63.0,
    5.4,
    1.25,
    -Math.PI / 2
  );

  // 2. GYM RECEPTION & CHECK-IN
  addSign(
    group,
    tex.makeSignTexture('GYM RECEPTION & CHECK-IN', {
      bg: '#181e26',
      accent: '#10b981',
      fontSize: 54,
    }),
    26.5,
    8.9,
    50.32,
    6.4,
    1.2,
    0
  );

  // 3. BOUTIQUE GYM ZONE
  addSign(
    group,
    tex.makeSignTexture('BOUTIQUE GYM ZONE', {
      subtitle: '1,050 SQ FT · STRENGTH & CARDIO',
      bg: '#11161d',
      accent: '#22c55e',
    }),
    15.0,
    9.4,
    84.62,
    7.6,
    1.45,
    Math.PI
  );

  // 4. DAY LOCKERS
  addSign(
    group,
    tex.makeSignTexture('DAY LOCKERS', {
      subtitle: 'STORAGE ONLY',
      bg: '#1f2937',
      accent: '#94a3b8',
    }),
    9.2,
    8.6,
    50.32,
    4.6,
    1.0,
    0
  );

  // 5. TACTICAL CQB MAIN ENTRANCE (both sides of north double glass doors)
  const mainEntryTex = tex.makeSignTexture('TACTICAL CQB MAIN ENTRANCE', {
    subtitle: 'AUTHORIZED PLAYERS & MEMBERS',
    bg: '#0f172a',
    accent: '#f59e0b',
    fontSize: 48,
  });
  addSign(group, mainEntryTex, 16.7, 9.6, 50.32, 6.8, 1.35, 0, { emissive: true });
  addSign(group, mainEntryTex, 16.7, 9.6, 49.68, 6.8, 1.35, Math.PI, { emissive: true });

  // 6. PLAYER CHECK-IN
  addSign(
    group,
    tex.makeSignTexture('PLAYER CHECK-IN', {
      subtitle: 'WAIVERS & WRISTBANDS',
      bg: '#111827',
      accent: '#38bdf8',
    }),
    0.32,
    8.2,
    40.0,
    5.4,
    1.15,
    Math.PI / 2
  );

  // 7. FUEL & COFFEE LOUNGE + CCTV SPECTATOR WALL
  addSign(
    group,
    tex.makeSignTexture('FUEL & COFFEE LOUNGE', {
      subtitle: 'ESPRESSO · HYDRATION · RECOVERY',
      bg: '#1f1610',
      accent: '#d49a6a',
      fontSize: 54,
    }),
    0.32,
    8.8,
    26.5,
    6.4,
    1.25,
    Math.PI / 2
  );
  addSign(
    group,
    tex.makeSignTexture('CCTV SPECTATOR WALL', {
      subtitle: 'LIVE ARENA FEEDS',
      bg: '#0c131d',
      accent: '#22d3ee',
      fontSize: 56,
    }),
    6.0,
    9.2,
    18.32,
    5.2,
    1.0,
    0,
    { emissive: true }
  );

  // 8. ARMORY & GEAR CHECKOUT (above NW room door)
  addSign(
    group,
    tex.makeSignTexture('ARMORY & GEAR CHECKOUT', {
      bg: '#151c16',
      accent: '#84a971',
      fontSize: 52,
    }),
    12.7,
    9.4,
    18.32,
    5.8,
    1.15,
    0
  );

  // 9. MISSION BRIEFING ZONE (above north-center room door)
  addSign(
    group,
    tex.makeSignTexture('MISSION BRIEFING ZONE', {
      bg: '#0b1829',
      accent: '#38bdf8',
      fontSize: 52,
    }),
    17.3,
    9.4,
    18.32,
    5.8,
    1.15,
    0
  );

  // 10. SAFETY AIRLOCK CHAMBER + Red/White Safety Warning Placards
  addSign(
    group,
    tex.makeSignTexture('SAFETY AIRLOCK CHAMBER', {
      subtitle: 'FULL-SEAL EYE PROTECTION ON',
      bg: '#240f12',
      accent: '#ef4444',
      fontSize: 50,
    }),
    20.68,
    9.4,
    23.75,
    6.2,
    1.2,
    -Math.PI / 2
  );
  const safetyPlacard1 = tex.makeSafetyPlacard('DANGER', [
    'EYE & EAR PROTECTION',
    'MANDATORY BEYOND',
    'THIS DOOR',
  ]);
  const safetyPlacard2 = tex.makeSafetyPlacard('SAFETY FIRST', [
    'MUZZLES DOWN · MAGS OUT',
    'NO BLIND FIRING',
    'FOLLOW REFEREE CALLS',
  ], '#b91c1c');
  addSign(group, safetyPlacard1, 25.5, 6.2, 29.32, 2.8, 1.85, 0);
  addSign(group, safetyPlacard1, 25.5, 6.2, 18.32, 2.8, 1.85, 0);
  addSign(group, safetyPlacard2, 20.68, 5.8, 27.2, 2.2, 1.45, -Math.PI / 2);

  // 11. TACTICAL CQB MAZE ARENA (at arena entry from Airlock)
  addSign(
    group,
    tex.makeSignTexture('TACTICAL CQB MAZE ARENA', {
      subtitle: '2,500 SQ FT · LIVE COMBAT ZONE',
      bg: '#14171c',
      accent: '#f59e0b',
      fontSize: 48,
    }),
    30.34,
    9.8,
    23.8,
    7.2,
    1.4,
    Math.PI / 2,
    { emissive: true }
  );

  // 12. ALPHA TEAM SPAWN & BRAVO TEAM SPAWN
  addSign(
    group,
    tex.makeSignTexture('ALPHA TEAM SPAWN', {
      subtitle: 'NORTHWEST STAGING BAY',
      bg: '#0c1d2b',
      accent: '#38bdf8',
      fontSize: 56,
    }),
    34.8,
    8.6,
    0.34,
    6.4,
    1.25,
    0,
    { emissive: true }
  );
  addSign(
    group,
    tex.makeSignTexture('BRAVO TEAM SPAWN', {
      subtitle: 'SOUTHEAST STAGING BAY',
      bg: '#261409',
      accent: '#f97316',
      fontSize: 56,
    }),
    65.0,
    8.2,
    49.65,
    6.4,
    1.25,
    Math.PI,
    { emissive: true }
  );

  // 13. CENTRAL OBJECTIVE / CAPTURE POINT (on the central room wall)
  addSign(
    group,
    tex.makeSignTexture('CENTRAL OBJECTIVE / CAPTURE POINT', {
      subtitle: 'HOLD CONSOLE TO SCORE',
      bg: '#091f26',
      accent: '#22d3ee',
      fontSize: 42,
    }),
    50.0,
    8.8,
    19.62,
    7.8,
    1.3,
    Math.PI,
    { emissive: true }
  );

  // 14. ELEVATED LOOKOUT PLATFORM
  addSign(
    group,
    tex.makeSignTexture('ELEVATED LOOKOUT PLATFORM', {
      subtitle: 'REFEREE & SNIPER OVERLOOK',
      bg: '#1f1a06',
      accent: '#facc15',
      fontSize: 48,
    }),
    69.62,
    13.2,
    20.0,
    7.4,
    1.3,
    -Math.PI / 2,
    { emissive: true }
  );

  return { group, arenaSpotFixtures };
}
