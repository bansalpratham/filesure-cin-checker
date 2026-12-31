import { AlertTriangle, Info } from 'lucide-react';
import { LARGE_BATCH_WARNING_THRESHOLD, MAX_BATCH_LINES } from '../lib/constants';
import type { BatchSummary, FilterKey } from '../lib/types';

interface SummaryBarProps {
  summary: BatchSummary;
  activeFilter: FilterKey;
  onSelectFilter: (filter: FilterKey) => void;
}

interface MetricCard {
  key: FilterKey;
  label: string;
  value: number;
  tone: string;
  activeRing: string;
}

export function SummaryBar({
  summary,
  activeFilter,
  onSelectFilter,
}: SummaryBarProps) {
  const cards: MetricCard[] = [
    {
      key: 'all',
      label: 'Total',
      value: summary.processedLines,
      tone: 'text-slate-900',
      activeRing: 'ring-2 ring-brand-600 border-brand-300 bg-brand-50/40',
    },
    {
      key: 'valid',
      label: 'Valid',
      value: summary.valid,
      tone: 'text-emerald-700',
      activeRing: 'ring-2 ring-emerald-500 border-emerald-300 bg-emerald-50/40',
    },
    {
      key: 'invalid',
      label: 'Invalid',
      value: summary.invalid,
      tone: 'text-rose-700',
      activeRing: 'ring-2 ring-rose-500 border-rose-300 bg-rose-50/40',
    },
    {
      key: 'company',
      label: 'Companies',
      value: summary.companies,
      tone: 'text-brand-800',
      activeRing: 'ring-2 ring-brand-600 border-brand-300 bg-brand-50/40',
    },
    {
      key: 'llp',
      label: 'LLPs',
      value: summary.llps,
      tone: 'text-teal-700',
      activeRing: 'ring-2 ring-teal-500 border-teal-300 bg-teal-50/40',
    },
    {
      key: 'duplicate',
      label: 'Duplicates',
      value: summary.duplicates,
      tone: 'text-violet-700',
      activeRing: 'ring-2 ring-violet-500 border-violet-300 bg-violet-50/40',
    },
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((card) => {
          const isActive = activeFilter === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() =>
                onSelectFilter(card.key === 'all' ? 'all' : isActive ? 'all' : card.key)
              }
              aria-pressed={isActive}
              className={`rounded-xl border px-3.5 py-3 text-left shadow-2xs transition hover:border-slate-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${
                isActive
                  ? card.activeRing
                  : 'border-slate-200 bg-white hover:bg-slate-50/70'
              }`}
            >
              <div className="text-xs font-medium text-slate-500">{card.label}</div>
              <div className={`mt-1 text-2xl font-bold tabular-nums ${card.tone}`}>
                {card.value.toLocaleString('en-IN')}
              </div>
            </button>
          );
        })}
      </div>

      {summary.wasTruncated && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs leading-relaxed text-rose-900"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <span>
            <strong>
              Batch truncated at {MAX_BATCH_LINES.toLocaleString('en-IN')} lines.
            </strong>{' '}
            Showing results for the first{' '}
            {summary.processedLines.toLocaleString('en-IN')} non-empty entries (
            {summary.truncatedLines.toLocaleString('en-IN')} extra lines were
            skipped). Split larger lists into batches to check every row.
          </span>
        </div>
      )}

      {!summary.wasTruncated && summary.isLargeBatch && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900"
        >
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
            aria-hidden="true"
          />
          <span>
            Large batch ({summary.processedLines.toLocaleString('en-IN')} entries ≥{' '}
            {LARGE_BATCH_WARNING_THRESHOLD.toLocaleString('en-IN')}). Results are
            paginated to keep scrolling smooth on all devices — Copy TSV and Export
            CSV still include every matching row.
          </span>
        </div>
      )}
    </div>
  );
}
