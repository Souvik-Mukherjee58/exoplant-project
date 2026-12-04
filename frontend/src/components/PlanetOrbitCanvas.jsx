import React, { useRef, useEffect, useState } from 'react';
import { planetsApi } from '../services/api';

const R_EARTH_PER_R_SUN = 0.009168;

/** Display strings from an API planet; '—' for everything that is missing. */
export function archiveValues(p) {
  const num = (v, digits, unit) => (typeof v === 'number' ? `${v.toFixed(digits)} ${unit}` : '—');
  return {
    radius: num(p?.planet_radius, 2, 'R⊕'),
    teq: num(p?.equilibrium_temperature, 0, 'K'),
    period: num(p?.orbital_period, 1, 'days'),
    transitDepth:
      p?.planet_radius > 0 && p?.stellar_radius > 0
        ? `${(((p.planet_radius * R_EARTH_PER_R_SUN) / p.stellar_radius) ** 2 * 100).toFixed(2)}%`
        : '—',
  };
}

/**
 * Illustration styles. Colours and surfaces are artistic: none of these worlds has been imaged.
 * Physical values are not stored here; they come from the API.
 */
export const PLANET_PRESETS = {
  trappist1e: {
    name: 'TRAPPIST-1 e',
    type: 'Terrestrial size',
    atmosphereColor: 'rgba(56, 189, 248, 0.45)', // Cyan aura
    baseColor: '#0a2342',
    landColor: '#1d5a3a',
    cloudColor: 'rgba(255, 255, 255, 0.65)',
    rings: false,
    banding: false,
    glowHex: '#38bdf8',
  },
  toi700d: {
    name: 'TOI-700 d',
    type: 'Terrestrial size',
    atmosphereColor: 'rgba(16, 185, 129, 0.45)', // Emerald aura
    baseColor: '#083344',
    landColor: '#92400e',
    cloudColor: 'rgba(240, 253, 250, 0.7)',
    rings: false,
    banding: false,
    glowHex: '#10b981',
  },
  k218b: {
    name: 'K2-18 b',
    type: 'Sub-Neptune',
    atmosphereColor: 'rgba(168, 85, 247, 0.55)',
    baseColor: '#1e1b4b',
    landColor: '#312e81',
    cloudColor: 'rgba(216, 180, 254, 0.55)',
    rings: false,
    banding: true,
    glowHex: '#a855f7',
  },
  lhs1140b: {
    name: 'LHS 1140 b',
    type: 'Super-Earth',
    atmosphereColor: 'rgba(56, 189, 248, 0.35)',
    baseColor: '#451a03',
    landColor: '#78350f',
    cloudColor: 'rgba(254, 243, 199, 0.45)',
    rings: false,
    banding: false,
    glowHex: '#f59e0b',
  },
  wasp96b: {
    name: 'WASP-96 b',
    type: 'Hot gas giant',
    atmosphereColor: 'rgba(245, 158, 11, 0.55)',
    baseColor: '#7c2d12',
    landColor: '#b45309',
    cloudColor: 'rgba(254, 215, 170, 0.65)',
    rings: true,
    banding: true,
    glowHex: '#f97316',
  },
};

/**
 * Decorative procedural animation of a planet. It does not show an observed appearance.
 */
