import {
  beaconPosition,
  orbitEllipse,
  projectOnSphere,
  rotatedLongitude,
  withAlpha,
} from './orbitMath';

// One frame of the decorative planet, drawn on a 2D canvas context. The geometry comes from orbitMath.

/** 1. Atmospheric Rayleigh scattering glow (outer aura). */
const drawAura = (ctx, { planet, centerX, centerY, radius }) => {
  const glowGrad = ctx.createRadialGradient(
    centerX,
    centerY,
    radius * 0.9,
    centerX,
    centerY,
    radius * 1.35
  );
  glowGrad.addColorStop(0, planet.atmosphereColor);
  glowGrad.addColorStop(0.5, withAlpha(planet.atmosphereColor, '0.15'));
  glowGrad.addColorStop(1, 'transparent');

  ctx.save();
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius * 1.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

/** 2b. Continents or atmospheric bands mapped onto the sphere; only the side facing the observer is drawn. */
const drawContinents = (ctx, { planet, continents, rot, centerX, centerY, radius }) => {
  ctx.fillStyle = planet.landColor;
  continents.forEach((cont) => {
    const currentLon = rotatedLongitude(cont.lon, rot);
    // Only draw when on visible side facing observer (-90 to +90 deg)
    if (currentLon > -100 && currentLon < 100) {
      const { x, y, scale } = projectOnSphere(cont.lat, currentLon, centerX, centerY, radius);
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
};

/** 2c. Swirling cloud layer (differentially rotating). */
const drawClouds = (ctx, { planet, clouds, cloudRot, centerX, centerY, radius }) => {
  ctx.fillStyle = planet.cloudColor;
  clouds.forEach((cloud) => {
    const currentLon = rotatedLongitude(cloud.lon, cloudRot);
    if (currentLon > -95 && currentLon < 95) {
      const { x, y, scale } = projectOnSphere(cloud.lat, currentLon, centerX, centerY, radius);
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
};

/** 2d. Day/night terminator shading (host star light from the top left) and 2e. the Fresnel rim glow inside the limb. */
const drawShading = (ctx, { planet, centerX, centerY, radius }) => {
  const lightX = centerX - radius * 0.4;
  const lightY = centerY - radius * 0.4;
  const terminatorGrad = ctx.createRadialGradient(
    lightX,
    lightY,
    radius * 0.1,
    centerX,
    centerY,
    radius * 1.05
  );
  terminatorGrad.addColorStop(0, 'rgba(255, 255, 255, 0.18)'); // Specular highlight
  terminatorGrad.addColorStop(0.5, 'rgba(0, 0, 0, 0.0)'); // Midtones
  terminatorGrad.addColorStop(0.75, 'rgba(2, 6, 23, 0.65)'); // Penumbra terminator
  terminatorGrad.addColorStop(1, 'rgba(1, 2, 8, 0.96)'); // Nightside umbra

  ctx.fillStyle = terminatorGrad;
  ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);

  const rimGrad = ctx.createRadialGradient(
    centerX,
    centerY,
    radius * 0.85,
    centerX,
    centerY,
    radius
  );
  rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  rimGrad.addColorStop(0.7, withAlpha(planet.atmosphereColor, '0.3'));
  rimGrad.addColorStop(1, planet.atmosphereColor);

  ctx.fillStyle = rimGrad;
  ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);
};

/** 2. The spherical body, clipped to its disc. */
const drawBody = (ctx, frame) => {
  const { planet, centerX, centerY, radius } = frame;
  ctx.save();
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.clip();

  // 2a. Base planetary ocean/crust background
  ctx.fillStyle = planet.baseColor;
  ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);

  drawContinents(ctx, frame);
  drawClouds(ctx, frame);
  drawShading(ctx, frame);
  ctx.restore(); // End clipping
};

/** 3. Planetary rings (optional, e.g. for WASP-96 b). */
const drawRings = (ctx, { centerX, centerY, radius }) => {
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
};

/** 4. Transit spectroscopy orbital path and photometric beacon. */
const drawOrbit = (ctx, { planet, transitRot, centerX, centerY, radius }) => {
  ctx.save();
  const { a: orbitA, b: orbitB, tilt } = orbitEllipse(radius);

  // Orbital ellipse path line
  ctx.beginPath();
  ctx.ellipse(centerX, centerY, orbitA, orbitB, tilt, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 6]);
  ctx.stroke();

  // Orbital Transit Beacon (Telescope line of sight indicator)
  const { x: beaconX, y: beaconY } = beaconPosition(
    centerX,
    centerY,
    orbitA,
    orbitB,
    transitRot,
    tilt
  );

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
};

/**
 * Draws one frame. `frame` has the planet style, the pre-built continents and clouds, the three rotation angles
 * (radians) and the centre and radius in canvas units.
 */
export const drawPlanet = (ctx, frame) => {
  drawAura(ctx, frame);
  drawBody(ctx, frame);
  if (frame.planet.rings) drawRings(ctx, frame);
  drawOrbit(ctx, frame);
};
