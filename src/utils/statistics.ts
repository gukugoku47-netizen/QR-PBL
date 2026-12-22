import {
  AnalysisResult,
  BinPreference,
  BoxPlotGroupStats,
  BoxPlotOutlier,
  CentralTendencyStats,
  DataInsights,
  DispersionStats,
  HistogramBin,
  LinearRegression,
  ParsedDataset,
  VgtRecord,
} from '../types/vgt';

/**
 * Linear-interpolation quantile (Type 7, matches Excel PERCENTILE.INC & NumPy default).
 */
export function quantile(sortedValues: number[], p: number): number {
  const n = sortedValues.length;
  if (n === 0) return 0;
  if (n === 1) return sortedValues[0];
  const pos = (n - 1) * p;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  const frac = pos - lo;
  return sortedValues[lo] + frac * (sortedValues[hi] - sortedValues[lo]);
}

function buildHistogram(
  values: number[],
  min: number,
  max: number,
  preference: BinPreference
): { bins: HistogramBin[]; binCount: number } {
  const n = values.length;
  if (n === 0) {
    return { bins: [], binCount: 0 };
  }

  if (Math.abs(max - min) < 1e-9) {
    const start = min - 0.5;
    const end = max + 0.5;
    return {
      binCount: 1,
      bins: [
        {
          index: 0,
          start,
          end,
          midpoint: min,
          count: n,
          percentage: 100,
          isModalClass: true,
          label: `${start.toFixed(1)}–${end.toFixed(1)}`,
        },
      ],
    };
  }

  const autoBins = Math.min(14, Math.max(5, Math.ceil(Math.log2(n) + 1)));
  const binCount = preference === 'auto' ? autoBins : preference;
  const width = (max - min) / binCount;

  const counts = new Array<number>(binCount).fill(0);
  for (const v of values) {
    let idx = Math.floor((v - min) / width);
    if (idx < 0) idx = 0;
    if (idx >= binCount) idx = binCount - 1;
    counts[idx]++;
  }

  const maxCount = Math.max(...counts);

  const bins: HistogramBin[] = counts.map((count, i) => {
    const start = min + i * width;
    const end = i === binCount - 1 ? max : min + (i + 1) * width;
    return {
      index: i,
      start,
      end,
      midpoint: (start + end) / 2,
      count,
      percentage: (count / n) * 100,
      isModalClass: count === maxCount && maxCount > 0,
      label: `${start.toFixed(1)}–${end.toFixed(1)}`,
    };
  });

  return { bins, binCount };
}

function computeCentralTendency(
  sortedMap: number[],
  bins: HistogramBin[]
): CentralTendencyStats {
  const n = sortedMap.length;
  const sum = sortedMap.reduce((acc, val) => acc + val, 0);
  const mean = n > 0 ? sum / n : 0;
  const median = quantile(sortedMap, 0.5);

  // Exact Mode calculation (grouping rounded to 4 decimals to prevent IEEE-754 drift)
  const freqMap = new Map<number, number>();
  for (const val of sortedMap) {
    const key = Math.round(val * 10000) / 10000;
    freqMap.set(key, (freqMap.get(key) ?? 0) + 1);
  }

  let maxFreq = 0;
  for (const count of freqMap.values()) {
    if (count > maxFreq) maxFreq = count;
  }

  const exactModes: number[] = [];
  if (maxFreq > 1) {
    for (const [val, count] of freqMap.entries()) {
      if (count === maxFreq) {
        exactModes.push(val);
      }
    }
    exactModes.sort((a, b) => a - b);
  }

  const modalClassBins = bins.filter((b) => b.isModalClass);

  // Standard grouped-data mode estimate when there is a single clear modal bin
  let modalClassGroupedEstimate: number | null = null;
  if (modalClassBins.length === 1 && bins.length > 0) {
    const m = modalClassBins[0];
    const idx = m.index;
    const f1 = idx > 0 ? bins[idx - 1].count : 0;
    const f2 = idx < bins.length - 1 ? bins[idx + 1].count : 0;
    const fm = m.count;
    const h = m.end - m.start;
    const denom = 2 * fm - f1 - f2;
    if (denom > 0) {
      modalClassGroupedEstimate = m.start + ((fm - f1) / denom) * h;
    } else {
      modalClassGroupedEstimate = m.midpoint;
    }
  } else if (modalClassBins.length > 0) {
    modalClassGroupedEstimate = modalClassBins[0].midpoint;
  }

  return {
    count: n,
    mean,
    median,
    exactModes,
    exactModeFrequency: maxFreq,
    hasUniqueExactMode: exactModes.length === 1,
    modalClassBins,
    modalClassGroupedEstimate,
  };
}

