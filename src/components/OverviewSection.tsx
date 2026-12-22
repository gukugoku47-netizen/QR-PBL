import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Download,
  FileSpreadsheet,
  Upload,
} from 'lucide-react';
import {
  AnalysisResult,
  CsvParseError,
  NavSection,
  ParsedDataset,
} from '../types/vgt';
import { MiniTrendPreview } from './charts/MiniTrendPreview';

interface OverviewSectionProps {
  dataset: ParsedDataset | null;
  analysis: AnalysisResult | null;
  parseError: CsvParseError | null;
  isDark: boolean;
  onFileSelected: (file: File) => void;
  onTriggerUpload: () => void;
  onLoadSample: () => void;
  onDownloadSample: () => void;
  onNavigate: (section: NavSection) => void;
}

export const OverviewSection: React.FC<OverviewSectionProps> = ({
  dataset,
  analysis,
  parseError,
  isDark,
  onFileSelected,
  onTriggerUpload,
  onLoadSample,
  onDownloadSample,
  onNavigate,
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileSelected(file);
    }
  };

  const insights = analysis?.insights;
  const dispersion = analysis?.dispersion;
  const central = analysis?.centralTendency;

  return (
    <div className="space-y-8">
      {/* Welcome Header & Academic Context */}
      <section className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#718078] dark:text-[#9EB0A6]">
            National University of Technology (NUTECH) · Quantitative Reasoning-I (GE-120) · Fall 2026
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-display font-bold tracking-tight text-[#182A25] dark:text-[#EDF4F0] text-balance">
            VGT Performance Studio
          </h1>
          <p className="mt-2 text-base text-[#718078] dark:text-[#9EB0A6] max-w-2xl leading-relaxed">
            Explore engine pressure behaviour through statistical analysis and visualization.
          </p>
        </div>

        {dataset && (
          <div className="text-xs text-[#718078] dark:text-[#9EB0A6] font-mono tabular-nums">
            <span>Active file: </span>
            <strong className="text-[#182A25] dark:text-[#EDF4F0] font-medium">
              {dataset.fileName}
            </strong>
          </div>
        )}
      </section>

      {/* Large Dataset Upload Area */}
      <section
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`rounded-2xl border transition-colors p-6 sm:p-8 bg-white dark:bg-[#121E1A] ${
          isDragging
            ? 'border-[#176B55] bg-[#F1FAF6] dark:bg-[#162922]'
            : 'border-[#E3EAE5] dark:border-[#22352D]'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#F4F7F5] dark:bg-[#192A24] border border-[#E3EAE5] dark:border-[#263B33] flex items-center justify-center text-[#176B55] dark:text-[#48A987] shrink-0">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-display font-semibold text-[#182A25] dark:text-[#EDF4F0]">
                Upload Engine Performance CSV Dataset
              </h2>
              <p className="mt-1 text-sm text-[#718078] dark:text-[#9EB0A6] leading-relaxed">
                Drag and drop your CSV file here, or select a file from your computer. Required columns:{' '}
                <span className="font-mono text-xs text-[#182A25] dark:text-[#EDF4F0]">
                  Time_s
                </span>
                ,{' '}
                <span className="font-mono text-xs text-[#182A25] dark:text-[#EDF4F0]">
                  VGT_Position_percent
                </span>
                , and{' '}
                <span className="font-mono text-xs text-[#182A25] dark:text-[#EDF4F0]">
                  MAP_kPa
                </span>
                .
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onTriggerUpload}
              className="px-5 py-2.5 rounded-lg bg-[#176B55] hover:bg-[#125644] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload CSV File</span>
            </button>

            <button
              type="button"
              onClick={onLoadSample}
              className="px-4 py-2.5 rounded-lg border border-[#E3EAE5] dark:border-[#263B33] bg-[#F4F7F5] dark:bg-[#192A24] hover:bg-[#E7EFEA] dark:hover:bg-[#20332C] text-[#182A25] dark:text-[#EDF4F0] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Load Sample Dataset
            </button>

            <button
              type="button"
              onClick={onDownloadSample}
              className="px-3 py-2.5 text-xs font-medium text-[#176B55] dark:text-[#48A987] hover:underline inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Sample CSV</span>
            </button>
          </div>
        </div>

        {/* Helpful Parse Error Message */}
        {parseError && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] dark:bg-[#2A1515] p-4 text-sm text-[#991B1B] dark:text-[#FCA5A5]"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">{parseError.errorTitle}</p>
                <p className="mt-1">{parseError.errorMessage}</p>
                {parseError.details && parseError.details.length > 0 && (
                  <ul className="mt-2 list-disc list-inside text-xs font-mono space-y-0.5">
                    {parseError.details.map((d, idx) => (
                      <li key={idx}>{d}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Warnings for skipped/missing rows */}
        {dataset && dataset.warnings.length > 0 && (
          <div className="mt-5 rounded-xl border border-[#E5A94B]/50 bg-[#FFFBEB] dark:bg-[#261E11] px-4 py-3 text-xs text-[#92600E] dark:text-[#FCD34D]">
            {dataset.warnings.map((w, i) => (
              <p key={i}>{w}</p>
            ))}
          </div>
        )}
      </section>

      {/* Four Summary Cards */}
      <section aria-label="Key summary metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {/* Card 1: Total Records */}
        <div className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#718078] dark:text-[#9EB0A6]">
              Total Records
            </span>
            <span className="text-xs font-mono text-[#718078] dark:text-[#9EB0A6]">
              Rows
            </span>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-display font-bold text-[#182A25] dark:text-[#EDF4F0] tabular-nums">
              {dataset ? dataset.records.length.toLocaleString() : '—'}
            </p>
            <p className="mt-1.5 text-xs text-[#718078] dark:text-[#9EB0A6]">
              {dataset
                ? dataset.invalidRows.length > 0
                  ? `${dataset.invalidRows.length} invalid rows excluded`
                  : 'All rows validated cleanly'
                : 'Waiting for CSV dataset'}
            </p>
          </div>
          {/* Minimal visual bar motif */}
          <div className="mt-5 flex items-end gap-1.5 h-6" aria-hidden="true">
            {[45, 70, 55, 90, 65, 85, 100, 75].map((h, i) => (
              <span
                key={i}
                className="flex-1 rounded-sm bg-[#48A987]/35 dark:bg-[#48A987]/30"
                style={{ height: `${dataset ? h : 25}%` }}
              />
            ))}
          </div>
        </div>

        {/* Card 2: Average MAP (Subtle green gradient card) */}
        <div className="rounded-2xl border border-[#CDE3D8] dark:border-[#264237] bg-gradient-to-br from-[#EDF8F2] via-[#F7FCF9] to-white dark:from-[#162C24] dark:via-[#13231D] dark:to-[#121E1A] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#182A25] dark:text-[#EDF4F0]">
              Average MAP
            </span>
            <span className="text-xs font-mono text-[#176B55] dark:text-[#48A987]">
              kPa
            </span>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-display font-bold text-[#176B55] dark:text-[#48A987] tabular-nums">
              {central ? `${central.mean.toFixed(2)}` : '—'}
            </p>
            <p className="mt-1.5 text-xs text-[#718078] dark:text-[#9EB0A6] tabular-nums">
              {central
                ? `Median: ${central.median.toFixed(2)} kPa`
                : 'Arithmetic mean of MAP_kPa'}
            </p>
          </div>
          <div className="mt-5 h-6 flex items-center">
            <div className="w-full h-1.5 rounded-full bg-[#DCECE4] dark:bg-[#223B31] overflow-hidden">
              <div
                className="h-full bg-[#176B55] dark:bg-[#48A987] rounded-full transition-all"
                style={{
                  width:
                    central && dispersion && dispersion.range > 0
                      ? `${Math.min(100, Math.max(12, ((central.mean - dispersion.min) / dispersion.range) * 100))}%`
                      : '0%',
                }}
              />
            </div>
          </div>
        </div>

        {/* Card 3: Maximum MAP (Featured Dark Forest Green Card) */}
        <div className="rounded-2xl border border-[#176B55] bg-[#176B55] text-white p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-white/90">
              Maximum MAP
            </span>
            <span className="text-xs font-mono text-[#E5A94B]">
              Peak kPa
            </span>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-display font-bold text-white tabular-nums">
              {dispersion ? `${dispersion.max.toFixed(2)}` : '—'}
            </p>
            <p className="mt-1.5 text-xs text-white/80 tabular-nums">
              {insights
                ? `At t = ${insights.highestMap.time.toFixed(1)}s (VGT ${insights.highestMap.vgt.toFixed(1)}%)`
                : 'Highest recorded manifold pressure'}
            </p>
          </div>
          <div className="mt-5 flex items-end gap-1 h-6" aria-hidden="true">
            {[30, 42, 58, 72, 88, 100, 82, 64].map((h, i) => (
              <span
                key={i}
                className={`flex-1 rounded-sm ${i === 5 ? 'bg-[#E5A94B]' : 'bg-white/25'}`}
                style={{ height: `${dispersion ? h : 25}%` }}
              />
            ))}
          </div>
        </div>

        {/* Card 4: Minimum MAP */}
        <div className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#718078] dark:text-[#9EB0A6]">
              Minimum MAP
            </span>
            <span className="text-xs font-mono text-[#718078] dark:text-[#9EB0A6]">
              Low kPa
            </span>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-display font-bold text-[#182A25] dark:text-[#EDF4F0] tabular-nums">
              {dispersion ? `${dispersion.min.toFixed(2)}` : '—'}
            </p>
            <p className="mt-1.5 text-xs text-[#718078] dark:text-[#9EB0A6] tabular-nums">
              {insights
                ? `At t = ${insights.lowestMap.time.toFixed(1)}s (VGT ${insights.lowestMap.vgt.toFixed(1)}%)`
                : 'Lowest recorded manifold pressure'}
            </p>
          </div>
          <div className="mt-5 flex items-center justify-between text-xs text-[#718078] dark:text-[#9EB0A6] tabular-nums">
            <span>Total Range</span>
            <span className="font-mono font-medium text-[#182A25] dark:text-[#EDF4F0]">
              {dispersion ? `${dispersion.range.toFixed(2)} kPa` : '—'}
            </span>
          </div>
        </div>
      </section>

      {/* Small MAP Pressure Trend Preview + Quick Action Links */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-display font-semibold text-[#182A25] dark:text-[#EDF4F0]">
                MAP Pressure Trend Preview
              </h2>
              <p className="text-xs text-[#718078] dark:text-[#9EB0A6] mt-0.5">
                Manifold Absolute Pressure (kPa) plotted across Time_s with mean reference line
              </p>
            </div>
            {dataset && (
              <button
                type="button"
                onClick={() => onNavigate('charts')}
                className="text-xs font-medium text-[#176B55] dark:text-[#48A987] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Open Full Charts</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {dataset && central ? (
            <MiniTrendPreview
              records={dataset.timeSortedRecords}
              meanMap={central.mean}
              isDark={isDark}
            />
          ) : (
            <div className="h-[200px] rounded-xl border border-dashed border-[#E3EAE5] dark:border-[#263B33] bg-[#F4F7F5]/60 dark:bg-[#16241F]/50 flex flex-col items-center justify-center text-center px-4">
              <p className="text-sm font-medium text-[#182A25] dark:text-[#EDF4F0]">
                No trend preview available yet
              </p>
              <p className="mt-1 text-xs text-[#718078] dark:text-[#9EB0A6]">
                Upload a CSV file or click Load Sample Dataset above to render the MAP pressure curve.
              </p>
            </div>
          )}
        </div>

        {/* Quick Workspace Navigation / Snapshot */}
        <div className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-display font-semibold text-[#182A25] dark:text-[#EDF4F0]">
              Analysis Modules
            </h2>
            <p className="text-xs text-[#718078] dark:text-[#9EB0A6] mt-0.5">
              Jump directly to any quantitative reasoning section
            </p>

            <div className="mt-4 divide-y divide-[#E3EAE5] dark:divide-[#22352D]">
              {[
                {
                  id: 'statistics' as NavSection,
                  title: 'Central Tendency & Dispersion',
                  meta: central && dispersion
                    ? `SD ${dispersion.sampleStdDev.toFixed(2)} kPa · IQR ${dispersion.iqr.toFixed(2)} kPa`
                    : 'Mean, Median, Mode, Variance, SD, IQR',
                },
                {
                  id: 'charts' as NavSection,
                  title: 'Histogram, Box Plot & Time-Series',
                  meta: analysis
                    ? `${analysis.binCount} histogram bins · ${analysis.overallBoxPlot.outliers.length} outliers`
                    : 'Interactive visual distributions',
                },
                {
                  id: 'insights' as NavSection,
                  title: 'Plain-English Data Insights',
                  meta:
                    insights && insights.pearsonR !== null
                      ? `VGT–MAP correlation r = ${insights.pearsonR.toFixed(3)}`
                      : 'Trends, VGT behaviour & correlation',
                },
                {
                  id: 'data' as NavSection,
                  title: 'Dataset Table & PDF/CSV Reports',
                  meta: dataset
                    ? `${dataset.records.length} validated rows ready to export`
                    : 'Inspect rows & download reports',
                },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onNavigate(link.id)}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left group cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#182A25] dark:text-[#EDF4F0] group-hover:text-[#176B55] dark:group-hover:text-[#48A987] transition-colors truncate">
                      {link.title}
                    </p>
                    <p className="text-xs text-[#718078] dark:text-[#9EB0A6] truncate tabular-nums">
                      {link.meta}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#718078] group-hover:text-[#176B55] dark:group-hover:text-[#48A987] transition-transform group-hover:translate-x-0.5 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
