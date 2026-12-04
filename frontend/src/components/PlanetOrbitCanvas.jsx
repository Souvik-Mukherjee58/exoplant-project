import React, { useEffect, useState } from 'react';
import { planetsApi } from '../services/api';
import { PLANET_PRESETS, archiveValues } from './planet-orbit/presets';
import { usePlanetCanvas } from './planet-orbit/usePlanetCanvas';
import PlanetHud from './planet-orbit/PlanetHud';
import PresetSelector from './planet-orbit/PresetSelector';
import ParameterGrid from './planet-orbit/ParameterGrid';

// ScientificHonesty.test.jsx imports these two from here.
export { archiveValues, PLANET_PRESETS };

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
  const [selectedKey, setSelectedKey] = useState(initialPlanet);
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

  const { canvasRef, canvasUnavailable, dragHandlers } = usePlanetCanvas({
    planet,
    size,
    interactive,
  });

  const isCompact = size < 280;

  return (
    <div className={`flex flex-col items-center select-none ${className}`}>
      {/* 3D Canvas Container with Drag Prompt */}
      <div
        className="relative group cursor-grab active:cursor-grabbing flex items-center justify-center"
        {...dragHandlers}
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

        {!isCompact && <PlanetHud planet={planet} transitDepth={values.transitDepth} />}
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
          <PresetSelector selectedKey={selectedKey} onSelect={setSelectedKey} />

          {/* Quick Parameters Grid */}
          <ParameterGrid values={values} showNote={!customPlanet} />
        </div>
      )}
    </div>
  );
};

export default PlanetOrbitCanvas;
