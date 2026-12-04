import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import SectionDivider from '../../components/SectionDivider';

/** TSM of the first ten against the Kempton cutoffs. */
const TsmChart = ({ top10ChartData }) => (
  <div className="space-y-4">
    <SectionDivider
      number="02"
      title="Top 10 Transmission Spectroscopy Metric (TSM) vs Kempton Thresholds"
      subtitle="The TSM of each planet and the cutoff that Kempton et al. (2018) suggest for its size class; not a feasibility study"
      badge="TSM"
      accent="cyan"
    />

    <div className="divided-compartment p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-exosignal-cyan/15 pb-3 gap-2">
        <div>
          <div className="text-xs font-mono text-exosignal-cyan uppercase tracking-wider font-bold mb-1">
            Transmission Spectroscopy Metric
          </div>
          <h3 className="text-xl font-bold font-display text-white">TSM of the First Ten</h3>
        </div>
        <span className="text-xs font-mono text-amber-400">
          ● TSM and the cutoff suggested by Kempton et al. (2018)
        </span>
      </div>

      <div className="h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={top10ChartData} margin={{ top: 10, right: 30, left: 10, bottom: 25 }}>
            <defs>
              <linearGradient id="cyanGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity={1} />
                <stop offset="100%" stopColor="#0284c7" stopOpacity={0.6} />
              </linearGradient>
              <linearGradient id="amberGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity={1} />
                <stop offset="100%" stopColor="#d97706" stopOpacity={0.6} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#131c38" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: '#f8fafc', fontSize: 11, fontFamily: 'JetBrains Mono' }}
              axisLine={{ stroke: '#1e293b' }}
              angle={-15}
              textAnchor="end"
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
            />
            <Legend
              wrapperStyle={{
                paddingTop: '15px',
                fontFamily: 'JetBrains Mono',
                fontSize: '11px',
              }}
            />
            <Bar dataKey="tsm" name="TSM" fill="url(#cyanGradient)" radius={[4, 4, 0, 0]} />
            <Bar
              dataKey="threshold"
              name="Kempton et al. (2018) cutoff"
              fill="url(#amberGradient)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  </div>
);

export default TsmChart;
