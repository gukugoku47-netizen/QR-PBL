import React from 'react';
import { Database, Upload } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  onTriggerUpload: () => void;
  onLoadSample: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  onTriggerUpload,
  onLoadSample,
}) => {
  return (
    <div className="rounded-2xl border border-[#E3EAE5] dark:border-[#22352D] bg-white dark:bg-[#121E1A] p-8 sm:p-12 text-center max-w-2xl mx-auto my-8">
      <div className="mx-auto w-12 h-12 rounded-xl bg-[#F4F7F5] dark:bg-[#192A24] border border-[#E3EAE5] dark:border-[#263B33] flex items-center justify-center text-[#176B55] dark:text-[#48A987]">
        <Database className="w-5 h-5" />
      </div>
      <h2 className="mt-4 text-xl font-display font-semibold text-[#182A25] dark:text-[#EDF4F0]">
        {title}
      </h2>
      <p className="mt-2 text-sm text-[#718078] dark:text-[#9EB0A6] max-w-md mx-auto leading-relaxed">
        {description}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onTriggerUpload}
          className="px-4 py-2.5 rounded-lg bg-[#176B55] hover:bg-[#125644] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>Upload CSV Dataset</span>
        </button>
        <button
          type="button"
          onClick={onLoadSample}
          className="px-4 py-2.5 rounded-lg border border-[#E3EAE5] dark:border-[#263B33] bg-[#F4F7F5] dark:bg-[#192A24] hover:bg-[#E8F0EC] dark:hover:bg-[#21352E] text-[#182A25] dark:text-[#EDF4F0] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Load Sample Dataset
        </button>
      </div>
    </div>
  );
};
