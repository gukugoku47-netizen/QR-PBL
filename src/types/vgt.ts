export type NavSection = 'overview' | 'statistics' | 'charts' | 'insights' | 'data';

export type BinPreference = 'auto' | 6 | 8 | 10 | 12;

export interface VgtRecord {
  rowNumber: number;
  time: number;
  vgt: number;
  map: number;
}

export interface InvalidRowDetail {
  rowNumber: number;
  rawLine: string;
  reason: string;
}

export interface ParsedDataset {
  fileName: string;
  isSample: boolean;
  loadedAt: string;
  totalRawRows: number;
  records: VgtRecord[];
  timeSortedRecords: VgtRecord[];
  invalidRows: InvalidRowDetail[];
  warnings: string[];
}

export interface CsvParseOutcome {
  ok: true;
  dataset: ParsedDataset;
}

export interface CsvParseError {
  ok: false;
  errorTitle: string;
  errorMessage: string;
  details?: string[];
}

export type CsvParseResult = CsvParseOutcome | CsvParseError;

export interface HistogramBin {
  index: number;
  start: number;
  end: number;
  midpoint: number;
  count: number;
  percentage: number;
  isModalClass: boolean;
  label: string;
}

export interface CentralTendencyStats {
  count: number;
  mean: number;
  median: number;
  exactModes: number[];
  exactModeFrequency: number;
  hasUniqueExactMode: boolean;
  modalClassBins: HistogramBin[];
  modalClassGroupedEstimate: number | null;
}

export interface DispersionStats {
  min: number;
  max: number;
  range: number;
  sampleVariance: number;
  sampleStdDev: number;
  populationVariance: number;
  populationStdDev: number;
  q1: number;
  q3: number;
  iqr: number;
  coefficientOfVariation: number;
}

export interface BoxPlotOutlier {
  record: VgtRecord;
  type: 'low' | 'high';
}

export interface BoxPlotGroupStats {
  id: string;
  label: string;
  rangeDescription: string;
  engineeringNote: string;
  count: number;
  min: number;
  lowerWhisker: number;
  q1: number;
  median: number;
  q3: number;
  upperWhisker: number;
  max: number;
  iqr: number;
  mean: number;
  lowerFence: number;
  upperFence: number;
  outliers: BoxPlotOutlier[];
}

export interface LinearRegression {
  slope: number;
  intercept: number;
  rSquared: number;
}

export interface DataInsights {
  averageMap: number;
  medianMap: number;
  highestMap: { value: number; time: number; vgt: number };
  lowestMap: { value: number; time: number; vgt: number };
  pressureTrendDirection: 'increasing' | 'decreasing' | 'stable';
  pressureTimeSlope: number;
  firstHalfMeanMap: number;
  secondHalfMeanMap: number;
  vgtMin: number;
  vgtMax: number;
  vgtMean: number;
  vgtRange: number;
  vgtChangePattern: string;
  pearsonR: number | null;
  correlationStrength: 'strong' | 'moderate' | 'weak' | 'negligible' | 'indeterminate';
  correlationDirection: 'positive' | 'negative' | 'none';
  vgtMapRegression: LinearRegression | null;
  outlierCount: number;
  outliers: BoxPlotOutlier[];
}

export interface AnalysisResult {
  centralTendency: CentralTendencyStats;
  dispersion: DispersionStats;
  histogramBins: HistogramBin[];
  binCount: number;
  overallBoxPlot: BoxPlotGroupStats;
  vgtGroupBoxPlots: BoxPlotGroupStats[];
  insights: DataInsights;
}
