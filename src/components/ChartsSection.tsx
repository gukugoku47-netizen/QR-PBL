import React, { useState } from 'react';
import { AnalysisResult, BinPreference, ParsedDataset } from '../types/vgt';
import { BoxPlotChart } from './charts/BoxPlotChart';
import { HistogramChart } from './charts/HistogramChart';
import { TimeSeriesCharts } from './charts/TimeSeriesCharts';

interface ChartsSectionProps {
  dataset: ParsedDataset;
  analysis: AnalysisResult;
  binPreference: BinPreference;
  onChangeBinPreference: (pref: BinPreference) => void;
  isDark: boolean;
}

type ChartFilter = 'all' | 'histogram' | 'boxplot' | 'timeseries';

export const ChartsSection: React.FC<ChartsSectionProps> = ({
  dataset,
  analysis,
  binPreference,
  onChangeBinPreference,
  isDark,
}) => {
  const [chartFilter, setChartFilter] = useState<ChartFilter>('all');

  const showHistogram = chartFilter === 'all' || chartFilter === 'histogram';
  const showBoxPlot = chartFilter === 'all' || chartFilter === 'boxplot';
  const showTimeSeries = chartFilter === 'all' || chartFilter === 'timeseries';

  const allBoxGroups = [analysis.overallBoxPlot, ...analysis.vgtGroupBoxPlots];

  return (
    <div className="space-y-8">
      {/* Header + Segmented View Control */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#182A25] dark:text-[#EDF4F0]">
            Interactive Visualizations
          </h1>
          <p className="mt-1 text-sm text-[#718078] dark:text-[#9EB0A6]">
            Frequency distribution, VGT-grouped box plots, and synchronized time-series waveforms.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Chart view filter"
          className="inline-flex items-center gap-1 p-1 rounded-xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] self-start"
        >
          {(
            [
              { id: 'all', label: 'All Charts' },
              { id: 'histogram', label: 'Histogram' },
              { id: 'boxplot', label: 'Box Plot' },
              { id: 'timeseries', label: 'Time-Series' },
            ] as { id: ChartFilter; label: string }[]
          ).map((tab) => {
            const active = chartFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setChartFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#176B55] text-white'
                    : 'text-[#718078] dark:text-[#9EB0A6] hover:text-[#182A25] dark:hover:text-[#EDF4F0]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Histogram & Box Plot Grid */}
      {(showHistogram || showBoxPlot) && (
        <div
          className={`grid grid-cols-1 ${
            showHistogram && showBoxPlot ? 'xl:grid-cols-2' : ''
          } gap-6`}
        >
          {/* Histogram */}
          {showHistogram && (
            <section className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-lg font-display font-semibold text-[#182A25] dark:text-[#EDF4F0]">
                    MAP_kPa Frequency Histogram
                  </h2>
                  <p className="text-xs text-[#718078] dark:text-[#9EB0A6] mt-0.5">
                    Modal Class:{' '}
                    <span className="font-mono font-medium text-[#176B55] dark:text-[#48A987]">
                      {analysis.centralTendency.modalClassBins
                        .map((b) => `${b.start.toFixed(1)}–${b.end.toFixed(1)} kPa (${b.count})`)
                        .join(', ')}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor="bin-select"
                    className="text-xs text-[#718078] dark:text-[#9EB0A6]"
                  >
                    Bins:
                  </label>
                  <select
                    id="bin-select"
                    value={String(binPreference)}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChangeBinPreference(val === 'auto' ? 'auto' : (Number(val) as BinPreference));
                    }}
                    className="h-8 px-2.5 rounded-lg border border-[#E3EAE5] dark:border-[#263B33] bg-[#F4F7F5] dark:bg-[#192A24] text-xs font-mono text-[#182A25] dark:text-[#EDF4F0] cursor-pointer"
                  >
                    <option value="auto">Auto ({analysis.binCount})</option>
                    <option value="6">6</option>
                    <option value="8">8</option>
                    <option value="10">10</option>
                    <option value="12">12</option>
                  </select>
                </div>
              </div>

              <HistogramChart bins={analysis.histogramBins} isDark={isDark} />
            </section>
          )}

          {/* Box Plot */}
          {showBoxPlot && (
            <section className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6">
              <div className="mb-4">
                <h2 className="text-lg font-display font-semibold text-[#182A25] dark:text-[#EDF4F0]">
                  MAP Pressure Box Plot by VGT Group
                </h2>
                <p className="text-xs text-[#718078] dark:text-[#9EB0A6] mt-0.5">
                  Comparing overall MAP spread against Low (0–33.3%), Mid (33.3–66.7%), and High (66.7–100%) VGT vane positions
                </p>
              </div>

              <BoxPlotChart
                overall={analysis.overallBoxPlot}
                groups={analysis.vgtGroupBoxPlots}
                isDark={isDark}
              />
            </section>
          )}
        </div>
      )}

      {/* VGT Grouping Explanation & Box Plot Summary Table */}
      {showBoxPlot && (
        <section className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6 space-y-5">
          <div>
            <h3 className="text-base font-display font-semibold text-[#182A25] dark:text-[#EDF4F0]">
              How VGT Position Groups Are Defined
            </h3>
            <p className="mt-1.5 text-sm text-[#718078] dark:text-[#9EB0A6] leading-relaxed">
              Because <span className="font-mono text-xs text-[#182A25] dark:text-[#EDF4F0]">VGT_Position_percent</span> is a continuous percentage (0%–100%), we divide it into three equal physical operating bands: <strong className="font-medium text-[#182A25] dark:text-[#EDF4F0]">Low VGT (0–33.3%)</strong> when vanes are mostly open at idle/light load, <strong className="font-medium text-[#182A25] dark:text-[#EDF4F0]">Mid VGT (33.3–66.7%)</strong> during transitional cruise modulation, and <strong className="font-medium text-[#182A25] dark:text-[#EDF4F0]">High VGT (66.7–100%)</strong> when vanes close to accelerate exhaust gas and build boost pressure. Points beyond <span className="font-mono text-xs">Q₁ − 1.5×IQR</span> or <span className="font-mono text-xs">Q₃ + 1.5×IQR</span> are flagged as potential outliers.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse tabular-nums">
              <thead>
                <tr className="border-b border-[#E3EAE5] dark:border-[#22352D] text-xs text-[#718078] dark:text-[#9EB0A6]">
                  <th className="py-2.5 pr-4 text-left font-medium">Group</th>
                  <th className="py-2.5 px-3 text-left font-medium">VGT Range</th>
                  <th className="py-2.5 px-3 text-right font-medium">Count</th>
                  <th className="py-2.5 px-3 text-right font-medium">Min</th>
                  <th className="py-2.5 px-3 text-right font-medium">Q₁</th>
                  <th className="py-2.5 px-3 text-right font-medium">Median</th>
                  <th className="py-2.5 px-3 text-right font-medium">Q₃</th>
                  <th className="py-2.5 px-3 text-right font-medium">Max</th>
                  <th className="py-2.5 px-3 text-right font-medium">IQR</th>
                  <th className="py-2.5 pl-3 text-right font-medium">Outliers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3EAE5]/70 dark:divide-[#22352D]/70">
                {allBoxGroups.map((g) => (
                  <tr
                    key={g.id}
                    className="hover:bg-[#F4F7F5]/60 dark:hover:bg-[#192A24]/50 transition-colors"
                  >
                    <td className="py-2.5 pr-4 font-medium text-[#182A25] dark:text-[#EDF4F0]">
                      {g.label}
                    </td>
                    <td className="py-2.5 px-3 text-xs font-mono text-[#718078] dark:text-[#9EB0A6]">
                      {g.rangeDescription}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono">{g.count}</td>
                    <td className="py-2.5 px-3 text-right font-mono">
                      {g.count > 0 ? g.min.toFixed(2) : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono">
                      {g.count > 0 ? g.q1.toFixed(2) : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-[#176B55] dark:text-[#48A987]">
                      {g.count > 0 ? g.median.toFixed(2) : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono">
                      {g.count > 0 ? g.q3.toFixed(2) : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono">
                      {g.count > 0 ? g.max.toFixed(2) : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono">
                      {g.count > 0 ? g.iqr.toFixed(2) : '—'}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono text-[#C4831D] dark:text-[#E5A94B]">
                      {g.outliers.length}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Time-Series Analysis */}
      {showTimeSeries && (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-display font-semibold text-[#182A25] dark:text-[#EDF4F0]">
              Time-Series Analysis
            </h2>
            <p className="mt-1 text-sm text-[#718078] dark:text-[#9EB0A6]">
              Tracking how VGT vane actuation and MAP pressure evolve side-by-side over Time_s.
            </p>
          </div>
          <TimeSeriesCharts
            records={dataset.timeSortedRecords}
            meanMap={analysis.centralTendency.mean}
            isDark={isDark}
          />
        </section>
      )}
    </div>
  );
};
