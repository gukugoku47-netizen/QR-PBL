import { CsvParseResult, InvalidRowDetail, VgtRecord } from '../types/vgt';

const EXPECTED_HEADERS = {
  time: 'Time_s',
  vgt: 'VGT_Position_percent',
  map: 'MAP_kPa',
} as const;

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function normalizeHeader(h: string): string {
  return h.replace(/^\uFEFF/, '').trim().toLowerCase();
}

export function parseVgtCsv(
  rawText: string,
  fileName: string,
  isSample = false
): CsvParseResult {
  const cleaned = rawText.replace(/^\uFEFF/, '').trim();
  if (!cleaned) {
    return {
      ok: false,
      errorTitle: 'Empty CSV File',
      errorMessage:
        'The uploaded file contains no readable data. Please upload a CSV file with Time_s, VGT_Position_percent, and MAP_kPa columns.',
    };
  }

  const lines = cleaned.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length < 2) {
    return {
      ok: false,
      errorTitle: 'No Data Rows Found',
      errorMessage:
        'The CSV file only contains a header row (or a single line). At least one valid numeric data row is required for analysis.',
    };
  }

  const rawHeaders = splitCsvLine(lines[0]);
  const normalizedHeaders = rawHeaders.map(normalizeHeader);

  const timeIdx = normalizedHeaders.indexOf(EXPECTED_HEADERS.time.toLowerCase());
  const vgtIdx = normalizedHeaders.indexOf(EXPECTED_HEADERS.vgt.toLowerCase());
  const mapIdx = normalizedHeaders.indexOf(EXPECTED_HEADERS.map.toLowerCase());

  const missingColumns: string[] = [];
  if (timeIdx === -1) missingColumns.push(EXPECTED_HEADERS.time);
  if (vgtIdx === -1) missingColumns.push(EXPECTED_HEADERS.vgt);
  if (mapIdx === -1) missingColumns.push(EXPECTED_HEADERS.map);

  if (missingColumns.length > 0) {
    return {
      ok: false,
      errorTitle: 'Required Columns Missing',
      errorMessage: `Could not find ${missingColumns.join(', ')} in the CSV header row.`,
      details: [
        `Expected columns: Time_s, VGT_Position_percent, MAP_kPa`,
        `Found columns: ${rawHeaders.join(', ') || '(none)'}`,
      ],
    };
  }

  const records: VgtRecord[] = [];
  const invalidRows: InvalidRowDetail[] = [];

  for (let i = 1; i < lines.length; i++) {
    const rowNum = i + 1; // 1-indexed spreadsheet row number
    const rawLine = lines[i];
    const cells = splitCsvLine(rawLine);

    const timeRaw = cells[timeIdx] ?? '';
    const vgtRaw = cells[vgtIdx] ?? '';
    const mapRaw = cells[mapIdx] ?? '';

    if (timeRaw === '' || vgtRaw === '' || mapRaw === '') {
      const missingFields: string[] = [];
      if (timeRaw === '') missingFields.push('Time_s');
      if (vgtRaw === '') missingFields.push('VGT_Position_percent');
      if (mapRaw === '') missingFields.push('MAP_kPa');
      invalidRows.push({
        rowNumber: rowNum,
        rawLine,
        reason: `Missing value(s) for ${missingFields.join(', ')}`,
      });
      continue;
    }

    const time = Number(timeRaw);
    const vgt = Number(vgtRaw);
    const map = Number(mapRaw);

    if (!Number.isFinite(time) || !Number.isFinite(vgt) || !Number.isFinite(map)) {
      const badFields: string[] = [];
      if (!Number.isFinite(time)) badFields.push(`Time_s="${timeRaw}"`);
      if (!Number.isFinite(vgt)) badFields.push(`VGT_Position_percent="${vgtRaw}"`);
      if (!Number.isFinite(map)) badFields.push(`MAP_kPa="${mapRaw}"`);
      invalidRows.push({
        rowNumber: rowNum,
        rawLine,
        reason: `Non-numeric value(s): ${badFields.join(', ')}`,
      });
      continue;
    }

    records.push({
      rowNumber: rowNum,
      time,
      vgt,
      map,
    });
  }

  if (records.length === 0) {
    return {
      ok: false,
      errorTitle: 'No Valid Numeric Records',
      errorMessage:
        'All data rows in the CSV had missing or non-numeric values. Please check your formatting and try again.',
      details: invalidRows.slice(0, 5).map((r) => `Row ${r.rowNumber}: ${r.reason}`),
    };
  }

  const warnings: string[] = [];
  if (invalidRows.length > 0) {
    warnings.push(
      `${invalidRows.length} row${invalidRows.length === 1 ? '' : 's'} with missing or invalid numeric values ${invalidRows.length === 1 ? 'was' : 'were'} excluded from calculations.`
    );
  }

  const hasNegativeMap = records.some((r) => r.map < 0);
  if (hasNegativeMap) {
    warnings.push(
      'Some MAP_kPa readings are negative. Absolute manifold pressure is normally positive in kPa.'
    );
  }

  const hasOutOfRangeVgt = records.some((r) => r.vgt < 0 || r.vgt > 100);
  if (hasOutOfRangeVgt) {
    warnings.push(
      'Some VGT_Position_percent values lie outside 0–100%. Verify sensor scaling if unexpected.'
    );
  }

  const timeSortedRecords = [...records].sort((a, b) => a.time - b.time);

  return {
    ok: true,
    dataset: {
      fileName,
      isSample,
      loadedAt: new Date().toLocaleString(),
      totalRawRows: lines.length - 1,
      records,
      timeSortedRecords,
      invalidRows,
      warnings,
    },
  };
}
