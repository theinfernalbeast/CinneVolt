import React, { useEffect, useRef } from 'react';

export interface ThunderStormTrigger {
  id: number;
  originX: number;
  originY: number;
}

interface ElectricThunderboltProps {
  storms: ThunderStormTrigger[];
  onWavePulse?: () => void;
}

interface Point {
  x: number;
  y: number;
}

interface BoltBranch {
  points: Point[];
  thickness: number;
  intensity: number;
  depth: number;
  flickerPhase: number;
  beadMask: boolean[];
}

interface PlasmaSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  hue: 'white' | 'ice' | 'crimson' | 'volt';
}

interface ActiveStrike {
  activateAt: number;
  duration: number;
  originX: number;
  originY: number;
  targetX: number;
  targetY: number;
  branches: BoltBranch[];
  junctions: Point[];
  sparks: PlasmaSpark[];
  restrike1At: number;
  restrike2At: number;
  restrike3At: number;
  pulsed: boolean;
}

/**
 * Natural dielectric-breakdown path generator (Lichtenberg / random-walk subdivision).
 * Produces organic jagged wandering with occasional sharp directional snaps rather than
 * uniform cartoon triangle waves.
 */
function buildNaturalLightningPath(
  start: Point,
  end: Point,
  initialDisp: number,
  generations: number
): Point[] {
  const dx0 = end.x - start.x;
  const dy0 = end.y - start.y;
  const dist0 = Math.hypot(dx0, dy0) || 1;
  const nx0 = -dy0 / dist0;
  const ny0 = dx0 / dist0;

  // Coarse 3-point macro meander so the trunk curves organically before micro-kinks
  const mid1Bias = (Math.random() - 0.5) * dist0 * 0.22;
  const mid2Bias = (Math.random() - 0.5) * dist0 * 0.22;
  let pts: Point[] = [
    start,
    {
      x: start.x + dx0 * 0.34 + nx0 * mid1Bias,
      y: start.y + dy0 * 0.34 + ny0 * mid1Bias,
    },
    {
      x: start.x + dx0 * 0.68 + nx0 * mid2Bias,
      y: start.y + dy0 * 0.68 + ny0 * mid2Bias,
    },
    end,
  ];

  let disp = initialDisp;

  for (let g = 0; g < generations; g++) {
    const next: Point[] = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      // Slight asymmetry in split point (0.38..0.62) breaks synthetic regularity
      const splitT = 0.38 + Math.random() * 0.24;
      const mx = a.x + (b.x - a.x) * splitT;
      const my = a.y + (b.y - a.y) * splitT;

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const segLen = Math.hypot(dx, dy) || 1;
      const nx = -dy / segLen;
      const ny = dx / segLen;

      // Erratic electrical kink distribution: mostly tight micro-jags, occasional sharp snaps
      const snap = Math.random() < 0.14 ? 1.55 : 0.45 + Math.random() * 0.65;
      const offset = (Math.random() - 0.5) * 2 * disp * snap;

      next.push({ x: mx + nx * offset, y: my + ny * offset });
      next.push(b);
    }
    pts = next;
    disp *= 0.52;
  }

  return pts;
}

function makeBeadMask(len: number): boolean[] {
  const mask: boolean[] = [];
  let state = Math.random() > 0.42;
  for (let i = 0; i < len; i++) {
    if (i % 2 === 0 && Math.random() < 0.48) {
      state = !state;
    }
    mask.push(state);
  }
  return mask;
}