function computeDispersion(
  sortedMap: number[],
  mean: number
): DispersionStats {
  const n = sortedMap.length;
  const min = n > 0 ? sortedMap[0] : 0;
  const max = n > 0 ? sortedMap[n - 1] : 0;
  const range = max - min;

  const sqDiffSum = sortedMap.reduce((acc, v) => acc + (v - mean) ** 2, 0);
  const sampleVariance = n > 1 ? sqDiffSum / (n - 1) : 0;
  const sampleStdDev = Math.sqrt(sampleVariance);
  const populationVariance = n > 0 ? sqDiffSum / n : 0;
  const populationStdDev = Math.sqrt(populationVariance);

  const q1 = quantile(sortedMap, 0.25);
  const q3 = quantile(sortedMap, 0.75);
  const iqr = q3 - q1;
  const coefficientOfVariation = mean !== 0 ? (sampleStdDev / Math.abs(mean)) * 100 : 0;

  return {
    min,
    max,
    range,
    sampleVariance,
    sampleStdDev,
    populationVariance,
    populationStdDev,
    q1,
    q3,
    iqr,
    coefficientOfVariation,
  };
}

function computeBoxPlotGroup(
  id: string,
  label: string,
  rangeDescription: string,
  engineeringNote: string,
  records: VgtRecord[]
): BoxPlotGroupStats {
  const count = records.length;
  if (count === 0) {
    return {
      id,
      label,
      rangeDescription,
      engineeringNote,
      count: 0,
      min: 0,
      lowerWhisker: 0,
      q1: 0,
      median: 0,
      q3: 0,
      upperWhisker: 0,
      max: 0,
      iqr: 0,
      mean: 0,
      lowerFence: 0,
      upperFence: 0,
      outliers: [],
    };
  }

  const sorted = [...records].map((r) => r.map).sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[count - 1];
  const mean = sorted.reduce((acc, v) => acc + v, 0) / count;
  const q1 = quantile(sorted, 0.25);
  const median = quantile(sorted, 0.5);
  const q3 = quantile(sorted, 0.75);
  const iqr = q3 - q1;
  const lowerFence = q1 - 1.5 * iqr;
  const upperFence = q3 + 1.5 * iqr;

  const outliers: BoxPlotOutlier[] = [];
  const inliers: number[] = [];

  for (const r of records) {
    if (r.map < lowerFence) {
      outliers.push({ record: r, type: 'low' });
    } else if (r.map > upperFence) {
      outliers.push({ record: r, type: 'high' });
    } else {
      inliers.push(r.map);
    }
  }

  const lowerWhisker = inliers.length > 0 ? Math.min(...inliers) : min;
  const upperWhisker = inliers.length > 0 ? Math.max(...inliers) : max;

  return {
    id,
    label,
    rangeDescription,
    engineeringNote,
    count,
    min,
    lowerWhisker,
    q1,
    median,
    q3,
    upperWhisker,
    max,
    iqr,
    mean,
    lowerFence,
    upperFence,
    outliers,
  };
}

function computeLinearRegression(xs: number[], ys: number[]): LinearRegression | null {
  const n = xs.length;
  if (n < 2) return null;

  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;

  let num = 0;
  let denX = 0;
  let denY = 0;

  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }

  if (denX === 0) return null;

  const slope = num / denX;
  const intercept = meanY - slope * meanX;
  const rSquared = denY === 0 ? 0 : (num * num) / (denX * denY);

  return { slope, intercept, rSquared };
}

function computePearsonR(xs: number[], ys: number[]): number | null {
  const n = xs.length;
  if (n < 2) return null;
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;

  let num = 0;
  let denX = 0;
  let denY = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }

  const denom = Math.sqrt(denX * denY);
  if (denom === 0) return null;
  return Math.max(-1, Math.min(1, num / denom));
}

