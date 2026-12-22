import React, { useState } from 'react';
import { HistogramBin } from '../../types/vgt';

interface HistogramChartProps {
  bins: HistogramBin[];
  isDark?: boolean;
  svgId?: string;
}

export const HistogramChart: React.FC<HistogramChartProps> = ({
  bins,
  isDark = false,
  svgId = 'chart-histogram-svg',
}) => {
  const [hoveredBin, setHoveredBin] = useState<HistogramBin | null>(null);

  const width = 660;
  const height = 340;
  const pad = { top: 30, right: 24, bottom: 64, left: 60 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxCount = Math.max(1, ...bins.map((b) => b.count));
  const yStep = Math.max(1, Math.ceil(maxCount / 5));
  const yMax = yStep * 5;

  const gridStroke = isDark ? '#243830' : '#E3EAE5';
  const axisStroke = isDark ? '#355147' : '#C8D6CE';
  const textFill = isDark ? '#9EB0A6' : '#718078';
  const titleFill = isDark ? '#EDF4F0' : '#182A25';

  const barGap = bins.length > 10 ? 4 : 7;
  const barWidth = bins.length > 0 ? Math.max(10, (plotW - barGap * (bins.length - 1)) / bins.length) : plotW;

  return (
    <div className="relative w-full">
      <svg
        id={svgId}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible select-none"
        role="img"
        aria-label="Histogram of MAP_kPa frequency distribution"
      >
        {/* Explicit background rect for clean PDF/image export */}
        <rect
          x="0"
          y="0"
          width={width}
          height={height}
          fill={isDark ? '#121E1A' : '#FFFFFF'}
          rx="8"
        />

        {/* Y-axis gridlines & labels */}
        {Array.from({ length: 6 }, (_, i) => i * yStep).map((tickVal, idx) => {
          const y = pad.top + plotH - (tickVal / yMax) * plotH;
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
                {tickVal}
              </text>
            </g>
          );
        })}

        {/* Y-axis title */}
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
          Frequency (Records)
        </text>

        {/* X-axis title */}
        <text
          x={pad.left + plotW / 2}
          y={height - 10}
          textAnchor="middle"
          fill={titleFill}
          fontSize="12"
          fontWeight="600"
          fontFamily="DM Sans, sans-serif"
        >
          MAP Pressure Intervals (kPa)
        </text>

        {/* Histogram bars */}
        {bins.map((bin, idx) => {
          const x = pad.left + idx * (barWidth + barGap);
          const barH = (bin.count / yMax) * plotH;
          const y = pad.top + plotH - barH;
          const isHovered = hoveredBin?.index === bin.index;

          const baseFill = bin.isModalClass
            ? isHovered
              ? '#115342'
              : '#176B55'
            : isHovered
            ? '#389474'
            : '#48A987';

          return (
            <g
              key={bin.index}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredBin(bin)}
              onMouseLeave={() => setHoveredBin(null)}
            >
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={Math.max(0, barH)}
                fill={baseFill}
                rx="4"
                ry="4"
                opacity={bin.count === 0 ? 0.15 : 0.95}
              />

              {/* Modal Class amber accent bar at top */}
              {bin.isModalClass && barH > 6 && (
                <>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height="4"
                    fill="#E5A94B"
                    rx="2"
                  />
                  <text
                    x={x + barWidth / 2}
                    y={Math.max(14, y - 8)}
                    textAnchor="middle"
                    fill="#C4831D"
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="DM Sans, sans-serif"
                  >
                    Modal
                  </text>
                </>
              )}

              {/* Frequency value label on non-modal bars when space permits */}
              {!bin.isModalClass && bin.count > 0 && barH > 18 && (
                <text
                  x={x + barWidth / 2}
                  y={y - 6}
                  textAnchor="middle"
                  fill={textFill}
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {bin.count}
                </text>
              )}

              {/* Interval label below X axis */}
              <text
                x={x + barWidth / 2}
                y={pad.top + plotH + 16}
                textAnchor="middle"
                fill={bin.isModalClass ? titleFill : textFill}
                fontWeight={bin.isModalClass ? '600' : '400'}
                fontSize={bins.length > 10 ? '9' : '10'}
                fontFamily="JetBrains Mono, monospace"
              >
                {bin.start.toFixed(0)}–{bin.end.toFixed(0)}
              </text>
            </g>
          );
        })}

        {/* Legend */}
        <g transform={`translate(${pad.left + plotW - 220}, 8)`}>
          <rect x="0" y="2" width="10" height="10" rx="2" fill="#176B55" />
          <text x="15" y="11" fill={textFill} fontSize="11" fontFamily="DM Sans, sans-serif">
            Modal Class
          </text>
          <rect x="92" y="2" width="10" height="10" rx="2" fill="#48A987" />
          <text x="107" y="11" fill={textFill} fontSize="11" fontFamily="DM Sans, sans-serif">
            Standard Interval
          </text>
        </g>
      </svg>

      {/* Interactive Tooltip */}
      {hoveredBin && (
        <div className="pointer-events-none absolute top-3 left-16 rounded-lg border border-[#E3EAE5] dark:border-[#263B33] bg-white/95 dark:bg-[#15221D]/95 px-3.5 py-2.5 text-xs shadow-md tabular-nums">
          <div className="flex items-center gap-2 font-medium text-[#182A25] dark:text-[#EDF4F0]">
            <span>Interval: {hoveredBin.start.toFixed(1)} – {hoveredBin.end.toFixed(1)} kPa</span>
            {hoveredBin.isModalClass && (
              <span className="text-[#C4831D] dark:text-[#E5A94B] font-semibold">· Modal Class</span>
            )}
          </div>
          <div className="mt-1 text-[#718078] dark:text-[#9EB0A6]">
            Frequency: <span className="font-mono font-semibold text-[#176B55] dark:text-[#48A987]">{hoveredBin.count}</span> records ({hoveredBin.percentage.toFixed(1)}%)
          </div>
        </div>
      )}
    </div>
  );
};