function generateNaturalStormBolt(
  originX: number,
  originY: number,
  targetX: number,
  targetY: number,
  spreadDir: number
): {
  branches: BoltBranch[];
  junctions: Point[];
  sparks: PlasmaSpark[];
} {
  const branches: BoltBranch[] = [];
  const junctions: Point[] = [];
  const sparks: PlasmaSpark[] = [];

  const dx = targetX - originX;
  const dy = targetY - originY;
  const mainLen = Math.hypot(dx, dy) || 400;
  const mainAngle = Math.atan2(dy, dx);

  const mainPoints = buildNaturalLightningPath(
    { x: originX, y: originY },
    { x: targetX, y: targetY },
    Math.max(22, mainLen * 0.1),
    5
  );

  // Ultra-sharp thin trunk thickness (photographic scale, not cartoon highlighter)
  branches.push({
    points: mainPoints,
    thickness: 1.7,
    intensity: 1,
    depth: 0,
    flickerPhase: Math.random() * Math.PI * 2,
    beadMask: makeBeadMask(mainPoints.length),
  });

  // Secondary forked branches & fine capillary veins
  const stride = Math.max(4, Math.floor(mainPoints.length / 13));
  for (let i = 3; i < mainPoints.length - 5; i += stride) {
    if (Math.random() > 0.84) continue;

    const anchor = mainPoints[i];
    const progress = i / mainPoints.length;
    const side = i === 3 ? spreadDir : Math.random() < 0.5 ? -1 : 1;
    const branchAngle = mainAngle + side * (0.24 + Math.random() * 0.68);
    const branchLen =
      mainLen * (0.24 + Math.random() * 0.36) * (1.06 - progress * 0.44);

    const branchEnd = {
      x: anchor.x + Math.cos(branchAngle) * branchLen,
      y: anchor.y + Math.sin(branchAngle) * branchLen,
    };

    const subPoints = buildNaturalLightningPath(
      anchor,
      branchEnd,
      Math.max(10, branchLen * 0.11),
      4
    );

    if (junctions.length < 7) junctions.push(anchor);

    branches.push({
      points: subPoints,
      thickness: Math.max(0.75, 1.05 * (1 - progress * 0.3)),
      intensity: 0.72 * (1 - progress * 0.2),
      depth: 1,
      flickerPhase: Math.random() * Math.PI * 2,
      beadMask: makeBeadMask(subPoints.length),
    });

    // Tertiary spidering capillary veins
    const forkCount = Math.random() < 0.72 ? 2 : 1;
    for (let f = 0; f < forkCount; f++) {
      if (subPoints.length < 7) continue;
      const subIdx = Math.floor(subPoints.length * (0.2 + Math.random() * 0.55));
      const subAnchor = subPoints[subIdx];
      const microAngle =
        branchAngle + (Math.random() < 0.5 ? -1 : 1) * (0.28 + Math.random() * 0.56);
      const microLen = branchLen * (0.32 + Math.random() * 0.3);

      const microPoints = buildNaturalLightningPath(
        subAnchor,
        {
          x: subAnchor.x + Math.cos(microAngle) * microLen,
          y: subAnchor.y + Math.sin(microAngle) * microLen,
        },
        Math.max(4, microLen * 0.12),
        3
      );

      branches.push({
        points: microPoints,
        thickness: 0.52,
        intensity: 0.46,
        depth: 2,
        flickerPhase: Math.random() * Math.PI * 2,
        beadMask: makeBeadMask(microPoints.length),
      });

      // Razor-fine terminal static needles
      if (Math.random() < 0.65 && microPoints.length > 5) {
        const tipAnchor = microPoints[Math.floor(microPoints.length * 0.55)];
        const needleAngle =
          microAngle + (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.5);
        const needleLen = microLen * (0.38 + Math.random() * 0.24);
        const needlePoints = buildNaturalLightningPath(
          tipAnchor,
          {
            x: tipAnchor.x + Math.cos(needleAngle) * needleLen,
            y: tipAnchor.y + Math.sin(needleAngle) * needleLen,
          },
          Math.max(2, needleLen * 0.14),
          2
        );

        branches.push({
          points: needlePoints,
          thickness: 0.34,
          intensity: 0.3,
          depth: 3,
          flickerPhase: Math.random() * Math.PI * 2,
          beadMask: makeBeadMask(needlePoints.length),
        });
      }
    }
  }

  // Sharp high-velocity electric sparks from the Cinnavolt V emblem
  for (let s = 0; s < 16; s++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2.0 + Math.random() * 6.5;
    sparks.push({
      x: originX + (Math.random() - 0.5) * 8,
      y: originY + (Math.random() - 0.5) * 6,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed + 0.6,
      size: 0.8 + Math.random() * 1.4,
      life: 0,
      maxLife: 240 + Math.random() * 420,
      hue:
        s % 4 === 0
          ? 'white'
          : s % 3 === 0
            ? 'ice'
            : s % 2 === 0
              ? 'crimson'
              : 'volt',
    });
  }

  // Scattered plasma embers from junctions & impact points
  const nodes = [...junctions.slice(0, 4), mainPoints[mainPoints.length - 1]];
  for (const pt of nodes) {
    for (let s = 0; s < 5; s++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.1 + Math.random() * 3.8;
      sparks.push({
        x: pt.x,
        y: pt.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 0.7 + Math.random() * 1.25,
        life: 0,
        maxLife: 220 + Math.random() * 360,
        hue: s % 3 === 0 ? 'ice' : s % 2 === 0 ? 'crimson' : 'volt',
      });
    }
  }

  return { branches, junctions, sparks };
}