function computeInsights(
  dataset: ParsedDataset,
  central: CentralTendencyStats,
  dispersion: DispersionStats,
  overallBox: BoxPlotGroupStats
): DataInsights {
  const records = dataset.timeSortedRecords;
  const n = records.length;

  let highest = records[0];
  let lowest = records[0];
  for (const r of records) {
    if (r.map > highest.map) highest = r;
    if (r.map < lowest.map) lowest = r;
  }

  // Time-based pressure trend
  const times = records.map((r) => r.time);
  const maps = records.map((r) => r.map);
  const vgts = records.map((r) => r.vgt);

  const timeRegression = computeLinearRegression(times, maps);
  const pressureTimeSlope = timeRegression ? timeRegression.slope : 0;

  const halfIdx = Math.max(1, Math.floor(n / 2));
  const firstHalf = records.slice(0, halfIdx);
  const secondHalf = records.slice(halfIdx);
  const firstHalfMeanMap =
    firstHalf.reduce((s, r) => s + r.map, 0) / firstHalf.length;
  const secondHalfMeanMap =
    secondHalf.length > 0
      ? secondHalf.reduce((s, r) => s + r.map, 0) / secondHalf.length
      : firstHalfMeanMap;

  // Determine practical trend threshold relative to total MAP spread
  const totalTimeSpan = Math.max(1e-6, times[n - 1] - times[0]);
  const totalPredictedDelta = pressureTimeSlope * totalTimeSpan;
  const spreadRef = Math.max(1, dispersion.range);
  let pressureTrendDirection: 'increasing' | 'decreasing' | 'stable' = 'stable';
  if (totalPredictedDelta > spreadRef * 0.08) {
    pressureTrendDirection = 'increasing';
  } else if (totalPredictedDelta < -spreadRef * 0.08) {
    pressureTrendDirection = 'decreasing';
  }

  const vgtMin = Math.min(...vgts);
  const vgtMax = Math.max(...vgts);
  const vgtMean = vgts.reduce((a, b) => a + b, 0) / n;
  const vgtRange = vgtMax - vgtMin;

  let vgtChangePattern = '';
  if (vgtRange < 5) {
    vgtChangePattern = `VGT vane position stayed nearly constant around ${vgtMean.toFixed(1)}% (spread of only ${vgtRange.toFixed(1)} percentage points).`;
  } else if (vgtRange < 25) {
    vgtChangePattern = `VGT vane position adjusted moderately between ${vgtMin.toFixed(1)}% and ${vgtMax.toFixed(1)}% (range ${vgtRange.toFixed(1)}%).`;
  } else {
    vgtChangePattern = `VGT vane position varied widely from ${vgtMin.toFixed(1)}% to ${vgtMax.toFixed(1)}% (a ${vgtRange.toFixed(1)} percentage-point swing), reflecting shifting engine load regimes.`;
  }

  const pearsonR = computePearsonR(vgts, maps);
  const vgtMapRegression = computeLinearRegression(vgts, maps);

  let correlationStrength: DataInsights['correlationStrength'] = 'indeterminate';
  let correlationDirection: DataInsights['correlationDirection'] = 'none';

  if (pearsonR !== null) {
    const absR = Math.abs(pearsonR);
    if (absR >= 0.7) correlationStrength = 'strong';
    else if (absR >= 0.4) correlationStrength = 'moderate';
    else if (absR >= 0.2) correlationStrength = 'weak';
    else correlationStrength = 'negligible';

    if (absR < 0.05) correlationDirection = 'none';
    else correlationDirection = pearsonR >= 0 ? 'positive' : 'negative';
  }

  return {
    averageMap: central.mean,
    medianMap: central.median,
    highestMap: { value: highest.map, time: highest.time, vgt: highest.vgt },
    lowestMap: { value: lowest.map, time: lowest.time, vgt: lowest.vgt },
    pressureTrendDirection,
    pressureTimeSlope,
    firstHalfMeanMap,
    secondHalfMeanMap,
    vgtMin,
    vgtMax,
    vgtMean,
    vgtRange,
    vgtChangePattern,
    pearsonR,
    correlationStrength,
    correlationDirection,
    vgtMapRegression,
    outlierCount: overallBox.outliers.length,
    outliers: overallBox.outliers,
  };
}

export function analyzeDataset(
  dataset: ParsedDataset,
  binPreference: BinPreference = 'auto'
): AnalysisResult {
  const sortedMap = dataset.records.map((r) => r.map).sort((a, b) => a - b);
  const min = sortedMap[0];
  const max = sortedMap[sortedMap.length - 1];

  const { bins, binCount } = buildHistogram(sortedMap, min, max, binPreference);
  const centralTendency = computeCentralTendency(sortedMap, bins);
  const dispersion = computeDispersion(sortedMap, centralTendency.mean);

  const overallBoxPlot = computeBoxPlotGroup(
    'all',
    'All Records',
    '0–100% (Full Run)',
    'Complete uploaded dataset across all VGT vane positions.',
    dataset.records
  );

  const lowVgtRecords = dataset.records.filter((r) => r.vgt < 33.3333);
  const midVgtRecords = dataset.records.filter(
    (r) => r.vgt >= 33.3333 && r.vgt < 66.6667
  );
  const highVgtRecords = dataset.records.filter((r) => r.vgt >= 66.6667);

  const vgtGroupBoxPlots: BoxPlotGroupStats[] = [
    computeBoxPlotGroup(
      'low',
      'Low VGT',
      '0% – 33.3%',
      'Vanes mostly open (idle or light load; lower exhaust backpressure).',
      lowVgtRecords
    ),
    computeBoxPlotGroup(
      'mid',
      'Mid VGT',
      '33.3% – 66.7%',
      'Intermediate vane modulation during cruise and transitional load.',
      midVgtRecords
    ),
    computeBoxPlotGroup(
      'high',
      'High VGT',
      '66.7% – 100%',
      'Vanes mostly closed (accelerates exhaust gas into turbine for boost).',
      highVgtRecords
    ),
  ];

  const insights = computeInsights(
    dataset,
    centralTendency,
    dispersion,
    overallBoxPlot
  );

  return {
    centralTendency,
    dispersion,
    histogramBins: bins,
    binCount,
    overallBoxPlot,
    vgtGroupBoxPlots,
    insights,
  };
}
