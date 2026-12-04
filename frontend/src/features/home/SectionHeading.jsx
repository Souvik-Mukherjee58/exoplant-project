import React from 'react';

/** A plain section heading: one title, one sentence of context. */
const SectionHeading = ({ title, children, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
    <div className="max-w-3xl">
      <h2 className="text-2xl sm:text-3xl font-bold text-white font-display">{title}</h2>
      {children && (
        <p className="mt-1.5 text-sm text-exosignal-text-secondary leading-relaxed">{children}</p>
      )}
    </div>
    {action}
  </div>
);

export default SectionHeading;
