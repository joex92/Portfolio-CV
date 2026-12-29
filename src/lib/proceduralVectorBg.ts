export type SharpProceduralPattern =
  | 'noise-pcb'
  | 'noise-contour-sharp'
  | 'noise-shards'
  | 'noise-maze'
  | 'noise-glitch';

export interface SharpProceduralInput {
  pattern: SharpProceduralPattern;
  width: number;
  height: number;
  /** Vertical world pixel offset for seamless multi-band tall pages & continuous multi-page PDFs. */
  yOffset?: number;
  /** Reference viewport height used to anchor World Point `posY%` consistently across vertical bands. */
  anchorHeight?: number;
  scale: number;
  stroke: number;
  intensity: number;
  posX: number;
  posY: number;
  seed: number;
  colorHex: string;
  bgHex: string;
}

export interface SharpVectorScene {
  width: number;
  height: number;
  primaryPath: string;
  secondaryPath: string;
  accentFills: Array<{ points: string; opacity: number }>;
  pads: Array<{ cx: number; cy: number; r: number }>;
  rects: Array<{ x: number; y: number; w: number; h: number; filled?: boolean; opacity?: number }>;
  primaryOpacity: number;
  secondaryOpacity: number;
  strokeWidth: number;
  colorHex: string;
  bgHex: string;
}

