import * as THREE from 'three';
import { ft } from '../constants';
import { CollisionWorld } from '../collisions';
import { TextureLibrary } from '../textures';
import { addArmorStand, addBox, addSign, makeCyl } from './helpers';

export function buildLobbyZone(tex: TextureLibrary, collider: CollisionWorld): THREE.Group {
  const g = new THREE.Group();
  g.name = 'LobbyAndSupportZone';

  const darkGray = new THREE.MeshStandardMaterial({ color: 0x333942, roughness: 0.52, metalness: 0.3 });
  const blackMetal = new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.42, metalness: 0.75 });
  const woodMat = new THREE.MeshStandardMaterial({ map: tex.wood, roughness: 0.58, metalness: 0.05 });
  const woodDark = new THREE.MeshStandardMaterial({ map: tex.woodDark, roughness: 0.55, metalness: 0.06 });
  const oliveCrate = new THREE.MeshStandardMaterial({ color: 0x4c5838, roughness: 0.78, metalness: 0.1 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xd8dce2, roughness: 0.2, metalness: 0.9 });
  const upholstery = new THREE.MeshStandardMaterial({ color: 0x20242c, roughness: 0.75 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: 0x3b4437, roughness: 0.5, metalness: 0.2 });

  // =========================================================
  // LOBBY: Player Check-in Desk (SW), Waiting Benches, Framed Art
  // =========================================================
  // L-shaped Player Check-in Desk (left of double glass entry doors)
  addBox(g, collider, 7.6, 1.7, 44.2, 5.4, 3.4, 1.8, darkGray);
  addBox(g, null, 7.6, 3.48, 44.2, 5.55, 0.16, 1.95, woodMat, { collide: false });
  addBox(g, collider, 9.5, 1.7, 46.5, 1.7, 3.4, 3.2, darkGray);
  addBox(g, null, 9.5, 3.48, 46.5, 1.85, 0.16, 3.35, woodMat, { collide: false });
  // Monitor & swivel chair
  addBox(
    g,
    null,
    7.6,
    4.3,
    44.2,
    1.8,
    1.1,
    0.1,
    new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x0ea5e9, emissiveIntensity: 0.42 }),
    { collide: false }
  );
  addBox(g, null, 7.2, 1.8, 46.2, 1.4, 0.24, 1.4, upholstery, { collide: false });
  addBox(g, null, 7.2, 2.8, 46.8, 1.4, 1.7, 0.22, upholstery, { collide: false });

  // West wall waiting bench + two framed pictures
  addBox(g, collider, 1.6, 0.85, 44.0, 2.0, 1.7, 6.4, upholstery);
  addSign(g, tex.makeFramedArt(0), 0.12, 5.4, 42.2, 2.2, 2.9, Math.PI / 2);
  addSign(g, tex.makeFramedArt(1), 0.12, 5.4, 45.6, 2.2, 2.9, Math.PI / 2);

  // Southeast waiting bench along east wall near Safety Airlock
  addBox(g, collider, 28.4, 0.85, 36.2, 2.0, 1.7, 7.2, upholstery);

  // =========================================================
  // MID-WEST: Fuel & Coffee Lounge + Animated 2x2 CCTV Spectator Wall
  // =========================================================
  // L-shaped warm-wood coffee bar
  addBox(g, collider, 2.0, 1.75, 29.0, 2.8, 3.5, 9.6, woodMat);
  addBox(g, collider, 6.2, 1.75, 25.4, 7.6, 3.5, 2.4, woodMat);
  // Espresso machine, grinder & sink
  addBox(g, null, 1.8, 4.1, 28.2, 1.6, 1.35, 2.2, chrome, { collide: false });
  addBox(g, null, 1.8, 4.05, 30.8, 0.75, 1.2, 0.75, blackMetal, { collide: false });
  addBox(g, null, 5.8, 3.55, 25.4, 1.6, 0.14, 1.2, chrome, { collide: false });

  // Wood island counter + 4 dark bar stools
  addBox(g, collider, 7.4, 1.7, 30.8, 6.4, 3.4, 2.1, woodMat);
  for (let i = 0; i < 4; i++) {
    const sx = 5.1 + i * 1.5;
    makeCyl(g, sx, 1.3, 32.7, 0.1, 0.1, 2.6, blackMetal, 10);
    makeCyl(g, sx, 2.65, 32.7, 0.56, 0.56, 0.22, upholstery, 14);
  }

  // Round wooden café table + 4 chairs east of coffee bar
  makeCyl(g, 14.5, 1.35, 31.2, 0.14, 0.22, 2.7, blackMetal, 12);
  makeCyl(g, 14.5, 2.72, 31.2, 2.1, 2.1, 0.18, woodMat, 22);
  collider.addBoxFt(14.5, 1.4, 31.2, 4.2, 2.8, 4.2);
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const cx = 14.5 + Math.cos(ang) * 2.85;
    const cz = 31.2 + Math.sin(ang) * 2.85;
    addBox(g, null, cx, 1.55, cz, 1.25, 0.18, 1.25, upholstery, { collide: false });
    addBox(g, null, cx + Math.cos(ang) * 0.52, 2.35, cz + Math.sin(ang) * 0.52, 0.22, 1.5, 1.2, upholstery, {
      collide: false,
    });
  }

  // 2x2 CCTV Spectator Wall behind coffee bar on Armory south wall (Z = 18.35)
  addBox(g, null, 6.0, 6.2, 18.38, 6.4, 4.1, 0.22, blackMetal, { collide: false });
  const cctvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(ft(6.0), ft(3.75)),
    new THREE.MeshStandardMaterial({
      map: tex.cctvTexture,
      emissiveMap: tex.cctvTexture,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.72,
      roughness: 0.2,
    })
  );
  cctvScreen.position.set(ft(6.0), ft(6.2), ft(18.51));
  g.add(cctvScreen);

  // =========================================================
  // ARMORY & GEAR CHECKOUT (NW Room: X [0..15], Z [0..18])
  // =========================================================
  // North wall: 2 wide tactical rifle racks stocked with rifles above olive crates
  for (const rx of [4.2, 10.6]) {
    addBox(g, null, rx, 5.2, 0.45, 5.0, 3.8, 0.25, blackMetal, { collide: false });
    for (let r = 0; r < 6; r++) {
      const gx = rx - 2.0 + r * 0.8;
      // Rifle silhouette
      addBox(g, null, gx, 5.25, 0.72, 0.16, 2.9, 0.18, blackMetal, { collide: false });
      addBox(g, null, gx, 4.5, 0.82, 0.12, 0.55, 0.28, darkGray, { collide: false });
    }
    // Stacked olive-green gear crates beneath
    addBox(g, collider, rx - 1.2, 0.95, 1.45, 2.1, 1.9, 1.9, oliveCrate);
    addBox(g, collider, rx + 1.2, 0.95, 1.45, 2.1, 1.9, 1.9, oliveCrate);
  }

  // West wall: tall shelving units filled with tactical helmets & gear
  addBox(g, collider, 1.15, 3.6, 8.8, 1.6, 7.2, 10.8, blackMetal);
  for (const sy of [1.8, 3.5, 5.2]) {
    addBox(g, null, 1.15, sy, 8.8, 1.55, 0.14, 10.6, darkGray, { collide: false });
    for (let h = 0; h < 5; h++) {
      const hm = new THREE.Mesh(new THREE.SphereGeometry(ft(0.45), 10, 8), helmetMat);
      hm.position.set(ft(1.2), ft(sy + 0.48), ft(4.8 + h * 1.9));
      hm.scale.set(1, 0.82, 1.05);
      g.add(hm);
    }
  }

  // East wall: vertical vest pegs + hanging vests + whiteboard
  addBox(g, null, 14.48, 4.4, 7.2, 0.16, 3.6, 6.4, blackMetal, { collide: false });
  for (let v = 0; v < 4; v++) {
    addBox(g, null, 14.22, 4.4, 5.0 + v * 1.5, 0.35, 1.85, 1.05, oliveCrate, { collide: false });
  }
  addSign(g, tex.makeWhiteboardTexture('ARMORY CHECKLIST', 'armory'), 14.68, 5.2, 13.4, 3.6, 2.4, -Math.PI / 2);

  // Center checkout island displaying vests & helmets
  addBox(g, collider, 7.4, 1.75, 9.8, 5.4, 3.5, 2.6, darkGray);
  addBox(g, null, 6.1, 3.85, 9.8, 1.35, 0.65, 1.35, oliveCrate, { collide: false });
  const cHelm = new THREE.Mesh(new THREE.SphereGeometry(ft(0.48), 10, 8), helmetMat);
  cHelm.position.set(ft(8.6), ft(3.9), ft(9.8));
  g.add(cHelm);

  // Full tactical body armor / plate carrier stands inside Armory & Gear Checkout
  addArmorStand(g, collider, 4.0, 5.2, 0.35, { variant: 'olive', withHelmet: true });
  addArmorStand(g, collider, 10.6, 5.2, -0.35, { variant: 'black', withHelmet: true });
  addArmorStand(g, collider, 12.6, 9.2, -Math.PI / 2, { variant: 'tan', withHelmet: true });
  addArmorStand(g, collider, 4.0, 14.2, Math.PI * 0.85, { variant: 'black', withHelmet: true });
  // Additional armored chest rig display resting on west side of checkout island
  addBox(g, null, 7.4, 3.82, 9.2, 1.3, 0.55, 0.9, new THREE.MeshStandardMaterial({ color: 0x3b4437, roughness: 0.85 }), {
    collide: false,
  });

  // =========================================================
  // MISSION BRIEFING ZONE (X [15..30], Z [0..18])
  // =========================================================
  // Long dark-wood conference table
  addBox(g, collider, 22.5, 2.55, 9.2, 4.2, 0.24, 9.8, woodDark);
  addBox(g, null, 22.5, 1.25, 6.0, 2.6, 2.5, 0.4, blackMetal, { collide: false });
  addBox(g, null, 22.5, 1.25, 12.4, 2.6, 2.5, 0.4, blackMetal, { collide: false });

  // 8 black swivel chairs (4 per side) + 1 head chair (InstancedMesh)
  const chairSeatGeo = new THREE.BoxGeometry(ft(1.4), ft(0.22), ft(1.4));
  const chairBackGeo = new THREE.BoxGeometry(ft(0.22), ft(1.65), ft(1.35));
  const seatInst = new THREE.InstancedMesh(chairSeatGeo, upholstery, 9);
  const backInst = new THREE.InstancedMesh(chairBackGeo, upholstery, 9);
  const dummy = new THREE.Object3D();
  let cIdx = 0;
  for (let i = 0; i < 4; i++) {
    const cz = 5.6 + i * 2.35;
    // West side
    dummy.position.set(ft(19.3), ft(1.65), ft(cz));
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    seatInst.setMatrixAt(cIdx, dummy.matrix);
    dummy.position.set(ft(18.7), ft(2.5), ft(cz));
    dummy.updateMatrix();
    backInst.setMatrixAt(cIdx, dummy.matrix);
    cIdx++;
    // East side
    dummy.position.set(ft(25.7), ft(1.65), ft(cz));
    dummy.updateMatrix();
    seatInst.setMatrixAt(cIdx, dummy.matrix);
    dummy.position.set(ft(26.3), ft(2.5), ft(cz));
    dummy.updateMatrix();
    backInst.setMatrixAt(cIdx, dummy.matrix);
    cIdx++;
  }
  // Head chair (north end)
  dummy.position.set(ft(22.5), ft(1.65), ft(3.2));
  dummy.rotation.set(0, Math.PI / 2, 0);
  dummy.updateMatrix();
  seatInst.setMatrixAt(cIdx, dummy.matrix);
  dummy.position.set(ft(22.5), ft(2.5), ft(2.6));
  dummy.updateMatrix();
  backInst.setMatrixAt(cIdx, dummy.matrix);
  g.add(seatInst, backInst);

  // Large illuminated dark-blue tactical map presentation screen on north wall
  addSign(g, tex.tacticalMap, 22.5, 6.4, 0.36, 9.2, 5.1, 0, { emissive: true });
  // Rolling AV cart (NW corner)
  addBox(g, collider, 16.9, 1.9, 2.2, 2.0, 3.8, 1.6, darkGray);
  // Angled white easel/whiteboard (NE corner)
  const easel = addSign(g, tex.makeWhiteboardTexture('BRIEFING NOTES', 'briefing'), 28.0, 4.6, 2.6, 3.6, 2.4, -Math.PI / 4);
  easel.position.y = ft(4.6);
  addBox(g, null, 28.1, 2.2, 2.5, 0.25, 4.4, 0.25, blackMetal, { collide: false });

  // =========================================================
  // SAFETY AIRLOCK CHAMBER (X [21..30], Z [18..29])
  // =========================================================
  addBox(g, collider, 25.5, 0.85, 19.6, 5.2, 1.7, 1.6, woodMat);
  addSign(
    g,
    tex.makeSafetyPlacard('AIRLOCK', ['PROCEED TO ARENA', 'WHEN READY', 'GOGGLES SEALED'], '#dc2626'),
    25.5,
    5.6,
    18.35,
    3.0,
    2.0,
    0
  );

  return g;
}
