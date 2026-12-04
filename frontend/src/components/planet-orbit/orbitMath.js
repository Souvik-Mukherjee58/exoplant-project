/** Pure maths of the decorative planet drawing: no canvas, no React. */

/** Longitude in degrees as seen by the observer: the base longitude turned by the rotation (radians). */
export const rotatedLongitude = (lon, rotationRad) =>
  ((lon + (rotationRad * 180) / Math.PI) % 360) - 180;

/** Orthographic projection of a latitude/longitude (degrees) on a sphere; scale is the foreshortening (<= 0: far side). */
export const projectOnSphere = (latDeg, lonDeg, centerX, centerY, radius) => {
  const latRad = (latDeg * Math.PI) / 180;
  const lonRad = (lonDeg * Math.PI) / 180;
  return {
    x: centerX + radius * Math.cos(latRad) * Math.sin(lonRad),
    y: centerY - radius * Math.sin(latRad),
    scale: Math.cos(lonRad),
  };
};

/** Pseudo-random continents (or wide bands) laid out deterministically, so that the rotation stays consistent. */
export const buildContinents = (banding) => {
  const continents = [];
  const numContinents = banding ? 12 : 8;
  for (let i = 0; i < numContinents; i++) {
    continents.push({
      lat: -60 + (i * 120) / numContinents + Math.sin(i * 1.5) * 15,
      lon: (i * 360) / numContinents,
      sizeLat: banding ? 8 : 22 + (i % 3) * 8,
      sizeLon: banding ? 180 : 35 + (i % 4) * 12,
      wobble: 1.5 + (i % 2) * 0.8,
    });
  }
  return continents;
};

/** Cloud patches, laid out deterministically like the continents. */
export const buildClouds = () => {
  const clouds = [];
  for (let i = 0; i < 14; i++) {
    clouds.push({
      lat: -70 + (i * 140) / 14 + Math.cos(i) * 10,
      lon: (i * 420) / 14,
      width: 40 + (i % 5) * 15,
      height: 12 + (i % 3) * 6,
    });
  }
  return clouds;
};

/** The tilted orbit ellipse around a planet of the given radius. */
export const orbitEllipse = (radius) => ({ a: radius * 1.45, b: radius * 0.45, tilt: -0.22 });

/** A point on a tilted ellipse around (centerX, centerY) at the given angle. */
export const beaconPosition = (centerX, centerY, a, b, angle, tilt) => ({
  x: centerX + a * Math.cos(angle) * Math.cos(tilt) - b * Math.sin(angle) * Math.sin(tilt),
  y: centerY + a * Math.cos(angle) * Math.sin(tilt) + b * Math.sin(angle) * Math.cos(tilt),
});

/** The same rgba() colour with another alpha. */
export const withAlpha = (rgba, alpha) => rgba.replace(/[\d.]+\)$/, `${alpha})`);
