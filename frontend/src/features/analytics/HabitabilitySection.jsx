import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import SectionDivider from '../../components/SectionDivider';

/** Section 03: habitable zone classes and discovery methods. */
const HabitabilitySection = ({ hzDistribution, discoveryDistribution }) => (
  <div className="space-y-6">
    <SectionDivider
      number="03"
      title="Habitable zone and discovery methods"
      subtitle="How many planets fall in each habitable-zone class, and how they were discovered"
      badge="CLASSIFICATION"
      accent="emerald"
    />

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Habitable Zone Breakdown */}
      <div className="divided-compartment">
        <div className="compartment-header">
          <div>
            <h3 className="text-base font-bold font-display text-white">
              Habitable Zone Alignment
            </h3>
            <p className="text-xs font-mono text-exosignal-text-muted">
              Stellar flux boundaries of Kopparapu et al.
            </p>
          </div>
          <span className="text-xs font-mono px-3 py-1 rounded-full bg-space-inset border border-emerald-500/30 text-emerald-400">
            Circumstellar HZ
          </span>
        </div>

        <div className="p-6">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={hzDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  dataKey="value"
                  nameKey="name"
                >
                  {hzDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#070a16',
                    borderColor: '#a855f7',
                    borderRadius: '12px',
                    color: '#ffffff',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '12px',
                    boxShadow: '0 0 20px rgba(168, 85, 247, 0.25)',
                  }}
                  formatter={(val, name, item) => [
                    `${val} targets (${item?.payload?.percentage ?? '—'}%)`,
                    name,
                  ]}
                />
                <Legend
                  formatter={(name, entry) => `${name}: ${entry?.payload?.percentage ?? '—'}%`}
                  wrapperStyle={{
                    paddingTop: '10px',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '11px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Discovery Method Breakdown */}
      {discoveryDistribution.length > 0 && (
        <div className="divided-compartment">
          <div className="compartment-header">
            <div>
              <h3 className="text-base font-bold font-display text-white">Detection Methods</h3>
              <p className="text-xs font-mono text-exosignal-text-muted">
                Transit, radial velocity, microlensing, and direct imaging counts
              </p>
            </div>
            <span className="text-xs font-mono px-3 py-1 rounded-full bg-space-inset border border-purple-500/30 text-purple-300">
              Observation Techniques
            </span>
          </div>

          <div className="p-6">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={discoveryDistribution}
                  layout="vertical"
                  margin={{ top: 5, right: 16, left: 0, bottom: 5 }}
                >
                  <defs>
                    <linearGradient id="purpleHorizontalGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.8} />
                      <stop offset="100%" stopColor="#a855f7" stopOpacity={1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#131c38" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                    axisLine={{ stroke: '#1e293b' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="method"
                    tick={{ fill: '#f8fafc', fontSize: 9, fontFamily: 'JetBrains Mono' }}
                    axisLine={{ stroke: '#1e293b' }}
                    width={170}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#070a16',
                      borderColor: '#a855f7',
                      borderRadius: '12px',
                      color: '#ffffff',
                      fontFamily: 'JetBrains Mono',
                      fontSize: '12px',
                    }}
                    formatter={(val) => [`${val} planets`, 'Count']}
                  />
                  <Bar dataKey="count" fill="url(#purpleHorizontalGrad)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  </div>
);

export default HabitabilitySection;
