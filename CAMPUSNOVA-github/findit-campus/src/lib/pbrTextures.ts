import * as THREE from 'three';

interface PBRTextureSet {
  asphaltMap: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  paverMap: THREE.CanvasTexture;
  paverBump: THREE.CanvasTexture;
  terracottaMap: THREE.CanvasTexture;
  terracottaBump: THREE.CanvasTexture;
  stoneMap: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  grassMap: THREE.CanvasTexture;
  woodFloorMap: THREE.CanvasTexture;
  terrazzoMap: THREE.CanvasTexture;
}

let cachedSet: PBRTextureSet | null = null;

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates and caches procedural PBR color + bump textures for realistic
 * architectural materials (asphalt, pavers, terracotta stucco, stone, grass, wood, terrazzo).
 */
export function getCampusPBRTextures(): PBRTextureSet {
  if (cachedSet) return cachedSet;

  // 1. Asphalt Road (aggregate speckle + subtle weathering)
  const [asphC, asphCtx] = makeCanvas(512, 512);
  const [asphBC, asphBCtx] = makeCanvas(512, 512);
  asphCtx.fillStyle = '#242933';
  asphCtx.fillRect(0, 0, 512, 512);
  asphBCtx.fillStyle = '#808080';
  asphBCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 24 + Math.floor(Math.random() * 34);
    asphCtx.fillStyle = `rgb(${v},${v + 3},${v + 8})`;
    asphCtx.fillRect(x, y, 2, 2);
    const bv = 95 + Math.floor(Math.random() * 75);
    asphBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    asphBCtx.fillRect(x, y, 2, 2);
  }
  const asphaltMap = configureTexture(asphC, 4, 16, true);
  const asphaltBump = configureTexture(asphBC, 4, 16, false);

  // 2. Interlocking Concrete Pavers (courtyard & walkways)
  const [pavC, pavCtx] = makeCanvas(512, 512);
  const [pavBC, pavBCtx] = makeCanvas(512, 512);
  pavCtx.fillStyle = '#535c6b';
  pavCtx.fillRect(0, 0, 512, 512);
  pavBCtx.fillStyle = '#303030';
  pavBCtx.fillRect(0, 0, 512, 512);
  const rows = 8;
  const cols = 4;
  const pw = 512 / cols;
  const ph = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (pw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const tone = 96 + ((r * 7 + c * 13) % 24);
      pavCtx.fillStyle = `rgb(${tone},${tone + 6},${tone + 14})`;
      pavCtx.fillRect(c * pw + offset + 3, r * ph + 3, pw - 6, ph - 6);
      pavBCtx.fillStyle = '#d4d4d4';
      pavBCtx.fillRect(c * pw + offset + 3, r * ph + 3, pw - 6, ph - 6);
    }
  }
  const paverMap = configureTexture(pavC, 6, 6, true);
  const paverBump = configureTexture(pavBC, 6, 6, false);

  // 3. Terracotta Masonry Stucco (warm architectural facade)
  const [terC, terCtx] = makeCanvas(512, 512);
  const [terBC, terBCtx] = makeCanvas(512, 512);
  terCtx.fillStyle = '#b44434';
  terCtx.fillRect(0, 0, 512, 512);
  terBCtx.fillStyle = '#808080';
  terBCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 12000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const delta = Math.floor((Math.random() - 0.5) * 18);
    terCtx.fillStyle = `rgb(${180 + delta},${68 + Math.floor(delta * 0.5)},${52 + Math.floor(delta * 0.4)})`;
    terCtx.fillRect(x, y, 3, 2);
    const bv = 110 + Math.floor(Math.random() * 45);
    terBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    terBCtx.fillRect(x, y, 2, 2);
  }
  // Subtle horizontal architectural plaster expansion seams
  terCtx.fillStyle = 'rgba(70, 20, 14, 0.25)';
  terBCtx.fillStyle = '#404040';
  for (let y = 0; y < 512; y += 128) {
    terCtx.fillRect(0, y, 512, 2);
    terBCtx.fillRect(0, y, 512, 2);
  }
  const terracottaMap = configureTexture(terC, 3, 2, true);
  const terracottaBump = configureTexture(terBC, 3, 2, false);

  // 4. Sandstone / Travertine Dressed Blocks (College Gate & Compound Walls)
  const [stC, stCtx] = makeCanvas(512, 512);
  const [stBC, stBCtx] = makeCanvas(512, 512);
  stCtx.fillStyle = '#cabda8';
  stCtx.fillRect(0, 0, 512, 512);
  stBCtx.fillStyle = '#505050';
  stBCtx.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 8; r++) {
    const offset = (r % 2) * 64;
    for (let c = -1; c < 5; c++) {
      const v = 192 + ((r * 11 + c * 17) % 18);
      stCtx.fillStyle = `rgb(${v + 12},${v + 2},${v - 14})`;
      stCtx.fillRect(c * 128 + offset + 2, r * 64 + 2, 124, 60);
      stBCtx.fillStyle = '#d0d0d0';
      stBCtx.fillRect(c * 128 + offset + 2, r * 64 + 2, 124, 60);
    }
  }
  const stoneMap = configureTexture(stC, 2, 2, true);
  const stoneBump = configureTexture(stBC, 2, 2, false);

  // 5. Lush Campus Grass Lawn Texture
  const [grC, grCtx] = makeCanvas(512, 512);
  grCtx.fillStyle = '#2b5e33';
  grCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 18000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const g = 76 + Math.floor(Math.random() * 44);
    grCtx.fillStyle = `rgb(${Math.floor(g * 0.45)},${g},${Math.floor(g * 0.52)})`;
    grCtx.fillRect(x, y, 2, 4);
  }
  const grassMap = configureTexture(grC, 14, 14, true);

  // 6. Warm Oak Wood Floor (Library Interior)
  const [wdC, wdCtx] = makeCanvas(512, 512);
  wdCtx.fillStyle = '#5e3c23';
  wdCtx.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 16; r++) {
    const shade = 80 + ((r * 13) % 24);
    wdCtx.fillStyle = `rgb(${shade + 18},${Math.floor(shade * 0.68)},${Math.floor(shade * 0.4)})`;
    wdCtx.fillRect(0, r * 32 + 1, 512, 30);
  }
  const woodFloorMap = configureTexture(wdC, 4, 4, true);

  // 7. Polished Terrazzo Tile (Department Classrooms)
  const [tzC, tzCtx] = makeCanvas(512, 512);
  tzCtx.fillStyle = '#cfd8e3';
  tzCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const c = ['#94a3b8', '#64748b', '#e2e8f0', '#475569'][i % 4];
    tzCtx.fillStyle = c;
    tzCtx.fillRect(x, y, 3, 3);
  }
  tzCtx.strokeStyle = 'rgba(100,116,139,0.35)';
  tzCtx.lineWidth = 2;
  for (let g = 0; g < 512; g += 128) {
    tzCtx.beginPath();
    tzCtx.moveTo(g, 0);
    tzCtx.lineTo(g, 512);
    tzCtx.moveTo(0, g);
    tzCtx.lineTo(512, g);
    tzCtx.stroke();
  }
  const terrazzoMap = configureTexture(tzC, 4, 4, true);

  cachedSet = {
    asphaltMap,
    asphaltBump,
    paverMap,
    paverBump,
    terracottaMap,
    terracottaBump,
    stoneMap,
    stoneBump,
    grassMap,
    woodFloorMap,
    terrazzoMap,
  };
  return cachedSet;
}
