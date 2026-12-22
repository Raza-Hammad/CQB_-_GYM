/**
 * Exact 1:1 Architectural Coordinate System (converted from feet to meters).
 * Origin (0, 0, 0) = Northwest exterior corner of the L-shaped building.
 * +X = East (right on blueprint)
 * +Z = South (down on blueprint)
 * +Y = Up (floor = 0)
 */
export const FT = 0.3048;

export const ft = (v: number): number => v * FT;

// Building footprint in feet
export const TOTAL_W = 70; // Top block width: 30' lobby/support + 40' arena
export const TOP_H = 50; // Top block depth
export const GYM_W = 30; // Bottom-left extension width
export const GYM_H = 35; // Bottom-left extension depth (z: 50 -> 85)
export const TOTAL_H = TOP_H + GYM_H; // 85 ft

// Ceiling heights in feet
export const CEIL_LOW = 12.2; // Boutique Gym & CQB Lobby/Support
export const CEIL_HIGH = 17.5; // Tactical CQB Maze Arena

// Player parameters
export const EYE_HEIGHT = 1.7; // 1.7 m (~5.58 ft)
export const PLAYER_RADIUS = 0.34; // smooth capsule collision radius (m)
export const WALK_SPEED = 3.9; // m/s
export const SPRINT_SPEED = 6.7; // m/s

// Exact spawn: in front of Gym Reception (NE corner of Boutique Gym), facing WSW
export const SPAWN_POS = {
  x: ft(21.8),
  y: EYE_HEIGHT,
  z: ft(56.2),
};
// Yaw where 0 = looking along -Z (north), +PI/2 = looking along -X (west)
// WSW is slightly south of due west => yaw ≈ 1.80 rad (103 deg)
export const SPAWN_YAW = 1.82;
export const SPAWN_PITCH = -0.04;

// Elevated Sniper / Referee Lookout Platform bounds (in feet)
export const LOOKOUT_PLATFORM = {
  xMin: 64.0,
  xMax: 69.6,
  zMin: 11.5,
  zMax: 25.0,
  heightFt: 7.4,
};

// Safety-yellow stairs rising from South (z=33.8, y=0) to North (z=25.0, y=7.4) along East wall
// Leaves a generous 4.0 ft clear landing north of Bravo Spawn wall (z=37.8) for easy approach!
export const LOOKOUT_STAIRS = {
  xMin: 65.8,
  xMax: 69.6,
  zStart: 33.8, // ground bottom (y = 0)
  zEnd: 25.0, // connects cleanly to platform top (y = 7.4)
  topHeightFt: 7.4,
};

export interface ZoneDef {
  id: string;
  name: string;
  sublabel: string;
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
  accent: string;
  minYFt?: number;
}

export const ZONES: ZoneDef[] = [
  {
    id: 'lookout',
    name: 'Elevated Lookout Platform',
    sublabel: 'Referee / Sniper Overlook',
    xMin: 63.8,
    xMax: 70,
    zMin: 12,
    zMax: 30,
    accent: '#f5b800',
    minYFt: 4.5,
  },
  {
    id: 'armory',
    name: 'Armory & Gear Checkout',
    sublabel: 'Equipment Issue Room',
    xMin: 0,
    xMax: 15,
    zMin: 0,
    zMax: 18,
    accent: '#7aa06a',
  },
  {
    id: 'briefing',
    name: 'Mission Briefing Zone',
    sublabel: 'Tactical Planning Suite',
    xMin: 15,
    xMax: 30,
    zMin: 0,
    zMax: 18,
    accent: '#4da3ff',
  },
  {
    id: 'airlock',
    name: 'Safety Airlock Chamber',
    sublabel: 'Eye & Ear Protection Required',
    xMin: 21,
    xMax: 30,
    zMin: 18,
    zMax: 29,
    accent: '#ef4444',
  },
  {
    id: 'lounge',
    name: 'Fuel & Coffee Lounge',
    sublabel: 'CCTV Spectator Wall',
    xMin: 0,
    xMax: 17,
    zMin: 18,
    zMax: 35,
    accent: '#d49a6a',
  },
  {
    id: 'lobby',
    name: 'Tactical CQB Main Entrance',
    sublabel: 'Player Check-In & Lobby',
    xMin: 0,
    xMax: 30,
    zMin: 18,
    zMax: 50,
    accent: '#94a3b8',
  },
  {
    id: 'alpha',
    name: 'Alpha Team Spawn',
    sublabel: 'NW Staging Bay',
    xMin: 30,
    xMax: 39.5,
    zMin: 0,
    zMax: 13.5,
    accent: '#38bdf8',
  },
  {
    id: 'bravo',
    name: 'Bravo Team Spawn',
    sublabel: 'SE Staging Bay',
    xMin: 59.5,
    xMax: 70,
    zMin: 37.5,
    zMax: 50,
    accent: '#f97316',
  },
  {
    id: 'objective',
    name: 'Central Objective',
    sublabel: 'Capture Point Console',
    xMin: 44.5,
    xMax: 55.5,
    zMin: 19.5,
    zMax: 30.5,
    accent: '#22d3ee',
  },
  {
    id: 'arena',
    name: 'Tactical CQB Maze Arena',
    sublabel: '2,500 sq ft High-Density Labyrinth',
    xMin: 30,
    xMax: 70,
    zMin: 0,
    zMax: 50,
    accent: '#f59e0b',
  },
  {
    id: 'gym_reception',
    name: 'Gym Reception & Check-In',
    sublabel: 'Boutique Gym Zone',
    xMin: 19,
    xMax: 30,
    zMin: 50,
    zMax: 59,
    accent: '#10b981',
  },
  {
    id: 'gym',
    name: 'Boutique Gym Zone',
    sublabel: '1,050 sq ft Strength & Conditioning',
    xMin: 0,
    xMax: 30,
    zMin: 50,
    zMax: 85,
    accent: '#22c55e',
  },
];

export function detectZone(xm: number, ym: number, zm: number): ZoneDef {
  const xf = xm / FT;
  const yf = ym / FT;
  const zf = zm / FT;
  for (const z of ZONES) {
    if (z.minYFt !== undefined && yf < z.minYFt) continue;
    if (xf >= z.xMin && xf <= z.xMax && zf >= z.zMin && zf <= z.zMax) {
      return z;
    }
  }
  return ZONES[ZONES.length - 1];
}
