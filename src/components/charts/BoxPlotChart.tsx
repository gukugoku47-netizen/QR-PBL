import React, { useState } from 'react';
import { BoxPlotGroupStats, BoxPlotOutlier } from '../../types/vgt';

interface BoxPlotChartProps {
  overall: BoxPlotGroupStats;
  groups: BoxPlotGroupStats[];
  isDark?: boolean;
  svgId?: string;
}

type HoveredItem =
  | { kind: 'group'; group: BoxPlotGroupStats }
  | { kind: 'outlier'; groupLabel: string; outlier: BoxPlotOutlier };

export const BoxPlotChart: React.FC<BoxPlotChartProps> = ({
  overall,
  groups,
  isDark = false,
  svgId = 'chart-boxplot-svg',
}) => {
  const [hovered, setHovered] = useState<HoveredItem | null>(null);

  const allSeries = [overall, ...groups];
  const populated = allSeries.filter((g) => g.count > 0);

  const width = 660;
  const height = 350;
  const pad = { top: 34, right: 24, bottom: 64, left: 64 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const rawMin = populated.length > 0 ? Math.min(...populated.map((g) => g.min)) : 0;
  const rawMax = populated.length > 0 ? Math.max(...populated.map((g) => g.max)) : 100;
  const span = Math.max(10, rawMax - rawMin);
  const yMin = Math.floor((rawMin - span * 0.08) / 5) * 5;
  const yMax = Math.ceil((rawMax + span * 0.08) / 5) * 5;

  const scaleY = (v: number) =>
    yMax === yMin ? pad.top + plotH / 2 : pad.top + plotH - ((v - yMin) / (yMax - yMin)) * plotH;

  const gridStroke = isDark ? '#243830' : '#E3EAE5';
  const axisStroke = isDark ? '#355147' : '#C8D6CE';
  const textFill = isDark ? '#9EB0A6' : '#718078';
  const titleFill = isDark ? '#EDF4F0' : '#182A25';

  const colW = plotW / allSeries.length;
  const boxW = Math.min(54, colW * 0.44);

  const yTicks = Array.from({ length: 6 }, (_, i) => yMin + ((yMax - yMin) * i) / 5);

  return (
    <div className="relative w-full">
      <svg
        id={svgId}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible select-none"
        role="img"
        aria-label="Box plot comparing MAP_kPa distribution across VGT position groups"
      >
        <rect
          x="0"
          y="0"
          width={width}
          height={height}
          fill={isDark ? '#121E1A' : '#FFFFFF'}
          rx="8"
        />

        {/* Horizontal gridlines */}
        {yTicks.map((val, idx) => {
          const y = scaleY(val);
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

        {/* Y axis title */}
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
          MAP Pressure (kPa)
        </text>

        {/* X axis title */}
        <text
          x={pad.left + plotW / 2}
          y={height - 10}
          textAnchor="middle"
          fill={titleFill}
          fontSize="12"
          fontWeight="600"
          fontFamily="DM Sans, sans-serif"
        >
          VGT Position Groupings
        </text>

        {/* Vertical divider between All Records and VGT groups */}
        <line
          x1={pad.left + colW}
          y1={pad.top}
          x2={pad.left + colW}
          y2={pad.top + plotH}
          stroke={gridStroke}
          strokeDasharray="4 4"
          strokeWidth="1"
        />

        {/* Box plots */}
        {allSeries.map((group, idx) => {
          const cx = pad.left + colW * idx + colW / 2;
          const isOverall = group.id === 'all';

          if (group.count === 0) {
            return (
              <g key={group.id}>
                <text
                  x={cx}
                  y={pad.top + plotH / 2}
                  textAnchor="middle"
                  fill={textFill}
                  fontSize="11"
                  fontFamily="DM Sans, sans-serif"
                >
                  No records
                </text>
                <text
                  x={cx}
                  y={pad.top + plotH + 18}
                  textAnchor="middle"
                  fill={titleFill}
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="DM Sans, sans-serif"
                >
                  {group.label}
                </text>
                <text
                  x={cx}
                  y={pad.top + plotH + 33}
                  textAnchor="middle"
                  fill={textFill}
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  n = 0
                </text>
              </g>
            );
          }

          const yUpperW = scaleY(group.upperWhisker);
          const yLowerW = scaleY(group.lowerWhisker);
          const yQ3 = scaleY(group.q3);
          const yQ1 = scaleY(group.q1);
          const yMed = scaleY(group.median);
          const yMean = scaleY(group.mean);
          const boxHeight = Math.max(2, yQ1 - yQ3);

          const strokeColor = isOverall ? '#176B55' : '#2E8B6E';
          const boxFill = isOverall
            ? isDark
              ? 'rgba(23, 107, 85, 0.35)'
              : 'rgba(23, 107, 85, 0.16)'
            : isDark
            ? 'rgba(72, 169, 135, 0.25)'
            : 'rgba(72, 169, 135, 0.22)';

          return (
            <g key={group.id}>
              {/* Hover region for the box */}
              <g
                className="cursor-pointer"
                onMouseEnter={() => setHovered({ kind: 'group', group })}
                onMouseLeave={() => setHovered(null)}
              >
                {/* Whisker vertical line */}
                <line
                  x1={cx}
                  y1={yUpperW}
                  x2={cx}
                  y2={yQ3}
                  stroke={strokeColor}
                  strokeWidth="1.75"
                />
                <line
                  x1={cx}
                  y1={yQ1}
                  x2={cx}
                  y2={yLowerW}
                  stroke={strokeColor}
                  strokeWidth="1.75"
                />

                {/* Top & bottom whisker caps */}
                <line
                  x1={cx - boxW * 0.32}
                  y1={yUpperW}
                  x2={cx + boxW * 0.32}
                  y2={yUpperW}
                  stroke={strokeColor}
                  strokeWidth="2"
                />
                <line
                  x1={cx - boxW * 0.32}
                  y1={yLowerW}
                  x2={cx + boxW * 0.32}
                  y2={yLowerW}
                  stroke={strokeColor}
                  strokeWidth="2"
                />

                {/* IQR Box */}
                <rect
                  x={cx - boxW / 2}
                  y={yQ3}
                  width={boxW}
                  height={boxHeight}
                  fill={boxFill}
                  stroke={strokeColor}
                  strokeWidth="2"
                  rx="4"
                />

                {/* Median line */}
                <line
                  x1={cx - boxW / 2}
                  y1={yMed}
                  x2={cx + boxW / 2}
                  y2={yMed}
                  stroke={isDark ? '#EDF4F0' : isOverall ? '#182A25' : '#176B55'}
                  strokeWidth="2.5"
                />

                {/* Mean diamond marker */}
                <polygon
                  points={`${cx},${yMean - 4.5} ${cx + 4.5},${yMean} ${cx},${yMean + 4.5} ${cx - 4.5},${yMean}`}
                  fill="#E5A94B"
                  stroke="#FFFFFF"
                  strokeWidth="1"
                />
              </g>

              {/* Outliers */}
              {group.outliers.map((out, oIdx) => {
                const oy = scaleY(out.record.map);
                const jitter = ((oIdx % 3) - 1) * 5;
                return (
                  <circle
                    key={`${group.id}-out-${oIdx}`}
                    cx={cx + jitter}
                    cy={oy}
                    r="4.5"
                    fill="#E5A94B"
                    fillOpacity="0.88"
                    stroke="#FFFFFF"
                    strokeWidth="1.25"
                    className="cursor-pointer"
                    onMouseEnter={() =>
                      setHovered({
                        kind: 'outlier',
                        groupLabel: group.label,
                        outlier: out,
                      })
                    }
                    onMouseLeave={() => setHovered(null)}
                  />
                );
              })}

              {/* X-axis category label */}
              <text
                x={cx}
                y={pad.top + plotH + 18}
                textAnchor="middle"
                fill={titleFill}
                fontSize="11.5"
                fontWeight="600"
                fontFamily="DM Sans, sans-serif"
              >
                {group.label}
              </text>
              <text
                x={cx}
                y={pad.top + plotH + 33}
                textAnchor="middle"
                fill={textFill}
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                n={group.count}
              </text>
            </g>
          );
        })}

        {/* Legend */}
        <g transform={`translate(${pad.left + 8}, 8)`}>
          <rect
            x="0"
            y="2"
            width="12"
            height="10"
            rx="2"
            fill="rgba(72, 169, 135, 0.25)"
            stroke="#176B55"
            strokeWidth="1.5"
          />
          <text x="17" y="11" fill={textFill} fontSize="11" fontFamily="DM Sans, sans-serif">
            Q1–Q3 (IQR)
          </text>

          <line x1="94" y1="7" x2="108" y2="7" stroke={titleFill} strokeWidth="2.5" />
          <text x="113" y="11" fill={textFill} fontSize="11" fontFamily="DM Sans, sans-serif">
            Median
          </text>

          <polygon points="170,2 175,7 170,12 165,7" fill="#E5A94B" />
          <text x="180" y="11" fill={textFill} fontSize="11" fontFamily="DM Sans, sans-serif">
            Mean
          </text>

          <circle cx="228" cy="7" r="4" fill="#E5A94B" />
          <text x="237" y="11" fill={textFill} fontSize="11" fontFamily="DM Sans, sans-serif">
            Outlier (1.5×IQR)
          </text>
        </g>
      </svg>

      {/* Interactive Tooltip */}
      {hovered && hovered.kind === 'group' && (
        <div className="pointer-events-none absolute top-3 right-4 rounded-lg border border-[#E3EAE5] dark:border-[#263B33] bg-white/95 dark:bg-[#15221D]/95 px-3.5 py-2.5 text-xs shadow-md tabular-nums">
          <div className="font-semibold text-[#182A25] dark:text-[#EDF4F0]">
            {hovered.group.label} · {hovered.group.rangeDescription}
          </div>
          <div className="mt-1.5 grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-[11px] text-[#718078] dark:text-[#9EB0A6]">
            <span>Min: <strong className="text-[#182A25] dark:text-[#EDF4F0]">{hovered.group.min.toFixed(1)}</strong></span>
            <span>Max: <strong className="text-[#182A25] dark:text-[#EDF4F0]">{hovered.group.max.toFixed(1)}</strong></span>
            <span>Q1: <strong className="text-[#182A25] dark:text-[#EDF4F0]">{hovered.group.q1.toFixed(1)}</strong></span>
            <span>Q3: <strong className="text-[#182A25] dark:text-[#EDF4F0]">{hovered.group.q3.toFixed(1)}</strong></span>
            <span>Median: <strong className="text-[#176B55] dark:text-[#48A987]">{hovered.group.median.toFixed(1)}</strong></span>
            <span>IQR: <strong className="text-[#176B55] dark:text-[#48A987]">{hovered.group.iqr.toFixed(1)}</strong></span>
          </div>
        </div>
      )}

      {hovered && hovered.kind === 'outlier' && (
        <div className="pointer-events-none absolute top-3 right-4 rounded-lg border border-[#E5A94B]/60 bg-white/95 dark:bg-[#15221D]/95 px-3.5 py-2.5 text-xs shadow-md tabular-nums">
          <div className="font-semibold text-[#C4831D] dark:text-[#E5A94B]">
            Potential {hovered.outlier.type === 'high' ? 'High' : 'Low'} Outlier ({hovered.groupLabel})
          </div>
          <div className="mt-1 font-mono text-[11px] text-[#182A25] dark:text-[#EDF4F0]">
            MAP: {hovered.outlier.record.map.toFixed(2)} kPa · VGT: {hovered.outlier.record.vgt.toFixed(1)}% · Time: {hovered.outlier.record.time.toFixed(1)}s
          </div>
        </div>
      )}
    </div>
  );
};