/** Deterministic fast 2D integer hash returning a uniform pseudo-random float in `[0, 1)`. */
function hash2D(gx: number, gy: number, seed: number): number {
  let h = Math.imul(gx | 0, 374761393) ^ Math.imul(gy | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Smooth quintic fade curve `6t^5 - 15t^4 + 10t^3` for continuous 2D value noise interpolation. */
function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/** Evaluates smooth continuous 2D value noise in `[0, 1]` at arbitrary infinite world coordinates `(x, y)`. */
function valueNoise2D(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = fade(x - xi);
  const yf = fade(y - yi);

  const n00 = hash2D(xi, yi, seed);
  const n10 = hash2D(xi + 1, yi, seed);
  const n01 = hash2D(xi, yi + 1, seed);
  const n11 = hash2D(xi + 1, yi + 1, seed);

  const nx0 = n00 + (n10 - n00) * xf;
  const nx1 = n01 + (n11 - n01) * xf;
  return nx0 + (nx1 - nx0) * yf;
}

/** Evaluates 2-octave fractal Brownian motion (`fBm`) value noise in `[0, 1]` for organic non-repeating fields. */
function fbm2D(x: number, y: number, seed: number): number {
  const o1 = valueNoise2D(x, y, seed);
  const o2 = valueNoise2D(x * 2.03 + 11.7, y * 2.03 - 7.3, seed + 137);
  return o1 * 0.68 + o2 * 0.32;
}

/** Formats a floating-point SVG coordinate to 1 decimal place to keep generated path strings compact. */
function f1(n: number): string {
  return (Math.round(n * 10) / 10).toString();
}

/** Computes a safe screen cell size bounded to a fast cell budget so extreme zoom-out (5%) stays 60fps. */
function computeBoundedCellSize(basePx: number, scale: number, width: number, height: number, maxCells: number): number {
  const desired = basePx * scale;
  const minCell = Math.max(12, Math.sqrt((width * height) / maxCells));
  return Math.max(minCell, Math.min(540, desired));
}

/**
 * Generates non-repeating sharp octilinear PCB traces (0°/45°/90° buses, differential pairs, via pads,
 * and micro-IC footprints) whose routing direction and density are modulated by continuous 2D value noise.
 */
function buildProceduralPcbScene(input: SharpProceduralInput): SharpVectorScene {
  const { width, height, scale, stroke, intensity, posX, posY, seed, colorHex, bgHex } = input;
  const yOffset = input.yOffset ?? 0;
  const refH = input.anchorHeight ?? height;
  const cell = computeBoundedCellSize(46, scale, width, refH, 1700);
  const wx = (width * posX) / 100;
  const wy = (refH * posY) / 100 - yOffset;

  const minGx = Math.floor(-wx / cell) - 1;
  const maxGx = Math.ceil((width - wx) / cell) + 1;
  const minGy = Math.floor(-wy / cell) - 1;
  const maxGy = Math.ceil((height - wy) / cell) + 1;

  const primary: string[] = [];
  const secondary: string[] = [];
  const pads: Array<{ cx: number; cy: number; r: number }> = [];
  const rects: Array<{ x: number; y: number; w: number; h: number; filled?: boolean; opacity?: number }> = [];
  const padRadius = Math.max(2, Math.min(6, cell * 0.065 + stroke * 0.55));
  const busOffset = Math.max(4, cell * 0.14);

  for (let gy = minGy; gy <= maxGy; gy += 1) {
    for (let gx = minGx; gx <= maxGx; gx += 1) {
      const density = fbm2D(gx * 0.24, gy * 0.24, seed);
      // Leave calm open board zones where noise is low, just like real electronic PCBs
      if (density < 0.27) continue;

      const x0 = wx + gx * cell;
      const y0 = wy + gy * cell;
      const xm = x0 + cell * 0.5;
      const ym = y0 + cell * 0.5;
      const x1 = x0 + cell;
      const y1 = y0 + cell;
      const q = cell * 0.25;

      const r1 = hash2D(gx, gy, seed + 17);
      const r2 = hash2D(gx, gy, seed + 53);
      const r3 = hash2D(gx, gy, seed + 97);

      // Edge ports stay deterministic per shared edge so adjacent cells connect seamlessly!
      const connRight = fbm2D((gx + 0.5) * 0.28, gy * 0.28, seed + 11) > 0.44;
      const connBottom = fbm2D(gx * 0.28, (gy + 0.5) * 0.28, seed + 23) > 0.44;
      const connLeft = fbm2D((gx - 0.5) * 0.28, gy * 0.28, seed + 11) > 0.44;
      const connTop = fbm2D(gx * 0.28, (gy - 0.5) * 0.28, seed + 23) > 0.44;

      // Occasional micro-IC chip package on quiet intersections
      if (r1 > 0.91 && density > 0.48 && cell >= 28) {
        const iw = cell * 0.46;
        const ih = cell * 0.36;
        const ix = xm - iw / 2;
        const iy = ym - ih / 2;
        rects.push({ x: ix, y: iy, w: iw, h: ih, filled: false });
        // Pin stubs extending from left/right of IC
        const pinY1 = ym - ih * 0.24;
        const pinY2 = ym + ih * 0.24;
        secondary.push(
          `M${f1(ix - q * 0.45)} ${f1(pinY1)}H${f1(ix)}M${f1(ix - q * 0.45)} ${f1(pinY2)}H${f1(ix)}` +
            `M${f1(ix + iw)} ${f1(pinY1)}H${f1(ix + iw + q * 0.45)}M${f1(ix + iw)} ${f1(pinY2)}H${f1(ix + iw + q * 0.45)}`
        );
        if (connLeft) primary.push(`M${f1(x0)} ${f1(ym)}H${f1(ix)}`);
        if (connRight) primary.push(`M${f1(ix + iw)} ${f1(ym)}H${f1(x1)}`);
        if (connTop) primary.push(`M${f1(xm)} ${f1(y0)}V${f1(iy)}`);
        if (connBottom) primary.push(`M${f1(xm)} ${f1(iy + ih)}V${f1(y1)}`);
        continue;
      }

      // Octilinear 45-degree chamfered routing between connected ports
      if (connLeft && connRight) {
        if (r2 < 0.45) {
          // Clean horizontal bus with optional parallel differential pair
          primary.push(`M${f1(x0)} ${f1(ym)}H${f1(x1)}`);
          if (density > 0.62 && r3 > 0.45) {
            secondary.push(`M${f1(x0)} ${f1(ym + busOffset)}H${f1(x1)}`);
          }
        } else {
          // 45° dogleg jog preserving exact horizontal entry/exit at ym
          const dir = r2 < 0.72 ? -1 : 1;
          const dy = dir * q;
          primary.push(
            `M${f1(x0)} ${f1(ym)}H${f1(x0 + q * 0.8)}L${f1(x0 + q * 1.6)} ${f1(ym + dy)}H${f1(x1 - q * 1.6)}L${f1(x1 - q * 0.8)} ${f1(ym)}H${f1(x1)}`
          );
          if (density > 0.66) {
            const by = ym + dir * busOffset * 0.6;
            secondary.push(
              `M${f1(x0 + q * 0.8)} ${f1(by)}L${f1(x0 + q * 1.6)} ${f1(by + dy)}H${f1(x1 - q * 1.6)}`
            );
          }
        }
      } else {
        if (connLeft) {
          const endX = r2 < 0.5 ? xm : x0 + q * 1.4;
          primary.push(`M${f1(x0)} ${f1(ym)}H${f1(endX)}`);
          if (!connTop && !connBottom) pads.push({ cx: endX, cy: ym, r: padRadius });
        }
        if (connRight) {
          const startX = r2 < 0.5 ? xm : x1 - q * 1.4;
          primary.push(`M${f1(startX)} ${f1(ym)}H${f1(x1)}`);
          if (!connTop && !connBottom) pads.push({ cx: startX, cy: ym, r: padRadius });
        }
      }

      if (connTop && connBottom) {
        if (r3 < 0.55) {
          primary.push(`M${f1(xm)} ${f1(y0)}V${f1(y1)}`);
          if (density > 0.64 && r2 > 0.5) {
            secondary.push(`M${f1(xm + busOffset)} ${f1(y0)}V${f1(y1)}`);
          }
        } else {
          const dir = r3 < 0.78 ? 1 : -1;
          const dx = dir * q;
          primary.push(
            `M${f1(xm)} ${f1(y0)}V${f1(y0 + q * 0.8)}L${f1(xm + dx)} ${f1(y0 + q * 1.6)}V${f1(y1 - q * 1.6)}L${f1(xm)} ${f1(y1 - q * 0.8)}V${f1(y1)}`
          );
        }
      } else {
        if (connTop) {
          if (connLeft && !connRight) {
            // Crisp 45° chamfered corner from Top to Left
            primary.push(`M${f1(xm)} ${f1(y0)}V${f1(ym - q * 0.6)}L${f1(xm - q * 0.6)} ${f1(ym)}`);
          } else if (connRight && !connLeft) {
            primary.push(`M${f1(xm)} ${f1(y0)}V${f1(ym - q * 0.6)}L${f1(xm + q * 0.6)} ${f1(ym)}`);
          } else {
            primary.push(`M${f1(xm)} ${f1(y0)}V${f1(ym)}`);
            if (!connLeft && !connRight) pads.push({ cx: xm, cy: ym, r: padRadius });
          }
        }
        if (connBottom) {
          if (connLeft && !connRight) {
            primary.push(`M${f1(xm)} ${f1(y1)}V${f1(ym + q * 0.6)}L${f1(xm - q * 0.6)} ${f1(ym)}`);
          } else if (connRight && !connLeft) {
            primary.push(`M${f1(xm)} ${f1(y1)}V${f1(ym + q * 0.6)}L${f1(xm + q * 0.6)} ${f1(ym)}`);
          } else {
            primary.push(`M${f1(xm)} ${f1(ym)}V${f1(y1)}`);
            if (!connLeft && !connRight) pads.push({ cx: xm, cy: ym, r: padRadius });
          }
        }
      }

      // Add a crisp copper via pad on select 3-way or 4-way junctions or diagonal stubs
      const degree = Number(connLeft) + Number(connRight) + Number(connTop) + Number(connBottom);
      if (degree >= 3 && r1 < 0.45) {
        pads.push({ cx: xm, cy: ym, r: padRadius });
      } else if (degree === 0 && r1 > 0.72) {
        // Standalone diagonal micro-trace with two via pads
        const dx = r2 > 0.5 ? q : -q;
        secondary.push(`M${f1(xm - dx)} ${f1(ym - q * 0.6)}L${f1(xm + dx)} ${f1(ym + q * 0.6)}`);
        pads.push({ cx: xm - dx, cy: ym - q * 0.6, r: padRadius * 0.85 });
        pads.push({ cx: xm + dx, cy: ym + q * 0.6, r: padRadius * 0.85 });
      }
    }
  }

  return {
    width,
    height,
    primaryPath: primary.join(''),
    secondaryPath: secondary.join(''),
    accentFills: [],
    pads,
    rects,
    primaryOpacity: Math.min(1, intensity * 1.45),
    secondaryOpacity: Math.min(0.85, intensity * 0.85),
    strokeWidth: stroke,
    colorHex,
    bgHex,
  };
}

/**
 * Generates sharp polygonal topographic elevation contours via exact 2D Marching Squares
 * evaluated over a continuous non-repeating 2D fBm noise field — crisp geometric terrain that never repeats.
 */
function buildSharpContourScene(input: SharpProceduralInput): SharpVectorScene {
  const { width, height, scale, stroke, intensity, posX, posY, seed, colorHex, bgHex } = input;
  const yOffset = input.yOffset ?? 0;
  const refH = input.anchorHeight ?? height;
  const cell = computeBoundedCellSize(34, scale, width, refH, 2100);
  const wx = (width * posX) / 100;
  const wy = (refH * posY) / 100 - yOffset;

  const minGx = Math.floor(-wx / cell) - 1;
  const maxGx = Math.ceil((width - wx) / cell) + 1;
  const minGy = Math.floor(-wy / cell) - 1;
  const maxGy = Math.ceil((height - wy) / cell) + 1;

  const cols = maxGx - minGx + 1;
  const rows = maxGy - minGy + 1;
  const field = new Float32Array((cols + 1) * (rows + 1));

  // Evaluate continuous 2D fBm elevation at every integer world grid vertex
  const noiseFreq = 0.16;
  for (let r = 0; r <= rows; r += 1) {
    const gy = minGy + r;
    for (let c = 0; c <= cols; c += 1) {
      const gx = minGx + c;
      field[r * (cols + 1) + c] = fbm2D(gx * noiseFreq, gy * noiseFreq, seed);
    }
  }

  const primary: string[] = [];
  const secondary: string[] = [];
  const levels = [0.28, 0.4, 0.5, 0.6, 0.72];

  /** Linearly interpolates the zero-crossing position along an edge between two scalar field values. */
  const interp = (vA: number, vB: number, t: number): number => {
    const diff = vB - vA;
    if (Math.abs(diff) < 1e-5) return 0.5;
    return Math.max(0.05, Math.min(0.95, (t - vA) / diff));
  };

  for (let lIdx = 0; lIdx < levels.length; lIdx += 1) {
    const level = levels[lIdx];
    const target = lIdx % 2 === 0 ? primary : secondary;

    for (let r = 0; r < rows; r += 1) {
      const y0 = wy + (minGy + r) * cell;
      const y1 = y0 + cell;
      for (let c = 0; c < cols; c += 1) {
        const x0 = wx + (minGx + c) * cell;
        const x1 = x0 + cell;

        const vTL = field[r * (cols + 1) + c];
        const vTR = field[r * (cols + 1) + c + 1];
        const vBR = field[(r + 1) * (cols + 1) + c + 1];
        const vBL = field[(r + 1) * (cols + 1) + c];

        const idx =
          (vTL >= level ? 8 : 0) |
          (vTR >= level ? 4 : 0) |
          (vBR >= level ? 2 : 0) |
          (vBL >= level ? 1 : 0);

        if (idx === 0 || idx === 15) continue;

        const topX = x0 + interp(vTL, vTR, level) * cell;
        const rightY = y0 + interp(vTR, vBR, level) * cell;
        const bottomX = x0 + interp(vBL, vBR, level) * cell;
        const leftY = y0 + interp(vTL, vBL, level) * cell;

        const seg = (ax: number, ay: number, bx: number, by: number) => {
          target.push(`M${f1(ax)} ${f1(ay)}L${f1(bx)} ${f1(by)}`);
        };

        switch (idx) {
          case 1:
          case 14:
            seg(x0, leftY, bottomX, y1);
            break;
          case 2:
          case 13:
            seg(bottomX, y1, x1, rightY);
            break;
          case 3:
          case 12:
            seg(x0, leftY, x1, rightY);
            break;
          case 4:
          case 11:
            seg(topX, y0, x1, rightY);
            break;
          case 5: {
            const center = (vTL + vTR + vBR + vBL) * 0.25;
            if (center >= level) {
              seg(x0, leftY, topX, y0);
              seg(bottomX, y1, x1, rightY);
            } else {
              seg(x0, leftY, bottomX, y1);
              seg(topX, y0, x1, rightY);
            }
            break;
          }
          case 6:
          case 9:
            seg(topX, y0, bottomX, y1);
            break;
          case 7:
          case 8:
            seg(x0, leftY, topX, y0);
            break;
          case 10: {
            const center = (vTL + vTR + vBR + vBL) * 0.25;
            if (center >= level) {
              seg(x0, leftY, bottomX, y1);
              seg(topX, y0, x1, rightY);
            } else {
              seg(x0, leftY, topX, y0);
              seg(bottomX, y1, x1, rightY);
            }
            break;
          }
        }
      }
    }
  }

  return {
    width,
    height,
    primaryPath: primary.join(''),
    secondaryPath: secondary.join(''),
    accentFills: [],
    pads: [],
    rects: [],
    primaryOpacity: Math.min(1, intensity * 1.5),
    secondaryOpacity: Math.min(0.85, intensity * 0.85),
    strokeWidth: stroke,
    colorHex,
    bgHex,
  };
}

/**
 * Generates a sharp, non-repeating crystalline Delaunay-like triangulated shard mesh using
 * deterministic jittered Voronoi feature points with subtle noise-modulated facet fills.
 */
function buildCrystalShardsScene(input: SharpProceduralInput): SharpVectorScene {
  const { width, height, scale, stroke, intensity, posX, posY, seed, colorHex, bgHex } = input;
  const yOffset = input.yOffset ?? 0;
  const refH = input.anchorHeight ?? height;
  const cell = computeBoundedCellSize(62, scale, width, refH, 1100);
  const wx = (width * posX) / 100;
  const wy = (refH * posY) / 100 - yOffset;

  const minGx = Math.floor(-wx / cell) - 1;
  const maxGx = Math.ceil((width - wx) / cell) + 1;
  const minGy = Math.floor(-wy / cell) - 1;
  const maxGy = Math.ceil((height - wy) / cell) + 1;

  const cols = maxGx - minGx + 1;
  const rows = maxGy - minGy + 1;
  const ptsX = new Float32Array((cols + 1) * (rows + 1));
  const ptsY = new Float32Array((cols + 1) * (rows + 1));

  // Generate jittered feature vertices in world space
  for (let r = 0; r <= rows; r += 1) {
    const gy = minGy + r;
    for (let c = 0; c <= cols; c += 1) {
      const gx = minGx + c;
      const jx = (hash2D(gx, gy, seed + 13) - 0.5) * 0.72;
      const jy = (hash2D(gx, gy, seed + 79) - 0.5) * 0.72;
      ptsX[r * (cols + 1) + c] = wx + (gx + jx) * cell;
      ptsY[r * (cols + 1) + c] = wy + (gy + jy) * cell;
    }
  }

  const primary: string[] = [];
  const secondary: string[] = [];
  const accentFills: Array<{ points: string; opacity: number }> = [];
  const pads: Array<{ cx: number; cy: number; r: number }> = [];
  const nodeR = Math.max(1.5, stroke * 1.15);

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const i00 = r * (cols + 1) + c;
      const i10 = i00 + 1;
      const i01 = i00 + (cols + 1);
      const i11 = i01 + 1;

      const x00 = ptsX[i00];
      const y00 = ptsY[i00];
      const x10 = ptsX[i10];
      const y10 = ptsY[i10];
      const x01 = ptsX[i01];
      const y01 = ptsY[i01];
      const x11 = ptsX[i11];
      const y11 = ptsY[i11];

      // Quad perimeter edges (each drawn once)
      primary.push(`M${f1(x00)} ${f1(y00)}L${f1(x10)} ${f1(y10)}M${f1(x00)} ${f1(y00)}L${f1(x01)} ${f1(y01)}`);

      // Pick the shorter diagonal for clean well-shaped crystalline facets
      const d1 = (x00 - x11) * (x00 - x11) + (y00 - y11) * (y00 - y11);
      const d2 = (x10 - x01) * (x10 - x01) + (y10 - y01) * (y10 - y01);
      const nVal = fbm2D((minGx + c) * 0.35, (minGy + r) * 0.35, seed + 31);

      if (d1 <= d2) {
        secondary.push(`M${f1(x00)} ${f1(y00)}L${f1(x11)} ${f1(y11)}`);
        if (nVal > 0.58) {
          accentFills.push({
            points: `${f1(x00)},${f1(y00)} ${f1(x10)},${f1(y10)} ${f1(x11)},${f1(y11)}`,
            opacity: Number(((nVal - 0.5) * intensity * 0.75).toFixed(3)),
          });
        }
      } else {
        secondary.push(`M${f1(x10)} ${f1(y10)}L${f1(x01)} ${f1(y01)}`);
        if (nVal > 0.58) {
          accentFills.push({
            points: `${f1(x00)},${f1(y00)} ${f1(x10)},${f1(y10)} ${f1(x01)},${f1(y01)}`,
            opacity: Number(((nVal - 0.5) * intensity * 0.75).toFixed(3)),
          });
        }
      }

      if (hash2D(minGx + c, minGy + r, seed + 101) > 0.78) {
        pads.push({ cx: x00, cy: y00, r: nodeR });
      }
    }
  }

  return {
    width,
    height,
    primaryPath: primary.join(''),
    secondaryPath: secondary.join(''),
    accentFills,
    pads,
    rects: [],
    primaryOpacity: Math.min(1, intensity * 1.25),
    secondaryOpacity: Math.min(0.8, intensity * 0.75),
    strokeWidth: stroke,
    colorHex,
    bgHex,
  };
}

