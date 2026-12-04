import React from 'react';

// The API status chip. Below the xl breakpoint the desktop group is hidden, so the mobile drawer shows it as well.
export const StatusChip = ({ ok, textClass }) => (
  <div
    className="glass-pill text-xs font-mono text-exosignal-text-secondary"
    aria-label="API status"
  >
    <span className={`pulsing-dot ${ok ? 'emerald' : 'cyan'}`}></span>
    <span className={textClass}>{ok ? 'API online' : 'API unknown'}</span>
  </div>
);

export default StatusChip;
