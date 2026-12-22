import React, { useMemo, useState } from 'react';
import { LinearRegression, VgtRecord } from '../../types/vgt';

interface ScatterCorrelationChartProps {
  records: VgtRecord[];
  regression: LinearRegression | null;
  isDark?: boolean;
}

export const ScatterCorrelationChart: React.FC<ScatterCorrelationChartProps> = ({
  records,
  regression,
  isDark = false,
}) => {
  const [hoveredRecord, setHoveredRecord] = useState<VgtRecord | null>(null);

  const width = 560;
  const height = 280;
  const pad = { top: 24, right: 24, bottom: 48, left: 60 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const { xMin, xMax, yMin, yMax, points, trendStart, trendEnd } = useMemo(() => {
    if (records.length === 0) {
      return {
        xMin: 0,
        xMax: 100,
        yMin: 0,
        yMax: 100,
        points: [],
        trendStart: null,
        trendEnd: null,
      };
    }

    const vgts = records.map((r) => r.vgt);
    const maps = records.map((r) => r.map);

    const rawXMin = Math.min(...vgts);
    const rawXMax = Math.max(...vgts);
    const xPad = Math.max(2, (rawXMax - rawXMin) * 0.08);
    const x0 = Math.max(0, Math.floor(rawXMin - xPad));
    const x1 = Math.ceil(rawXMax + xPad);

    const rawYMin = Math.min(...maps);
    const rawYMax = Math.max(...maps);
    const yPad = Math.max(4, (rawYMax - rawYMin) * 0.08);
    const y0 = Math.floor((rawYMin - yPad) / 5) * 5;
    const y1 = Math.ceil((rawYMax + yPad) / 5) * 5;

    const scaleX = (x: number) =>
      x1 === x0 ? pad.left + plotW / 2 : pad.left + ((x - x0) / (x1 - x0)) * plotW;
    const scaleY = (y: number) =>
      y1 === y0 ? pad.top + plotH / 2 : pad.top + plotH - ((y - y0) / (y1 - y0)) * plotH;

    const pts = records.map((r) => ({
      cx: scaleX(r.vgt),
      cy: scaleY(r.map),
      record: r,
    }));

    let tStart = null;
    let tEnd = null;
    if (regression) {
      const yAtMin = regression.slope * rawXMin + regression.intercept;
      const yAtMax = regression.slope * rawXMax + regression.intercept;
      tStart = { x: scaleX(rawXMin), y: scaleY(yAtMin) };
      tEnd = { x: scaleX(rawXMax), y: scaleY(yAtMax) };
    }

    return { xMin: x0, xMax: x1, yMin: y0, yMax: y1, points: pts, trendStart: tStart, trendEnd: tEnd };
  }, [records, regression, plotW, plotH, pad.left, pad.top]);

  const gridStroke = isDark ? '#243830' : '#E3EAE5';
  const textFill = isDark ? '#9EB0A6' : '#718078';
  const titleFill = isDark ? '#EDF4F0' : '#182A25';

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible select-none"
        role="img"
        aria-label="Scatter plot of VGT Position versus MAP Pressure"
      >
        <rect
          x="0"
          y="0"
          width={width}
          height={height}
          fill={isDark ? '#121E1A' : '#FFFFFF'}
          rx="8"
        />

        {[0, 0.25, 0.5, 0.75, 1].map((f, idx) => {
          const y = pad.top + f * plotH;
          const val = yMax - f * (yMax - yMin);
          return (
            <g key={idx}>
              <line x1={pad.left} y1={y} x2={pad.left + plotW} y2={y} stroke={gridStroke} strokeWidth="1" />
              <text
                x={pad.left - 8}
                y={y + 4}
                textAnchor="end"
                fill={textFill}
                fontSize="10.5"
                fontFamily="JetBrains Mono, monospace"
              >
                {val.toFixed(0)}
              </text>
            </g>
          );
        })}

        {[0, 0.25, 0.5, 0.75, 1].map((f, idx) => {
          const x = pad.left + f * plotW;
          const val = xMin + f * (xMax - xMin);
          return (
            <g key={idx}>
              <line x1={x} y1={pad.top} x2={x} y2={pad.top + plotH} stroke={gridStroke} strokeWidth="0.75" strokeDasharray="3 3" />
              <text
                x={x}
                y={pad.top + plotH + 16}
                textAnchor="middle"
                fill={textFill}
                fontSize="10.5"
                fontFamily="JetBrains Mono, monospace"
              >
                {val.toFixed(0)}%
              </text>
            </g>
          );
        })}

        <text
          x={18}
          y={pad.top + plotH / 2}
          textAnchor="middle"
          fill={titleFill}
          fontSize="11.5"
          fontWeight="600"
          transform={`rotate(-90, 18, ${pad.top + plotH / 2})`}
        >
          MAP Pressure (kPa)
        </text>
        <text
          x={pad.left + plotW / 2}
          y={height - 10}
          textAnchor="middle"
          fill={titleFill}
          fontSize="11.5"
          fontWeight="600"
        >
          VGT Position (%)
        </text>

        {points.map((pt, idx) => (
          <circle
            key={idx}
            cx={pt.cx}
            cy={pt.cy}
            r={hoveredRecord?.rowNumber === pt.record.rowNumber ? 5.5 : 3.5}
            fill={hoveredRecord?.rowNumber === pt.record.rowNumber ? '#E5A94B' : '#48A987'}
            fillOpacity={hoveredRecord?.rowNumber === pt.record.rowNumber ? 1 : 0.75}
            stroke={hoveredRecord?.rowNumber === pt.record.rowNumber ? '#182A25' : 'none'}
            strokeWidth="1.2"
            className="cursor-pointer"
            onMouseEnter={() => setHoveredRecord(pt.record)}
            onMouseLeave={() => setHoveredRecord(null)}
          />
        ))}

        {trendStart && trendEnd && (
          <line
            x1={trendStart.x}
            y1={trendStart.y}
            x2={trendEnd.x}
            y2={trendEnd.y}
            stroke="#176B55"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
        )}
      </svg>

      {hoveredRecord && (
        <div className="pointer-events-none absolute top-2 right-4 rounded-lg border border-[#E3EAE5] dark:border-[#263B33] bg-white/95 dark:bg-[#15221D]/95 px-3 py-1.5 text-xs shadow-sm tabular-nums">
          <span className="font-mono text-[#182A25] dark:text-[#EDF4F0]">
            VGT: {hoveredRecord.vgt.toFixed(1)}% · MAP: {hoveredRecord.map.toFixed(2)} kPa · t={hoveredRecord.time.toFixed(1)}s
          </span>
        </div>
      )}
    </div>
  );
};
