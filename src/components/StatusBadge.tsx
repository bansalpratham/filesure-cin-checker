import { AlertTriangle, CheckCircle2, Copy, XCircle } from 'lucide-react';
import type { ListingStatus } from '../lib/types';

interface ValidityBadgeProps {
  isValid: boolean;
  hasWarnings: boolean;
}

export function ValidityBadge({ isValid, hasWarnings }: ValidityBadgeProps) {
  if (!isValid) {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">
        <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Invalid
      </span>
    );
  }

  if (hasWarnings) {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-200">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Valid · Warning
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      Valid
    </span>
  );
}

export function ListingBadge({ status }: { status: ListingStatus | null }) {
  if (!status) {
    return <span className="text-xs text-slate-400">N/A</span>;
  }

  if (status === 'Listed') {
    return (
      <span className="inline-flex whitespace-nowrap rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-200">
        Listed
      </span>
    );
  }

  return (
    <span className="inline-flex whitespace-nowrap rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-200">
      Unlisted
    </span>
  );
}

export function DuplicateBadge({ duplicateOfRow }: { duplicateOfRow: number | null }) {
  return (
    <span
      title={duplicateOfRow ? `Duplicate of row #${duplicateOfRow}` : 'Duplicate entry'}
      className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-700 ring-1 ring-inset ring-violet-200"
    >
      <Copy className="h-3 w-3 shrink-0" aria-hidden="true" />
      Dup{duplicateOfRow ? ` #${duplicateOfRow}` : ''}
    </span>
  );
}
