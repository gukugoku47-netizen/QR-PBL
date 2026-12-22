import React, { useMemo, useState } from 'react';
import { VgtRecord } from '../../types/vgt';

interface MiniTrendPreviewProps {
  records: VgtRecord[];
  meanMap: number;
  isDark?: boolean;
}

export const MiniTrendPreview: React.FC<MiniTrendPreviewProps> = ({
  records,
  meanMap,
  isDark = false,
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 680;
  const height = 210;
  const pad = { top: 18, right: 20, bottom: 32, left: 52 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const { minT, maxT, minM, maxM, linePath, areaPath, points, meanY } = useMemo(() => {
    if (records.length === 0) {
      return {
        minT: 0,
        maxT: 1,
        minM: 0,
        maxM: 1,
        linePath: '',
        areaPath: '',
        points: [],
        meanY: pad.top + plotH / 2,
      };
    }

    const times = records.map((r) => r.time);
    const maps = records.map((r) => r.map);
    const t0 = Math.min(...times);
    const t1 = Math.max(...times);
    const rawMinM = Math.min(...maps);
    const rawMaxM = Math.max(...maps);
    const mPad = Math.max(4, (rawMaxM - rawMinM) * 0.1);
    const m0 = rawMinM - mPad;
    const m1 = rawMaxM + mPad;

    const scaleX = (t: number) =>
      t1 === t0 ? pad.left + plotW / 2 : pad.left + ((t - t0) / (t1 - t0)) * plotW;
    const scaleY = (m: number) =>
      m1 === m0 ? pad.top + plotH / 2 : pad.top + plotH - ((m - m0) / (m1 - m0)) * plotH;

    const pts = records.map((r) => ({
      x: scaleX(r.time),
      y: scaleY(r.map),
      record: r,
    }));

    const lPath = pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    const aPath =
      pts.length > 0
        ? `${lPath} L ${pts[pts.length - 1].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`
        : '';

    return {
      minT: t0,
      maxT: t1,
      minM: m0,
      maxM: m1,
      linePath: lPath,
      areaPath: aPath,
      points: pts,
      meanY: scaleY(meanMap),
    };
  }, [records, meanMap, plotH, plotW, pad.left, pad.top]);

  const activePoint = hoverIdx !== null ? points[hoverIdx] : null;
  const gridColor = isDark ? '#253831' : '#E3EAE5';
  const textColor = isDark ? '#9EB0A6' : '#718078';

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (points.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * width;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < points.length; i++) {
      const d = Math.abs(points[i].x - svgX);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    setHoverIdx(bestIdx);
  };

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible select-none"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverIdx(null)}
        role="img"
        aria-label="MAP pressure trend preview over time"
      >
        <defs>
          <linearGradient id="miniMapFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#48A987" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#48A987" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 0.5, 1].map((frac, idx) => {
          const y = pad.top + frac * plotH;
          const val = maxM - frac * (maxM - minM);
          return (
            <g key={idx}>
              <line
                x1={pad.left}
                y1={y}
                x2={pad.left + plotW}
                y2={y}
                stroke={gridColor}
                strokeWidth="1"
              />
              <text
                x={pad.left - 8}
                y={y + 4}
                textAnchor="end"
                fill={textColor}
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
              >
                {val.toFixed(0)}
              </text>
            </g>
          );
        })}

        {/* Mean reference dashed line */}
        <line
          x1={pad.left}
          y1={meanY}
          x2={pad.left + plotW}
          y2={meanY}
          stroke="#E5A94B"
          strokeWidth="1.25"
          strokeDasharray="4 4"
        />

        {/* Area and line */}
        {areaPath && <path d={areaPath} fill="url(#miniMapFill)" />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="#176B55"
            strokeWidth="2.25"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {/* X axis ticks */}
        {[0, 0.5, 1].map((frac, idx) => {
          const x = pad.left + frac * plotW;
          const tVal = minT + frac * (maxT - minT);
          return (
            <text
              key={idx}
              x={x}
              y={height - 8}
              textAnchor={idx === 0 ? 'start' : idx === 2 ? 'end' : 'middle'}
              fill={textColor}
              fontSize="11"
              fontFamily="JetBrains Mono, monospace"
            >
              {tVal.toFixed(1)}s
            </text>
          );
        })}

        {/* Hover indicator */}
        {activePoint && (
          <g>
            <line
              x1={activePoint.x}
              y1={pad.top}
              x2={activePoint.x}
              y2={pad.top + plotH}
              stroke="#48A987"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              r="5"
              fill="#176B55"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          </g>
        )}
      </svg>

      {activePoint && (
        <div
          className="pointer-events-none absolute top-2 right-3 rounded-lg border border-[#E3EAE5] dark:border-[#263B33] bg-white/95 dark:bg-[#15221D]/95 px-3 py-1.5 text-xs shadow-sm tabular-nums"
        >
          <span className="text-[#718078] dark:text-[#9EB0A6]">t = </span>
          <span className="font-mono font-medium text-[#182A25] dark:text-[#EDF4F0]">
            {activePoint.record.time.toFixed(1)}s
          </span>
          <span className="mx-2 text-[#718078]">·</span>
          <span className="text-[#718078] dark:text-[#9EB0A6]">MAP = </span>
          <span className="font-mono font-semibold text-[#176B55] dark:text-[#48A987]">
            {activePoint.record.map.toFixed(2)} kPa
          </span>
          <span className="mx-2 text-[#718078]">·</span>
          <span className="text-[#718078] dark:text-[#9EB0A6]">VGT = </span>
          <span className="font-mono font-medium text-[#182A25] dark:text-[#EDF4F0]">
            {activePoint.record.vgt.toFixed(1)}%
          </span>
        </div>
      )}
    </div>
  );
};
