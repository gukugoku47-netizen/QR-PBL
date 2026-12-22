import React from 'react';
import { AnalysisResult, ParsedDataset } from '../types/vgt';
import { ScatterCorrelationChart } from './charts/ScatterCorrelationChart';

interface InsightsSectionProps {
  dataset: ParsedDataset;
  analysis: AnalysisResult;
  isDark: boolean;
}

export const InsightsSection: React.FC<InsightsSectionProps> = ({
  dataset,
  analysis,
  isDark,
}) => {
  const { insights, dispersion } = analysis;

  const trendSentence = (() => {
    if (insights.pressureTrendDirection === 'increasing') {
      return `Overall MAP pressure shows an upward trend over time (linear slope +${insights.pressureTimeSlope.toFixed(2)} kPa/s), rising from an average of ${insights.firstHalfMeanMap.toFixed(1)} kPa in the first half of the run to ${insights.secondHalfMeanMap.toFixed(1)} kPa in the second half.`;
    }
    if (insights.pressureTrendDirection === 'decreasing') {
      return `Overall MAP pressure trends downward over time (linear slope ${insights.pressureTimeSlope.toFixed(2)} kPa/s), moving from an average of ${insights.firstHalfMeanMap.toFixed(1)} kPa in the first half to ${insights.secondHalfMeanMap.toFixed(1)} kPa in the second half.`;
    }
    return `Overall MAP pressure remains balanced over the full test window (net linear slope ${insights.pressureTimeSlope.toFixed(2)} kPa/s; first-half mean ${insights.firstHalfMeanMap.toFixed(1)} kPa vs. second-half mean ${insights.secondHalfMeanMap.toFixed(1)} kPa).`;
  })();

  const correlationSummary = (() => {
    if (insights.pearsonR === null) {
      return 'Correlation could not be computed because either VGT position or MAP pressure has zero variation.';
    }
    const r = insights.pearsonR;
    if (insights.correlationDirection === 'none' || insights.correlationStrength === 'negligible') {
      return `Pearson correlation is r = ${r.toFixed(3)}, indicating virtually no linear relationship between VGT position and MAP pressure in this dataset.`;
    }
    const dirLabel =
      insights.correlationDirection === 'positive' ? 'positive' : 'negative';
    const behavior =
      insights.correlationDirection === 'positive'
        ? 'higher VGT vane closure percentages tend to occur alongside higher MAP pressure readings'
        : 'higher VGT percentages tend to occur alongside lower MAP pressure readings';
    return `Pearson correlation is r = ${r.toFixed(3)}, showing a ${insights.correlationStrength} ${dirLabel} linear relationship: ${behavior}.`;
  })();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#182A25] dark:text-[#EDF4F0]">
          Simple Data Insights
        </h1>
        <p className="mt-1 text-sm text-[#718078] dark:text-[#9EB0A6]">
          Plain-English engineering observations generated directly from your uploaded dataset ({dataset.records.length.toLocaleString()} records).
        </p>
      </div>

      {/* Key Observations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <article className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6">
          <p className="text-xs font-medium text-[#718078] dark:text-[#9EB0A6]">
            01. Average Pressure
          </p>
          <p className="mt-2 text-2xl font-display font-bold text-[#176B55] dark:text-[#48A987] tabular-nums">
            {insights.averageMap.toFixed(2)} kPa
          </p>
          <p className="mt-2 text-sm text-[#718078] dark:text-[#9EB0A6] leading-relaxed">
            Across all readings, the typical manifold absolute pressure averages{' '}
            <strong className="font-medium text-[#182A25] dark:text-[#EDF4F0]">
              {insights.averageMap.toFixed(2)} kPa
            </strong>{' '}
            (median {insights.medianMap.toFixed(2)} kPa), with typical spread of ±{dispersion.sampleStdDev.toFixed(1)} kPa.
          </p>
        </article>

        <article className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6">
          <p className="text-xs font-medium text-[#718078] dark:text-[#9EB0A6]">
            02. Highest Pressure
          </p>
          <p className="mt-2 text-2xl font-display font-bold text-[#182A25] dark:text-[#EDF4F0] tabular-nums">
            {insights.highestMap.value.toFixed(2)} kPa
          </p>
          <p className="mt-2 text-sm text-[#718078] dark:text-[#9EB0A6] leading-relaxed">
            Peak manifold pressure reached{' '}
            <strong className="font-medium text-[#182A25] dark:text-[#EDF4F0]">
              {insights.highestMap.value.toFixed(2)} kPa
            </strong>{' '}
            at <span className="font-mono text-xs">t = {insights.highestMap.time.toFixed(1)}s</span> while VGT position was at{' '}
            <span className="font-mono text-xs">{insights.highestMap.vgt.toFixed(1)}%</span>.
          </p>
        </article>

        <article className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6">
          <p className="text-xs font-medium text-[#718078] dark:text-[#9EB0A6]">
            03. Lowest Pressure
          </p>
          <p className="mt-2 text-2xl font-display font-bold text-[#182A25] dark:text-[#EDF4F0] tabular-nums">
            {insights.lowestMap.value.toFixed(2)} kPa
          </p>
          <p className="mt-2 text-sm text-[#718078] dark:text-[#9EB0A6] leading-relaxed">
            Minimum pressure dropped to{' '}
            <strong className="font-medium text-[#182A25] dark:text-[#EDF4F0]">
              {insights.lowestMap.value.toFixed(2)} kPa
            </strong>{' '}
            at <span className="font-mono text-xs">t = {insights.lowestMap.time.toFixed(1)}s</span> with VGT at{' '}
            <span className="font-mono text-xs">{insights.lowestMap.vgt.toFixed(1)}%</span>.
          </p>
        </article>

        <article className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6">
          <p className="text-xs font-medium text-[#718078] dark:text-[#9EB0A6]">
            04. General Pressure Trend
          </p>
          <p className="mt-2 text-xl font-display font-bold text-[#182A25] dark:text-[#EDF4F0] capitalize">
            {insights.pressureTrendDirection} Trend
          </p>
          <p className="mt-2 text-sm text-[#718078] dark:text-[#9EB0A6] leading-relaxed">
            {trendSentence}
          </p>
        </article>

        <article className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6">
          <p className="text-xs font-medium text-[#718078] dark:text-[#9EB0A6]">
            05. VGT Position Changes
          </p>
          <p className="mt-2 text-xl font-display font-bold text-[#182A25] dark:text-[#EDF4F0] tabular-nums">
            {insights.vgtMin.toFixed(1)}% – {insights.vgtMax.toFixed(1)}%
          </p>
          <p className="mt-2 text-sm text-[#718078] dark:text-[#9EB0A6] leading-relaxed">
            {insights.vgtChangePattern} Mean VGT position across the cycle is{' '}
            <span className="font-mono text-xs">{insights.vgtMean.toFixed(1)}%</span>.
          </p>
        </article>

        <article className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6">
          <p className="text-xs font-medium text-[#718078] dark:text-[#9EB0A6]">
            06. Potential Outliers (1.5 × IQR)
          </p>
          <p className="mt-2 text-xl font-display font-bold text-[#C4831D] dark:text-[#E5A94B] tabular-nums">
            {insights.outlierCount} {insights.outlierCount === 1 ? 'Outlier' : 'Outliers'} Detected
          </p>
          <p className="mt-2 text-sm text-[#718078] dark:text-[#9EB0A6] leading-relaxed">
            {insights.outlierCount === 0
              ? `All MAP readings fall cleanly within the normal IQR fences (${analysis.overallBoxPlot.lowerFence.toFixed(1)} to ${analysis.overallBoxPlot.upperFence.toFixed(1)} kPa).`
              : `${insights.outlierCount} reading(s) lie outside the standard 1.5 × IQR fence (${analysis.overallBoxPlot.lowerFence.toFixed(1)}–${analysis.overallBoxPlot.upperFence.toFixed(1)} kPa), indicating brief boost spikes or sensor anomalies.`}
          </p>
        </article>
      </div>

      {/* Correlation Analysis & Causation Disclaimer */}
      <section className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 space-y-4">
          <div>
            <h2 className="text-lg font-display font-semibold text-[#182A25] dark:text-[#EDF4F0]">
              VGT Position & MAP Correlation
            </h2>
            <p className="mt-2 text-3xl font-display font-bold text-[#176B55] dark:text-[#48A987] tabular-nums">
              {insights.pearsonR !== null ? `r = ${insights.pearsonR.toFixed(3)}` : 'N/A'}
              {insights.vgtMapRegression && (
                <span className="ml-3 text-sm font-mono font-normal text-[#718078] dark:text-[#9EB0A6]">
                  R² = {(insights.vgtMapRegression.rSquared * 100).toFixed(1)}%
                </span>
              )}
            </p>
          </div>

          <p className="text-sm text-[#718078] dark:text-[#9EB0A6] leading-relaxed">
            {correlationSummary}
          </p>

          <div className="rounded-xl border border-[#E5A94B]/50 bg-[#FFFBEB] dark:bg-[#261E11] p-4">
            <p className="text-xs font-semibold text-[#92600E] dark:text-[#FCD34D]">
              Important Note: Correlation Does Not Prove Causation
            </p>
            <p className="mt-1 text-xs text-[#92600E]/90 dark:text-[#FCD34D]/90 leading-relaxed">
              Even when VGT vane position and MAP pressure move together strongly, statistical correlation alone does not prove one directly causes the other. Unmeasured engine variables—such as engine RPM, fuel injection rate, throttle demand, exhaust temperature, and turbocharger spool lag—simultaneously influence both VGT control commands and intake manifold pressure.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ScatterCorrelationChart
            records={dataset.records}
            regression={insights.vgtMapRegression}
            isDark={isDark}
          />
        </div>
      </section>

      {/* Outlier Details List if any */}
      {insights.outliers.length > 0 && (
        <section className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6">
          <h3 className="text-base font-display font-semibold text-[#182A25] dark:text-[#EDF4F0]">
            Detected Outlier Readings
          </h3>
          <p className="text-xs text-[#718078] dark:text-[#9EB0A6] mt-0.5">
            Records outside [{analysis.overallBoxPlot.lowerFence.toFixed(2)}, {analysis.overallBoxPlot.upperFence.toFixed(2)}] kPa
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm border-collapse tabular-nums">
              <thead>
                <tr className="border-b border-[#E3EAE5] dark:border-[#22352D] text-xs text-[#718078] dark:text-[#9EB0A6]">
                  <th className="py-2 pr-4 text-left font-medium">CSV Row</th>
                  <th className="py-2 px-3 text-right font-medium">Time_s</th>
                  <th className="py-2 px-3 text-right font-medium">VGT_Position_percent</th>
                  <th className="py-2 px-3 text-right font-medium">MAP_kPa</th>
                  <th className="py-2 pl-3 text-left font-medium">Direction</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3EAE5]/70 dark:divide-[#22352D]/70">
                {insights.outliers.slice(0, 15).map((o, idx) => (
                  <tr key={idx}>
                    <td className="py-2 pr-4 font-mono">#{o.record.rowNumber}</td>
                    <td className="py-2 px-3 text-right font-mono">{o.record.time.toFixed(2)}</td>
                    <td className="py-2 px-3 text-right font-mono">{o.record.vgt.toFixed(2)}%</td>
                    <td className="py-2 px-3 text-right font-mono font-semibold text-[#C4831D] dark:text-[#E5A94B]">
                      {o.record.map.toFixed(2)} kPa
                    </td>
                    <td className="py-2 pl-3 text-xs text-[#718078] dark:text-[#9EB0A6]">
                      {o.type === 'high' ? 'Above upper fence' : 'Below lower fence'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
