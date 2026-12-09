import React, { useMemo, useState } from 'react';
import { BenchmarkDataRow } from '../../types';
import { normalizeAlgorithmKey, NormalizedAlgorithmKey } from '../../utils/telemetry';

export interface BenchmarkChartProps {
  title: string;
  subtitle: string;
  metricKey: 'execution_time' | 'comparisons' | 'shifts';
  unit?: string;
  rows: BenchmarkDataRow[];
  visibleAlgorithms: Record<NormalizedAlgorithmKey, boolean>;
}

export const ALGORITHM_CHART_SERIES: {
  key: NormalizedAlgorithmKey;
  label: string;
  color: string;
}[] = [
  { key: 'naive', label: 'Naive', color: '#f43f5e' },
  { key: 'kmp', label: 'KMP', color: '#818cf8' },
  { key: 'rabin_karp', label: 'Rabin-Karp', color: '#22d3ee' },
  { key: 'boyer_moore', label: 'Boyer-Moore', color: '#fbbf24' },
];

function formatAxisNumber(value: number, isTime: boolean): string {
  if (isTime) {
    return value >= 10 ? value.toFixed(1) : value.toFixed(2);
  }
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}k`;
  return String(Math.round(value));
}

export const BenchmarkChart: React.FC<BenchmarkChartProps> = ({
  title,
  subtitle,
  metricKey,
  unit = '',
  rows,
  visibleAlgorithms,
}) => {
  const [hoveredPoint, setHoveredPoint] = useState<{
    algoLabel: string;
    color: string;
    size: number;
    value: number;
    x: number;
    y: number;
  } | null>(null);

  const sizes = useMemo(() => {
    const unique = Array.from(new Set(rows.map((r) => r.text_size)));
    return unique.sort((a, b) => a - b);
  }, [rows]);

  const seriesData = useMemo(() => {
    const byAlgo = new Map<NormalizedAlgorithmKey, Map<number, number>>();
    for (const row of rows) {
      const key = normalizeAlgorithmKey(row.algorithm);
      if (!key || !visibleAlgorithms[key]) continue;
      if (!byAlgo.has(key)) byAlgo.set(key, new Map());
      byAlgo.get(key)!.set(row.text_size, row[metricKey]);
    }
    return ALGORITHM_CHART_SERIES.filter((s) => byAlgo.has(s.key)).map((s) => ({
      ...s,
      points: sizes
        .filter((sz) => byAlgo.get(s.key)!.has(sz))
        .map((sz) => ({ size: sz, value: byAlgo.get(s.key)!.get(sz)! })),
    }));
  }, [rows, metricKey, sizes, visibleAlgorithms]);

  const maxValue = useMemo(() => {
    let max = 0;
    for (const series of seriesData) {
      for (const pt of series.points) {
        if (pt.value > max) max = pt.value;
      }
    }
    return max > 0 ? max : 1;
  }, [seriesData]);

  const width = 560;
  const height = 250;
  const pad = { top: 20, right: 20, bottom: 38, left: 60 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const getX = (size: number): number => {
    if (sizes.length <= 1) return pad.left + plotW / 2;
    const minSize = sizes[0];
    const maxSize = sizes[sizes.length - 1];
    if (maxSize === minSize) return pad.left + plotW / 2;
    return pad.left + ((size - minSize) / (maxSize - minSize)) * plotW;
  };

  const getY = (val: number): number => {
    return pad.top + plotH - (val / maxValue) * plotH;
  };

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const isTime = metricKey === 'execution_time';

  return (
    <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-md space-y-3 ui-card-hover">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white">{title}</h3>
          <p className="text-xs text-slate-400">{subtitle}</p>
        </div>
        {hoveredPoint && (
          <div className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[11px] font-mono text-slate-200 shrink-0">
            <span style={{ color: hoveredPoint.color }} className="font-bold">
              {hoveredPoint.algoLabel}
            </span>{' '}
            (n={hoveredPoint.size}):{' '}
            <strong>
              {isTime ? hoveredPoint.value.toFixed(4) : hoveredPoint.value.toLocaleString()}
              {unit ? ` ${unit}` : ''}
            </strong>
          </div>
        )}
      </div>

      {seriesData.length === 0 ? (
        <div className="h-[210px] flex items-center justify-center rounded-xl bg-slate-950/60 border border-slate-800/60 text-xs text-slate-500 font-mono">
          No visible algorithm series selected.
        </div>
      ) : (
        <div className="relative w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto min-w-[360px]"
            role="img"
            aria-label={title}
          >
            {/* Horizontal grid lines & Y ticks */}
            {yTicks.map((ratio) => {
              const tickVal = maxValue * ratio;
              const y = getY(tickVal);
              return (
                <g key={ratio}>
                  <line
                    x1={pad.left}
                    x2={width - pad.right}
                    y1={y}
                    y2={y}
                    stroke="#1e293b"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={pad.left - 8}
                    y={y + 4}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="10"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    {formatAxisNumber(tickVal, isTime)}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line
              x1={pad.left}
              x2={pad.left}
              y1={pad.top}
              y2={height - pad.bottom}
              stroke="#334155"
            />
            <line
              x1={pad.left}
              x2={width - pad.right}
              y1={height - pad.bottom}
              y2={height - pad.bottom}
              stroke="#334155"
            />

            {/* X-axis labels */}
            {sizes.map((sz) => {
              const x = getX(sz);
              return (
                <text
                  key={sz}
                  x={x}
                  y={height - pad.bottom + 16}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="10"
                  fontFamily="ui-monospace, SFMono-Regular, monospace"
                >
                  {sz}
                </text>
              );
            })}

            {/* Series lines & data points */}
            {seriesData.map((series) => {
              const pathPoints = series.points
                .map((pt) => `${getX(pt.size)},${getY(pt.value)}`)
                .join(' ');
              return (
                <g key={series.key}>
                  {series.points.length > 1 && (
                    <polyline
                      fill="none"
                      stroke={series.color}
                      strokeWidth="2.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={pathPoints}
                    />
                  )}
                  {series.points.map((pt) => {
                    const cx = getX(pt.size);
                    const cy = getY(pt.value);
                    return (
                      <circle
                        key={`${series.key}-${pt.size}`}
                        cx={cx}
                        cy={cy}
                        r={4.5}
                        fill="#0f172a"
                        stroke={series.color}
                        strokeWidth="2"
                        className="cursor-pointer"
                        onMouseEnter={() =>
                          setHoveredPoint({
                            algoLabel: series.label,
                            color: series.color,
                            size: pt.size,
                            value: pt.value,
                            x: cx,
                            y: cy,
                          })
                        }
                        onMouseLeave={() => setHoveredPoint(null)}
                      />
                    );
                  })}
                </g>
              );
            })}

            <text
              x={pad.left + plotW / 2}
              y={height - 4}
              textAnchor="middle"
              fill="#64748b"
              fontSize="10"
              fontFamily="ui-monospace, SFMono-Regular, monospace"
            >
              Input Size (n)
            </text>
          </svg>
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 pt-1 border-t border-slate-800/80 text-[11px] font-mono text-slate-400">
        {seriesData.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
            <span>{s.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
};
