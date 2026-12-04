import React from 'react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
} from 'recharts';
import SectionDivider from '../../components/SectionDivider';

/** Section 04: the PCA projection of the catalogue. */
const PcaSection = ({ pcaChartPoints }) => (
  <div className="space-y-4">
    <SectionDivider
      number="04"
      title="PCA Feature Space & Outlier Projection"
      subtitle="Exploratory: outliers are unusual or uncertain catalogue entries, not evidence of anything artificial"
      badge="ISOLATION FOREST"
      accent="amber"
    />

    <div className="divided-compartment">
      <div className="compartment-header">
        <div>
          <h3 className="text-base font-bold font-display text-white">PCA 2D Projection</h3>
          <p className="text-xs font-mono text-exosignal-text-muted">
            First two principal components of a sample of the catalogue. Hover a point for its
            anomaly score.
          </p>
        </div>
        <span className="text-xs font-mono px-3 py-1 rounded-full bg-space-inset border border-amber-500/30 text-amber-300">
          {pcaChartPoints.length} Project Targets
        </span>
      </div>

      <div className="p-6">
        <div className="h-96 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart
              data={pcaChartPoints}
              margin={{ top: 10, right: 20, left: 0, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#131c38" />
              <XAxis
                type="number"
                dataKey="x"
                name="PC1"
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: '#1e293b' }}
              />
              <YAxis
                type="number"
                dataKey="y"
                name="PC2"
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: '#1e293b' }}
              />
              <Tooltip
                cursor={{ pointer: true }}
                contentStyle={{
                  backgroundColor: '#070a16',
                  borderColor: '#38bdf8',
                  borderRadius: '12px',
                  color: '#ffffff',
                  fontFamily: 'JetBrains Mono',
                  fontSize: '11px',
                  boxShadow: '0 0 20px rgba(56, 189, 248, 0.25)',
                }}
                formatter={(value, name, props) => [
                  <div key="name" className="font-bold text-white mb-1">
                    {props.payload.name}
                  </div>,
                  <div key="pc1">PC1: {props.payload.x}</div>,
                  <div key="pc2">PC2: {props.payload.y}</div>,
                  <div key="anomaly">Anomaly Score: {props.payload.anomaly ?? '—'}</div>,
                  <div key="heuristic">Heuristic score: {props.payload.heuristic ?? '—'}</div>,
                  <div key="hz">HZ: {props.payload.hz}</div>,
                ]}
              />
              <Scatter dataKey="y" fill="#38bdf8" shape="circle" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  </div>
);

export default PcaSection;
