import React, { useMemo, useState } from 'react';
import { VgtRecord } from '../../types/vgt';

interface TimeSeriesChartsProps {
  records: VgtRecord[];
  meanMap: number;
  isDark?: boolean;
  vgtSvgId?: string;
  mapSvgId?: string;
}

interface SingleTimeSeriesProps {
  svgId: string;
  title: string;
  yAxisLabel: string;
  unit: string;
  color: string;
  fillColor: string;
  records: VgtRecord[];
  getValue: (r: VgtRecord) => number;
  referenceLine?: { value: number; label: string; color: string };
  hoverIdx: number | null;
  onHoverIdxChange: (idx: number | null) => void;
  isDark: boolean;
}

const SingleTimeSeriesChart: React.FC<SingleTimeSeriesProps> = ({
  svgId,
  title,
  yAxisLabel,
  unit,
  color,
  fillColor,
  records,
  getValue,
  referenceLine,
  hoverIdx,
  onHoverIdxChange,
  isDark,
}) => {
  const width = 660;
  const height = 290;
  const pad = { top: 28, right: 24, bottom: 50, left: 64 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const { tMin, tMax, yMin, yMax, points, linePath, areaPath, refY } = useMemo(() => {
    if (records.length === 0) {
      return {
        tMin: 0,
        tMax: 1,
        yMin: 0,
        yMax: 100,
        points: [],
        linePath: '',
        areaPath: '',
        refY: null,
      };
    }

    const times = records.map((r) => r.time);
    const vals = records.map(getValue);
    const t0 = Math.min(...times);
    const t1 = Math.max(...times);
    const rawMin = Math.min(...vals);
    const rawMax = Math.max(...vals);
    const span = Math.max(5, rawMax - rawMin);
    const v0 = Math.max(0, Math.floor((rawMin - span * 0.08) / 5) * 5);
    const v1 = Math.ceil((rawMax + span * 0.08) / 5) * 5;

    const scaleX = (t: number) =>
      t1 === t0 ? pad.left + plotW / 2 : pad.left + ((t - t0) / (t1 - t0)) * plotW;
    const scaleY = (v: number) =>
      v1 === v0 ? pad.top + plotH / 2 : pad.top + plotH - ((v - v0) / (v1 - v0)) * plotH;

    const pts = records.map((r) => ({
      x: scaleX(r.time),
      y: scaleY(getValue(r)),
      record: r,
      val: getValue(r),
    }));

    const lPath = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
    const aPath =
      pts.length > 0
        ? `${lPath} L ${pts[pts.length - 1].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`
        : '';

    return {
      tMin: t0,
      tMax: t1,
      yMin: v0,
      yMax: v1,
      points: pts,
      linePath: lPath,
      areaPath: aPath,
      refY: referenceLine ? scaleY(referenceLine.value) : null,
    };
  }, [records, getValue, referenceLine, plotW, plotH, pad.left, pad.top]);

  const gridStroke = isDark ? '#243830' : '#E3EAE5';
  const axisStroke = isDark ? '#355147' : '#C8D6CE';
  const textFill = isDark ? '#9EB0A6' : '#718078';
  const titleFill = isDark ? '#EDF4F0' : '#182A25';

  const yTicks = Array.from({ length: 5 }, (_, i) => yMin + ((yMax - yMin) * i) / 4);
  const xTicks = Array.from({ length: 6 }, (_, i) => tMin + ((tMax - tMin) * i) / 5);

  const activePoint = hoverIdx !== null && points[hoverIdx] ? points[hoverIdx] : null;
  const gradId = `${svgId}-grad`;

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
    onHoverIdxChange(bestIdx);
  };

  return (
    <div className="relative w-full">
      <svg
        id={svgId}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible select-none"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => onHoverIdxChange(null)}
        role="img"
        aria-label={title}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={fillColor} stopOpacity="0.26" />
            <stop offset="100%" stopColor={fillColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        <rect
          x="0"
          y="0"
          width={width}
          height={height}
          fill={isDark ? '#121E1A' : '#FFFFFF'}
          rx="8"
        />

        {/* Y gridlines */}
        {yTicks.map((val, idx) => {
          const y = pad.top + plotH - (idx / 4) * plotH;
          return (
            <g key={idx}>
              <line
                x1={pad.left}
                y1={y}
                x2={pad.left + plotW}
                y2={y}
                stroke={idx === 0 ? axisStroke : gridStroke}
                strokeWidth="1"
              />
              <text
                x={pad.left - 10}
                y={y + 4}
                textAnchor="end"
                fill={textFill}
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
              >
                {val.toFixed(0)}
              </text>
            </g>
          );
        })}

        {/* X ticks */}
        {xTicks.map((tVal, idx) => {
          const x = pad.left + (idx / 5) * plotW;
          return (
            <g key={idx}>
              <line
                x1={x}
                y1={pad.top}
                x2={x}
                y2={pad.top + plotH}
                stroke={gridStroke}
                strokeWidth="0.75"
                strokeDasharray="3 3"
              />
              <text
                x={x}
                y={pad.top + plotH + 17}
                textAnchor="middle"
                fill={textFill}
                fontSize="10.5"
                fontFamily="JetBrains Mono, monospace"
              >
                {tVal.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Axis labels */}
        <text
          x={18}
          y={pad.top + plotH / 2}
          textAnchor="middle"
          fill={titleFill}
          fontSize="12"
          fontWeight="600"
          fontFamily="DM Sans, sans-serif"
          transform={`rotate(-90, 18, ${pad.top + plotH / 2})`}
        >
          {yAxisLabel}
        </text>

        <text
          x={pad.left + plotW / 2}
          y={height - 10}
          textAnchor="middle"
          fill={titleFill}
          fontSize="12"
          fontWeight="600"
          fontFamily="DM Sans, sans-serif"
        >
          Time (Time_s)
        </text>

        {/* Reference line (e.g. Mean MAP) */}
        {referenceLine && refY !== null && (
          <g>
            <line
              x1={pad.left}
              y1={refY}
              x2={pad.left + plotW}
              y2={refY}
              stroke={referenceLine.color}
              strokeWidth="1.4"
              strokeDasharray="5 4"
            />
          </g>
        )}

        {/* Area & Line */}
        {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke={color}
            strokeWidth="2.2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {/* Legend */}
        <g transform={`translate(${pad.left + plotW - (referenceLine ? 245 : 155)}, 8)`}>
          <line x1="0" y1="7" x2="16" y2="7" stroke={color} strokeWidth="2.5" />
          <text x="22" y="11" fill={textFill} fontSize="11" fontFamily="DM Sans, sans-serif">
            {yAxisLabel}
          </text>
          {referenceLine && (
            <>
              <line
                x1="138"
                y1="7"
                x2="154"
                y2="7"
                stroke={referenceLine.color}
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <text x="160" y="11" fill={textFill} fontSize="11" fontFamily="DM Sans, sans-serif">
                {referenceLine.label}
              </text>
            </>
          )}
        </g>

        {/* Crosshair dot */}
        {activePoint && (
          <g>
            <line
              x1={activePoint.x}
              y1={pad.top}
              x2={activePoint.x}
              y2={pad.top + plotH}
              stroke={color}
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              r="5"
              fill={color}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          </g>
        )}
      </svg>

      {activePoint && (
        <div className="pointer-events-none absolute top-2 left-16 rounded-lg border border-[#E3EAE5] dark:border-[#263B33] bg-white/95 dark:bg-[#15221D]/95 px-3 py-1.5 text-xs shadow-sm tabular-nums">
          <span className="text-[#718078] dark:text-[#9EB0A6]">Time: </span>
          <span className="font-mono font-semibold text-[#182A25] dark:text-[#EDF4F0]">
            {activePoint.record.time.toFixed(1)}s
          </span>
          <span className="mx-2 text-[#718078]">·</span>
          <span className="font-mono font-semibold" style={{ color }}>
            {activePoint.val.toFixed(2)} {unit}
          </span>
        </div>
      )}
    </div>
  );
};

export const TimeSeriesCharts: React.FC<TimeSeriesChartsProps> = ({
  records,
  meanMap,
  isDark = false,
  vgtSvgId = 'chart-vgt-time-svg',
  mapSvgId = 'chart-map-time-svg',
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [showMeanRef, setShowMeanRef] = useState(true);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      {/* Chart 1: VGT Position vs Time_s */}
      <div className="rounded-xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-5">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div>
            <h3 className="text-base font-semibold text-[#182A25] dark:text-[#EDF4F0]">
              VGT Position over Time
            </h3>
            <p className="text-xs text-[#718078] dark:text-[#9EB0A6] mt-0.5">
              VGT_Position_percent versus Time_s — hover either chart to compare synchronized timestamps
            </p>
          </div>
          <span className="text-xs font-mono text-[#C4831D] dark:text-[#E5A94B] whitespace-nowrap shrink-0">
            Amber Trace
          </span>
        </div>
        <SingleTimeSeriesChart
          svgId={vgtSvgId}
          title="VGT Position percent versus Time_s"
          yAxisLabel="VGT Position (%)"
          unit="%"
          color="#D4922A"
          fillColor="#E5A94B"
          records={records}
          getValue={(r) => r.vgt}
          hoverIdx={hoverIdx}
          onHoverIdxChange={setHoverIdx}
          isDark={isDark}
        />
      </div>

      {/* Chart 2: MAP Pressure vs Time_s */}
      <div className="rounded-xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-5">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div>
            <h3 className="text-base font-semibold text-[#182A25] dark:text-[#EDF4F0]">
              MAP Pressure over Time
            </h3>
            <p className="text-xs text-[#718078] dark:text-[#9EB0A6] mt-0.5">
              MAP_kPa versus Time_s — intake manifold absolute pressure response
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowMeanRef((prev) => !prev)}
            className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showMeanRef
                ? 'border-[#176B55] bg-[#176B55]/10 text-[#176B55] dark:text-[#48A987]'
                : 'border-[#E3EAE5] dark:border-[#263B33] text-[#718078] dark:text-[#9EB0A6]'
            }`}
          >
            {showMeanRef ? 'Mean Line: On' : 'Mean Line: Off'}
          </button>
        </div>
        <SingleTimeSeriesChart
          svgId={mapSvgId}
          title="MAP Pressure kPa versus Time_s"
          yAxisLabel="MAP Pressure (kPa)"
          unit="kPa"
          color="#176B55"
          fillColor="#48A987"
          records={records}
          getValue={(r) => r.map}
          referenceLine={
            showMeanRef
              ? { value: meanMap, label: `Mean (${meanMap.toFixed(1)})`, color: '#E5A94B' }
              : undefined
          }
          hoverIdx={hoverIdx}
          onHoverIdxChange={setHoverIdx}
          isDark={isDark}
        />
      </div>
    </div>
  );
};
