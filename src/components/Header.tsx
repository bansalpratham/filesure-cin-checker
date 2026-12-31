import { FileCheck2, ShieldCheck } from 'lucide-react';

export function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-800 text-white shadow-sm">
              <FileCheck2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-brand-800">
                  FileSure
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  /
                </span>
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-800 ring-1 ring-inset ring-brand-100">
                  MCA Utility
                </span>
              </div>
              <h1 className="mt-0.5 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                Batch CIN &amp; LLPIN Checker
              </h1>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 self-start rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 ring-1 ring-inset ring-emerald-200 sm:self-center">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>100% browser-side — your list stays private</span>
          </div>
        </div>

        <p className="mt-2 text-xs text-slate-500 sm:text-sm">
          Checks MCA format and structure offline — does not verify live Active or
          Struck Off status on MCA21.
        </p>
      </div>
    </header>
  );
}
