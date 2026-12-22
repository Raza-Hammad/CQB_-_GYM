import * as THREE from 'three';
import { ft } from '../constants';
import { CollisionWorld } from '../collisions';
import { TextureLibrary } from '../textures';
import { addBox, makeCyl } from './helpers';

export function buildGymZone(tex: TextureLibrary, collider: CollisionWorld): THREE.Group {
  const g = new THREE.Group();
  g.name = 'BoutiqueGymZone';

  const blackSteel = new THREE.MeshStandardMaterial({ color: 0x1b1e24, roughness: 0.42, metalness: 0.78 });
  const darkRubber = new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.85, metalness: 0.08 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xd4d8de, roughness: 0.18, metalness: 0.92 });
  const woodMat = new THREE.MeshStandardMaterial({ map: tex.wood, roughness: 0.62, metalness: 0.05 });
  const tanCabMat = new THREE.MeshStandardMaterial({ color: 0xc29c74, roughness: 0.68, metalness: 0.04 });
  const grayDeskMat = new THREE.MeshStandardMaterial({ color: 0x4b525c, roughness: 0.55, metalness: 0.25 });
  const lockerMat = new THREE.MeshStandardMaterial({ color: 0xc5cbd2, roughness: 0.45, metalness: 0.55 });
  const safetyYellow = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.4, metalness: 0.25 });
  const upholstery = new THREE.MeshStandardMaterial({ color: 0x202329, roughness: 0.72, metalness: 0.05 });
  const plantMat = new THREE.MeshStandardMaterial({ color: 0x3b7a3d, roughness: 0.85 });

  // =========================================================
  // DARK ENTRY FLOOR MAT (below north double glass doors)
  // =========================================================
  addBox(g, null, 16.7, 0.03, 52.0, 5.2, 0.05, 3.6, darkRubber, { castShadow: false, collide: false });

  // =========================================================
  // NW CORNER: 8 Light-gray Day Lockers (InstancedMesh!) + Water Dispenser
  // =========================================================
  const lockerCount = 8;
  const lGeo = new THREE.BoxGeometry(ft(1.08), ft(6.2), ft(1.6));
  const lockerInst = new THREE.InstancedMesh(lGeo, lockerMat, lockerCount);
  lockerInst.castShadow = true;
  lockerInst.receiveShadow = true;
  const ventGeo = new THREE.BoxGeometry(ft(0.68), ft(0.45), ft(0.05));
  const ventInst = new THREE.InstancedMesh(ventGeo, blackSteel, lockerCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < lockerCount; i++) {
    const lx = 5.4 + i * 1.12;
    dummy.position.set(ft(lx), ft(3.1), ft(51.1));
    dummy.updateMatrix();
    lockerInst.setMatrixAt(i, dummy.matrix);
    dummy.position.set(ft(lx), ft(5.35), ft(51.92));
    dummy.updateMatrix();
    ventInst.setMatrixAt(i, dummy.matrix);
  }
  g.add(lockerInst, ventInst);
  collider.addBoxFt(9.35, 3.1, 51.1, 9.1, 6.2, 1.7);

  // White water dispenser with blue jug
  addBox(g, collider, 14.0, 1.85, 51.2, 1.0, 3.7, 1.0, new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35 }));
  makeCyl(
    g,
    14.0,
    4.35,
    51.2,
    0.42,
    0.42,
    1.35,
    new THREE.MeshPhysicalMaterial({ color: 0x2563eb, transparent: true, opacity: 0.72, roughness: 0.12 }),
    16
  );

  // Two tall tan storage cabinets left of Gym Reception on north wall
  addBox(g, collider, 20.4, 3.3, 51.2, 1.7, 6.6, 1.7, tanCabMat);
  addBox(g, collider, 22.2, 3.3, 51.2, 1.7, 6.6, 1.7, tanCabMat);
  // Subtle cabinet seam lines
  addBox(g, null, 21.3, 3.3, 52.07, 0.08, 6.6, 0.06, blackSteel, { collide: false });

  // =========================================================
  // NE CORNER: L-Shaped Gym Reception Desk + Monitor + Chair + Plant
  // =========================================================
  addBox(g, collider, 27.0, 1.75, 54.6, 5.2, 3.5, 1.8, grayDeskMat);
  addBox(g, null, 27.0, 3.58, 54.6, 5.35, 0.18, 1.95, woodMat, { collide: false });
  addBox(g, collider, 25.0, 1.75, 52.6, 1.6, 3.5, 3.0, grayDeskMat);
  addBox(g, null, 25.0, 3.58, 52.6, 1.75, 0.18, 3.1, woodMat, { collide: false });
  // Monitor on desk
  addBox(g, null, 26.8, 4.15, 54.3, 0.25, 0.9, 0.18, blackSteel, { collide: false });
  addBox(
    g,
    null,
    26.8,
    4.65,
    54.25,
    1.75,
    1.05,
    0.09,
    new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x1e40af, emissiveIntensity: 0.45 }),
    { collide: false }
  );
  // Office chair behind desk
  makeCyl(g, 27.4, 1.0, 52.4, 0.9, 0.9, 0.15, blackSteel, 12);
  makeCyl(g, 27.4, 1.4, 52.4, 0.12, 0.12, 0.8, blackSteel, 10);
  addBox(g, null, 27.4, 1.85, 52.4, 1.45, 0.22, 1.45, upholstery, { collide: false });
  addBox(g, null, 27.4, 2.85, 51.8, 1.4, 1.75, 0.22, upholstery, { collide: false });
  // Small potted plant on reception corner
  makeCyl(g, 29.0, 3.95, 54.5, 0.32, 0.24, 0.65, new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.6 }));
  const leaves = new THREE.Mesh(new THREE.DodecahedronGeometry(ft(0.55), 1), plantMat);
  leaves.position.set(ft(29.0), ft(4.55), ft(54.5));
  leaves.castShadow = true;
  g.add(leaves);

  // =========================================================
  // EAST WALL: Bright Green Turf Sled Track + Yellow/Black Push Sled
  // =========================================================
  const turfMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(ft(4.6), ft(25.8)),
    new THREE.MeshStandardMaterial({ map: tex.turf, roughness: 0.94, metalness: 0.02 })
  );
  turfMesh.rotation.x = -Math.PI / 2;
  turfMesh.position.set(ft(26.7), ft(0.03), ft(71.0));
  turfMesh.receiveShadow = true;
  g.add(turfMesh);

  // Yellow-and-black weighted push sled at south end
  const sledX = 26.7;
  const sledZ = 80.8;
  addBox(g, null, sledX - 0.9, 0.16, sledZ, 0.35, 0.18, 3.1, blackSteel, { collide: false });
  addBox(g, null, sledX + 0.9, 0.16, sledZ, 0.35, 0.18, 3.1, blackSteel, { collide: false });
  addBox(g, collider, sledX, 0.45, sledZ, 2.0, 0.42, 2.2, safetyYellow);
  // Push poles
  for (const dx of [-0.75, 0.75]) {
    makeCyl(g, sledX + dx, 1.95, sledZ - 0.85, 0.1, 0.1, 3.1, safetyYellow, 10);
    makeCyl(g, sledX + dx, 1.95, sledZ + 0.85, 0.1, 0.1, 3.1, blackSteel, 10);
  }
  // Stacked bumper plate on sled
  makeCyl(g, sledX, 0.78, sledZ, 0.72, 0.72, 0.32, darkRubber, 20);

  // =========================================================
  // CENTER-EAST: Pull-up Rig w/ Gymnastic Rings + 2 Plyo Boxes + Kettlebell Rack
  // =========================================================
  const rigX = 20.6;
  const rigZ1 = 65.5;
  const rigZ2 = 71.5;
  for (const rx of [rigX - 2.1, rigX + 2.1]) {
    for (const rz of [rigZ1, rigZ2]) {
      addBox(g, collider, rx, 4.1, rz, 0.28, 8.2, 0.28, blackSteel);
    }
    addBox(g, null, rx, 7.6, (rigZ1 + rigZ2) / 2, 0.18, 0.18, rigZ2 - rigZ1, blackSteel, { collide: false });
  }
  addBox(g, null, rigX, 7.6, rigZ1, 4.2, 0.18, 0.18, blackSteel, { collide: false });
  addBox(g, null, rigX, 7.6, rigZ2, 4.2, 0.18, 0.18, blackSteel, { collide: false });
  // Gymnastic rings hanging from rig
  for (const rz of [rigZ1 + 1.4, rigZ2 - 1.4]) {
    addBox(g, null, rigX - 1.6, 5.7, rz, 0.05, 3.6, 0.08, darkRubber, { collide: false });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(ft(0.32), ft(0.05), 8, 18), woodMat);
    ring.position.set(ft(rigX - 1.6), ft(3.85), ft(rz));
    g.add(ring);
  }
  // Wooden plyo boxes (north and south of rig)
  addBox(g, collider, 21.8, 1.0, 61.6, 2.0, 2.0, 2.4, woodMat);
  addBox(g, collider, 21.8, 0.85, 75.8, 2.0, 1.7, 2.4, woodMat);

  // Two-tier black kettlebell rack against south wall
  addBox(g, collider, 20.8, 1.45, 82.6, 4.4, 2.9, 1.5, blackSteel);
  const kbGeo = new THREE.SphereGeometry(ft(0.32), 10, 10);
  const kbInst = new THREE.InstancedMesh(kbGeo, darkRubber, 10);
  for (let i = 0; i < 10; i++) {
    const tier = i < 5 ? 0 : 1;
    const idx = i % 5;
    dummy.position.set(ft(19.1 + idx * 0.84), ft(tier === 0 ? 1.15 : 2.35), ft(82.6));
    dummy.updateMatrix();
    kbInst.setMatrixAt(i, dummy.matrix);
  }
  g.add(kbInst);

  // =========================================================
  // CENTER & SOUTH WALL: Spin Bike, 2 Treadmills, Elliptical, 3 Machines
  // =========================================================
  const addTreadmill = (cx: number, cz: number) => {
    // Deck facing west
    addBox(g, collider, cx, 0.35, cz, 5.6, 0.7, 2.5, darkRubber);
    addBox(g, null, cx - 2.3, 2.25, cz, 0.3, 3.8, 0.3, blackSteel, { collide: false });
    addBox(g, null, cx - 2.15, 2.25, cz - 1.05, 0.2, 3.6, 0.2, blackSteel, { collide: false });
    addBox(g, null, cx - 2.15, 2.25, cz + 1.05, 0.2, 3.6, 0.2, blackSteel, { collide: false });
    addBox(g, null, cx - 2.45, 4.15, cz, 0.9, 0.75, 2.1, blackSteel, { collide: false });
  };
  addTreadmill(13.2, 64.5);
  addTreadmill(13.2, 68.5);

  // Spin bike (north of treadmills)
  addBox(g, collider, 14.0, 0.15, 60.0, 3.6, 0.3, 1.4, blackSteel);
  makeCyl(g, 12.8, 1.2, 60.0, 0.7, 0.7, 0.18, chrome, 16).rotation.x = Math.PI / 2;
  addBox(g, null, 15.0, 2.3, 60.0, 0.75, 0.32, 0.55, upholstery, { collide: false });
  addBox(g, null, 13.0, 2.8, 60.0, 0.25, 0.25, 1.5, blackSteel, { collide: false });

  // Elliptical (south of treadmills)
  addBox(g, collider, 13.2, 0.3, 73.6, 4.8, 0.6, 1.9, blackSteel);
  addBox(g, null, 11.4, 2.4, 73.6, 0.4, 4.0, 0.45, blackSteel, { collide: false });
  addBox(g, null, 11.3, 4.35, 73.6, 0.7, 0.75, 1.4, blackSteel, { collide: false });

  // 3 cardio/strength machines spaced along the 3 south windows
  [8.6, 12.6, 16.5].forEach((mx, i) => {
    addBox(g, collider, mx, 1.2, 81.2, 2.6, 2.4, 3.6, blackSteel);
    addBox(g, null, mx, 2.2, 80.5 + (i % 2) * 0.6, 1.2, 0.4, 1.8, upholstery, { collide: false });
    addBox(g, null, mx, 3.4, 82.0, 1.1, 1.6, 0.3, upholstery, { collide: false });
  });

  // =========================================================
  // WEST WALL: Mirrors, Squat Racks, Benches, Dumbbell Rack, Deadlift Platform
  // =========================================================
  // Mirrored wall accent
  const mirrorMat = new THREE.MeshStandardMaterial({
    color: 0xdbe5ef,
    roughness: 0.06,
    metalness: 0.94,
  });
  addBox(g, null, 0.12, 4.6, 66.5, 0.08, 6.2, 24.0, mirrorMat, { castShadow: false, collide: false });

  const addSquatRack = (cx: number, cz: number) => {
    for (const dx of [-1.8, 1.8]) {
      for (const dz of [-1.8, 1.8]) {
        addBox(g, collider, cx + dx, 3.9, cz + dz, 0.25, 7.8, 0.25, blackSteel);
      }
      addBox(g, null, cx + dx, 7.6, cz, 0.2, 0.2, 3.8, blackSteel, { collide: false });
    }
    addBox(g, null, cx - 1.8, 7.6, cz - 1.8, 3.8, 0.2, 0.2, blackSteel, { collide: false });
    // Barbell racked across front posts
    const bar = makeCyl(g, cx + 1.5, 4.5, cz, 0.06, 0.06, 6.8, chrome, 10);
    bar.rotation.x = Math.PI / 2;
    for (const dz of [-2.85, 2.85]) {
      const p = makeCyl(g, cx + 1.5, 4.5, cz + dz, 0.72, 0.72, 0.22, darkRubber, 16);
      p.rotation.x = Math.PI / 2;
    }
  };
  addSquatRack(3.0, 59.0);
  addSquatRack(3.0, 70.0);

  // Flat and incline weight benches in front of squat racks
  addBox(g, collider, 6.6, 1.25, 59.0, 3.8, 0.35, 1.1, upholstery);
  addBox(g, null, 5.2, 0.65, 59.0, 0.3, 1.2, 0.9, blackSteel, { collide: false });
  addBox(g, null, 8.0, 0.65, 59.0, 0.3, 1.2, 0.9, blackSteel, { collide: false });

  addBox(g, collider, 6.6, 1.25, 70.0, 3.8, 0.35, 1.1, upholstery);
  const inclineBack = addBox(g, null, 5.4, 2.0, 70.0, 1.8, 0.28, 1.0, upholstery, { collide: false });
  inclineBack.rotation.z = -0.55;

  // Dumbbell rack along west wall between racks
  addBox(g, collider, 1.3, 1.5, 64.5, 1.5, 3.0, 5.2, blackSteel);
  const dbGeo = new THREE.CylinderGeometry(ft(0.24), ft(0.24), ft(0.65), 10);
  const dbInst = new THREE.InstancedMesh(dbGeo, darkRubber, 12);
  for (let i = 0; i < 12; i++) {
    const tier = i < 6 ? 0 : 1;
    const idx = i % 6;
    dummy.position.set(ft(1.3), ft(tier === 0 ? 1.55 : 2.65), ft(62.4 + idx * 0.82));
    dummy.rotation.set(0, 0, Math.PI / 2);
    dummy.updateMatrix();
    dbInst.setMatrixAt(i, dummy.matrix);
  }
  dummy.rotation.set(0, 0, 0);
  g.add(dbInst);

  // SW Corner: Deadlift Platform (wooden center, rubber sides, loaded barbell)
  addBox(g, null, 4.4, 0.08, 80.2, 7.6, 0.14, 5.6, darkRubber, { castShadow: false, collide: false });
  addBox(g, null, 4.4, 0.1, 80.2, 3.6, 0.14, 5.4, woodMat, { castShadow: false, collide: false });
  const dlBar = makeCyl(g, 4.4, 0.86, 80.2, 0.06, 0.06, 6.8, chrome, 12);
  dlBar.rotation.z = Math.PI / 2;
  for (const dx of [-2.4, -2.75, 2.4, 2.75]) {
    const pl = makeCyl(g, 4.4 + dx, 0.86, 80.2, 0.76, 0.76, 0.24, darkRubber, 20);
    pl.rotation.z = Math.PI / 2;
  }

  return g;
}
