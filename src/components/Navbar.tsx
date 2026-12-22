import React from 'react';
import { Moon, Sun, Upload } from 'lucide-react';
import { NavSection, ParsedDataset } from '../types/vgt';

interface NavbarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  dataset: ParsedDataset | null;
  isDark: boolean;
  onToggleTheme: () => void;
  onTriggerUpload: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'statistics', label: 'Statistics' },
  { id: 'charts', label: 'Charts' },
  { id: 'insights', label: 'Insights' },
  { id: 'data', label: 'Data & Report' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onSelectSection,
  dataset,
  isDark,
  onToggleTheme,
  onTriggerUpload,
}) => {
  const datasetStatusText = dataset
    ? `${dataset.records.length.toLocaleString()} rows · ${dataset.isSample ? 'Sample' : 'Uploaded'}`
    : 'No dataset';

  return (
    <header className="bg-white dark:bg-[#121E1A] border-b border-[#E3EAE5] dark:border-[#22352D]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-6">
          {/* Left: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onSelectSection('overview')}
            className="text-left text-lg font-display font-bold tracking-tight text-[#182A25] dark:text-[#EDF4F0] hover:text-[#176B55] dark:hover:text-[#48A987] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            VGT Performance Studio
          </button>

          {/* Center: Horizontal Single-line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`relative py-5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-[#176B55] dark:text-[#48A987]'
                      : 'text-[#718078] dark:text-[#9EB0A6] hover:text-[#182A25] dark:hover:text-[#EDF4F0]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-[#176B55] dark:bg-[#48A987] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Dataset Status + Theme Toggle + Upload Action */}
          <div className="flex items-center gap-3 shrink-0">
            <span
              className="hidden sm:inline-block text-xs font-mono text-[#718078] dark:text-[#9EB0A6] whitespace-nowrap shrink-0 tabular-nums"
              title={dataset ? dataset.fileName : 'Upload a CSV file to begin'}
            >
              {datasetStatusText}
            </span>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[#E3EAE5] dark:border-[#263B33] text-[#182A25] dark:text-[#EDF4F0] hover:bg-[#F4F7F5] dark:hover:bg-[#192A24] transition-colors shrink-0 cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4 text-[#E5A94B]" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onTriggerUpload}
              className="h-9 px-3.5 inline-flex items-center gap-2 rounded-lg bg-[#176B55] hover:bg-[#125644] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload CSV</span>
            </button>
          </div>
        </div>

        {/* Tablet & Mobile Horizontal Navigation */}
        <nav
          aria-label="Mobile navigation"
          className="flex lg:hidden items-center gap-5 overflow-x-auto pb-2.5 pt-1 border-t border-[#E3EAE5]/70 dark:border-[#22352D]/70"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#176B55] dark:text-[#48A987] underline underline-offset-4 decoration-2'
                    : 'text-[#718078] dark:text-[#9EB0A6]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <span className="ml-auto sm:hidden text-[11px] font-mono text-[#718078] dark:text-[#9EB0A6] whitespace-nowrap shrink-0 tabular-nums">
            {datasetStatusText}
          </span>
        </nav>
      </div>
    </header>
  );
};