/**
 * Generates a sharp non-repeating 45°/90° angular Truchet labyrinth where continuous noise biases
 * orientations into sweeping architectural corridors and geometric junctions.
 */
function buildAngularMazeScene(input: SharpProceduralInput): SharpVectorScene {
  const { width, height, scale, stroke, intensity, posX, posY, seed, colorHex, bgHex } = input;
  const yOffset = input.yOffset ?? 0;
  const refH = input.anchorHeight ?? height;
  const cell = computeBoundedCellSize(38, scale, width, refH, 1900);
  const wx = (width * posX) / 100;
  const wy = (refH * posY) / 100 - yOffset;

  const minGx = Math.floor(-wx / cell) - 1;
  const maxGx = Math.ceil((width - wx) / cell) + 1;
  const minGy = Math.floor(-wy / cell) - 1;
  const maxGy = Math.ceil((height - wy) / cell) + 1;

  const primary: string[] = [];
  const secondary: string[] = [];

  for (let gy = minGy; gy <= maxGy; gy += 1) {
    for (let gx = minGx; gx <= maxGx; gx += 1) {
      const x0 = wx + gx * cell;
      const y0 = wy + gy * cell;
      const xm = x0 + cell * 0.5;
      const ym = y0 + cell * 0.5;
      const x1 = x0 + cell;
      const y1 = y0 + cell;

      const field = fbm2D(gx * 0.22, gy * 0.22, seed);
      const r = hash2D(gx, gy, seed + 41);

      if (field < 0.22) continue;

      if (field < 0.48) {
        // Sharp diagonal slash pair (connected across cell midpoints!)
        if (r < 0.5) {
          primary.push(`M${f1(xm)} ${f1(y0)}L${f1(x1)} ${f1(ym)}M${f1(x0)} ${f1(ym)}L${f1(xm)} ${f1(y1)}`);
        } else {
          primary.push(`M${f1(xm)} ${f1(y0)}L${f1(x0)} ${f1(ym)}M${f1(x1)} ${f1(ym)}L${f1(xm)} ${f1(y1)}`);
        }
      } else if (field < 0.72) {
        // Orthogonal right-angle elbow + straight run
        if (r < 0.5) {
          primary.push(`M${f1(x0)} ${f1(ym)}H${f1(xm)}V${f1(y0)}M${f1(x1)} ${f1(ym)}H${f1(xm)}V${f1(y1)}`);
        } else {
          secondary.push(`M${f1(x0)} ${f1(ym)}H${f1(x1)}M${f1(xm)} ${f1(y0)}V${f1(y1)}`);
        }
      } else {
        // Dense brutalist chamfered diamond junction
        primary.push(`M${f1(xm)} ${f1(y0)}L${f1(x1)} ${f1(ym)}L${f1(xm)} ${f1(y1)}L${f1(x0)} ${f1(ym)}Z`);
        secondary.push(`M${f1(x0)} ${f1(ym)}H${f1(x1)}`);
      }
    }
  }

  return {
    width,
    height,
    primaryPath: primary.join(''),
    secondaryPath: secondary.join(''),
    accentFills: [],
    pads: [],
    rects: [],
    primaryOpacity: Math.min(1, intensity * 1.4),
    secondaryOpacity: Math.min(0.85, intensity * 0.8),
    strokeWidth: stroke,
    colorHex,
    bgHex,
  };
}

