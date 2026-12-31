import { useEffect, useRef, useState } from 'react';
import { Check, ClipboardCopy, Download, Search, X } from 'lucide-react';
import { PAGE_SIZE_OPTIONS } from '../lib/constants';
import { formatResultsCsv, formatResultsTsv } from '../lib/exportCsv';
import type { BatchSummary, FilterKey, ValidationResult } from '../lib/types';

interface ResultsToolbarProps {
  summary: BatchSummary;
  filteredResults: ValidationResult[];
  activeFilter: FilterKey;
  searchQuery: string;
  pageSize: number;
  onFilterChange: (filter: FilterKey) => void;
  onSearchChange: (query: string) => void;
  onPageSizeChange: (size: number) => void;
}

export function ResultsToolbar({
  summary,
  filteredResults,
  activeFilter,
  searchQuery,
  pageSize,
  onFilterChange,
  onSearchChange,
  onPageSizeChange,
}: ResultsToolbarProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const pills: Array<{ key: FilterKey; label: string; count: number }> = [
    { key: 'all', label: 'All', count: summary.processedLines },
    { key: 'valid', label: 'Valid', count: summary.valid },
    { key: 'invalid', label: 'Invalid', count: summary.invalid },
    { key: 'warnings', label: 'Warnings', count: summary.validWithWarnings },
    { key: 'company', label: 'Company', count: summary.companies },
    { key: 'llp', label: 'LLP', count: summary.llps },
    { key: 'duplicate', label: 'Duplicates', count: summary.duplicates },
  ];

  // Browser-side CSV download powered by the pure string formatter in src/lib/exportCsv.ts.
  const handleExportCsv = () => {
    if (filteredResults.length === 0) return;

    const csv = formatResultsCsv(filteredResults);
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const stamp = new Date().toISOString().slice(0, 10);
    const suffix = activeFilter === 'all' && !searchQuery.trim() ? 'all' : 'filtered';
    const link = document.createElement('a');
    link.href = url;
    link.download = `filesure-cin-llpin-${suffix}-${stamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Browser-side TSV copy for pasting directly into Excel / Google Sheets.
  const handleCopyTsv = async () => {
    if (filteredResults.length === 0) return;

    const tsv = formatResultsTsv(filteredResults);
    try {
      await navigator.clipboard.writeText(tsv);
      setCopyState('copied');
    } catch {
      setCopyState('error');
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setCopyState('idle'), 2200);
  };

  return (
    <div className="space-y-3 border-b border-slate-200 bg-white px-4 py-3.5 sm:px-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Search */}
        <div className="relative w-full lg:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search ID, state, year, type, or reason…"
            aria-label="Search results"
            className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs text-slate-500">
            <span>Per page:</span>
            <select
              value={pageSize}
              onChange={(event) => onPageSizeChange(Number(event.target.value))}
              aria-label="Rows per page"
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
            >
              {PAGE_SIZE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={handleCopyTsv}
            disabled={filteredResults.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {copyState === 'copied' ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span className="text-emerald-700">Copied TSV</span>
              </>
            ) : copyState === 'error' ? (
              <span className="text-rose-700">Copy blocked</span>
            ) : (
              <>
                <ClipboardCopy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy TSV</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredResults.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Export CSV ({filteredResults.length.toLocaleString('en-IN')})
            </span>
          </button>
        </div>
      </div>

      {/* Filter pills */}
      <div
        className="flex gap-1.5 overflow-x-auto pb-0.5"
        role="group"
        aria-label="Filter results"
      >
        {pills.map((pill) => {
          const active = activeFilter === pill.key;
          return (
            <button
              key={pill.key}
              type="button"
              onClick={() => onFilterChange(pill.key)}
              aria-pressed={active}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${
                active
                  ? 'bg-brand-800 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
              }`}
            >
              <span>{pill.label}</span>
              <span
                className={`tabular-nums ${
                  active ? 'text-blue-100' : 'text-slate-500'
                }`}
              >
                {pill.count.toLocaleString('en-IN')}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
