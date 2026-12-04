import React from 'react';

const StatCard = ({ label, value, valueClass = 'text-white', note, accent }) => (
  <div className={`glass-panel p-5 ${accent}`}>
    <div className="text-xs font-semibold uppercase tracking-wide text-exosignal-text-muted mb-2">
      {label}
    </div>
    <div className={`text-2xl sm:text-3xl font-black font-mono ${valueClass}`}>{value}</div>
    {note && <div className="text-xs text-exosignal-text-muted mt-1.5 leading-snug">{note}</div>}
  </div>
);

export default StatCard;