/**
 * Generates sharp quantized sample-and-hold stepped signal traces and digital glitch blocks
 * driven by non-repeating 2D noise across the viewport.
 */
function buildDigitalGlitchScene(input: SharpProceduralInput): SharpVectorScene {
  const { width, height, scale, stroke, intensity, posX, posY, seed, colorHex, bgHex } = input;
  const yOffset = input.yOffset ?? 0;
  const refH = input.anchorHeight ?? height;
  const cell = computeBoundedCellSize(42, scale, width, refH, 1700);
  const wx = (width * posX) / 100;
  const wy = (refH * posY) / 100 - yOffset;

  const minGx = Math.floor(-wx / cell) - 1;
  const maxGx = Math.ceil((width - wx) / cell) + 1;
  const minGy = Math.floor(-wy / cell) - 1;
  const maxGy = Math.ceil((height - wy) / cell) + 1;

  const primary: string[] = [];
  const secondary: string[] = [];
  const rects: Array<{ x: number; y: number; w: number; h: number; filled?: boolean; opacity?: number }> = [];

  for (let gy = minGy; gy <= maxGy; gy += 1) {
    const rowBaseY = wy + gy * cell + cell * 0.5;
    let prevStepY = rowBaseY;
    const rowActive = hash2D(0, gy, seed + 67) > 0.25;

    for (let gx = minGx; gx <= maxGx; gx += 1) {
      const x0 = wx + gx * cell;
      const x1 = x0 + cell;
      const n = fbm2D(gx * 0.3, gy * 0.45, seed);
      const r = hash2D(gx, gy, seed + 89);

      // Quantized sample-and-hold stepped waveform trace (4 discrete voltage levels)
      const qLevel = Math.round((n - 0.5) * 4) * (cell * 0.16);
      const curY = rowBaseY + qLevel;

      if (rowActive && n > 0.32) {
        if (gx === minGx) {
          primary.push(`M${f1(x0)} ${f1(curY)}H${f1(x1)}`);
        } else {
          primary.push(`M${f1(x0)} ${f1(prevStepY)}V${f1(curY)}H${f1(x1)}`);
        }
      }
      prevStepY = curY;

      // Crisp rectangular data blocks & outline brackets where noise spikes
      if (n > 0.66 && r > 0.52) {
        const bw = cell * (0.45 + r * 0.75);
        const bh = Math.max(3, cell * (0.14 + (n - 0.6) * 0.55));
        rects.push({
          x: x0 + cell * 0.1,
          y: curY - bh / 2,
          w: bw,
          h: bh,
          filled: r > 0.74,
          opacity: Number((intensity * (r > 0.74 ? 0.55 : 1)).toFixed(3)),
        });
      } else if (r > 0.86) {
        // Tiny technical tick marks
        secondary.push(`M${f1(x0 + cell * 0.5)} ${f1(rowBaseY - cell * 0.2)}V${f1(rowBaseY + cell * 0.2)}`);
      }
    }
  }

  return {
    width,
    height,
    primaryPath: primary.join(''),
    secondaryPath: secondary.join(''),
    accentFills: [],
    pads: [],
    rects,
    primaryOpacity: Math.min(1, intensity * 1.4),
    secondaryOpacity: Math.min(0.85, intensity * 0.8),
    strokeWidth: stroke,
    colorHex,
    bgHex,
  };
}

