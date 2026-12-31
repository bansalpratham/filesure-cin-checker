import { ArrowRight, Building2, FileSpreadsheet } from 'lucide-react';

interface EmptyStateProps {
  onLoadSample: () => void;
}

export function EmptyState({ onLoadSample }: EmptyStateProps) {
  return (
    <section
      aria-label="Accepted formats"
      className="rounded-2xl border border-dashed border-slate-300 bg-white/80 p-6 sm:p-8"
    >
      <div className="mx-auto max-w-3xl text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-800 ring-1 ring-inset ring-brand-100">
          <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="mt-3 text-base font-semibold text-slate-900 sm:text-lg">
          Nothing checked yet — paste CINs or LLPINs above
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Paste directly from Excel, email, or a PDF. Duplicates are flagged
          automatically and invalid rows show the exact reason they failed.
        </p>

        <div className="mt-6 grid gap-4 text-left sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-700">
              <Building2 className="h-4 w-4 text-brand-700" aria-hidden="true" />
              <span>Company · 21-char CIN</span>
            </div>
            <p className="mt-2 break-all font-mono text-sm font-semibold text-slate-900">
              <span className="rounded bg-blue-100 px-1 text-blue-900">L</span>
              <span className="rounded bg-slate-200/80 px-1 text-slate-800">17110</span>
              <span className="rounded bg-emerald-100 px-1 text-emerald-900">MH</span>
              <span className="rounded bg-amber-100 px-1 text-amber-900">1973</span>
              <span className="rounded bg-purple-100 px-1 text-purple-900">PLC</span>
              <span className="rounded bg-slate-200/80 px-1 text-slate-800">019786</span>
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Listing (L/U) · 5-digit NIC · State/ROC · Year (1850–present) ·
              Company type · 6-digit registration no.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-700">
              <Building2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <span>LLP · 8-char LLPIN</span>
            </div>
            <p className="mt-2 font-mono text-sm font-semibold text-slate-900">
              <span className="rounded bg-teal-100 px-1 text-teal-900">AAA</span>
              <span className="px-0.5 text-slate-400">-</span>
              <span className="rounded bg-slate-200/80 px-1 text-slate-800">1234</span>
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              3 letters + hyphen + 4 digits (0001–9999). Dropped hyphens like{' '}
              <code className="font-mono text-slate-700">AAB4567</code> stay valid
              with an amber warning. Company-only fields show N/A.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLoadSample}
          className="mt-6 inline-flex items-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-800 transition hover:bg-brand-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
        >
          <span>Load sample batch</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
