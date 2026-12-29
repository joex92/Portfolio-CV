import { useMemo, type CSSProperties } from 'react';
import type { ProceduralNoiseConfig } from '../../hooks/useTheme';
import {
  buildPerlinContourTable,
  buildTintMatrix,
  isSharpProceduralPattern,
} from '../../lib/themes';
import {
  buildSharpProceduralScene,
  type SharpProceduralPattern,
} from '../../lib/proceduralVectorBg';

export interface ProceduralBackgroundSvgProps {
  config: ProceduralNoiseConfig;
  width: number;
  height: number;
  /** Vertical world-space pixel offset for seamless multi-band tall pages & continuous multi-page PDFs. */
  yOffset?: number;
  /** Reference viewport height used to anchor World Point `posY%` consistently across stacked bands. */
  anchorHeight?: number;
  /** Optional prefix keeping SVG `<filter id>` unique between the live page and Theme Studio preview. */
  idPrefix?: string;
  className?: string;
  style?: CSSProperties;
}

/** Renders one band of pure-vector non-repeating sharp procedural geometry (PCB, Marching Squares, Shards, Maze, Glitch). */
function SharpVectorBandSvg({
  config,
  pattern,
  width,
  height,
  yOffset,
  anchorHeight,
  className,
  style,
}: {
  config: ProceduralNoiseConfig;
  pattern: SharpProceduralPattern;
  width: number;
  height: number;
  yOffset: number;
  anchorHeight: number;
  className?: string;
  style?: CSSProperties;
}) {
  const W = Math.max(120, Math.round(width));
  const H = Math.max(60, Math.round(height));

  const scene = useMemo(
    () =>
      buildSharpProceduralScene({
        pattern,
        width: W,
        height: H,
        yOffset,
        anchorHeight,
        scale: config.scale,
        stroke: config.stroke,
        intensity: config.intensity,
        posX: config.posX,
        posY: config.posY,
        seed: config.seed,
        colorHex: config.colorHex,
        bgHex: config.bgHex,
      }),
    [
      pattern,
      W,
      H,
      yOffset,
      anchorHeight,
      config.scale,
      config.stroke,
      config.intensity,
      config.posX,
      config.posY,
      config.seed,
      config.colorHex,
      config.bgHex,
    ]
  );

  return (
    <svg
      className={className}
      style={style}
      width="100%"
      height="100%"
      viewBox={`0 0 ${scene.width} ${scene.height}`}
      preserveAspectRatio="xMidYMid slice"
    >
      {scene.accentFills.length > 0 && (
        <g>
          {scene.accentFills.map((poly, i) => (
            <polygon
              key={i}
              points={poly.points}
              fill={scene.colorHex}
              fillOpacity={poly.opacity}
            />
          ))}
        </g>
      )}

      {scene.secondaryPath && (
        <path
          d={scene.secondaryPath}
          fill="none"
          stroke={scene.colorHex}
          strokeOpacity={scene.secondaryOpacity}
          strokeWidth={Math.max(0.5, scene.strokeWidth * 0.8)}
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      )}

      {scene.primaryPath && (
        <path
          d={scene.primaryPath}
          fill="none"
          stroke={scene.colorHex}
          strokeOpacity={scene.primaryOpacity}
          strokeWidth={scene.strokeWidth}
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      )}

      {scene.rects.length > 0 && (
        <g>
          {scene.rects.map((rc, i) =>
            rc.filled ? (
              <rect
                key={i}
                x={rc.x}
                y={rc.y}
                width={rc.w}
                height={rc.h}
                fill={scene.colorHex}
                fillOpacity={rc.opacity ?? scene.secondaryOpacity}
              />
            ) : (
              <rect
                key={i}
                x={rc.x}
                y={rc.y}
                width={rc.w}
                height={rc.h}
                fill={scene.bgHex}
                stroke={scene.colorHex}
                strokeOpacity={scene.primaryOpacity}
                strokeWidth={scene.strokeWidth}
              />
            )
          )}
        </g>
      )}

      {scene.pads.length > 0 && (
        <g>
          {scene.pads.map((pad, i) => (
            <circle
              key={i}
              cx={pad.cx}
              cy={pad.cy}
              r={pad.r}
              fill={scene.bgHex}
              stroke={scene.colorHex}
              strokeOpacity={scene.primaryOpacity}
              strokeWidth={scene.strokeWidth}
            />
          ))}
        </g>
      )}
    </svg>
  );
}