/** Dispatches to the requested sharp procedural vector noise generator and returns its pure-vector SVG primitives. */
export function buildSharpProceduralScene(input: SharpProceduralInput): SharpVectorScene {
  switch (input.pattern) {
    case 'noise-pcb':
      return buildProceduralPcbScene(input);
    case 'noise-contour-sharp':
      return buildSharpContourScene(input);
    case 'noise-shards':
      return buildCrystalShardsScene(input);
    case 'noise-maze':
      return buildAngularMazeScene(input);
    case 'noise-glitch':
      return buildDigitalGlitchScene(input);
  }
}

/** Serializes a `SharpVectorScene` into a compact inline SVG `url("data:image/svg+xml,...")` for Theme Studio thumbnail previews. */
export function buildSharpProceduralPreviewDataUri(input: SharpProceduralInput): string {
  const scene = buildSharpProceduralScene(input);
  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${scene.width}" height="${scene.height}" viewBox="0 0 ${scene.width} ${scene.height}">`,
  ];

  for (const poly of scene.accentFills) {
    parts.push(`<polygon points="${poly.points}" fill="${scene.colorHex}" fill-opacity="${poly.opacity}"/>`);
  }
  if (scene.secondaryPath) {
    parts.push(
      `<path d="${scene.secondaryPath}" fill="none" stroke="${scene.colorHex}" stroke-opacity="${scene.secondaryOpacity.toFixed(3)}" stroke-width="${Math.max(0.5, scene.strokeWidth * 0.85)}" stroke-linecap="square" stroke-linejoin="miter"/>`
    );
  }
  if (scene.primaryPath) {
    parts.push(
      `<path d="${scene.primaryPath}" fill="none" stroke="${scene.colorHex}" stroke-opacity="${scene.primaryOpacity.toFixed(3)}" stroke-width="${scene.strokeWidth}" stroke-linecap="square" stroke-linejoin="miter"/>`
    );
  }
  for (const rc of scene.rects) {
    if (rc.filled) {
      parts.push(
        `<rect x="${f1(rc.x)}" y="${f1(rc.y)}" width="${f1(rc.w)}" height="${f1(rc.h)}" fill="${scene.colorHex}" fill-opacity="${rc.opacity ?? scene.secondaryOpacity}"/>`
      );
    } else {
      parts.push(
        `<rect x="${f1(rc.x)}" y="${f1(rc.y)}" width="${f1(rc.w)}" height="${f1(rc.h)}" fill="${scene.bgHex}" stroke="${scene.colorHex}" stroke-opacity="${scene.primaryOpacity.toFixed(3)}" stroke-width="${scene.strokeWidth}"/>`
      );
    }
  }
  for (const pad of scene.pads) {
    parts.push(
      `<circle cx="${f1(pad.cx)}" cy="${f1(pad.cy)}" r="${f1(pad.r)}" fill="${scene.bgHex}" stroke="${scene.colorHex}" stroke-opacity="${scene.primaryOpacity.toFixed(3)}" stroke-width="${scene.strokeWidth}"/>`
    );
  }

  parts.push('</svg>');
  return `url("data:image/svg+xml,${encodeURIComponent(parts.join(''))}")`;
}
