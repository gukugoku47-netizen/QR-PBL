import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChartsSection } from './components/ChartsSection';
import { DataReportSection } from './components/DataReportSection';
import { EmptyState } from './components/EmptyState';
import { InsightsSection } from './components/InsightsSection';
import { Navbar } from './components/Navbar';
import { OverviewSection } from './components/OverviewSection';
import { StatisticsSection } from './components/StatisticsSection';
import {
  BinPreference,
  CsvParseError,
  NavSection,
  ParsedDataset,
} from './types/vgt';
import { parseVgtCsv } from './utils/csvParser';
import {
  downloadSampleCsvFile,
  generateSampleCsvText,
  SAMPLE_DATASET_FILENAME,
} from './utils/sampleData';
import { analyzeDataset } from './utils/statistics';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [isDark, setIsDark] = useState<boolean>(false);
  const [dataset, setDataset] = useState<ParsedDataset | null>(null);
  const [parseError, setParseError] = useState<CsvParseError | null>(null);
  const [binPreference, setBinPreference] = useState<BinPreference>('auto');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  const analysis = useMemo(() => {
    if (!dataset) return null;
    return analyzeDataset(dataset, binPreference);
  }, [dataset, binPreference]);

  const handleFileSelected = async (file: File) => {
    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith('.csv') && file.type !== 'text/csv' && file.type !== 'application/vnd.ms-excel') {
      setParseError({
        ok: false,
        errorTitle: 'Unsupported File Format',
        errorMessage: `"${file.name}" does not appear to be a CSV file. Please upload a .csv file containing Time_s, VGT_Position_percent, and MAP_kPa columns.`,
      });
      setActiveSection('overview');
      return;
    }

    try {
      const text = await file.text();
      const result = parseVgtCsv(text, file.name, false);
      if (result.ok) {
        setDataset(result.dataset);
        setParseError(null);
      } else {
        setParseError(result);
        setActiveSection('overview');
      }
    } catch {
      setParseError({
        ok: false,
        errorTitle: 'File Read Error',
        errorMessage: 'Unable to read the selected file. Please ensure it is a readable UTF-8 CSV file.',
      });
      setActiveSection('overview');
    }
  };

  const handleInputFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelected(file);
    }
    e.target.value = '';
  };

  const handleTriggerUpload = () => {
    fileInputRef.current?.click();
  };

  const handleLoadSample = () => {
    const sampleText = generateSampleCsvText();
    const result = parseVgtCsv(sampleText, SAMPLE_DATASET_FILENAME, true);
    if (result.ok) {
      setDataset(result.dataset);
      setParseError(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7F5] dark:bg-[#0D1512] text-[#182A25] dark:text-[#EDF4F0] transition-colors">
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,text/csv"
        onChange={handleInputFileChange}
        className="hidden"
        aria-hidden="true"
      />

      <Navbar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        dataset={dataset}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onTriggerUpload={handleTriggerUpload}
      />

      <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {activeSection === 'overview' && (
          <OverviewSection
            dataset={dataset}
            analysis={analysis}
            parseError={parseError}
            isDark={isDark}
            onFileSelected={handleFileSelected}
            onTriggerUpload={handleTriggerUpload}
            onLoadSample={handleLoadSample}
            onDownloadSample={downloadSampleCsvFile}
            onNavigate={setActiveSection}
          />
        )}

        {activeSection === 'statistics' &&
          (dataset && analysis ? (
            <StatisticsSection dataset={dataset} analysis={analysis} />
          ) : (
            <EmptyState
              title="No Dataset Loaded for Statistical Analysis"
              description="Upload a CSV file containing Time_s, VGT_Position_percent, and MAP_kPa—or load the sample dataset—to compute Central Tendency and Dispersion."
              onTriggerUpload={handleTriggerUpload}
              onLoadSample={handleLoadSample}
            />
          ))}

        {activeSection === 'charts' &&
          (dataset && analysis ? (
            <ChartsSection
              dataset={dataset}
              analysis={analysis}
              binPreference={binPreference}
              onChangeBinPreference={setBinPreference}
              isDark={isDark}
            />
          ) : (
            <EmptyState
              title="No Dataset Loaded for Visualizations"
              description="Upload your VGT CSV dataset or load the sample run to explore the Histogram, VGT-Grouped Box Plot, and Time-Series charts."
              onTriggerUpload={handleTriggerUpload}
              onLoadSample={handleLoadSample}
            />
          ))}

        {activeSection === 'insights' &&
          (dataset && analysis ? (
            <InsightsSection
              dataset={dataset}
              analysis={analysis}
              isDark={isDark}
            />
          ) : (
            <EmptyState
              title="No Dataset Loaded for Insights"
              description="Upload your CSV dataset or load the sample engine run to generate plain-English pressure trends, correlation, and outlier observations."
              onTriggerUpload={handleTriggerUpload}
              onLoadSample={handleLoadSample}
            />
          ))}

        {activeSection === 'data' &&
          (dataset && analysis ? (
            <DataReportSection dataset={dataset} analysis={analysis} />
          ) : (
            <EmptyState
              title="No Dataset Loaded for Table & Reports"
              description="Upload a CSV file or load the sample dataset to inspect all data rows and export CSV or PDF analysis reports."
              onTriggerUpload={handleTriggerUpload}
              onLoadSample={handleLoadSample}
            />
          ))}
      </main>

      <footer className="border-t border-[#E3EAE5] dark:border-[#22352D] bg-white/70 dark:bg-[#121E1A]/70">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#718078] dark:text-[#9EB0A6]">
          <span>
            VGT Engine Performance Data Analysis · National University of Technology (NUTECH)
          </span>
          <span>Quantitative Reasoning-I (GE-120) · Fall 2026</span>
        </div>
      </footer>
    </div>
  );
}
