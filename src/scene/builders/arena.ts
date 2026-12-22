import * as THREE from 'three';
import { ft, LOOKOUT_PLATFORM, LOOKOUT_STAIRS } from '../constants';
import { CollisionWorld } from '../collisions';
import { TextureLibrary } from '../textures';
import { addArmorStand, addBox, makeCyl } from './helpers';

export interface ArenaBuildResult {
  group: THREE.Group;
  consoleScreenMat: THREE.MeshStandardMaterial;
}

export function buildArenaZone(tex: TextureLibrary, collider: CollisionWorld): ArenaBuildResult {
  const g = new THREE.Group();
  g.name = 'TacticalCQBArena';

  const wallMat = new THREE.MeshStandardMaterial({
    map: tex.arenaWall,
    bumpMap: tex.arenaWallBump,
    bumpScale: 0.03,
    roughness: 0.88,
    metalness: 0.05,
  });
  const wallCapMat = new THREE.MeshStandardMaterial({ color: 0x262a30, roughness: 0.82 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1e232a, roughness: 0.48, metalness: 0.72 });
  const lockerMat = new THREE.MeshStandardMaterial({ color: 0x67707a, roughness: 0.5, metalness: 0.5 });
  const oliveMat = new THREE.MeshStandardMaterial({ color: 0x4b5737, roughness: 0.8, metalness: 0.08 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.92, metalness: 0.05 });
  const drumMat = new THREE.MeshStandardMaterial({ color: 0x4d545a, roughness: 0.62, metalness: 0.58 });
  const sandbagMat = new THREE.MeshStandardMaterial({ color: 0x9b8662, roughness: 0.95, metalness: 0.0 });
  const woodMat = new THREE.MeshStandardMaterial({ map: tex.wood, roughness: 0.78, metalness: 0.02 });
  const safetyYellow = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.38, metalness: 0.35 });
  const grateMat = new THREE.MeshStandardMaterial({ map: tex.steelGrate, roughness: 0.55, metalness: 0.72 });

  const WH = 8.4; // labyrinth wall height in ft
  const WT = 0.52;

  const addLabyrinthWall = (x1: number, z1: number, x2: number, z2: number, peekHole = false) => {
    const isHoriz = Math.abs(x2 - x1) >= Math.abs(z2 - z1);
    const len = Math.max(Math.abs(x2 - x1), Math.abs(z2 - z1));
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;

    if (!peekHole || len < 4.5) {
      addBox(g, collider, cx, WH / 2, cz, isHoriz ? len : WT, WH, isHoriz ? WT : len, wallMat);
      addBox(g, null, cx, WH + 0.08, cz, isHoriz ? len + 0.06 : WT + 0.1, 0.16, isHoriz ? WT + 0.1 : len + 0.06, wallCapMat, {
        collide: false,
      });
      return;
    }

    // Wall with rectangular peek-hole window cutout at center (height 4.2 -> 5.8 ft, width 2.6 ft)
    const gapW = 2.6;
    const segLen = (len - gapW) / 2;
    if (isHoriz) {
      addBox(g, collider, x1 + segLen / 2, WH / 2, cz, segLen, WH, WT, wallMat);
      addBox(g, collider, x2 - segLen / 2, WH / 2, cz, segLen, WH, WT, wallMat);
      addBox(g, collider, cx, 2.0, cz, gapW, 4.0, WT, wallMat);
      addBox(g, null, cx, 7.1, cz, gapW, 2.6, WT, wallMat, { collide: false });
      addBox(g, null, cx, 4.06, cz, gapW + 0.1, 0.14, WT + 0.12, wallCapMat, { collide: false });
    } else {
      addBox(g, collider, cx, WH / 2, z1 + segLen / 2, WT, WH, segLen, wallMat);
      addBox(g, collider, cx, WH / 2, z2 - segLen / 2, WT, WH, segLen, wallMat);
      addBox(g, collider, cx, 2.0, cz, WT, 4.0, gapW, wallMat);
      addBox(g, null, cx, 7.1, cz, WT, 2.6, gapW, wallMat, { collide: false });
      addBox(g, null, cx, 4.06, cz, WT + 0.12, 0.14, gapW + 0.1, wallCapMat, { collide: false });
    }
    addBox(g, null, cx, WH + 0.08, cz, isHoriz ? len + 0.06 : WT + 0.1, 0.16, isHoriz ? WT + 0.1 : len + 0.06, wallCapMat, {
      collide: false,
    });
  };

  // =========================================================
  // LABYRINTH WALLS (Exact flow matching CQB & GYM.jpeg — open corridors)
  // =========================================================
  // Alpha Team Spawn partition (NW)
  addLabyrinthWall(39.0, 0.0, 39.0, 8.2);
  addLabyrinthWall(30.3, 13.0, 38.0, 13.0, true);

  // West / North-West corridors
  addLabyrinthWall(34.5, 17.5, 34.5, 29.0);
  addLabyrinthWall(39.0, 13.0, 39.0, 22.0, true);
  addLabyrinthWall(39.0, 27.5, 39.0, 39.0);
  addLabyrinthWall(30.3, 33.5, 34.5, 33.5);
  addLabyrinthWall(34.5, 38.0, 34.5, 45.2);

  // North corridor dividers
  addLabyrinthWall(39.0, 12.2, 46.2, 12.2, true);
  addLabyrinthWall(50.2, 12.2, 60.5, 12.2, true);
  addLabyrinthWall(51.0, 3.0, 51.0, 12.2);
  addLabyrinthWall(60.5, 0.3, 60.5, 7.6);
  addLabyrinthWall(60.5, 12.2, 60.5, 23.0);

  // Central Objective / Capture Point square room: X [45..55], Z [20..30]
  // Open doorways on West (z:23.2..26.8) and East (z:23.2..26.8), peek-holes on N & S
  addLabyrinthWall(45.0, 20.0, 55.0, 20.0, true);
  addLabyrinthWall(45.0, 30.0, 55.0, 30.0, true);
  addLabyrinthWall(45.0, 20.0, 45.0, 23.2);
  addLabyrinthWall(45.0, 26.8, 45.0, 30.0);
  addLabyrinthWall(55.0, 20.0, 55.0, 23.2);
  addLabyrinthWall(55.0, 26.8, 55.0, 30.0);

  // South-West & South-Center labyrinth baffles
  addLabyrinthWall(30.3, 44.5, 39.0, 44.5);
  addLabyrinthWall(44.5, 41.0, 44.5, 49.7);
  addLabyrinthWall(53.5, 39.5, 53.5, 49.7);
  addLabyrinthWall(58.5, 28.0, 58.5, 37.5);
  addLabyrinthWall(49.5, 39.5, 57.5, 39.5);

  // Bravo Team Spawn partition (SE)
  addLabyrinthWall(60.5, 37.8, 69.7, 37.8);
  addLabyrinthWall(60.5, 37.8, 60.5, 44.2);

  // =========================================================
  // ALPHA TEAM SPAWN (NW Corner: X [30..39], Z [0..13])
  // =========================================================
  // Dark gray metal equipment lockers on north wall
  const alphaLockerGeo = new THREE.BoxGeometry(ft(1.35), ft(6.4), ft(1.7));
  const alphaLockers = new THREE.InstancedMesh(alphaLockerGeo, lockerMat, 4);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 4; i++) {
    dummy.position.set(ft(32.5 + i * 1.42), ft(3.2), ft(1.2));
    dummy.updateMatrix();
    alphaLockers.setMatrixAt(i, dummy.matrix);
  }
  alphaLockers.castShadow = true;
  alphaLockers.receiveShadow = true;
  g.add(alphaLockers);
  collider.addBoxFt(34.6, 3.2, 1.2, 5.8, 6.4, 1.8);

  // Olive crates (west side) + low staging bench (south partition)
  addBox(g, collider, 31.4, 1.0, 6.8, 2.2, 2.0, 2.4, oliveMat);
  addBox(g, collider, 31.4, 2.9, 6.8, 1.8, 1.8, 1.8, oliveMat);
  addBox(g, collider, 34.4, 0.85, 11.4, 4.8, 1.7, 1.5, woodMat);
  // Tactical armor stands in Alpha Team Spawn
  addArmorStand(g, collider, 37.6, 2.6, -0.4, { variant: 'black', withHelmet: true });
  addArmorStand(g, collider, 31.8, 3.2, Math.PI * 0.4, { variant: 'olive', withHelmet: true });

  // =========================================================
  // NORTH PERIMETER: Rifle Racks, Oil Drums, Angled Shipping Container
  // =========================================================
  // Wall-mounted rifle racks under north sconces
  addBox(g, null, 43.2, 5.0, 0.35, 5.2, 3.0, 0.2, darkMetal, { collide: false });
  for (let r = 0; r < 6; r++) {
    addBox(g, null, 41.2 + r * 0.8, 5.0, 0.6, 0.16, 2.6, 0.16, darkMetal, { collide: false });
  }

  // Angled Corrugated Metal Shipping Container (heavy north-center cover)
  const container = new THREE.Group();
  container.position.set(ft(55.4), ft(3.85), ft(6.8));
  container.rotation.y = 0.22;
  const contMat = new THREE.MeshStandardMaterial({
    map: tex.containerMetal,
    bumpMap: tex.containerBump,
    bumpScale: 0.04,
    roughness: 0.72,
    metalness: 0.52,
  });
  const contMesh = new THREE.Mesh(new THREE.BoxGeometry(ft(7.8), ft(7.7), ft(4.4)), contMat);
  contMesh.castShadow = true;
  contMesh.receiveShadow = true;
  container.add(contMesh);
  g.add(container);
  collider.addBoxFt(55.4, 3.85, 6.8, 7.6, 7.7, 4.4);

  // =========================================================
  // CENTRAL OBJECTIVE / CAPTURE POINT: Glowing Cyan/White Console
  // =========================================================
  const consoleScreenMat = new THREE.MeshStandardMaterial({
    color: 0xe0fbff,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.85,
    roughness: 0.12,
  });
  addBox(g, collider, 50.0, 1.8, 25.0, 2.8, 3.6, 2.2, darkMetal);
  const screen = addBox(g, null, 50.0, 3.85, 25.0, 2.4, 0.25, 1.8, consoleScreenMat, { collide: false });
  screen.rotation.x = 0.25;
  addBox(g, null, 50.0, 4.35, 24.3, 2.2, 1.0, 0.16, consoleScreenMat, { collide: false });

  // Sandbags & crates flanking console
  addBox(g, collider, 47.4, 0.9, 21.8, 2.0, 1.8, 1.8, oliveMat);
  addBox(g, collider, 52.8, 0.9, 28.0, 2.2, 1.8, 1.8, oliveMat);

  // =========================================================
  // INSTANCED PROPS: Oil Drums, Stacked Rubber Tires, Sandbags
  // =========================================================
  // Oil drums (3 near north perimeter + 2 in NE corridor + 1 in Bravo spawn)
  const drumPositions: Array<[number, number]> = [
    [47.8, 3.2],
    [49.4, 3.4],
    [48.5, 4.9],
    [62.4, 15.8],
    [62.8, 17.8],
    [68.4, 48.2],
  ];
  const drumGeo = new THREE.CylinderGeometry(ft(0.95), ft(0.95), ft(2.9), 16);
  const drumInst = new THREE.InstancedMesh(drumGeo, drumMat, drumPositions.length);
  drumInst.castShadow = true;
  drumInst.receiveShadow = true;
  drumPositions.forEach(([dx, dz], i) => {
    dummy.position.set(ft(dx), ft(1.45), ft(dz));
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    drumInst.setMatrixAt(i, dummy.matrix);
    collider.addBoxFt(dx, 1.45, dz, 1.9, 2.9, 1.9);
  });
  g.add(drumInst);

  // Stacked black rubber tires (SW, mid-west, and east of central objective)
  const tireStacks: Array<[number, number, number]> = [
    [37.2, 23.8, 3],
    [37.2, 25.8, 2],
    [41.8, 16.5, 3],
    [57.2, 18.2, 3],
    [59.0, 19.6, 2],
  ];
  const totalTires = tireStacks.reduce((s, t) => s + t[2], 0);
  const tireGeo = new THREE.TorusGeometry(ft(0.85), ft(0.32), 10, 18);
  const tireInst = new THREE.InstancedMesh(tireGeo, tireMat, totalTires);
  tireInst.castShadow = true;
  tireInst.receiveShadow = true;
  let tIdx = 0;
  tireStacks.forEach(([tx, tz, h]) => {
    for (let k = 0; k < h; k++) {
      dummy.position.set(ft(tx), ft(0.34 + k * 0.64), ft(tz));
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      tireInst.setMatrixAt(tIdx++, dummy.matrix);
    }
    collider.addBoxFt(tx, (h * 0.64) / 2, tz, 2.2, h * 0.64, 2.2);
  });
  g.add(tireInst);

  // Curved sandbag barricade along south wall + extra objective sandbags
  const sandbagCoords: Array<[number, number, number, number]> = [];
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const bx = 45.8 + t * 5.8;
    const bz = 44.0 - Math.sin(t * Math.PI) * 1.6;
    const rot = (t - 0.5) * -0.55;
    sandbagCoords.push([bx, 0.45, bz, rot]);
    sandbagCoords.push([bx, 1.25, bz, rot]);
    sandbagCoords.push([bx, 2.05, bz, rot]);
  }
  // Central objective sandbag stacks
  for (let k = 0; k < 3; k++) {
    sandbagCoords.push([52.6, 0.45 + k * 0.78, 22.0, 0.3]);
    sandbagCoords.push([47.4, 0.45 + k * 0.78, 27.8, -0.35]);
  }
  const sbGeo = new THREE.BoxGeometry(ft(1.35), ft(0.72), ft(0.95));
  const sbInst = new THREE.InstancedMesh(sbGeo, sandbagMat, sandbagCoords.length);
  sbInst.castShadow = true;
  sbInst.receiveShadow = true;
  sandbagCoords.forEach(([sx, sy, sz, rot], i) => {
    dummy.position.set(ft(sx), ft(sy), ft(sz));
    dummy.rotation.set(0, rot, 0);
    dummy.updateMatrix();
    sbInst.setMatrixAt(i, dummy.matrix);
  });
  g.add(sbInst);
  collider.addBoxFt(48.7, 1.2, 43.2, 6.2, 2.4, 2.2);

  // Angled wooden plywood cover barricades (south-west)
  const addPlywoodCover = (cx: number, cz: number, rotY: number) => {
    const grp = new THREE.Group();
    grp.position.set(ft(cx), ft(2.2), ft(cz));
    grp.rotation.y = rotY;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(ft(5.2), ft(4.4), ft(0.32)), woodMat);
    panel.castShadow = true;
    panel.receiveShadow = true;
    grp.add(panel);
    g.add(grp);
    collider.addBoxFt(cx, 2.2, cz, 3.6, 4.4, 2.6);
  };
  addPlywoodCover(41.8, 34.0, 0.72);
  addPlywoodCover(56.0, 34.2, -0.68);

  // Extra olive gear crates scattered along corridors
  addBox(g, collider, 58.2, 1.0, 15.8, 2.2, 2.0, 2.2, oliveMat);
  addBox(g, collider, 41.2, 0.9, 27.6, 2.0, 1.8, 2.0, oliveMat);

  // =========================================================
  // BRAVO TEAM SPAWN (SE Corner: X [60..70], Z [38..50])
  // =========================================================
  addBox(g, collider, 64.6, 0.85, 48.0, 5.2, 1.7, 1.6, woodMat);
  // Tall gray metal lockers along east wall
  const bravoLockers = new THREE.InstancedMesh(alphaLockerGeo, lockerMat, 4);
  for (let i = 0; i < 4; i++) {
    dummy.position.set(ft(68.8), ft(3.2), ft(40.2 + i * 1.48));
    dummy.rotation.set(0, Math.PI / 2, 0);
    dummy.updateMatrix();
    bravoLockers.setMatrixAt(i, dummy.matrix);
  }
  bravoLockers.castShadow = true;
  bravoLockers.receiveShadow = true;
  g.add(bravoLockers);
  collider.addBoxFt(68.8, 3.2, 42.4, 1.8, 6.4, 6.2);

  // Bravo Team Spawn armor stands
  addArmorStand(g, collider, 68.0, 46.2, -Math.PI * 0.72, { variant: 'tan', withHelmet: true });
  addArmorStand(g, collider, 61.9, 46.8, Math.PI * 0.78, { variant: 'black', withHelmet: true });

  // =========================================================
  // ELEVATED SNIPER / REFEREE LOOKOUT PLATFORM (East Wall)
  // Steel-grate catwalk + Safety-Yellow Railings + WALKABLE Stairs!
  // =========================================================
  const lp = LOOKOUT_PLATFORM;
  const st = LOOKOUT_STAIRS;
  const platW = lp.xMax - lp.xMin;
  const platL = lp.zMax - lp.zMin;
  const platCX = (lp.xMin + lp.xMax) / 2;
  const platCZ = (lp.zMin + lp.zMax) / 2;

  // Catwalk steel-grate deck (no collider box blocking top — handled by getFloorHeight!)
  addBox(g, null, platCX, lp.heightFt - 0.16, platCZ, platW, 0.32, platL, grateMat, { collide: false });
  // Steel support columns underneath platform (pushed cleanly to outer edge so corridor stays open)
  for (const cz of [lp.zMin + 0.4, platCZ, lp.zMax - 0.4]) {
    addBox(g, collider, lp.xMin + 0.2, lp.heightFt / 2, cz, 0.36, lp.heightFt, 0.36, darkMetal);
    addBox(g, null, lp.xMax - 0.2, lp.heightFt / 2, cz, 0.34, lp.heightFt, 0.34, darkMetal, { collide: false });
  }
  // Safety-yellow perimeter railings around lookout top
  const railH = 3.2;
  // West edge railing overlooking the entire arena
  addBox(g, collider, lp.xMin + 0.1, lp.heightFt + railH / 2, platCZ, 0.16, railH, platL, safetyYellow);
  // North edge railing
  addBox(g, collider, platCX, lp.heightFt + railH / 2, lp.zMin + 0.1, platW, railH, 0.16, safetyYellow);
  // South edge partial railing (leaving WIDE open landing at x: 65.8..69.6 for stairs!)
  addBox(g, collider, lp.xMin + 0.85, lp.heightFt + railH / 2, lp.zMax - 0.1, 1.7, railH, 0.16, safetyYellow);

  // Subtle safety-yellow approach stripe at bottom of stairs so player spots it immediately
  addBox(g, null, (st.xMin + st.xMax) / 2, 0.03, st.zStart + 0.85, st.xMax - st.xMin, 0.04, 1.4, safetyYellow, {
    castShadow: false,
    collide: false,
  });

  // Mounted spotlights on lookout railing aiming across arena
  for (const lz of [16.0, 24.0]) {
    addBox(g, null, lp.xMin - 0.25, lp.heightFt + railH + 0.2, lz, 0.6, 0.6, 0.75, darkMetal, { collide: false });
    addBox(
      g,
      null,
      lp.xMin - 0.56,
      lp.heightFt + railH + 0.2,
      lz,
      0.08,
      0.42,
      0.56,
      new THREE.MeshStandardMaterial({ color: 0xfff5e0, emissive: 0xffd27d, emissiveIntensity: 1.8 }),
      { collide: false }
    );
  }

  // Walkable safety-yellow metal stairs rising South -> North along East wall
  const steps = 14;
  const stairW = st.xMax - st.xMin;
  const stairCX = (st.xMin + st.xMax) / 2;
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps;
    const sz = st.zStart + (st.zEnd - st.zStart) * t;
    const sy = t * st.topHeightFt;
    addBox(g, null, stairCX, sy - 0.12, sz, stairW, 0.22, (st.zStart - st.zEnd) / steps + 0.08, safetyYellow, {
      collide: false,
    });
  }
  // Angled side stringers & yellow handrail along west side of stairs
  const runFt = st.zStart - st.zEnd;
  const riseFt = st.topHeightFt;
  const lenFt = Math.hypot(runFt, riseFt);
  const slopeAngle = Math.atan2(riseFt, runFt);

  const railGrp = new THREE.Group();
  railGrp.position.set(ft(st.xMin), ft(riseFt / 2 + 2.8), ft((st.zStart + st.zEnd) / 2));
  railGrp.rotation.x = slopeAngle;
  const handrail = new THREE.Mesh(new THREE.BoxGeometry(ft(0.16), ft(0.18), ft(lenFt)), safetyYellow);
  railGrp.add(handrail);
  g.add(railGrp);

  const strGrp = new THREE.Group();
  strGrp.position.set(ft(st.xMin), ft(riseFt / 2 - 0.15), ft((st.zStart + st.zEnd) / 2));
  strGrp.rotation.x = slopeAngle;
  const stringer = new THREE.Mesh(new THREE.BoxGeometry(ft(0.22), ft(0.55), ft(lenFt)), darkMetal);
  strGrp.add(stringer);
  g.add(strGrp);

  return { group: g, consoleScreenMat };
}
