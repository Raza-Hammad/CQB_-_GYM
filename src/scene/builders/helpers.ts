import * as THREE from 'three';
import { ft } from '../constants';
import { CollisionWorld } from '../collisions';

export function addBox(
  parent: THREE.Object3D,
  collider: CollisionWorld | null,
  cx: number,
  cy: number,
  cz: number,
  sx: number,
  sy: number,
  sz: number,
  mat: THREE.Material,
  opts?: { castShadow?: boolean; receiveShadow?: boolean; collide?: boolean }
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(ft(sx), ft(sy), ft(sz));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(ft(cx), ft(cy), ft(cz));
  mesh.castShadow = opts?.castShadow ?? true;
  mesh.receiveShadow = opts?.receiveShadow ?? true;
  parent.add(mesh);
  if (collider && opts?.collide !== false) {
    collider.addBoxFt(cx, cy, cz, sx, sy, sz);
  }
  return mesh;
}

export function addSign(
  parent: THREE.Object3D,
  tex: THREE.Texture,
  cx: number,
  cy: number,
  cz: number,
  wFt: number,
  hFt: number,
  rotY: number,
  opts?: { emissive?: boolean }
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(ft(cx), ft(cy), ft(cz));
  g.rotation.y = rotY;

  const backMat = new THREE.MeshStandardMaterial({
    color: 0x151921,
    roughness: 0.5,
    metalness: 0.6,
  });
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(ft(wFt + 0.14), ft(hFt + 0.14), ft(0.1)),
    backMat
  );
  backing.position.z = -ft(0.05);
  g.add(backing);

  const faceMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.32,
    metalness: 0.08,
    emissive: opts?.emissive ? new THREE.Color(0xffffff) : new THREE.Color(0x111111),
    emissiveMap: tex,
    emissiveIntensity: opts?.emissive ? 0.55 : 0.22,
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(ft(wFt), ft(hFt)), faceMat);
  face.position.z = ft(0.01);
  g.add(face);

  parent.add(g);
  return g;
}

export function makeCyl(
  parent: THREE.Object3D,
  cx: number,
  cy: number,
  cz: number,
  rTop: number,
  rBot: number,
  h: number,
  mat: THREE.Material,
  segs = 14
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(ft(rTop), ft(rBot), ft(h), segs), mat);
  m.position.set(ft(cx), ft(cy), ft(cz));
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/**
 * Detailed tactical body armor / plate carrier stand with MOLLE pouches,
 * shoulder pads, collar, optional tactical helmet, and heavy steel base.
 */
export function addArmorStand(
  parent: THREE.Object3D,
  collider: CollisionWorld | null,
  cx: number,
  cz: number,
  rotY: number,
  opts?: { variant?: 'olive' | 'tan' | 'black'; withHelmet?: boolean; onFloor?: boolean; baseY?: number }
): THREE.Group {
  const g = new THREE.Group();
  const baseY = opts?.baseY ?? 0;
  g.position.set(ft(cx), ft(baseY), ft(cz));
  g.rotation.y = rotY;

  const variantColor =
    opts?.variant === 'tan' ? 0x9c8867 : opts?.variant === 'black' ? 0x22252a : 0x4b573b;
  const strapColor =
    opts?.variant === 'tan' ? 0x7a684d : opts?.variant === 'black' ? 0x16181c : 0x363f2a;

  const standMat = new THREE.MeshStandardMaterial({ color: 0x1c2026, roughness: 0.45, metalness: 0.78 });
  const vestMat = new THREE.MeshStandardMaterial({ color: variantColor, roughness: 0.86, metalness: 0.06 });
  const pouchMat = new THREE.MeshStandardMaterial({ color: strapColor, roughness: 0.88, metalness: 0.04 });
  const helmMat = new THREE.MeshStandardMaterial({ color: variantColor, roughness: 0.56, metalness: 0.18 });
  const visorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.85 });

  // Heavy circular steel stand base + vertical pole
  const base = new THREE.Mesh(new THREE.CylinderGeometry(ft(0.68), ft(0.75), ft(0.14), 16), standMat);
  base.position.y = ft(0.07);
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(ft(0.08), ft(0.09), ft(4.55), 10), standMat);
  pole.position.y = ft(2.35);
  pole.castShadow = true;
  g.add(pole);

  // Crossbar shoulders
  const shoulders = new THREE.Mesh(new THREE.BoxGeometry(ft(1.65), ft(0.24), ft(0.62)), standMat);
  shoulders.position.y = ft(4.42);
  g.add(shoulders);

  // Plate carrier torso (front + back ballistic plates + side cummerbund)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(ft(1.42), ft(1.75), ft(0.68)), vestMat);
  torso.position.y = ft(3.55);
  torso.castShadow = true;
  torso.receiveShadow = true;
  g.add(torso);

  const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(ft(1.12), ft(1.32), ft(0.16)), pouchMat);
  frontPlate.position.set(0, ft(3.6), ft(0.36));
  g.add(frontPlate);

  const backPlate = new THREE.Mesh(new THREE.BoxGeometry(ft(1.12), ft(1.32), ft(0.16)), pouchMat);
  backPlate.position.set(0, ft(3.6), -ft(0.36));
  g.add(backPlate);

  // Three front magazine pouches
  for (let i = -1; i <= 1; i++) {
    const mag = new THREE.Mesh(new THREE.BoxGeometry(ft(0.28), ft(0.55), ft(0.16)), pouchMat);
    mag.position.set(ft(i * 0.34), ft(3.15), ft(0.47));
    g.add(mag);
  }

  // Shoulder straps & armored collar
  for (const sx of [-0.46, 0.46]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(ft(0.28), ft(0.22), ft(0.84)), strapColor ? pouchMat : vestMat);
    strap.position.set(ft(sx), ft(4.5), 0);
    g.add(strap);
  }
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(ft(0.38), ft(0.44), ft(0.26), 14), vestMat);
  collar.position.y = ft(4.62);
  g.add(collar);

  // Optional tactical ballistic helmet on top of stand
  if (opts?.withHelmet !== false) {
    const helm = new THREE.Mesh(new THREE.SphereGeometry(ft(0.44), 14, 10), helmMat);
    helm.scale.set(1.0, 0.84, 1.08);
    helm.position.y = ft(5.15);
    helm.castShadow = true;
    g.add(helm);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(ft(0.58), ft(0.18), ft(0.16)), visorMat);
    visor.position.set(0, ft(5.08), ft(0.36));
    g.add(visor);
  }

  parent.add(g);
  if (collider && (opts?.onFloor ?? true)) {
    collider.addBoxFt(cx, baseY + 2.6, cz, 1.5, 5.2, 1.1);
  }
  return g;
}