const PlanetOrbitCanvas = ({
  initialPlanet = 'trappist1e',
  customPlanet = null,
  size = 360,
  showControls = true,
  interactive = true,
  className = '',
}) => {
  const canvasRef = useRef(null);
  const [selectedKey, setSelectedKey] = useState(initialPlanet);
  const [isRotating] = useState(true);
  const [rotationSpeed] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  // A browser without a 2D canvas context gets a text fallback; the rest of the component still works.
  const [canvasUnavailable, setCanvasUnavailable] = useState(false);
  const rotationAngleRef = useRef(0);
  const cloudAngleRef = useRef(0);
  const transitAngleRef = useRef(0);

  useEffect(() => {
    if (initialPlanet) {
      setSelectedKey(initialPlanet);
    }
  }, [initialPlanet]);

  const preset = PLANET_PRESETS[selectedKey] || PLANET_PRESETS.trappist1e;
  const planet = customPlanet || preset;
  const presetName = customPlanet ? null : preset.name;
  const [archive, setArchive] = useState(null);

  // Preset values come from the API; nothing is shown until they arrive.
  useEffect(() => {
    if (!presetName || !showControls) return undefined;
    let active = true;
    setArchive(null);
    planetsApi
      .getByName(presetName)
      .then((res) => active && setArchive(res))
      .catch(() => active && setArchive(null));
    return () => {
      active = false;
    };
  }, [presetName, showControls]);

  const values = customPlanet || archiveValues(archive);

  // Handle drag interaction
  const handleMouseDown = (e) => {
    if (!interactive) return;
    setIsDragging(true);
    setMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !interactive) return;
    const dx = e.clientX - mousePos.x;
    rotationAngleRef.current += dx * 0.008;
    cloudAngleRef.current += dx * 0.01;
    setMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setCanvasUnavailable(true);
      return undefined;
    }
    let animationFrameId;

    // Canvas coordinate centers
    const width = size;
    const height = size;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const centerX = width / 2;
    const centerY = height / 2;
    const radius = size * 0.36;

    // Pre-generate pseudo-random continent and cloud features for consistent rotation
    const continents = [];
    const numContinents = planet.banding ? 12 : 8;
    for (let i = 0; i < numContinents; i++) {
      continents.push({
        lat: -60 + (i * 120) / numContinents + Math.sin(i * 1.5) * 15,
        lon: (i * 360) / numContinents,
        sizeLat: planet.banding ? 8 : 22 + (i % 3) * 8,
        sizeLon: planet.banding ? 180 : 35 + (i % 4) * 12,
        wobble: 1.5 + (i % 2) * 0.8,
      });
    }

    const clouds = [];
    for (let i = 0; i < 14; i++) {
      clouds.push({
        lat: -70 + (i * 140) / 14 + Math.cos(i) * 10,
        lon: (i * 420) / 14,
        width: 40 + (i % 5) * 15,
        height: 12 + (i % 3) * 6,
      });
    }

    // Render loop
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (isRotating && !isDragging) {
        rotationAngleRef.current += 0.004 * rotationSpeed;
        cloudAngleRef.current += 0.0055 * rotationSpeed;
        transitAngleRef.current += 0.015 * rotationSpeed;
      }

      const rot = rotationAngleRef.current;
      const cloudRot = cloudAngleRef.current;
      const transitRot = transitAngleRef.current;

      // ─── 1. ATMOSPHERIC RAYLEIGH SCATTERING GLOW (Outer Aura) ───
      const glowGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        radius * 0.9,
        centerX,
        centerY,
        radius * 1.35
      );
      glowGrad.addColorStop(0, planet.atmosphereColor);
      glowGrad.addColorStop(0.5, planet.atmosphereColor.replace(/[\d.]+\)$/, '0.15)'));
      glowGrad.addColorStop(1, 'transparent');

      ctx.save();
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // ─── 2. PLANETARY SPHERICAL BODY (Clipping path) ───
      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.clip();

      // 2a. Base Planetary Ocean/Crust Background
      ctx.fillStyle = planet.baseColor;
      ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);

      // 2b. Continents / Atmospheric Bands mapped to 3D Sphere
      ctx.fillStyle = planet.landColor;
      continents.forEach((cont) => {
        // Compute relative longitude with rotation
        const currentLon = ((cont.lon + (rot * 180) / Math.PI) % 360) - 180;
        // Only draw when on visible side facing observer (-90 to +90 deg)
        if (currentLon > -100 && currentLon < 100) {
          const latRad = (cont.lat * Math.PI) / 180;
          const lonRad = (currentLon * Math.PI) / 180;

          // Orthographic projection math
          const x = centerX + radius * Math.cos(latRad) * Math.sin(lonRad);
          const y = centerY - radius * Math.sin(latRad);
          const scale = Math.cos(lonRad); // Foreshortening towards sphere limb

          if (scale > 0) {
            ctx.beginPath();
            ctx.ellipse(
              x,
              y,
              Math.max(2, cont.sizeLon * radius * 0.018 * scale),
              Math.max(2, cont.sizeLat * radius * 0.018),
              0,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        }
      });

      // 2c. Swirling Cloud Layer (Differentially rotating)
      ctx.fillStyle = planet.cloudColor;
      clouds.forEach((cloud) => {
        const currentLon = ((cloud.lon + (cloudRot * 180) / Math.PI) % 360) - 180;
        if (currentLon > -95 && currentLon < 95) {
          const latRad = (cloud.lat * Math.PI) / 180;
          const lonRad = (currentLon * Math.PI) / 180;

          const x = centerX + radius * Math.cos(latRad) * Math.sin(lonRad);
          const y = centerY - radius * Math.sin(latRad);
          const scale = Math.cos(lonRad);

          if (scale > 0) {
            ctx.beginPath();
            ctx.ellipse(
              x,
              y,
              Math.max(3, cloud.width * radius * 0.012 * scale),
              Math.max(2, cloud.height * radius * 0.012),
              -0.15,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        }
      });

      // 2d. 3D Spherical Day/Night Terminator Shadow (Host Star Sunlight)
      // Light source comes from top-left (10 o'clock)
      const lightX = centerX - radius * 0.4;
      const lightY = centerY - radius * 0.4;
      const shadowGrad = ctx.createRadialGradient(
        lightX,
        lightY,
        radius * 0.1,
        centerX,
        centerY,
        radius * 1.05
      );
      shadowGrad.addColorStop(0, 'rgba(255, 255, 255, 0.18)'); // Specular highlight
      shadowGrad.addColorStop(0.5, 'rgba(0, 0, 0, 0.0)'); // Midtones
      shadowGrad.addColorStop(0.75, 'rgba(2, 6, 23, 0.65)'); // Penumbra terminator
      shadowGrad.addColorStop(1, 'rgba(1, 2, 8, 0.96)'); // Nightside umbra

      ctx.fillStyle = shadowGrad;
      ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);

      // 2e. Atmospheric Edge Scattering (Fresnel Rim Glow inside limb)
      const rimGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        radius * 0.85,
        centerX,
        centerY,
        radius
      );
      rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      rimGrad.addColorStop(0.7, planet.atmosphereColor.replace(/[\d.]+\)$/, '0.3)'));
      rimGrad.addColorStop(1, planet.atmosphereColor);

      ctx.fillStyle = rimGrad;
      ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);

      ctx.restore(); // End clipping

      // ─── 3. PLANETARY RINGS (Optional, e.g. for WASP-96 b) ───
      if (planet.rings) {
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(-0.35); // Tilt 20 degrees
        ctx.scale(1, 0.28); // Flatten into 3D ellipse perspective

        const ringGrad = ctx.createRadialGradient(0, 0, radius * 1.25, 0, 0, radius * 1.9);
        ringGrad.addColorStop(0, 'rgba(251, 191, 36, 0.0)');
        ringGrad.addColorStop(0.3, 'rgba(251, 191, 36, 0.4)');
        ringGrad.addColorStop(0.6, 'rgba(245, 158, 11, 0.15)');
        ringGrad.addColorStop(0.85, 'rgba(217, 119, 6, 0.45)');
        ringGrad.addColorStop(1, 'rgba(217, 119, 6, 0.0)');

        ctx.strokeStyle = ringGrad;
        ctx.lineWidth = radius * 0.65;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 1.55, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // ─── 4. TRANSIT SPECTROSCOPY ORBITAL PATH & PHOTOMETRIC BEACON ───
      ctx.save();
      const orbitA = radius * 1.45;
      const orbitB = radius * 0.45;

      // Orbital ellipse path line
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, orbitA, orbitB, -0.22, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 6]);
      ctx.stroke();

      // Orbital Transit Beacon (Telescope line of sight indicator)
      const beaconX =
        centerX +
        orbitA * Math.cos(transitRot) * Math.cos(-0.22) -
        orbitB * Math.sin(transitRot) * Math.sin(-0.22);
      const beaconY =
        centerY +
        orbitA * Math.cos(transitRot) * Math.sin(-0.22) +
        orbitB * Math.sin(transitRot) * Math.cos(-0.22);

      // Beacon glow
      const bGlow = ctx.createRadialGradient(beaconX, beaconY, 1, beaconX, beaconY, 12);
      bGlow.addColorStop(0, '#ffffff');
      bGlow.addColorStop(0.4, planet.glowHex);
      bGlow.addColorStop(1, 'transparent');

      ctx.fillStyle = bGlow;
      ctx.beginPath();
      ctx.arc(beaconX, beaconY, 12, 0, Math.PI * 2);
      ctx.fill();

      // Beacon center dot
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(beaconX, beaconY, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [selectedKey, isRotating, rotationSpeed, isDragging, size, customPlanet, planet]);

  const isCompact = size < 280;

  return (
    <div className={`flex flex-col items-center select-none ${className}`}>
      {/* 3D Canvas Container with Drag Prompt */}
      <div
        className="relative group cursor-grab active:cursor-grabbing flex items-center justify-center"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {canvasUnavailable ? (
          <div
            style={{ width: `${size}px`, height: `${size}px` }}
            className="flex items-center justify-center p-6 text-center font-mono text-xs text-exosignal-text-muted"
          >
            Orbit view unavailable: this browser cannot draw the planet canvas.
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            style={{ width: `${size}px`, height: `${size}px` }}
            className="transition-transform duration-300 group-hover:scale-105"
          />
        )}

        {/* Floating Planetary HUD Badge - positioned cleanly in top-left */}
        {!isCompact && (
          <div className="absolute top-2 left-2 pointer-events-none bg-space-overlay border border-exosignal-cyan/30 rounded-xl px-2.5 py-1 backdrop-blur-md font-mono text-[11px] shadow-lg max-w-[55%] z-10">
            <div className="text-exosignal-cyan font-bold tracking-wider flex items-center space-x-1.5 truncate">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
              <span className="truncate">{planet.name}</span>
            </div>
            <div className="text-[10px] text-exosignal-text-muted mt-0.5 truncate">
              {planet.type}
            </div>
          </div>
        )}

        {/* Orbiting Transit Telemetry Chip - positioned cleanly in bottom-right */}
        {!isCompact && (
          <div className="absolute bottom-2 right-2 pointer-events-none bg-space-overlay border border-exosignal-cyan/30 rounded-xl px-2.5 py-1 backdrop-blur-md font-mono text-[10px] text-right max-w-[40%] z-10">
            <span className="text-exosignal-text-muted block text-[9px]">(Rp/R★)²</span>
            <span className="text-emerald-400 font-bold text-xs">{values.transitDepth}</span>
          </div>
        )}
      </div>

      {/* Dedicated hint text completely separated below the canvas container - no overlap at 1440px or 390px */}
      {!canvasUnavailable && (
        <div className="w-full text-center mt-2 pointer-events-none">
          <span className="inline-block bg-space-inset text-exosignal-cyan font-mono text-[10px] px-3 py-1 rounded-full border border-exosignal-cyan/30 shadow-neon-cyan">
            ✦ Drag to rotate 3D exoplanet ✦
          </span>
        </div>
      )}

      {/* Preset Target Selector Pills & Rotation Speed */}
      {showControls && (
        <div className="w-full mt-4 space-y-3">
          {/* Target Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {Object.entries(PLANET_PRESETS).map(([key, p]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedKey(key)}
                className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold transition-all flex items-center space-x-1.5 ${
                  selectedKey === key
                    ? 'bg-exosignal-cyan/25 text-white border border-exosignal-cyan shadow-neon-cyan scale-105'
                    : 'bg-space-inset text-exosignal-text-muted hover:text-white border border-exosignal-cyan/15 hover:border-exosignal-cyan/40'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: p.glowHex }}
                ></span>
                <span>{p.name}</span>
              </button>
            ))}
          </div>

          {/* Quick Parameters Grid */}
          {!customPlanet && (
            <p className="text-[10px] text-exosignal-text-muted font-mono mb-1">
              Artistic illustration. Values below: NASA Exoplanet Archive via the API.
            </p>
          )}
          <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs bg-space-inset p-2.5 rounded-xl border border-exosignal-cyan/15">
            <div>
              <span className="text-[10px] text-exosignal-text-muted block">Radius</span>
              <span className="text-white font-bold">{values.radius}</span>
            </div>
            <div>
              <span className="text-[10px] text-exosignal-text-muted block">Equilibrium Temp</span>
              <span className="text-exosignal-cyan font-bold">{values.teq}</span>
            </div>
            <div>
              <span className="text-[10px] text-exosignal-text-muted block">Period</span>
              <span className="text-emerald-400 font-bold">{values.period}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlanetOrbitCanvas;
