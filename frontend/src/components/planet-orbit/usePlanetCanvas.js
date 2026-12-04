import { useEffect, useRef, useState } from 'react';
import { buildClouds, buildContinents } from './orbitMath';
import { drawPlanet } from './drawPlanet';

/**
 * The 2D canvas, its animation loop and the drag-to-rotate handlers. A browser without a 2D context gets
 * canvasUnavailable instead of an animation.
 */
export const usePlanetCanvas = ({ planet, size, interactive }) => {
  const canvasRef = useRef(null);
  const [isRotating] = useState(true);
  const [rotationSpeed] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [canvasUnavailable, setCanvasUnavailable] = useState(false);
  const rotationAngleRef = useRef(0);
  const cloudAngleRef = useRef(0);
  const transitAngleRef = useRef(0);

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
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    // Pre-generate pseudo-random continent and cloud features for consistent rotation
    const continents = buildContinents(planet.banding);
    const clouds = buildClouds();

    // Render loop
    const render = () => {
      ctx.clearRect(0, 0, size, size);

      if (isRotating && !isDragging) {
        rotationAngleRef.current += 0.004 * rotationSpeed;
        cloudAngleRef.current += 0.0055 * rotationSpeed;
        transitAngleRef.current += 0.015 * rotationSpeed;
      }

      drawPlanet(ctx, {
        planet,
        continents,
        clouds,
        rot: rotationAngleRef.current,
        cloudRot: cloudAngleRef.current,
        transitRot: transitAngleRef.current,
        centerX: size / 2,
        centerY: size / 2,
        radius: size * 0.36,
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isRotating, rotationSpeed, isDragging, size, planet]);

  return {
    canvasRef,
    canvasUnavailable,
    dragHandlers: {
      onMouseDown: handleMouseDown,
      onMouseMove: handleMouseMove,
      onMouseUp: handleMouseUp,
      onMouseLeave: handleMouseUp,
    },
  };
};
