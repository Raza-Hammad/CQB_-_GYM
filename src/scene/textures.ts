import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function makeTex(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  if (isColor) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Deterministic pseudo-random helper for repeatable procedural textures
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface TextureLibrary {
  gymRubber: THREE.CanvasTexture;
  gymRubberRough: THREE.CanvasTexture;
  lobbyConcrete: THREE.CanvasTexture;
  lobbyConcreteRough: THREE.CanvasTexture;
  arenaFloor: THREE.CanvasTexture;
  arenaFloorRough: THREE.CanvasTexture;
  arenaWall: THREE.CanvasTexture;
  arenaWallBump: THREE.CanvasTexture;
  lightWall: THREE.CanvasTexture;
  acousticCeiling: THREE.CanvasTexture;
  corrugatedDeck: THREE.CanvasTexture;
  containerMetal: THREE.CanvasTexture;
  containerBump: THREE.CanvasTexture;
  turf: THREE.CanvasTexture;
  wood: THREE.CanvasTexture;
  woodDark: THREE.CanvasTexture;
  steelGrate: THREE.CanvasTexture;
  tacticalMap: THREE.CanvasTexture;
  cctvCanvas: HTMLCanvasElement;
  cctvCtx: CanvasRenderingContext2D;
  cctvTexture: THREE.CanvasTexture;
  updateCCTV: (time: number) => void;
  makeSignTexture: (
    title: string,
    opts?: {
      subtitle?: string;
      bg?: string;
      fg?: string;
      accent?: string;
      border?: string;
      w?: number;
      h?: number;
      fontSize?: number;
    }
  ) => THREE.CanvasTexture;
  makeSafetyPlacard: (header: string, lines: string[], color?: string) => THREE.CanvasTexture;
  makeWhiteboardTexture: (title: string, mode: 'briefing' | 'armory') => THREE.CanvasTexture;
  makeFramedArt: (variant: number) => THREE.CanvasTexture;
}

export function createTextureLibrary(): TextureLibrary {
  const rand = mulberry32(4207);

  // 1. Dark charcoal speckled rubber gym flooring
  const [grC, grCtx] = makeCanvas(512, 512);
  grCtx.fillStyle = '#2d3035';
  grCtx.fillRect(0, 0, 512, 512);
  // Subtle tile grid
  grCtx.strokeStyle = 'rgba(0,0,0,0.28)';
  grCtx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 128) {
    grCtx.beginPath();
    grCtx.moveTo(i, 0);
    grCtx.lineTo(i, 512);
    grCtx.stroke();
    grCtx.beginPath();
    grCtx.moveTo(0, i);
    grCtx.lineTo(512, i);
    grCtx.stroke();
  }
  for (let i = 0; i < 6500; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const s = 1 + rand() * 1.8;
    const pick = rand();
    grCtx.fillStyle =
      pick > 0.85
        ? 'rgba(180,188,198,0.45)'
        : pick > 0.65
        ? 'rgba(110,118,128,0.4)'
        : 'rgba(20,22,25,0.5)';
    grCtx.fillRect(x, y, s, s);
  }
  const gymRubber = makeTex(grC, 6, 7, true);
  const gymRubberRough = makeTex(grC, 6, 7, false);

  // 2. Smooth light-gray polished concrete (Lobby & Support)
  const [lcC, lcCtx] = makeCanvas(512, 512);
  lcCtx.fillStyle = '#b9bcc0';
  lcCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 10 + rand() * 34;
    const g = Math.floor(170 + (rand() - 0.5) * 28);
    lcCtx.fillStyle = `rgba(${g},${g + 2},${g + 4},0.08)`;
    lcCtx.beginPath();
    lcCtx.arc(x, y, r, 0, Math.PI * 2);
    lcCtx.fill();
  }
  lcCtx.strokeStyle = 'rgba(120,124,130,0.28)';
  lcCtx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 256) {
    lcCtx.beginPath();
    lcCtx.moveTo(i, 0);
    lcCtx.lineTo(i, 512);
    lcCtx.stroke();
    lcCtx.beginPath();
    lcCtx.moveTo(0, i);
    lcCtx.lineTo(512, i);
    lcCtx.stroke();
  }
  const lobbyConcrete = makeTex(lcC, 4, 6, true);
  const [lcrC, lcrCtx] = makeCanvas(256, 256);
  lcrCtx.fillStyle = '#5c5c5c';
  lcrCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 350; i++) {
    const v = Math.floor(75 + rand() * 50);
    lcrCtx.fillStyle = `rgba(${v},${v},${v},0.16)`;
    lcrCtx.fillRect(rand() * 256, rand() * 256, 22, 22);
  }
  const lobbyConcreteRough = makeTex(lcrC, 4, 6, false);

  // 3. Weathered dark concrete arena floor with faded yellow lane markings
  const [afC, afCtx] = makeCanvas(1024, 1024);
  afCtx.fillStyle = '#55595e';
  afCtx.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1600; i++) {
    const x = rand() * 1024;
    const y = rand() * 1024;
    const r = 12 + rand() * 48;
    const shade = Math.floor(70 + (rand() - 0.5) * 44);
    afCtx.fillStyle = `rgba(${shade},${shade + 2},${shade + 4},0.14)`;
    afCtx.beginPath();
    afCtx.arc(x, y, r, 0, Math.PI * 2);
    afCtx.fill();
  }
  // Scuff / dust streaks
  for (let i = 0; i < 900; i++) {
    const x = rand() * 1024;
    const y = rand() * 1024;
    afCtx.fillStyle = rand() > 0.5 ? 'rgba(30,32,35,0.2)' : 'rgba(130,132,126,0.12)';
    afCtx.fillRect(x, y, 2 + rand() * 14, 1 + rand() * 3);
  }
  // Expansion joints
  afCtx.strokeStyle = 'rgba(35,38,40,0.45)';
  afCtx.lineWidth = 3;
  for (let i = 0; i <= 1024; i += 256) {
    afCtx.beginPath();
    afCtx.moveTo(i, 0);
    afCtx.lineTo(i, 1024);
    afCtx.stroke();
    afCtx.beginPath();
    afCtx.moveTo(0, i);
    afCtx.lineTo(1024, i);
    afCtx.stroke();
  }
  // Faded yellow painted tactical lane markings
  afCtx.strokeStyle = 'rgba(218,176,42,0.52)';
  afCtx.lineWidth = 10;
  afCtx.setLineDash([44, 24]);
  afCtx.strokeRect(86, 86, 852, 852);
  afCtx.beginPath();
  afCtx.moveTo(0, 512);
  afCtx.lineTo(1024, 512);
  afCtx.stroke();
  afCtx.setLineDash([]);
  // Distress the yellow paint slightly
  for (let i = 0; i < 1200; i++) {
    afCtx.fillStyle = 'rgba(85,89,94,0.35)';
    afCtx.fillRect(rand() * 1024, rand() * 1024, 6 + rand() * 10, 4 + rand() * 8);
  }
  const arenaFloor = makeTex(afC, 2, 2.5, true);
  const arenaFloorRough = makeTex(afC, 2, 2.5, false);

  // 4. Charcoal / weathered concrete labyrinth wall texture
  const [awC, awCtx] = makeCanvas(512, 512);
  awCtx.fillStyle = '#3b3f45';
  awCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const shade = Math.floor(54 + (rand() - 0.5) * 30);
    awCtx.fillStyle = `rgba(${shade},${shade + 2},${shade + 4},0.22)`;
    awCtx.fillRect(rand() * 512, rand() * 512, 8 + rand() * 38, 8 + rand() * 38);
  }
  // Subtle concrete panel seams
  awCtx.strokeStyle = 'rgba(20,22,26,0.45)';
  awCtx.lineWidth = 3;
  for (let i = 0; i <= 512; i += 128) {
    awCtx.beginPath();
    awCtx.moveTo(i, 0);
    awCtx.lineTo(i, 512);
    awCtx.stroke();
  }
  // Formwork tie holes
  awCtx.fillStyle = 'rgba(18,20,22,0.55)';
  for (let x = 64; x < 512; x += 128) {
    for (let y = 96; y < 512; y += 160) {
      awCtx.beginPath();
      awCtx.arc(x, y, 4, 0, Math.PI * 2);
      awCtx.fill();
    }
  }
  const arenaWall = makeTex(awC, 2, 1, true);
  const arenaWallBump = makeTex(awC, 2, 1, false);

  // 5. Light concrete / off-white plaster walls (Gym & Lobby)
  const [lwC, lwCtx] = makeCanvas(512, 512);
  lwCtx.fillStyle = '#d4d6d8';
  lwCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 500; i++) {
    const v = Math.floor(204 + (rand() - 0.5) * 20);
    lwCtx.fillStyle = `rgba(${v},${v},${v + 2},0.16)`;
    lwCtx.fillRect(rand() * 512, rand() * 512, 18 + rand() * 32, 18 + rand() * 32);
  }
  const lightWall = makeTex(lwC, 2, 1, true);

  // 6. Acoustic ceiling grid (Gym & Lobby)
  const [acC, acCtx] = makeCanvas(512, 512);
  acCtx.fillStyle = '#d7dadf';
  acCtx.fillRect(0, 0, 512, 512);
  acCtx.strokeStyle = 'rgba(120,126,134,0.38)';
  acCtx.lineWidth = 4;
  for (let i = 0; i <= 512; i += 128) {
    acCtx.beginPath();
    acCtx.moveTo(i, 0);
    acCtx.lineTo(i, 512);
    acCtx.stroke();
    acCtx.beginPath();
    acCtx.moveTo(0, i);
    acCtx.lineTo(512, i);
    acCtx.stroke();
  }
  for (let i = 0; i < 1200; i++) {
    acCtx.fillStyle = 'rgba(140,145,152,0.14)';
    acCtx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }
  const acousticCeiling = makeTex(acC, 5, 7, true);

  // 7. Corrugated dark metal decking (Arena roof)
  const [cdC, cdCtx] = makeCanvas(256, 256);
  for (let x = 0; x < 256; x++) {
    const wave = Math.sin((x / 256) * Math.PI * 16) * 0.5 + 0.5;
    const v = Math.floor(34 + wave * 24);
    cdCtx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    cdCtx.fillRect(x, 0, 1, 256);
  }
  const corrugatedDeck = makeTex(cdC, 8, 6, true);

  // 8. Corrugated shipping container siding (weathered olive/rust steel)
  const [cmC, cmCtx] = makeCanvas(512, 256);
  for (let x = 0; x < 512; x++) {
    const wave = Math.sin((x / 512) * Math.PI * 36) * 0.5 + 0.5;
    const v = Math.floor(88 + wave * 42);
    cmCtx.fillStyle = `rgb(${v},${v + 2},${v - 4})`;
    cmCtx.fillRect(x, 0, 1, 256);
  }
  // Subtle rust streaks near bottom
  for (let i = 0; i < 200; i++) {
    cmCtx.fillStyle = 'rgba(110,64,34,0.18)';
    cmCtx.fillRect(rand() * 512, 160 + rand() * 96, 2 + rand() * 5, 20 + rand() * 60);
  }
  const containerMetal = makeTex(cmC, 1, 1, true);
  const containerBump = makeTex(cmC, 1, 1, false);

  // 9. Functional green artificial turf sled track with white yardage hash marks
  const [tC, tCtx] = makeCanvas(512, 1024);
  tCtx.fillStyle = '#3b7d31';
  tCtx.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 16000; i++) {
    const x = rand() * 512;
    const y = rand() * 1024;
    const pick = rand();
    tCtx.fillStyle =
      pick > 0.66
        ? 'rgba(84,158,64,0.55)'
        : pick > 0.33
        ? 'rgba(42,96,35,0.55)'
        : 'rgba(112,174,80,0.4)';
    tCtx.fillRect(x, y, 2, 4);
  }
  // White side lines
  tCtx.fillStyle = '#eef2ee';
  tCtx.fillRect(22, 16, 12, 992);
  tCtx.fillRect(478, 16, 12, 992);
  // Hash marks along both edges + yard lines
  for (let y = 40; y <= 984; y += 36) {
    const isMajor = ((y - 40) / 36) % 3 === 0;
    const len = isMajor ? 56 : 26;
    const h = isMajor ? 7 : 4;
    tCtx.fillRect(34, y, len, h);
    tCtx.fillRect(478 - len, y, len, h);
    if (isMajor && y > 60 && y < 960) {
      tCtx.fillStyle = 'rgba(238,242,238,0.28)';
      tCtx.fillRect(34, y, 444, 4);
      tCtx.fillStyle = '#eef2ee';
    }
  }
  const turf = makeTex(tC, 1, 1, true);

  // 10. Warm wood grain
  const [wC, wCtx] = makeCanvas(512, 512);
  wCtx.fillStyle = '#b4885a';
  wCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const wave = Math.sin(y * 0.09) * 10 + Math.sin(y * 0.35) * 4;
    const r = Math.floor(172 + wave);
    const g = Math.floor(128 + wave * 0.8);
    const b = Math.floor(84 + wave * 0.6);
    wCtx.fillStyle = `rgba(${r},${g},${b},0.65)`;
    wCtx.fillRect(0, y, 512, 1);
  }
  for (let i = 0; i < 6; i++) {
    wCtx.fillStyle = 'rgba(60,36,18,0.22)';
    wCtx.fillRect(0, i * 86, 512, 2);
  }
  const wood = makeTex(wC, 2, 1, true);

  const [wdC, wdCtx] = makeCanvas(512, 512);
  wdCtx.fillStyle = '#5c412d';
  wdCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const wave = Math.sin(y * 0.11) * 8 + Math.cos(y * 0.27) * 4;
    wdCtx.fillStyle = `rgba(${90 + wave},${64 + wave * 0.7},${44 + wave * 0.5},0.7)`;
    wdCtx.fillRect(0, y, 512, 1);
  }
  const woodDark = makeTex(wdC, 2, 1, true);

  // 11. Steel grate texture for Elevated Lookout catwalk
  const [sgC, sgCtx] = makeCanvas(128, 128);
  sgCtx.fillStyle = '#3c4248';
  sgCtx.fillRect(0, 0, 128, 128);
  sgCtx.fillStyle = '#1b1e22';
  for (let x = 4; x < 128; x += 16) {
    for (let y = 4; y < 128; y += 16) {
      sgCtx.fillRect(x, y, 10, 10);
    }
  }
  sgCtx.strokeStyle = '#68717a';
  sgCtx.lineWidth = 1;
  for (let i = 0; i < 128; i += 16) {
    sgCtx.beginPath();
    sgCtx.moveTo(i, 0);
    sgCtx.lineTo(i, 128);
    sgCtx.stroke();
  }
  const steelGrate = makeTex(sgC, 3, 6, true);

  // 12. Illuminated dark-blue tactical map presentation screen (Mission Briefing)
  const [tmC, tmCtx] = makeCanvas(1024, 576);
  tmCtx.fillStyle = '#071a30';
  tmCtx.fillRect(0, 0, 1024, 576);
  // Blueprint grid
  tmCtx.strokeStyle = 'rgba(70,158,240,0.16)';
  tmCtx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 32) {
    tmCtx.beginPath();
    tmCtx.moveTo(x, 0);
    tmCtx.lineTo(x, 576);
    tmCtx.stroke();
  }
  for (let y = 0; y <= 576; y += 32) {
    tmCtx.beginPath();
    tmCtx.moveTo(0, y);
    tmCtx.lineTo(1024, y);
    tmCtx.stroke();
  }
  // Header bar
  tmCtx.fillStyle = 'rgba(18,76,138,0.55)';
  tmCtx.fillRect(36, 28, 952, 54);
  tmCtx.strokeStyle = '#38bdf8';
  tmCtx.lineWidth = 2;
  tmCtx.strokeRect(36, 28, 952, 54);
  tmCtx.fillStyle = '#e0f2fe';
  tmCtx.font = 'bold 26px Inter, sans-serif';
  tmCtx.fillText('SECTOR 04 — TACTICAL CQB ARENA BRIEFING MAP', 58, 64);
  // Mini arena map diagram
  tmCtx.strokeStyle = '#7dd3fc';
  tmCtx.lineWidth = 4;
  tmCtx.strokeRect(110, 120, 620, 390);
  // Internal walls
  tmCtx.lineWidth = 3;
  tmCtx.beginPath();
  tmCtx.moveTo(260, 120);
  tmCtx.lineTo(260, 260);
  tmCtx.moveTo(260, 340);
  tmCtx.lineTo(260, 510);
  tmCtx.moveTo(570, 120);
  tmCtx.lineTo(570, 310);
  tmCtx.moveTo(350, 250);
  tmCtx.lineTo(490, 250);
  tmCtx.lineTo(490, 370);
  tmCtx.lineTo(350, 370);
  tmCtx.closePath();
  tmCtx.stroke();
  // Objective highlight
  tmCtx.fillStyle = 'rgba(34,211,238,0.32)';
  tmCtx.fillRect(350, 250, 140, 120);
  tmCtx.fillStyle = '#22d3ee';
  tmCtx.font = 'bold 18px JetBrains Mono, monospace';
  tmCtx.fillText('OBJ ALPHA', 372, 316);
  // Alpha / Bravo markers
  tmCtx.fillStyle = '#38bdf8';
  tmCtx.fillText('ALPHA SPAWN', 124, 156);
  tmCtx.fillStyle = '#fb923c';
  tmCtx.fillText('BRAVO SPAWN', 584, 488);
  // Right sidebar specs
  tmCtx.strokeStyle = 'rgba(56,189,248,0.4)';
  tmCtx.strokeRect(764, 120, 224, 390);
  tmCtx.fillStyle = '#93c5fd';
  tmCtx.font = 'bold 18px JetBrains Mono, monospace';
  tmCtx.fillText('MISSION DATA', 784, 158);
  tmCtx.fillStyle = '#dbeafe';
  tmCtx.font = '15px JetBrains Mono, monospace';
  [
    'AREA: 2,500 SQ FT',
    'CEIL: 17.5 FT TRUSS',
    'OBJ: CAPTURE CONSOLE',
    'TEAM A: NW BAY',
    'TEAM B: SE BAY',
    'SAFETY: EYE + EAR',
    'STATUS: ARENA LIVE',
  ].forEach((ln, i) => tmCtx.fillText(ln, 784, 198 + i * 38));
  const tacticalMap = makeTex(tmC, 1, 1, true);
  tacticalMap.wrapS = THREE.ClampToEdgeWrapping;
  tacticalMap.wrapT = THREE.ClampToEdgeWrapping;

  // 13. Animated 2x2 CCTV Spectator Wall feed
  const [cctvCanvas, cctvCtx] = makeCanvas(512, 320);
  const cctvTexture = new THREE.CanvasTexture(cctvCanvas);
  cctvTexture.colorSpace = THREE.SRGBColorSpace;
  const camLabels = [
    'CAM 01 · ALPHA CORRIDOR',
    'CAM 02 · CENTRAL OBJECTIVE',
    'CAM 03 · SHIPPING COVER',
    'CAM 04 · LOOKOUT CATWALK',
  ];

  const updateCCTV = (time: number) => {
    cctvCtx.fillStyle = '#070b10';
    cctvCtx.fillRect(0, 0, 512, 320);

    for (let i = 0; i < 4; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x0 = col * 256 + 4;
      const y0 = row * 160 + 4;
      const w = 248;
      const h = 152;

      // Dark infrared/night-vision arena gradient
      const grad = cctvCtx.createLinearGradient(x0, y0, x0, y0 + h);
      grad.addColorStop(0, '#0c151c');
      grad.addColorStop(0.6, '#13212a');
      grad.addColorStop(1, '#091015');
      cctvCtx.fillStyle = grad;
      cctvCtx.fillRect(x0, y0, w, h);

      // Perspective corridor silhouettes
      cctvCtx.strokeStyle = 'rgba(120,170,190,0.22)';
      cctvCtx.lineWidth = 2;
      cctvCtx.strokeRect(x0 + 38, y0 + 28, w - 76, h - 56);
      cctvCtx.beginPath();
      cctvCtx.moveTo(x0, y0);
      cctvCtx.lineTo(x0 + 38, y0 + 28);
      cctvCtx.moveTo(x0 + w, y0);
      cctvCtx.lineTo(x0 + w - 38, y0 + 28);
      cctvCtx.moveTo(x0, y0 + h);
      cctvCtx.lineTo(x0 + 38, y0 + h - 28);
      cctvCtx.moveTo(x0 + w, y0 + h);
      cctvCtx.lineTo(x0 + w - 38, y0 + h - 28);
      cctvCtx.stroke();

      // Glowing objective / amber sconce simulation per feed
      const pulse = 0.55 + Math.sin(time * 2.2 + i * 1.4) * 0.3;
      if (i === 1) {
        cctvCtx.fillStyle = `rgba(34,211,238,${0.4 + pulse * 0.35})`;
        cctvCtx.fillRect(x0 + 106, y0 + 68, 36, 22);
      } else {
        cctvCtx.fillStyle = `rgba(245,158,11,${0.32 + pulse * 0.2})`;
        cctvCtx.beginPath();
        cctvCtx.arc(x0 + 70 + i * 32, y0 + 46, 12, 0, Math.PI * 2);
        cctvCtx.fill();
      }

      // Scanline sweep
      const scanY = y0 + ((time * 38 + i * 47) % h);
      cctvCtx.fillStyle = 'rgba(180,235,255,0.09)';
      cctvCtx.fillRect(x0, scanY, w, 3);

      // Recording dot + label
      cctvCtx.fillStyle = Math.sin(time * 4 + i) > 0 ? '#ef4444' : '#7f1d1d';
      cctvCtx.beginPath();
      cctvCtx.arc(x0 + 14, y0 + 14, 4, 0, Math.PI * 2);
      cctvCtx.fill();

      cctvCtx.fillStyle = '#cde8f4';
      cctvCtx.font = 'bold 10px JetBrains Mono, monospace';
      cctvCtx.fillText(camLabels[i], x0 + 24, y0 + 18);

      // Outer bezel
      cctvCtx.strokeStyle = '#1f2937';
      cctvCtx.lineWidth = 3;
      cctvCtx.strokeRect(x0, y0, w, h);
    }

    cctvTexture.needsUpdate = true;
  };
  updateCCTV(0);

  // 14. Crisp high-resolution signboard generator
  const makeSignTexture = (
    title: string,
    opts?: {
      subtitle?: string;
      bg?: string;
      fg?: string;
      accent?: string;
      border?: string;
      w?: number;
      h?: number;
      fontSize?: number;
    }
  ): THREE.CanvasTexture => {
    const w = opts?.w ?? 1024;
    const h = opts?.h ?? 220;
    const bg = opts?.bg ?? '#11161d';
    const fg = opts?.fg ?? '#f8fafc';
    const accent = opts?.accent ?? '#f59e0b';
    const border = opts?.border ?? 'rgba(255,255,255,0.22)';

    const [c, ctx] = makeCanvas(w, h);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Accent left strip & bottom hairline
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 18, h);
    ctx.fillRect(0, h - 8, w, 8);

    ctx.strokeStyle = border;
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, w - 6, h - 6);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = opts?.fontSize ?? (title.length > 24 ? 54 : 68);
    ctx.fillStyle = fg;
    ctx.font = `800 ${fontSize}px Inter, system-ui, sans-serif`;
    ctx.fillText(title, w * 0.5 + 4, opts?.subtitle ? h * 0.42 : h * 0.5, w - 80);

    if (opts?.subtitle) {
      ctx.fillStyle = accent;
      ctx.font = `600 28px "JetBrains Mono", monospace`;
      ctx.fillText(opts.subtitle, w * 0.5 + 4, h * 0.74, w - 80);
    }

    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };

  // 15. Red-and-white safety warning placard
  const makeSafetyPlacard = (header: string, lines: string[], color = '#dc2626'): THREE.CanvasTexture => {
    const [c, ctx] = makeCanvas(512, 340);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 340);
    ctx.fillStyle = color;
    ctx.fillRect(14, 14, 484, 86);
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 504, 332);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '800 44px Inter, sans-serif';
    ctx.fillText(header, 256, 72);

    ctx.fillStyle = '#111827';
    ctx.font = '700 28px Inter, sans-serif';
    lines.forEach((ln, i) => ctx.fillText(ln, 256, 152 + i * 48, 450));

    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };

  // 16. Whiteboard texture
  const makeWhiteboardTexture = (title: string, mode: 'briefing' | 'armory'): THREE.CanvasTexture => {
    const [c, ctx] = makeCanvas(512, 340);
    ctx.fillStyle = '#f4f6f8';
    ctx.fillRect(0, 0, 512, 340);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 502, 330);

    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 26px Inter, sans-serif';
    ctx.fillText(title, 28, 48);

    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(28, 60);
    ctx.lineTo(310, 60);
    ctx.stroke();

    if (mode === 'briefing') {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(44, 88, 220, 175);
      ctx.strokeStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(154, 175, 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#16a34a';
      ctx.beginPath();
      ctx.moveTo(64, 110);
      ctx.lineTo(132, 160);
      ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.font = '18px Inter, sans-serif';
      ['1. Clear NW', '2. Hold Obj', '3. Watch East', '4. Radio Check'].forEach((s, i) =>
        ctx.fillText(s, 290, 120 + i * 42)
      );
    } else {
      ctx.fillStyle = '#334155';
      ctx.font = '18px JetBrains Mono, monospace';
      ['KIT CHECKLIST', '[x] Primary Replica', '[x] Tactical Vest', '[x] Full-Seal Mask', '[x] Gloves & Radio', '[x] Chrono Verified'].forEach(
        (s, i) => ctx.fillText(s, 36, 108 + i * 36)
      );
    }

    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  // 17. Framed architectural photography / graphic art for Lobby west wall
  const makeFramedArt = (variant: number): THREE.CanvasTexture => {
    const [c, ctx] = makeCanvas(320, 420);
    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(0, 0, 320, 420);
    ctx.fillStyle = variant === 0 ? '#111827' : '#1f2937';
    ctx.fillRect(28, 28, 264, 364);
    if (variant === 0) {
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 6;
      ctx.strokeRect(58, 76, 204, 240);
      ctx.fillStyle = '#374151';
      ctx.fillRect(88, 120, 144, 150);
    } else {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(160, 195, 78, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(60, 195);
      ctx.lineTo(260, 195);
      ctx.moveTo(160, 95);
      ctx.lineTo(160, 295);
      ctx.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  return {
    gymRubber,
    gymRubberRough,
    lobbyConcrete,
    lobbyConcreteRough,
    arenaFloor,
    arenaFloorRough,
    arenaWall,
    arenaWallBump,
    lightWall,
    acousticCeiling,
    corrugatedDeck,
    containerMetal,
    containerBump,
    turf,
    wood,
    woodDark,
    steelGrate,
    tacticalMap,
    cctvCanvas,
    cctvCtx,
    cctvTexture,
    updateCCTV,
    makeSignTexture,
    makeSafetyPlacard,
    makeWhiteboardTexture,
    makeFramedArt,
  };
}
