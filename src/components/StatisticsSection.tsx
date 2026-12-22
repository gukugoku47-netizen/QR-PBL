import React from 'react';
import { AnalysisResult, ParsedDataset } from '../types/vgt';

interface StatisticsSectionProps {
  dataset: ParsedDataset;
  analysis: AnalysisResult;
}

export const StatisticsSection: React.FC<StatisticsSectionProps> = ({
  dataset,
  analysis,
}) => {
  const { centralTendency, dispersion } = analysis;

  const exactModeText =
    centralTendency.exactModes.length === 0
      ? 'No unique mode'
      : centralTendency.exactModes.length <= 3
      ? centralTendency.exactModes.map((v) => `${v.toFixed(2)} kPa`).join(', ')
      : `${centralTendency.exactModes.length} tied modes`;

  const modalClassSummary =
    centralTendency.modalClassBins.length > 0
      ? centralTendency.modalClassBins
          .map((b) => `${b.start.toFixed(1)}–${b.end.toFixed(1)} kPa (${b.count} rows)`)
          .join(' & ')
      : '—';

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#182A25] dark:text-[#EDF4F0]">
            Statistical Summary of MAP_kPa
          </h1>
          <p className="mt-1 text-sm text-[#718078] dark:text-[#9EB0A6]">
            Central tendency and dispersion calculated from {dataset.records.length.toLocaleString()} valid engine records in{' '}
            <span className="font-mono text-[#182A25] dark:text-[#EDF4F0]">{dataset.fileName}</span>.
          </p>
        </div>
      </div>

      {/* 1. Central Tendency */}
      <section aria-labelledby="central-tendency-heading" className="space-y-5">
        <div>
          <h2
            id="central-tendency-heading"
            className="text-xl font-display font-semibold text-[#182A25] dark:text-[#EDF4F0]"
          >
            Measures of Central Tendency
          </h2>
          <p className="mt-1 text-sm text-[#718078] dark:text-[#9EB0A6]">
            Where manifold absolute pressure readings cluster around a typical central value.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {/* Mean */}
          <article className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#182A25] dark:text-[#EDF4F0]">
                  Mean (Arithmetic Average)
                </h3>
                <span className="text-xs font-mono text-[#176B55] dark:text-[#48A987]">x̄</span>
              </div>
              <p className="mt-3 text-3xl font-display font-bold text-[#176B55] dark:text-[#48A987] tabular-nums">
                {centralTendency.mean.toFixed(2)}{' '}
                <span className="text-sm font-normal text-[#718078] dark:text-[#9EB0A6]">kPa</span>
              </p>
              <div className="mt-4 rounded-lg bg-[#F4F7F5] dark:bg-[#192A24] px-3 py-2 font-mono text-xs text-[#182A25] dark:text-[#EDF4F0]">
                x̄ = (Σ xᵢ) / n
              </div>
            </div>
            <p className="mt-4 text-xs text-[#718078] dark:text-[#9EB0A6] leading-relaxed">
              Sum of all {centralTendency.count} MAP readings divided by {centralTendency.count}. Every observation contributes equally, so extreme boost spikes can pull the mean upward.
            </p>
          </article>

          {/* Median */}
          <article className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#182A25] dark:text-[#EDF4F0]">
                  Median (Middle Value)
                </h3>
                <span className="text-xs font-mono text-[#176B55] dark:text-[#48A987]">Q₂</span>
              </div>
              <p className="mt-3 text-3xl font-display font-bold text-[#182A25] dark:text-[#EDF4F0] tabular-nums">
                {centralTendency.median.toFixed(2)}{' '}
                <span className="text-sm font-normal text-[#718078] dark:text-[#9EB0A6]">kPa</span>
              </p>
              <div className="mt-4 rounded-lg bg-[#F4F7F5] dark:bg-[#192A24] px-3 py-2 font-mono text-xs text-[#182A25] dark:text-[#EDF4F0]">
                {centralTendency.count % 2 === 1
                  ? 'x[(n + 1) / 2] (sorted)'
                  : '(x[n/2] + x[n/2 + 1]) / 2'}
              </div>
            </div>
            <p className="mt-4 text-xs text-[#718078] dark:text-[#9EB0A6] leading-relaxed">
              Half of the engine readings are below {centralTendency.median.toFixed(2)} kPa and half are above it. Unlike the mean, the median resists brief sensor spikes.
            </p>
          </article>

          {/* Exact Mode */}
          <article className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#182A25] dark:text-[#EDF4F0]">
                  Exact Mode (Raw Values)
                </h3>
                <span className="text-xs font-mono text-[#718078] dark:text-[#9EB0A6]">Mo</span>
              </div>
              <p className="mt-3 text-xl font-display font-bold text-[#182A25] dark:text-[#EDF4F0] tabular-nums leading-snug">
                {exactModeText}
              </p>
              <div className="mt-4 rounded-lg bg-[#F4F7F5] dark:bg-[#192A24] px-3 py-2 font-mono text-xs text-[#182A25] dark:text-[#EDF4F0]">
                argmax freq(xᵢ) · max = {centralTendency.exactModeFrequency}
              </div>
            </div>
            <p className="mt-4 text-xs text-[#718078] dark:text-[#9EB0A6] leading-relaxed">
              {centralTendency.exactModes.length === 0
                ? 'No single MAP value repeated more than once—each measurement is unique.'
                : `Repeated ${centralTendency.exactModeFrequency} time(s) in exact decimals, which may simply reflect sensor rounding.`}
            </p>
          </article>

          {/* Modal Class */}
          <article className="rounded-2xl border border-[#CDE3D8] dark:border-[#264237] bg-gradient-to-br from-[#F0F9F4] to-white dark:from-[#162C24] dark:to-[#121E1A] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#182A25] dark:text-[#EDF4F0]">
                  Modal Class (Grouped)
                </h3>
                <span className="text-xs font-mono text-[#C4831D] dark:text-[#E5A94B]">Histogram</span>
              </div>
              <p className="mt-3 text-lg font-display font-bold text-[#176B55] dark:text-[#48A987] tabular-nums leading-snug">
                {modalClassSummary}
              </p>
              <div className="mt-4 rounded-lg bg-white/80 dark:bg-[#192A24] border border-[#E3EAE5] dark:border-[#263B33] px-3 py-2 font-mono text-xs text-[#182A25] dark:text-[#EDF4F0]">
                {centralTendency.modalClassGroupedEstimate !== null
                  ? `Est. Mode ≈ ${centralTendency.modalClassGroupedEstimate.toFixed(2)} kPa`
                  : 'Highest-frequency interval'}
              </div>
            </div>
            <p className="mt-4 text-xs text-[#718078] dark:text-[#9EB0A6] leading-relaxed">
              The pressure interval containing the largest share of records ({centralTendency.modalClassBins[0]?.percentage.toFixed(1) ?? '0'}% of the dataset).
            </p>
          </article>
        </div>

        {/* Continuous Data Mode Explanation */}
        <div className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6">
          <h3 className="text-sm font-display font-semibold text-[#182A25] dark:text-[#EDF4F0]">
            Why Exact Mode Is Difficult to Interpret in Continuous Sensor Data
          </h3>
          <p className="mt-2 text-sm text-[#718078] dark:text-[#9EB0A6] leading-relaxed">
            Pressure (<span className="font-mono text-xs text-[#182A25] dark:text-[#EDF4F0]">MAP_kPa</span>) is a{' '}
            <strong className="font-medium text-[#182A25] dark:text-[#EDF4F0]">continuous variable</strong> measured to decimal precision. Because sensor readings fluctuate continuously (for example, 162.41 kPa vs. 162.48 kPa), exact decimal values rarely repeat—or repeat purely by rounding coincidence. Grouping values into histogram intervals solves this by identifying the{' '}
            <strong className="font-medium text-[#176B55] dark:text-[#48A987]">Modal Class</strong> ({modalClassSummary}), which reliably shows the engine&apos;s most common operating pressure zone.
          </p>
        </div>
      </section>

      {/* 2. Dispersion */}
      <section aria-labelledby="dispersion-heading" className="space-y-5">
        <div>
          <h2
            id="dispersion-heading"
            className="text-xl font-display font-semibold text-[#182A25] dark:text-[#EDF4F0]"
          >
            Measures of Dispersion
          </h2>
          <p className="mt-1 text-sm text-[#718078] dark:text-[#9EB0A6]">
            How widely MAP pressure fluctuates around the center during the test cycle.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Range */}
          <article className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#182A25] dark:text-[#EDF4F0]">
                Range
              </h3>
              <span className="text-xs font-mono text-[#718078] dark:text-[#9EB0A6]">
                Min {dispersion.min.toFixed(1)} · Max {dispersion.max.toFixed(1)} kPa
              </span>
            </div>
            <p className="mt-3 text-3xl font-display font-bold text-[#182A25] dark:text-[#EDF4F0] tabular-nums">
              {dispersion.range.toFixed(2)}{' '}
              <span className="text-sm font-normal text-[#718078] dark:text-[#9EB0A6]">kPa</span>
            </p>
            <div className="mt-4 rounded-lg bg-[#F4F7F5] dark:bg-[#192A24] px-3 py-2 font-mono text-xs text-[#182A25] dark:text-[#EDF4F0]">
              Range = Max − Min = {dispersion.max.toFixed(2)} − {dispersion.min.toFixed(2)}
            </div>
            <p className="mt-3 text-sm text-[#718078] dark:text-[#9EB0A6] leading-relaxed">
              Total span from lowest intake pressure to peak turbo boost. Sensitive to single extreme spikes, so it is best read alongside IQR.
            </p>
          </article>

          {/* Sample Variance */}
          <article className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#182A25] dark:text-[#EDF4F0]">
                Sample Variance
              </h3>
              <span className="text-xs font-mono text-[#718078] dark:text-[#9EB0A6]">s²</span>
            </div>
            <p className="mt-3 text-3xl font-display font-bold text-[#182A25] dark:text-[#EDF4F0] tabular-nums">
              {dispersion.sampleVariance.toFixed(2)}{' '}
              <span className="text-sm font-normal text-[#718078] dark:text-[#9EB0A6]">kPa²</span>
            </p>
            <div className="mt-4 rounded-lg bg-[#F4F7F5] dark:bg-[#192A24] px-3 py-2 font-mono text-xs text-[#182A25] dark:text-[#EDF4F0]">
              s² = Σ(xᵢ − x̄)² / (n − 1)
            </div>
            <p className="mt-3 text-sm text-[#718078] dark:text-[#9EB0A6] leading-relaxed">
              Average squared distance of each reading from the mean (using Bessel&apos;s correction n − 1). Larger variance indicates stronger boost transitions across the run.
            </p>
          </article>

          {/* Standard Deviation */}
          <article className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#182A25] dark:text-[#EDF4F0]">
                Standard Deviation
              </h3>
              <span className="text-xs font-mono text-[#176B55] dark:text-[#48A987]">
                CV = {dispersion.coefficientOfVariation.toFixed(1)}%
              </span>
            </div>
            <p className="mt-3 text-3xl font-display font-bold text-[#176B55] dark:text-[#48A987] tabular-nums">
              {dispersion.sampleStdDev.toFixed(2)}{' '}
              <span className="text-sm font-normal text-[#718078] dark:text-[#9EB0A6]">kPa</span>
            </p>
            <div className="mt-4 rounded-lg bg-[#F4F7F5] dark:bg-[#192A24] px-3 py-2 font-mono text-xs text-[#182A25] dark:text-[#EDF4F0]">
              s = √s² = √({dispersion.sampleVariance.toFixed(2)})
            </div>
            <p className="mt-3 text-sm text-[#718078] dark:text-[#9EB0A6] leading-relaxed">
              Typical deviation from the mean pressure in the original kPa units. Readings typically vary by about ±{dispersion.sampleStdDev.toFixed(1)} kPa around the {centralTendency.mean.toFixed(1)} kPa average.
            </p>
          </article>

          {/* Interquartile Range (IQR) */}
          <article className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#182A25] dark:text-[#EDF4F0]">
                Interquartile Range (IQR)
              </h3>
              <span className="text-xs font-mono text-[#718078] dark:text-[#9EB0A6] tabular-nums">
                Q₁ {dispersion.q1.toFixed(1)} · Q₃ {dispersion.q3.toFixed(1)}
              </span>
            </div>
            <p className="mt-3 text-3xl font-display font-bold text-[#182A25] dark:text-[#EDF4F0] tabular-nums">
              {dispersion.iqr.toFixed(2)}{' '}
              <span className="text-sm font-normal text-[#718078] dark:text-[#9EB0A6]">kPa</span>
            </p>
            <div className="mt-4 rounded-lg bg-[#F4F7F5] dark:bg-[#192A24] px-3 py-2 font-mono text-xs text-[#182A25] dark:text-[#EDF4F0]">
              IQR = Q₃ − Q₁ = {dispersion.q3.toFixed(2)} − {dispersion.q1.toFixed(2)}
            </div>
            <p className="mt-3 text-sm text-[#718078] dark:text-[#9EB0A6] leading-relaxed">
              Spread of the middle 50% of MAP pressure values. Because it ignores the bottom 25% and top 25%, IQR is robust against brief overboost outliers.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
};
