import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Search,
} from 'lucide-react';
import { AnalysisResult, ParsedDataset } from '../types/vgt';
import { exportAnalysisPdf, exportSummaryCsv } from '../utils/exportReports';

interface DataReportSectionProps {
  dataset: ParsedDataset;
  analysis: AnalysisResult;
}

type SortField = 'rowNumber' | 'time' | 'vgt' | 'map';
type SortDir = 'asc' | 'desc';

const PAGE_SIZE = 15;

export const DataReportSection: React.FC<DataReportSectionProps> = ({
  dataset,
  analysis,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('rowNumber');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [page, setPage] = useState(1);
  const [showInvalidDetails, setShowInvalidDetails] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? dataset.records.filter(
          (r) =>
            String(r.rowNumber).includes(q) ||
            r.time.toFixed(2).includes(q) ||
            r.vgt.toFixed(2).includes(q) ||
            r.map.toFixed(2).includes(q)
        )
      : dataset.records;

    return [...filtered].sort((a, b) => {
      const diff = a[sortField] - b[sortField];
      return sortDir === 'asc' ? diff : -diff;
    });
  }, [dataset.records, searchQuery, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRecords = filteredAndSorted.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
    setPage(1);
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 opacity-50" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-[#176B55] dark:text-[#48A987]" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-[#176B55] dark:text-[#48A987]" />
    );
  };

  const handleDownloadCsv = () => {
    exportSummaryCsv(dataset, analysis);
    setExportMessage('Statistical summary CSV downloaded.');
  };

  const handleDownloadPdf = async () => {
    setIsExportingPdf(true);
    setExportMessage(null);
    try {
      await exportAnalysisPdf(dataset, analysis);
      setExportMessage('Complete analysis PDF report downloaded.');
    } catch {
      setExportMessage('Could not generate PDF report. Please try again.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header + Report Downloads */}
      <section className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div>
            <h1 className="text-2xl font-display font-bold text-[#182A25] dark:text-[#EDF4F0]">
              Dataset Table & Analysis Reports
            </h1>
            <p className="mt-1 text-sm text-[#718078] dark:text-[#9EB0A6]">
              Export your computed statistics as CSV or generate a complete multi-page PDF report with embedded charts and insights.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="px-4 py-2.5 rounded-lg border border-[#E3EAE5] dark:border-[#263B33] bg-[#F4F7F5] dark:bg-[#192A24] hover:bg-[#E7EFEA] dark:hover:bg-[#20332C] text-[#182A25] dark:text-[#EDF4F0] text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#176B55] dark:text-[#48A987]" />
              <span>Download Summary CSV</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isExportingPdf}
              className="px-4 py-2.5 rounded-lg bg-[#176B55] hover:bg-[#125644] disabled:opacity-60 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>{isExportingPdf ? 'Building PDF...' : 'Download Full PDF Report'}</span>
            </button>
          </div>
        </div>

        {exportMessage && (
          <p className="mt-3 text-xs font-medium text-[#176B55] dark:text-[#48A987]">
            {exportMessage}
          </p>
        )}

        {/* Data Validation Summary Strip */}
        <div className="mt-5 pt-4 border-t border-[#E3EAE5] dark:border-[#22352D] flex flex-wrap items-center justify-between gap-4 text-xs text-[#718078] dark:text-[#9EB0A6] tabular-nums">
          <div className="flex flex-wrap items-center gap-4">
            <span>
              File: <strong className="font-mono text-[#182A25] dark:text-[#EDF4F0]">{dataset.fileName}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Total CSV Rows: <strong className="font-mono text-[#182A25] dark:text-[#EDF4F0]">{dataset.totalRawRows}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Valid Rows: <strong className="font-mono text-[#176B55] dark:text-[#48A987]">{dataset.records.length}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Excluded Rows: <strong className="font-mono text-[#C4831D] dark:text-[#E5A94B]">{dataset.invalidRows.length}</strong>
            </span>
          </div>

          {dataset.invalidRows.length > 0 && (
            <button
              type="button"
              onClick={() => setShowInvalidDetails((prev) => !prev)}
              className="text-xs font-medium text-[#C4831D] dark:text-[#E5A94B] hover:underline cursor-pointer"
            >
              {showInvalidDetails ? 'Hide excluded rows' : 'Inspect excluded rows'}
            </button>
          )}
        </div>

        {showInvalidDetails && dataset.invalidRows.length > 0 && (
          <div className="mt-4 rounded-xl border border-[#E5A94B]/40 bg-[#FFFBEB] dark:bg-[#261E11] p-4 max-h-48 overflow-y-auto text-xs space-y-1.5 font-mono text-[#92600E] dark:text-[#FCD34D]">
            {dataset.invalidRows.map((inv, idx) => (
              <div key={idx}>
                Row {inv.rowNumber}: {inv.reason} ({inv.rawLine})
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Interactive Dataset Table */}
      <section className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-base font-display font-semibold text-[#182A25] dark:text-[#EDF4F0]">
              Uploaded Dataset Records
            </h2>
            <p className="text-xs text-[#718078] dark:text-[#9EB0A6] mt-0.5 tabular-nums">
              Showing {pageRecords.length} of {filteredAndSorted.length.toLocaleString()} matching records
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#718078] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Filter by time, VGT, or MAP..."
              aria-label="Filter dataset rows"
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-[#E3EAE5] dark:border-[#263B33] bg-[#F4F7F5] dark:bg-[#192A24] text-sm text-[#182A25] dark:text-[#EDF4F0] placeholder:text-[#718078] focus:outline-none focus:border-[#176B55]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse tabular-nums">
            <thead>
              <tr className="border-b border-[#E3EAE5] dark:border-[#22352D] text-xs text-[#718078] dark:text-[#9EB0A6]">
                <th className="py-2.5 pr-4 text-left font-medium">
                  <button
                    type="button"
                    onClick={() => handleSort('rowNumber')}
                    className="inline-flex items-center gap-1.5 hover:text-[#182A25] dark:hover:text-[#EDF4F0] cursor-pointer"
                  >
                    <span>CSV Row</span>
                    {renderSortIcon('rowNumber')}
                  </button>
                </th>
                <th className="py-2.5 px-4 text-right font-medium">
                  <button
                    type="button"
                    onClick={() => handleSort('time')}
                    className="inline-flex items-center justify-end gap-1.5 hover:text-[#182A25] dark:hover:text-[#EDF4F0] cursor-pointer"
                  >
                    <span>Time_s</span>
                    {renderSortIcon('time')}
                  </button>
                </th>
                <th className="py-2.5 px-4 text-right font-medium">
                  <button
                    type="button"
                    onClick={() => handleSort('vgt')}
                    className="inline-flex items-center justify-end gap-1.5 hover:text-[#182A25] dark:hover:text-[#EDF4F0] cursor-pointer"
                  >
                    <span>VGT_Position_percent</span>
                    {renderSortIcon('vgt')}
                  </button>
                </th>
                <th className="py-2.5 pl-4 text-right font-medium">
                  <button
                    type="button"
                    onClick={() => handleSort('map')}
                    className="inline-flex items-center justify-end gap-1.5 hover:text-[#182A25] dark:hover:text-[#EDF4F0] cursor-pointer"
                  >
                    <span>MAP_kPa</span>
                    {renderSortIcon('map')}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3EAE5]/70 dark:divide-[#22352D]/70">
              {pageRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-8 text-center text-sm text-[#718078] dark:text-[#9EB0A6]"
                  >
                    No rows match &ldquo;{searchQuery}&rdquo;.
                  </td>
                </tr>
              ) : (
                pageRecords.map((r) => (
                  <tr
                    key={r.rowNumber}
                    className="h-10 hover:bg-[#F4F7F5]/60 dark:hover:bg-[#192A24]/50 transition-colors"
                  >
                    <td className="py-2 pr-4 font-mono text-xs text-[#718078] dark:text-[#9EB0A6]">
                      #{r.rowNumber}
                    </td>
                    <td className="py-2 px-4 text-right font-mono text-[#182A25] dark:text-[#EDF4F0]">
                      {r.time.toFixed(2)}
                    </td>
                    <td className="py-2 px-4 text-right font-mono text-[#C4831D] dark:text-[#E5A94B]">
                      {r.vgt.toFixed(2)}%
                    </td>
                    <td className="py-2 pl-4 text-right font-mono font-medium text-[#176B55] dark:text-[#48A987]">
                      {r.map.toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-4 pt-4 border-t border-[#E3EAE5] dark:border-[#22352D] flex items-center justify-between text-xs text-[#718078] dark:text-[#9EB0A6] tabular-nums">
            <span>
              Page <strong className="text-[#182A25] dark:text-[#EDF4F0]">{safePage}</strong> of{' '}
              <strong className="text-[#182A25] dark:text-[#EDF4F0]">{totalPages}</strong>
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-8 px-2.5 rounded-lg border border-[#E3EAE5] dark:border-[#263B33] disabled:opacity-40 inline-flex items-center gap-1 hover:bg-[#F4F7F5] dark:hover:bg-[#192A24] cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="h-8 px-2.5 rounded-lg border border-[#E3EAE5] dark:border-[#263B33] disabled:opacity-40 inline-flex items-center gap-1 hover:bg-[#F4F7F5] dark:hover:bg-[#192A24] cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
