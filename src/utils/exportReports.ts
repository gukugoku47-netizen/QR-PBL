import { jsPDF } from 'jspdf';
import {
  AnalysisResult,
  BoxPlotGroupStats,
  HistogramBin,
  ParsedDataset,
  VgtRecord,
} from '../types/vgt';

function csvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportSummaryCsv(
  dataset: ParsedDataset,
  analysis: AnalysisResult
): void {
  const { centralTendency, dispersion, histogramBins, overallBoxPlot, vgtGroupBoxPlots, insights } =
    analysis;

  const lines: string[][] = [
    ['VGT Engine Performance Data Analysis - Statistical Summary'],
    ['University', 'National University of Technology (NUTECH)'],
    ['Course', 'Quantitative Reasoning-I (GE-120)'],
    ['Semester', 'Fall 2026'],
    ['Dataset File', dataset.fileName],
    ['Generated At', new Date().toLocaleString()],
    ['Valid Records Analyzed', String(dataset.records.length)],
    ['Excluded Invalid Rows', String(dataset.invalidRows.length)],
    [],
    ['CENTRAL TENDENCY (MAP_kPa)', 'Value', 'Unit / Notes'],
    ['Mean', centralTendency.mean.toFixed(4), 'kPa'],
    ['Median', centralTendency.median.toFixed(4), 'kPa'],
    [
      'Exact Mode(s)',
      centralTendency.exactModes.length > 0
        ? centralTendency.exactModes.map((m) => m.toFixed(2)).join('; ')
        : 'No unique mode (all values appear once)',
      `Max frequency = ${centralTendency.exactModeFrequency}`,
    ],
    [
      'Modal Class (Histogram)',
      centralTendency.modalClassBins
        .map((b) => `${b.start.toFixed(1)}-${b.end.toFixed(1)} kPa (${b.count} records)`)
        .join('; '),
      centralTendency.modalClassGroupedEstimate !== null
        ? `Grouped Mode Estimate = ${centralTendency.modalClassGroupedEstimate.toFixed(2)} kPa`
        : '',
    ],
    [],
    ['DISPERSION (MAP_kPa)', 'Value', 'Unit / Notes'],
    ['Minimum', dispersion.min.toFixed(4), 'kPa'],
    ['Maximum', dispersion.max.toFixed(4), 'kPa'],
    ['Range', dispersion.range.toFixed(4), 'kPa'],
    ['Sample Variance (s^2)', dispersion.sampleVariance.toFixed(4), 'kPa^2'],
    ['Sample Standard Deviation (s)', dispersion.sampleStdDev.toFixed(4), 'kPa'],
    ['Q1 (25th Percentile)', dispersion.q1.toFixed(4), 'kPa'],
    ['Q3 (75th Percentile)', dispersion.q3.toFixed(4), 'kPa'],
    ['Interquartile Range (IQR)', dispersion.iqr.toFixed(4), 'kPa'],
    ['Coefficient of Variation', dispersion.coefficientOfVariation.toFixed(2), '%'],
    [],
    ['HISTOGRAM BINS (MAP_kPa)', 'Interval Start', 'Interval End', 'Frequency', 'Percentage (%)', 'Modal Class'],
    ...histogramBins.map((b) => [
      `Bin ${b.index + 1}`,
      b.start.toFixed(2),
      b.end.toFixed(2),
      String(b.count),
      b.percentage.toFixed(2),
      b.isModalClass ? 'Yes' : 'No',
    ]),
    [],
    ['BOX PLOT COMPARISON BY VGT GROUP', 'VGT Range', 'Count', 'Min', 'Q1', 'Median', 'Q3', 'Max', 'IQR', 'Outliers'],
    ...[overallBoxPlot, ...vgtGroupBoxPlots].map((g) => [
      g.label,
      g.rangeDescription,
      String(g.count),
      g.count > 0 ? g.min.toFixed(2) : '-',
      g.count > 0 ? g.q1.toFixed(2) : '-',
      g.count > 0 ? g.median.toFixed(2) : '-',
      g.count > 0 ? g.q3.toFixed(2) : '-',
      g.count > 0 ? g.max.toFixed(2) : '-',
      g.count > 0 ? g.iqr.toFixed(2) : '-',
      String(g.outliers.length),
    ]),
    [],
    ['KEY INSIGHTS & CORRELATION', 'Value'],
    ['MAP Pressure Trend Over Time', `${insights.pressureTrendDirection} (slope ${insights.pressureTimeSlope.toFixed(4)} kPa/s)`],
    ['VGT Position Range', `${insights.vgtMin.toFixed(2)}% to ${insights.vgtMax.toFixed(2)}% (mean ${insights.vgtMean.toFixed(2)}%)`],
    [
      'Pearson Correlation (VGT vs MAP)',
      insights.pearsonR !== null
        ? `r = ${insights.pearsonR.toFixed(4)} (${insights.correlationStrength} ${insights.correlationDirection})`
        : 'Indeterminate',
    ],
    ['Detected Outliers (1.5 x IQR)', String(insights.outlierCount)],
    ['Causation Note', 'Statistical correlation does not prove causation; confounding engine factors (RPM, load, fueling, turbo lag) apply.'],
  ];

  const csvContent = lines
    .map((row) => row.map(csvCell).join(','))
    .join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'VGT_Statistical_Summary.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ============================================================================
// Pure Light-Theme SVG Builders for High-DPI PDF Chart Embedding
// ============================================================================

function renderHistogramSvgString(bins: HistogramBin[]): string {
  const width = 660;
  const height = 320;
  const pad = { top: 28, right: 24, bottom: 56, left: 60 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxCount = Math.max(1, ...bins.map((b) => b.count));
  const yStep = Math.max(1, Math.ceil(maxCount / 5));
  const yMax = yStep * 5;
  const barGap = bins.length > 10 ? 4 : 7;
  const barWidth =
    bins.length > 0
      ? Math.max(10, (plotW - barGap * (bins.length - 1)) / bins.length)
      : plotW;

  const gridLines = Array.from({ length: 6 }, (_, i) => i * yStep)
    .map((tickVal, idx) => {
      const y = pad.top + plotH - (tickVal / yMax) * plotH;
      return `
        <line x1="${pad.left}" y1="${y}" x2="${pad.left + plotW}" y2="${y}" stroke="${idx === 0 ? '#C8D6CE' : '#E3EAE5'}" stroke-width="1" />
        <text x="${pad.left - 10}" y="${y + 4}" text-anchor="end" fill="#718078" font-size="11" font-family="sans-serif">${tickVal}</text>
      `;
    })
    .join('');

  const bars = bins
    .map((bin, idx) => {
      const x = pad.left + idx * (barWidth + barGap);
      const barH = (bin.count / yMax) * plotH;
      const y = pad.top + plotH - barH;
      const fill = bin.isModalClass ? '#176B55' : '#48A987';
      return `
        <rect x="${x}" y="${y}" width="${barWidth}" height="${Math.max(0, barH)}" fill="${fill}" rx="3" />
        ${bin.isModalClass && barH > 6 ? `<rect x="${x}" y="${y}" width="${barWidth}" height="4" fill="#E5A94B" /><text x="${x + barWidth / 2}" y="${Math.max(14, y - 7)}" text-anchor="middle" fill="#C4831D" font-size="10" font-weight="700" font-family="sans-serif">Modal</text>` : ''}
        ${!bin.isModalClass && bin.count > 0 && barH > 16 ? `<text x="${x + barWidth / 2}" y="${y - 5}" text-anchor="middle" fill="#718078" font-size="10" font-family="sans-serif">${bin.count}</text>` : ''}
        <text x="${x + barWidth / 2}" y="${pad.top + plotH + 16}" text-anchor="middle" fill="${bin.isModalClass ? '#182A25' : '#718078'}" font-weight="${bin.isModalClass ? '700' : '400'}" font-size="${bins.length > 10 ? '9' : '10'}" font-family="sans-serif">${bin.start.toFixed(0)}-${bin.end.toFixed(0)}</text>
      `;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect x="0" y="0" width="${width}" height="${height}" fill="#FFFFFF" />
    ${gridLines}
    <text x="18" y="${pad.top + plotH / 2}" text-anchor="middle" fill="#182A25" font-size="12" font-weight="600" font-family="sans-serif" transform="rotate(-90, 18, ${pad.top + plotH / 2})">Frequency (Records)</text>
    <text x="${pad.left + plotW / 2}" y="${height - 10}" text-anchor="middle" fill="#182A25" font-size="12" font-weight="600" font-family="sans-serif">MAP Pressure Intervals (kPa)</text>
    ${bars}
  </svg>`;
}

function renderBoxPlotSvgString(
  overall: BoxPlotGroupStats,
  groups: BoxPlotGroupStats[]
): string {
  const allSeries = [overall, ...groups];
  const populated = allSeries.filter((g) => g.count > 0);
  const width = 660;
  const height = 330;
  const pad = { top: 30, right: 24, bottom: 56, left: 64 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const rawMin = populated.length > 0 ? Math.min(...populated.map((g) => g.min)) : 0;
  const rawMax = populated.length > 0 ? Math.max(...populated.map((g) => g.max)) : 100;
  const span = Math.max(10, rawMax - rawMin);
  const yMin = Math.floor((rawMin - span * 0.08) / 5) * 5;
  const yMax = Math.ceil((rawMax + span * 0.08) / 5) * 5;

  const scaleY = (v: number) =>
    yMax === yMin ? pad.top + plotH / 2 : pad.top + plotH - ((v - yMin) / (yMax - yMin)) * plotH;

  const yTicks = Array.from({ length: 6 }, (_, i) => yMin + ((yMax - yMin) * i) / 5)
    .map((val, idx) => {
      const y = scaleY(val);
      return `
        <line x1="${pad.left}" y1="${y}" x2="${pad.left + plotW}" y2="${y}" stroke="${idx === 0 ? '#C8D6CE' : '#E3EAE5'}" stroke-width="1" />
        <text x="${pad.left - 10}" y="${y + 4}" text-anchor="end" fill="#718078" font-size="11" font-family="sans-serif">${val.toFixed(0)}</text>
      `;
    })
    .join('');

  const colW = plotW / allSeries.length;
  const boxW = Math.min(54, colW * 0.44);

  const boxes = allSeries
    .map((group, idx) => {
      const cx = pad.left + colW * idx + colW / 2;
      if (group.count === 0) {
        return `
          <text x="${cx}" y="${pad.top + plotH / 2}" text-anchor="middle" fill="#718078" font-size="11" font-family="sans-serif">No records</text>
          <text x="${cx}" y="${pad.top + plotH + 18}" text-anchor="middle" fill="#182A25" font-size="11" font-weight="600" font-family="sans-serif">${group.label}</text>
          <text x="${cx}" y="${pad.top + plotH + 33}" text-anchor="middle" fill="#718078" font-size="10" font-family="sans-serif">n=0</text>
        `;
      }

      const yUW = scaleY(group.upperWhisker);
      const yLW = scaleY(group.lowerWhisker);
      const yQ3 = scaleY(group.q3);
      const yQ1 = scaleY(group.q1);
      const yMed = scaleY(group.median);
      const yMean = scaleY(group.mean);
      const boxH = Math.max(2, yQ1 - yQ3);
      const isOverall = group.id === 'all';
      const stroke = isOverall ? '#176B55' : '#2E8B6E';
      const fill = isOverall ? 'rgba(23,107,85,0.18)' : 'rgba(72,169,135,0.22)';

      const outliers = group.outliers
        .map((o, oIdx) => {
          const oy = scaleY(o.record.map);
          const jitter = ((oIdx % 3) - 1) * 5;
          return `<circle cx="${cx + jitter}" cy="${oy}" r="4.5" fill="#E5A94B" stroke="#FFFFFF" stroke-width="1.2" />`;
        })
        .join('');

      return `
        <line x1="${cx}" y1="${yUW}" x2="${cx}" y2="${yQ3}" stroke="${stroke}" stroke-width="1.75" />
        <line x1="${cx}" y1="${yQ1}" x2="${cx}" y2="${yLW}" stroke="${stroke}" stroke-width="1.75" />
        <line x1="${cx - boxW * 0.32}" y1="${yUW}" x2="${cx + boxW * 0.32}" y2="${yUW}" stroke="${stroke}" stroke-width="2" />
        <line x1="${cx - boxW * 0.32}" y1="${yLW}" x2="${cx + boxW * 0.32}" y2="${yLW}" stroke="${stroke}" stroke-width="2" />
        <rect x="${cx - boxW / 2}" y="${yQ3}" width="${boxW}" height="${boxH}" fill="${fill}" stroke="${stroke}" stroke-width="2" rx="3" />
        <line x1="${cx - boxW / 2}" y1="${yMed}" x2="${cx + boxW / 2}" y2="${yMed}" stroke="#182A25" stroke-width="2.5" />
        <polygon points="${cx},${yMean - 4} ${cx + 4},${yMean} ${cx},${yMean + 4} ${cx - 4},${yMean}" fill="#E5A94B" />
        ${outliers}
        <text x="${cx}" y="${pad.top + plotH + 18}" text-anchor="middle" fill="#182A25" font-size="11.5" font-weight="600" font-family="sans-serif">${group.label}</text>
        <text x="${cx}" y="${pad.top + plotH + 33}" text-anchor="middle" fill="#718078" font-size="10" font-family="sans-serif">n=${group.count}</text>
      `;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect x="0" y="0" width="${width}" height="${height}" fill="#FFFFFF" />
    ${yTicks}
    <line x1="${pad.left + colW}" y1="${pad.top}" x2="${pad.left + colW}" y2="${pad.top + plotH}" stroke="#E3EAE5" stroke-dasharray="4 4" stroke-width="1" />
    <text x="18" y="${pad.top + plotH / 2}" text-anchor="middle" fill="#182A25" font-size="12" font-weight="600" font-family="sans-serif" transform="rotate(-90, 18, ${pad.top + plotH / 2})">MAP Pressure (kPa)</text>
    <text x="${pad.left + plotW / 2}" y="${height - 8}" text-anchor="middle" fill="#182A25" font-size="12" font-weight="600" font-family="sans-serif">VGT Position Groupings</text>
    ${boxes}
  </svg>`;
}

function renderTimeSeriesSvgString(
  records: VgtRecord[],
  mode: 'vgt' | 'map',
  meanMap: number
): string {
  const width = 660;
  const height = 270;
  const pad = { top: 24, right: 24, bottom: 48, left: 64 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const times = records.map((r) => r.time);
  const vals = records.map((r) => (mode === 'vgt' ? r.vgt : r.map));
  const t0 = Math.min(...times);
  const t1 = Math.max(...times);
  const rawMin = Math.min(...vals);
  const rawMax = Math.max(...vals);
  const span = Math.max(5, rawMax - rawMin);
  const y0 = Math.max(0, Math.floor((rawMin - span * 0.08) / 5) * 5);
  const y1 = Math.ceil((rawMax + span * 0.08) / 5) * 5;

  const scaleX = (t: number) =>
    t1 === t0 ? pad.left + plotW / 2 : pad.left + ((t - t0) / (t1 - t0)) * plotW;
  const scaleY = (v: number) =>
    y1 === y0 ? pad.top + plotH / 2 : pad.top + plotH - ((v - y0) / (y1 - y0)) * plotH;

  const lineColor = mode === 'vgt' ? '#D4922A' : '#176B55';
  const fillColor = mode === 'vgt' ? 'rgba(229,169,75,0.18)' : 'rgba(72,169,135,0.18)';
  const yLabel = mode === 'vgt' ? 'VGT Position (%)' : 'MAP Pressure (kPa)';

  const pts = records.map((r) => ({
    x: scaleX(r.time),
    y: scaleY(mode === 'vgt' ? r.vgt : r.map),
  }));
  const lPath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const aPath =
    pts.length > 0
      ? `${lPath} L ${pts[pts.length - 1].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`
      : '';

  const yTicks = Array.from({ length: 5 }, (_, i) => y0 + ((y1 - y0) * i) / 4)
    .map((val, idx) => {
      const y = pad.top + plotH - (idx / 4) * plotH;
      return `
        <line x1="${pad.left}" y1="${y}" x2="${pad.left + plotW}" y2="${y}" stroke="${idx === 0 ? '#C8D6CE' : '#E3EAE5'}" stroke-width="1" />
        <text x="${pad.left - 10}" y="${y + 4}" text-anchor="end" fill="#718078" font-size="11" font-family="sans-serif">${val.toFixed(0)}</text>
      `;
    })
    .join('');

  const xTicks = Array.from({ length: 6 }, (_, i) => t0 + ((t1 - t0) * i) / 5)
    .map((val, idx) => {
      const x = pad.left + (idx / 5) * plotW;
      return `<text x="${x}" y="${pad.top + plotH + 17}" text-anchor="middle" fill="#718078" font-size="10.5" font-family="sans-serif">${val.toFixed(1)}</text>`;
    })
    .join('');

  const meanLine =
    mode === 'map'
      ? `<line x1="${pad.left}" y1="${scaleY(meanMap)}" x2="${pad.left + plotW}" y2="${scaleY(meanMap)}" stroke="#E5A94B" stroke-width="1.5" stroke-dasharray="5 4" />`
      : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect x="0" y="0" width="${width}" height="${height}" fill="#FFFFFF" />
    ${yTicks}
    ${xTicks}
    ${meanLine}
    <path d="${aPath}" fill="${fillColor}" />
    <path d="${lPath}" fill="none" stroke="${lineColor}" stroke-width="2.2" stroke-linejoin="round" />
    <text x="18" y="${pad.top + plotH / 2}" text-anchor="middle" fill="#182A25" font-size="12" font-weight="600" font-family="sans-serif" transform="rotate(-90, 18, ${pad.top + plotH / 2})">${yLabel}</text>
    <text x="${pad.left + plotW / 2}" y="${height - 8}" text-anchor="middle" fill="#182A25" font-size="12" font-weight="600" font-family="sans-serif">Time (Time_s)</text>
  </svg>`;
}

async function svgStringToPngDataUrl(
  svgString: string,
  targetWidth: number,
  targetHeight: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = targetWidth * scale;
      canvas.height = targetHeight * scale;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('Could not initialize canvas context'));
        return;
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to render chart image for PDF'));
    };
    img.src = url;
  });
}

export async function exportAnalysisPdf(
  dataset: ParsedDataset,
  analysis: AnalysisResult
): Promise<void> {
  const { centralTendency, dispersion, histogramBins, overallBoxPlot, vgtGroupBoxPlots, insights } =
    analysis;

  const [histPng, boxPng, vgtTimePng, mapTimePng] = await Promise.all([
    svgStringToPngDataUrl(renderHistogramSvgString(histogramBins), 660, 320),
    svgStringToPngDataUrl(renderBoxPlotSvgString(overallBoxPlot, vgtGroupBoxPlots), 660, 330),
    svgStringToPngDataUrl(
      renderTimeSeriesSvgString(dataset.timeSortedRecords, 'vgt', centralTendency.mean),
      660,
      270
    ),
    svgStringToPngDataUrl(
      renderTimeSeriesSvgString(dataset.timeSortedRecords, 'map', centralTendency.mean),
      660,
      270
    ),
  ]);

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 16;
  const contentW = pageW - margin * 2;

  // Helper for section headers
  const drawHeaderBar = (title: string, subtitle: string) => {
    doc.setFillColor(23, 107, 85); // #176B55
    doc.rect(0, 0, pageW, 26, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text(title, margin, 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(subtitle, margin, 19);
  };

  // ---------------- PAGE 1: Project Metadata & Statistics ----------------
  drawHeaderBar(
    'VGT Engine Performance Data Analysis Report',
    'National University of Technology (NUTECH) · Quantitative Reasoning-I (GE-120) · Fall 2026'
  );

  let y = 35;
  doc.setTextColor(24, 42, 37);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('1. Dataset Overview', margin, y);
  y += 5;

  doc.setDrawColor(227, 234, 229);
  doc.setFillColor(244, 247, 245);
  doc.roundedRect(margin, y, contentW, 22, 2, 2, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(24, 42, 37);
  doc.text(`Dataset File: ${dataset.fileName}`, margin + 4, y + 6.5);
  doc.text(`Valid Records: ${dataset.records.length} (Excluded Invalid: ${dataset.invalidRows.length})`, margin + 4, y + 12.5);
  doc.text(`Generated: ${new Date().toLocaleString()}`, margin + 4, y + 18.5);

  doc.text(`Average MAP: ${centralTendency.mean.toFixed(2)} kPa`, margin + 102, y + 6.5);
  doc.text(`Max MAP: ${dispersion.max.toFixed(2)} kPa`, margin + 102, y + 12.5);
  doc.text(`Min MAP: ${dispersion.min.toFixed(2)} kPa`, margin + 102, y + 18.5);

  y += 30;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('2. Central Tendency (MAP_kPa)', margin, y);
  y += 5;

  const modalClassText = centralTendency.modalClassBins
    .map((b) => `${b.start.toFixed(1)}-${b.end.toFixed(1)} kPa (${b.count} rows)`)
    .join(', ');
  const exactModeText =
    centralTendency.exactModes.length > 0
      ? centralTendency.exactModes.slice(0, 3).map((m) => `${m.toFixed(2)} kPa`).join(', ')
      : 'No unique mode (continuous values do not repeat)';

  const ctRows = [
    ['Mean (x_bar = Sum(x)/n)', `${centralTendency.mean.toFixed(2)} kPa`],
    ['Median (Middle sorted value, Q2)', `${centralTendency.median.toFixed(2)} kPa`],
    ['Exact Mode (Raw decimal values)', exactModeText],
    ['Modal Class (Peak Histogram Interval)', modalClassText],
  ];

  doc.setFontSize(9.5);
  ctRows.forEach(([label, val]) => {
    doc.setDrawColor(227, 234, 229);
    doc.rect(margin, y, contentW, 8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(113, 128, 120);
    doc.text(label, margin + 3, y + 5.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(24, 42, 37);
    doc.text(val, margin + 88, y + 5.5);
    y += 8;
  });

  y += 5;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.8);
  doc.setTextColor(85, 100, 92);
  const modeNote = doc.splitTextToSize(
    'Note on Continuous Data Mode: Because MAP_kPa is a continuous decimal measurement, exact raw values rarely repeat meaningfully. Grouping readings into histogram intervals identifies the Modal Class, showing the true most frequent operating pressure zone.',
    contentW
  );
  doc.text(modeNote, margin, y);
  y += modeNote.length * 4.2 + 6;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(24, 42, 37);
  doc.text('3. Measures of Dispersion (MAP_kPa)', margin, y);
  y += 5;

  const dispRows = [
    ['Range (Max - Min)', `${dispersion.range.toFixed(2)} kPa`],
    ['Sample Variance (s^2 = Sum((x - x_bar)^2) / (n - 1))', `${dispersion.sampleVariance.toFixed(2)} kPa^2`],
    ['Sample Standard Deviation (s = sqrt(s^2))', `${dispersion.sampleStdDev.toFixed(2)} kPa`],
    ['Interquartile Range (IQR = Q3 - Q1)', `${dispersion.iqr.toFixed(2)} kPa (Q1=${dispersion.q1.toFixed(1)}, Q3=${dispersion.q3.toFixed(1)})`],
  ];

  doc.setFontSize(9.5);
  dispRows.forEach(([label, val]) => {
    doc.setDrawColor(227, 234, 229);
    doc.rect(margin, y, contentW, 8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(113, 128, 120);
    doc.text(label, margin + 3, y + 5.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(24, 42, 37);
    doc.text(val, margin + 88, y + 5.5);
    y += 8;
  });

  // ---------------- PAGE 2: Histogram & Box Plot ----------------
  doc.addPage();
  drawHeaderBar(
    'Distribution & VGT Group Comparisons',
    `${dataset.fileName} · Histogram of MAP_kPa and Grouped Box Plot Analysis`
  );

  let y2 = 34;
  doc.setTextColor(24, 42, 37);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('4. MAP_kPa Frequency Histogram', margin, y2);
  y2 += 4;
  doc.addImage(histPng, 'PNG', margin, y2, contentW, (contentW * 320) / 660);
  y2 += (contentW * 320) / 660 + 10;

  doc.text('5. MAP_kPa Box Plot Across VGT Position Groups', margin, y2);
  y2 += 4;
  doc.addImage(boxPng, 'PNG', margin, y2, contentW, (contentW * 330) / 660);
  y2 += (contentW * 330) / 660 + 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(85, 100, 92);
  const groupExplain = doc.splitTextToSize(
    'VGT Grouping: Continuous VGT_Position_percent is grouped into Low (0-33.3%, vanes open), Mid (33.3-66.7%, transitional), and High (66.7-100%, vanes closed for boost). Amber dots show potential outliers beyond Q1 - 1.5*IQR or Q3 + 1.5*IQR.',
    contentW
  );
  doc.text(groupExplain, margin, y2);

  // ---------------- PAGE 3: Time-Series & Plain-English Insights ----------------
  doc.addPage();
  drawHeaderBar(
    'Time-Series Behaviour & Data Insights',
    `${dataset.fileName} · VGT Actuation, MAP Response & Quantitative Observations`
  );

  let y3 = 33;
  doc.setTextColor(24, 42, 37);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('6. VGT Position (%) vs. Time (s)', margin, y3);
  y3 += 3;
  doc.addImage(vgtTimePng, 'PNG', margin, y3, contentW, (contentW * 270) / 660);
  y3 += (contentW * 270) / 660 + 7;

  doc.text('7. MAP Pressure (kPa) vs. Time (s)', margin, y3);
  y3 += 3;
  doc.addImage(mapTimePng, 'PNG', margin, y3, contentW, (contentW * 270) / 660);
  y3 += (contentW * 270) / 660 + 9;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('8. Summary Insights & Interpretations', margin, y3);
  y3 += 6;

  const rText =
    insights.pearsonR !== null
      ? `r = ${insights.pearsonR.toFixed(3)} (${insights.correlationStrength} ${insights.correlationDirection} correlation)`
      : 'indeterminate';

  const insightBullets = [
    `Average Pressure: Mean MAP is ${insights.averageMap.toFixed(2)} kPa (Median ${insights.medianMap.toFixed(2)} kPa).`,
    `Peak & Minimum: Highest MAP was ${insights.highestMap.value.toFixed(2)} kPa at t=${insights.highestMap.time.toFixed(1)}s (VGT ${insights.highestMap.vgt.toFixed(1)}%); lowest was ${insights.lowestMap.value.toFixed(2)} kPa at t=${insights.lowestMap.time.toFixed(1)}s.`,
    `Trend & VGT Changes: Overall MAP trend is ${insights.pressureTrendDirection} (${insights.pressureTimeSlope.toFixed(2)} kPa/s). ${insights.vgtChangePattern}`,
    `Correlation & Outliers: VGT-MAP correlation is ${rText}. ${insights.outlierCount} potential outlier(s) were detected via the 1.5*IQR rule. Note: Correlation does not prove causation; engine RPM, fuel flow, and turbo lag also influence MAP.`,
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(40, 56, 50);
  insightBullets.forEach((line) => {
    const wrapped = doc.splitTextToSize(`• ${line}`, contentW);
    doc.text(wrapped, margin, y3);
    y3 += wrapped.length * 4.3 + 2;
  });

  doc.save('VGT_Complete_Analysis_Report.pdf');
}