/**
 * Shared live non-repeating procedural SVG band renderer used identically by BOTH `<SiteBackground />`
 * and Theme Studio's live preview panel for exact 1-to-1 WYSIWYG parity across web & multi-page PDFs.
 */
export function ProceduralBackgroundSvg({
  config,
  width,
  height,
  yOffset = 0,
  anchorHeight,
  idPrefix = 'site',
  className = 'site-bg-svg',
  style,
}: ProceduralBackgroundSvgProps) {
  const { pattern, colorHex, scale, stroke, intensity, posX, posY, angle, seed } = config;
  const W = Math.max(120, Math.round(width));
  const H = Math.max(60, Math.round(height));
  const refH = Math.max(60, Math.round(anchorHeight ?? H));

  if (isSharpProceduralPattern(pattern)) {
    return (
      <SharpVectorBandSvg
        config={config}
        pattern={pattern}
        width={W}
        height={H}
        yOffset={yOffset}
        anchorHeight={refH}
        className={className}
        style={style}
      />
    );
  }

  const wx = (W * posX) / 100;
  const wy = (refH * posY) / 100;

  // Deterministic unique filter ID per parameter set & band so Chromium always refreshes cached filter output
  const filterId = useMemo(() => {
    const sig = `${idPrefix}-${pattern}-${colorHex.replace('#', '')}-${scale}-${stroke}-${intensity}-${posX}-${posY}-${angle}-${seed}-${W}x${H}@${Math.round(yOffset)}:${refH}`;
    let hash = 0;
    for (let i = 0; i < sig.length; i += 1) {
      hash = (hash * 31 + sig.charCodeAt(i)) >>> 0;
    }
    return `${idPrefix}-noise-${hash.toString(36)}`;
  }, [idPrefix, pattern, colorHex, scale, stroke, intensity, posX, posY, angle, seed, W, H, yOffset, refH]);

  if (pattern === 'noise-flow') {
    const baseFreq = 0.0042;
    const freq = Math.max(0.00035, Math.min(0.04, baseFreq / Math.sqrt(scale)));
    const latticeAnchor = Math.ceil(2800 * baseFreq);
    const vbX = Number((latticeAnchor / freq - wx).toFixed(1));
    const vbY = Number((latticeAnchor / freq - wy + yOffset).toFixed(1));
    const spacing = Math.max(10, Math.min(90, 26 * Math.pow(scale, 0.55)));
    const dispScale = Math.round(Math.max(20, Math.min(180, 62 * Math.pow(scale, 0.4))));
    const pad = dispScale + 80;
    const rot = angle % 180 === 135 ? 0 : angle;

    // Anchor line spacing to global World Point Y so stacked bands align line-for-line seamlessly
    const worldCenterY = latticeAnchor / freq;
    const topY = vbY - pad;
    const bottomY = vbY + H + pad;
    const firstIdx = Math.floor((topY - worldCenterY) / spacing);
    const lastIdx = Math.ceil((bottomY - worldCenterY) / spacing);
    const paths: string[] = [];
    for (let i = firstIdx; i <= lastIdx; i += 1) {
      const y = Number((worldCenterY + i * spacing).toFixed(1));
      paths.push(`M${(vbX - pad).toFixed(1)} ${y}H${(vbX + W + pad).toFixed(1)}`);
    }

    return (
      <svg
        className={className}
        style={style}
        width="100%"
        height="100%"
        viewBox={`${vbX} ${vbY} ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <filter
            id={filterId}
            filterUnits="userSpaceOnUse"
            x={vbX - pad}
            y={vbY - pad}
            width={W + pad * 2}
            height={H + pad * 2}
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency={freq.toFixed(5)}
              numOctaves={1}
              seed={seed}
              stitchTiles="noStitch"
              result="n"
            />
            <feColorMatrix
              in="n"
              type="matrix"
              values="0 0 0 0 0.5  0 1 0 0 0  0 0 0 0 0.5  0 0 0 0 1"
              result="ny"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="ny"
              scale={dispScale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
        <g
          filter={`url(#${filterId})`}
          transform={
            rot !== 0
              ? `rotate(${rot} ${(vbX + wx).toFixed(1)} ${worldCenterY.toFixed(1)})`
              : undefined
          }
        >
          <path
            d={paths.join('')}
            fill="none"
            stroke={colorHex}
            strokeOpacity={Math.min(1, intensity * 1.65)}
            strokeWidth={stroke}
          />
        </g>
      </svg>
    );
  }

  let turbType: 'fractalNoise' | 'turbulence' = 'fractalNoise';
  let baseFreqX = 0.0085;
  let baseFreqY = 0.0085;
  let octaves = 2;
  let alphaGain = Math.min(1.4, intensity * 2.1);
  let alphaBias = 0;
  let transferTable: string | null = null;
  let transferDiscrete = false;

  switch (pattern) {
    case 'noise-topo': {
      baseFreqX = 0.0072;
      baseFreqY = 0.0072;
      octaves = 1;
      alphaGain = 1;
      const bands = Math.max(5, Math.min(12, Math.round(9 - Math.log10(scale + 0.4) * 1.5)));
      transferTable = buildPerlinContourTable(bands, stroke, Math.min(1, intensity * 2.1));
      break;
    }
    case 'perlin': {
      baseFreqX = 0.01;
      baseFreqY = 0.01;
      octaves = 4;
      alphaGain = Math.min(1.5, intensity * 2.25);
      alphaBias = -0.18;
      break;
    }
    case 'turbulence': {
      turbType = 'turbulence';
      baseFreqX = 0.012;
      baseFreqY = 0.012;
      octaves = 3;
      alphaGain = Math.min(1.5, intensity * 2.1);
      alphaBias = -0.06;
      break;
    }
    case 'noise-cellular': {
      baseFreqX = 0.009;
      baseFreqY = 0.009;
      octaves = 2;
      alphaGain = 1;
      const a = Math.min(0.95, intensity * 1.6).toFixed(2);
      const aMid = Math.min(0.55, intensity * 0.75).toFixed(2);
      transferTable = `0 0 0 ${aMid} ${a} ${a} 0`;
      transferDiscrete = true;
      break;
    }
    case 'noise': {
      baseFreqX = 0.58;
      baseFreqY = 0.58;
      octaves = 3;
      alphaGain = Math.min(1.3, intensity * 1.9);
      break;
    }
    case 'brushed': {
      baseFreqX = 0.009;
      baseFreqY = 0.48;
      octaves = 2;
      alphaGain = Math.min(1.3, intensity * 1.85);
      break;
    }
  }

  const freqX = Math.max(0.00035, Math.min(1.8, baseFreqX / scale));
  const freqY = Math.max(0.00035, Math.min(1.8, baseFreqY / scale));

  // Scale-invariant lattice anchor + continuous yOffset so stacked bands match seamlessly with zero seams
  const anchorX = Math.ceil(2800 * baseFreqX);
  const anchorY = Math.ceil(2800 * baseFreqY);
  const vbX = Number((anchorX / freqX - wx).toFixed(2));
  const vbY = Number((anchorY / freqY - wy + yOffset).toFixed(2));
  const matrix = buildTintMatrix(colorHex, alphaGain, alphaBias);

  return (
    <svg
      className={className}
      style={style}
      width="100%"
      height="100%"
      viewBox={`${vbX} ${vbY} ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <filter
          id={filterId}
          filterUnits="userSpaceOnUse"
          x={vbX}
          y={vbY}
          width={W}
          height={H}
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type={turbType}
            baseFrequency={`${freqX.toFixed(5)} ${freqY.toFixed(5)}`}
            numOctaves={octaves}
            seed={seed}
            stitchTiles="noStitch"
          />
          <feColorMatrix type="matrix" values={matrix} />
          {transferTable && (
            <feComponentTransfer colorInterpolationFilters="sRGB">
              <feFuncA
                type={transferDiscrete ? 'discrete' : 'table'}
                tableValues={transferTable}
              />
            </feComponentTransfer>
          )}
        </filter>
      </defs>
      <rect x={vbX} y={vbY} width={W} height={H} filter={`url(#${filterId})`} />
    </svg>
  );
}