function strokeTaperedPolyline(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  maxRatio: number,
  baseWidth: number,
  taperEndFactor = 0.28
) {
  const count = Math.max(2, Math.floor(points.length * Math.min(1, maxRatio)));
  if (count < 2) return;

  const bands = 5;
  const bandSize = Math.max(1, Math.ceil((count - 1) / bands));

  for (let b = 0; b < bands; b++) {
    const startIdx = b * bandSize;
    if (startIdx >= count - 1) break;
    const endIdx = Math.min(count - 1, (b + 1) * bandSize);
    const t = b / (bands - 1);
    ctx.lineWidth = Math.max(0.3, baseWidth * (1 - t * (1 - taperEndFactor)));

    ctx.beginPath();
    ctx.moveTo(points[startIdx].x, points[startIdx].y);
    for (let i = startIdx + 1; i <= endIdx; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.stroke();
  }
}

function strokeCoolingBeads(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  mask: boolean[],
  width: number
) {
  ctx.lineWidth = width;
  ctx.beginPath();
  let drawing = false;

  for (let i = 0; i < points.length - 1; i++) {
    if (mask[i]) {
      if (!drawing) {
        ctx.moveTo(points[i].x, points[i].y);
        drawing = true;
      }
      ctx.lineTo(points[i + 1].x, points[i + 1].y);
    } else {
      drawing = false;
    }
  }
  ctx.stroke();
}

export const ElectricThunderbolt: React.FC<ElectricThunderboltProps> = ({
  storms,
  onWavePulse,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeStrikesRef = useRef<ActiveStrike[]>([]);
  const lastProcessedIdRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const pulseCbRef = useRef(onWavePulse);
  const stormVeilUntilRef = useRef<number>(0);
  const stormStartRef = useRef<number>(0);

  useEffect(() => {
    pulseCbRef.current = onWavePulse;
  }, [onWavePulse]);

  useEffect(() => {
    if (!storms.length) return;

    const latest = storms[storms.length - 1];
    if (latest.id <= lastProcessedIdRef.current) return;
    lastProcessedIdRef.current = latest.id;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const now = performance.now();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const ox = latest.originX;
    const oy = latest.originY;

    stormStartRef.current = now;
    stormVeilUntilRef.current = now + (prefersReducedMotion ? 600 : 3050);

    // 3 scary, high-voltage waves + sky-to-ground arc spanning the entire viewport (~3s total)
    const waveConfigs = prefersReducedMotion
      ? [
          {
            delay: 0,
            duration: 550,
            originX: ox,
            originY: oy,
            targetX: vw * 0.84,
            targetY: vh * 0.84,
            spreadDir: 1,
          },
        ]
      : [
          {
            // Wave 1 (0ms): Immediate violent discharge from Cinnavolt V across full screen to bottom-right
            delay: 0,
            duration: 1260,
            originX: ox,
            originY: oy,
            targetX: vw * (0.78 + Math.random() * 0.16),
            targetY: vh * (0.76 + Math.random() * 0.18),
            spreadDir: 1,
          },
          {
            // Wave 2 (~560ms): Snap-strike tearing down-left & across center-bottom
            delay: 550 + Math.random() * 80,
            duration: 1280,
            originX: ox,
            originY: oy,
            targetX: vw * (0.12 + Math.random() * 0.3),
            targetY: vh * (0.82 + Math.random() * 0.14),
            spreadDir: -1,
          },
          {
            // Wave 3a (~1260ms): Converging main discharge from logo across center-right
            delay: 1250 + Math.random() * 110,
            duration: 1580,
            originX: ox,
            originY: oy,
            targetX: vw * (0.56 + Math.random() * 0.32),
            targetY: vh * (0.82 + Math.random() * 0.14),
            spreadDir: 1,
          },
          {
            // Wave 3b (~1310ms): Simultaneous ominous upper-right sky-to-ground storm arc
            delay: 1300 + Math.random() * 90,
            duration: 1520,
            originX: vw * (0.68 + Math.random() * 0.22),
            originY: -8,
            targetX: vw * (0.36 + Math.random() * 0.32),
            targetY: vh * (0.85 + Math.random() * 0.12),
            spreadDir: -1,
          },
        ];

    for (const cfg of waveConfigs) {
      const { branches, junctions, sparks } = generateNaturalStormBolt(
        cfg.originX,
        cfg.originY,
        cfg.targetX,
        cfg.targetY,
        cfg.spreadDir
      );

      activeStrikesRef.current.push({
        activateAt: now + cfg.delay,
        duration: cfg.duration,
        originX: cfg.originX,
        originY: cfg.originY,
        targetX: cfg.targetX,
        targetY: cfg.targetY,
        branches,
        junctions,
        sparks,
        restrike1At: 135 + Math.random() * 35,
        restrike2At: 265 + Math.random() * 45,
        restrike3At: 410 + Math.random() * 55,
        pulsed: false,
      });
    }

    if (activeStrikesRef.current.length > 14) {
      activeStrikesRef.current = activeStrikesRef.current.slice(-14);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (
        canvas.width !== Math.floor(w * dpr) ||
        canvas.height !== Math.floor(h * dpr)
      ) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();

    if (rafRef.current !== null) return;

    let lastFrameTime = performance.now();

    const renderFrame = (frameNow: number) => {
      const dt = Math.min(32, frameNow - lastFrameTime);
      lastFrameTime = frameNow;

      syncSize();
      const curW = window.innerWidth;
      const curH = window.innerHeight;
      ctx.clearRect(0, 0, curW, curH);

      // Dark ominous black-crimson vignette tightening over the screen during active storm
      const veilRemaining = stormVeilUntilRef.current - frameNow;
      if (veilRemaining > 0) {
        const elapsedStorm = frameNow - stormStartRef.current;
        const totalStorm = Math.max(1, stormVeilUntilRef.current - stormStartRef.current);
        const fadeIn = Math.min(1, elapsedStorm / 90);
        const fadeOut = Math.min(1, veilRemaining / 520);
        const veilStrength = fadeIn * fadeOut * (1 - (elapsedStorm / totalStorm) * 0.25);

        const vig = ctx.createRadialGradient(
          curW * 0.5,
          curH * 0.45,
          Math.min(curW, curH) * 0.14,
          curW * 0.5,
          curH * 0.45,
          Math.max(curW, curH) * 0.85
        );
        vig.addColorStop(0, `rgba(6, 2, 4, ${0.1 * veilStrength})`);
        vig.addColorStop(0.55, `rgba(8, 2, 4, ${0.34 * veilStrength})`);
        vig.addColorStop(1, `rgba(2, 0, 2, ${0.62 * veilStrength})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, curW, curH);
      }

      const remaining: ActiveStrike[] = [];

      for (const strike of activeStrikesRef.current) {
        const age = frameNow - strike.activateAt;

        if (age < 0) {
          remaining.push(strike);
          continue;
        }

        if (age >= strike.duration) continue;

        if (!strike.pulsed) {
          strike.pulsed = true;
          pulseCbRef.current?.();
        }

        remaining.push(strike);

        const t = age / strike.duration;

        // 1) Razor-fast leader snap across page (0..46ms)
        const leaderRatio = prefersReducedMotion ? 1 : Math.min(1, age / 46);

        // 2) Violent multi-snap strobe envelope (sharp shutter drops & high-voltage restrikes)
        let energy: number;
        if (prefersReducedMotion) {
          energy = (1 - t) * 0.55;
        } else if (age < 46) {
          energy = 0.22 + (age / 46) * 0.78;
        } else if (age < strike.restrike1At) {
          const p = (age - 46) / (strike.restrike1At - 46);
          energy = Math.max(0.1, 1 - Math.pow(p, 0.55) * 0.88);
        } else if (age < strike.restrike1At + 68) {
          const p = (age - strike.restrike1At) / 68;
          energy = 0.12 + Math.sin(p * Math.PI) * 0.82;
        } else if (age < strike.restrike2At) {
          const p =
            (age - (strike.restrike1At + 68)) /
            Math.max(1, strike.restrike2At - (strike.restrike1At + 68));
          energy = Math.max(0.08, 0.26 - p * 0.18);
        } else if (age < strike.restrike2At + 62) {
          const p = (age - strike.restrike2At) / 62;
          energy = 0.1 + Math.sin(p * Math.PI) * 0.68;
        } else if (age < strike.restrike3At) {
          const p =
            (age - (strike.restrike2At + 62)) /
            Math.max(1, strike.restrike3At - (strike.restrike2At + 62));
          energy = Math.max(0.06, 0.2 - p * 0.14);
        } else if (age < strike.restrike3At + 55) {
          const p = (age - strike.restrike3At) / 55;
          energy = 0.08 + Math.sin(p * Math.PI) * 0.44;
        } else {
          const coolStart = strike.restrike3At + 55;
          const cool = (age - coolStart) / Math.max(1, strike.duration - coolStart);
          const flutter = 0.82 + 0.18 * Math.sin(age * 0.11);
          energy = Math.pow(1 - Math.min(1, cool), 2.15) * 0.36 * flutter;
        }

        const isLateCooling =
          !prefersReducedMotion && age > strike.restrike3At + 110;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'butt';
        ctx.lineJoin = 'bevel';

        // Scary crimson-black storm cloud underglow + sharp pure-electric air flash
        if (!prefersReducedMotion && energy > 0.2) {
          const flashAlpha = Math.min(0.16, (energy - 0.2) * 0.18);
          const midX = (strike.originX + strike.targetX) * 0.5;
          const midY = (strike.originY + strike.targetY) * 0.44;
          const cloudFlash = ctx.createRadialGradient(
            midX,
            midY,
            18,
            midX,
            midY,
            Math.max(curW, curH) * 0.88
          );
          cloudFlash.addColorStop(0, `rgba(180, 224, 255, ${flashAlpha * 0.72})`);
          cloudFlash.addColorStop(0.24, `rgba(220, 24, 20, ${flashAlpha * 0.92})`);
          cloudFlash.addColorStop(0.58, `rgba(110, 6, 12, ${flashAlpha * 0.55})`);
          cloudFlash.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = cloudFlash;
          ctx.fillRect(0, 0, curW, curH);
        }

        // Intense discharge node flare at bolt origin (Cinnavolt V or sky anchor)
        const burstRadius = 68 + energy * 48;
        const originGlow = ctx.createRadialGradient(
          strike.originX,
          strike.originY,
          0,
          strike.originX,
          strike.originY,
          burstRadius
        );
        originGlow.addColorStop(0, `rgba(255, 255, 255, ${0.72 * energy})`);
        originGlow.addColorStop(0.18, `rgba(160, 220, 255, ${0.46 * energy})`);
        originGlow.addColorStop(0.45, `rgba(235, 28, 22, ${0.32 * energy})`);
        originGlow.addColorStop(0.78, `rgba(120, 8, 10, ${0.14 * energy})`);
        originGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = originGlow;
        ctx.beginPath();
        ctx.arc(strike.originX, strike.originY, burstRadius, 0, Math.PI * 2);
        ctx.fill();

        // Natural photographic multi-pass rendering: dark-crimson atmospheric scatter -> pure electric blue-white ion sheath -> razor-sharp white core
        for (const branch of strike.branches) {
          const branchRatio =
            branch.depth === 0
              ? leaderRatio
              : Math.max(
                  0,
                  (leaderRatio - 0.14 * branch.depth) / (1 - 0.14 * branch.depth)
                );

          if (branchRatio <= 0.02) continue;

          const branchEnergy =
            energy *
            branch.intensity *
            (0.88 + 0.12 * Math.sin(age * 0.095 + branch.flickerPhase));

          if (branchEnergy <= 0.015) continue;

          if (isLateCooling) {
            // Dying blood-crimson ember beads along the ionized path
            ctx.strokeStyle = `rgba(215, 24, 18, ${Math.min(0.65, branchEnergy * 1.15)})`;
            strokeCoolingBeads(
              ctx,
              branch.points,
              branch.beadMask,
              Math.max(0.45, branch.thickness * 1.45)
            );
            ctx.strokeStyle = `rgba(255, 165, 90, ${Math.min(0.55, branchEnergy * 0.72)})`;
            strokeCoolingBeads(
              ctx,
              branch.points,
              branch.beadMask,
              Math.max(0.3, branch.thickness * 0.55)
            );
            continue;
          }

          // Pass 1: Deep blood-crimson electric storm aura (wide, subtle)
          ctx.strokeStyle = `rgba(210, 16, 18, ${Math.min(0.28, branchEnergy * 0.25)})`;
          strokeTaperedPolyline(ctx, branch.points, branchRatio, branch.thickness * 7.5);

          // Pass 2: Hot crimson-orange ionized fringe
          ctx.strokeStyle = `rgba(255, 48, 28, ${Math.min(0.45, branchEnergy * 0.42)})`;
          strokeTaperedPolyline(ctx, branch.points, branchRatio, branch.thickness * 3.2);

          // Pass 3: Pure high-voltage ice-blue electric plasma sheath
          ctx.strokeStyle = `rgba(145, 215, 255, ${Math.min(0.86, branchEnergy * 0.85)})`;
          strokeTaperedPolyline(ctx, branch.points, branchRatio, branch.thickness * 1.35);

          // Pass 4: Razor-thin blinding white arc core
          const coreAlpha = Math.pow(branchEnergy, 1.2);
          if (coreAlpha > 0.04) {
            ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(1, coreAlpha * 1.2)})`;
            strokeTaperedPolyline(
              ctx,
              branch.points,
              branchRatio,
              Math.max(0.32, branch.thickness * 0.62)
            );
          }
        }

        // Sharp pinpoint flares at branch split junctions
        if (!prefersReducedMotion && energy > 0.34 && leaderRatio > 0.5) {
          for (const pt of strike.junctions) {
            const nodeR = 11 + energy * 14;
            const nodeGrad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, nodeR);
            nodeGrad.addColorStop(0, `rgba(255, 255, 255, ${0.42 * energy})`);
            nodeGrad.addColorStop(0.35, `rgba(155, 215, 255, ${0.24 * energy})`);
            nodeGrad.addColorStop(0.68, `rgba(225, 22, 18, ${0.14 * energy})`);
            nodeGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = nodeGrad;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, nodeR, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // High-energy terminal ground flash
        if (leaderRatio > 0.94 && energy > 0.16) {
          const tipR = 46 + energy * 30;
          const tipGlow = ctx.createRadialGradient(
            strike.targetX,
            strike.targetY,
            0,
            strike.targetX,
            strike.targetY,
            tipR
          );
          tipGlow.addColorStop(0, `rgba(255, 255, 255, ${0.44 * energy})`);
          tipGlow.addColorStop(0.28, `rgba(150, 215, 255, ${0.28 * energy})`);
          tipGlow.addColorStop(0.62, `rgba(225, 24, 18, ${0.16 * energy})`);
          tipGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = tipGlow;
          ctx.beginPath();
          ctx.arc(strike.targetX, strike.targetY, tipR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Fast ballistic electric sparks
        if (!prefersReducedMotion) {
          for (const sp of strike.sparks) {
            sp.life += dt;
            if (sp.life >= sp.maxLife) continue;

            const spRatio = 1 - sp.life / sp.maxLife;
            sp.x += sp.vx * (dt / 16);
            sp.y += sp.vy * (dt / 16);
            sp.vx *= 0.955;
            sp.vy = sp.vy * 0.955 + 0.052 * (dt / 16);

            const flicker = 0.65 + 0.35 * Math.sin(frameNow * 0.08 + sp.x);
            const alpha = spRatio * flicker;

            if (sp.hue === 'white') {
              ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
            } else if (sp.hue === 'ice') {
              ctx.fillStyle = `rgba(165, 222, 255, ${alpha})`;
            } else if (sp.hue === 'crimson') {
              ctx.fillStyle = `rgba(255, 42, 28, ${alpha})`;
            } else {
              ctx.fillStyle = `rgba(255, 215, 75, ${alpha})`;
            }

            ctx.beginPath();
            ctx.arc(sp.x, sp.y, sp.size * (0.45 + spRatio * 0.55), 0, Math.PI * 2);
            ctx.fill();
          }
        }

        ctx.restore();
      }

      activeStrikesRef.current = remaining;

      if (remaining.length > 0 || stormVeilUntilRef.current > frameNow) {
        rafRef.current = requestAnimationFrame(renderFrame);
      } else {
        ctx.clearRect(0, 0, curW, curH);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(renderFrame);
  }, [storms]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
};
