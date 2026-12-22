import { ft, LOOKOUT_PLATFORM, LOOKOUT_STAIRS } from './constants';

export interface BoxCollider {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

/**
 * Manages AABB collision boxes (in meters) and walkable elevation
 * (ground floor + safety-yellow stairs + Elevated Lookout Platform).
 */
export class CollisionWorld {
  private boxes: BoxCollider[] = [];

  addBoxFt(cx: number, cy: number, cz: number, sx: number, sy: number, sz: number): void {
    this.boxes.push({
      minX: ft(cx - sx * 0.5),
      maxX: ft(cx + sx * 0.5),
      minY: ft(cy - sy * 0.5),
      maxY: ft(cy + sy * 0.5),
      minZ: ft(cz - sz * 0.5),
      maxZ: ft(cz + sz * 0.5),
    });
  }

  addBoxMinMaxFt(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number): void {
    this.boxes.push({
      minX: ft(Math.min(x1, x2)),
      maxX: ft(Math.max(x1, x2)),
      minY: ft(Math.min(y1, y2)),
      maxY: ft(Math.max(y1, y2)),
      minZ: ft(Math.min(z1, z2)),
      maxZ: ft(Math.max(z1, z2)),
    });
  }

  /**
   * Computes the walkable floor height at (xm, zm) given the player's current foot height.
   * Supports ground floor, safety-yellow stairs, Elevated Lookout Platform, and
   * landing on top of jumpable props (crates, plyo boxes, sandbags, benches, etc.).
   */
  getFloorHeight(xm: number, zm: number, footY: number): number {
    const xf = xm / ft(1);
    const zf = zm / ft(1);
    let maxSupport = 0;

    // Check lookout platform top
    if (
      xf >= LOOKOUT_PLATFORM.xMin - 0.25 &&
      xf <= LOOKOUT_PLATFORM.xMax + 0.25 &&
      zf >= LOOKOUT_PLATFORM.zMin - 0.25 &&
      zf <= LOOKOUT_PLATFORM.zMax + 0.25
    ) {
      const platH = ft(LOOKOUT_PLATFORM.heightFt);
      if (footY >= platH - 0.95) {
        maxSupport = Math.max(maxSupport, platH);
      }
    }

    // Check walkable stairs
    if (
      xf >= LOOKOUT_STAIRS.xMin - 0.3 &&
      xf <= LOOKOUT_STAIRS.xMax + 0.3 &&
      zf >= LOOKOUT_STAIRS.zEnd - 0.35 &&
      zf <= LOOKOUT_STAIRS.zStart + 0.35
    ) {
      const t = Math.max(
        0,
        Math.min(1, (LOOKOUT_STAIRS.zStart - zf) / (LOOKOUT_STAIRS.zStart - LOOKOUT_STAIRS.zEnd))
      );
      const stairH = ft(t * LOOKOUT_STAIRS.topHeightFt);
      if (footY >= stairH - 0.85) {
        maxSupport = Math.max(maxSupport, stairH);
      }
    }

    // Allow jumping onto / standing on top of props (boxes shorter than ~2.2m)
    const propPad = 0.18;
    for (let i = 0; i < this.boxes.length; i++) {
      const b = this.boxes[i];
      if (b.maxY > 2.25) continue; // ignore full walls / tall racks
      if (
        xm >= b.minX - propPad &&
        xm <= b.maxX + propPad &&
        zm >= b.minZ - propPad &&
        zm <= b.maxZ + propPad
      ) {
        if (footY >= b.maxY - 0.32) {
          maxSupport = Math.max(maxSupport, b.maxY);
        }
      }
    }

    return maxSupport;
  }

  /**
   * Resolves horizontal circle-vs-AABB collisions for player capsule at footY.
   * Performs 3 relaxation iterations so corners slide smoothly with zero snagging.
   */
  resolveHorizontal(
    x: number,
    z: number,
    footY: number,
    radius: number,
    eyeHeight: number
  ): { x: number; z: number } {
    let px = x;
    let pz = z;
    const playerMinY = footY + 0.22; // allow stepping smoothly onto low trims/stairs
    const playerMaxY = footY + eyeHeight + 0.12;

    for (let iter = 0; iter < 3; iter++) {
      for (let i = 0; i < this.boxes.length; i++) {
        const b = this.boxes[i];
        if (playerMaxY <= b.minY || playerMinY >= b.maxY) continue;

        const closestX = Math.max(b.minX, Math.min(px, b.maxX));
        const closestZ = Math.max(b.minZ, Math.min(pz, b.maxZ));

        const dx = px - closestX;
        const dz = pz - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq < radius * radius) {
          if (distSq > 1e-8) {
            const dist = Math.sqrt(distSq);
            const push = radius - dist;
            px += (dx / dist) * push;
            pz += (dz / dist) * push;
          } else {
            // Inside box — push out along shallowest axis
            const left = Math.abs(px - b.minX);
            const right = Math.abs(b.maxX - px);
            const top = Math.abs(pz - b.minZ);
            const bottom = Math.abs(b.maxZ - pz);
            const m = Math.min(left, right, top, bottom);
            if (m === left) px = b.minX - radius;
            else if (m === right) px = b.maxX + radius;
            else if (m === top) pz = b.minZ - radius;
            else pz = b.maxZ + radius;
          }
        }
      }
    }

    return { x: px, z: pz };
  }

  getDebugBoxes(): BoxCollider[] {
    return this.boxes;
  }
}
