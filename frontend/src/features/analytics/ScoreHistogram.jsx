import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import SectionDivider from '../../components/SectionDivider';

/** Section 02: the heuristic score histogram. */
const ScoreHistogram = ({ priorityChartData }) => (
  <div className="space-y-4">
    <SectionDivider
      number="02"
      title="Heuristic Score Distribution"
      subtitle="Heuristic composite of all catalogue planets; not used for the ranking"
      badge="HISTOGRAM"
      accent="purple"
    />

    <div className="divided-compartment">
      <div className="compartment-header">
        <div>
          <h3 className="text-base font-bold font-display text-white">Heuristic Score Frequency</h3>
          <p className="text-xs font-mono text-exosignal-text-muted">
            Number of catalogue planets per heuristic score range
          </p>
        </div>
        <span className="text-xs font-mono px-3 py-1 rounded-full bg-space-inset border border-exosignal-cyan/20 text-exosignal-cyan">
          5 Bins (0–100)
        </span>
      </div>

      <div className="p-6">
        <div className="h-72 w-full">
          {priorityChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={priorityChartData}
                margin={{ top: 10, right: 20, left: 0, bottom: 20 }}
              >
                <defs>
                  <linearGradient id="scoreCyanGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity={1} />
                    <stop offset="100%" stopColor="#0284c7" stopOpacity={0.6} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#131c38" vertical={false} />
                <XAxis
                  dataKey="range"
                  tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#1e293b' }}
                />
                <YAxis
                  tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#1e293b' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#070a16',
                    borderColor: '#38bdf8',
                    borderRadius: '12px',
                    color: '#ffffff',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '12px',
                    boxShadow: '0 0 20px rgba(56, 189, 248, 0.25)',
                  }}
                  formatter={(val) => [`${val} planets`, 'Population']}
                />
                <Bar dataKey="count" fill="url(#scoreCyanGrad)" radius={[4, 4, 0, 0]}>
                  {priorityChartData.map((_, i) => (
                    <Cell
                      key={`cell-${i}`}
                      fill={i === 4 ? '#10b981' : i === 3 ? '#38bdf8' : 'url(#scoreCyanGrad)'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-exosignal-text-muted font-mono text-xs">
              No priority distribution data available
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
);

export default ScoreHistogram;
