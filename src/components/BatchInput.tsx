import { AlertCircle, CheckCircle2, Info, Sparkles, Trash2 } from 'lucide-react';
import { LARGE_BATCH_WARNING_THRESHOLD, MAX_BATCH_LINES } from '../lib/constants';
import { normalizeIdentifier } from '../lib/validateCin';

interface BatchInputProps {
  value: string;
  emptyError: string | null;
  onChange: (nextValue: string) => void;
  onCheck: () => void;
  onLoadSample: () => void;
  onClear: () => void;
}

export function BatchInput({
  value,
  emptyError,
  onChange,
  onCheck,
  onLoadSample,
  onClear,
}: BatchInputProps) {
  const nonEmptyCount = value
    ? value
        .split(/\r\n|\n|\r/)
        .filter((line) => normalizeIdentifier(line).length > 0).length
    : 0;

  const isLarge = nonEmptyCount >= LARGE_BATCH_WARNING_THRESHOLD;
  const exceedsCap = nonEmptyCount > MAX_BATCH_LINES;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      onCheck();
    }
  };

  return (
    <section
      aria-label="Batch input"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="batch-ids-input"
          className="text-sm font-semibold text-slate-900"
        >
          Paste CINs and LLPINs{' '}
          <span className="font-normal text-slate-500">(one per line)</span>
        </label>

        {nonEmptyCount > 0 && (
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
              exceedsCap
                ? 'bg-rose-50 text-rose-700 ring-rose-200'
                : isLarge
                  ? 'bg-amber-50 text-amber-800 ring-amber-200'
                  : 'bg-slate-100 text-slate-700 ring-slate-200'
            }`}
          >
            {nonEmptyCount.toLocaleString('en-IN')}{' '}
            {nonEmptyCount === 1 ? 'entry' : 'entries'}
            {exceedsCap
              ? ` · capped at ${MAX_BATCH_LINES.toLocaleString('en-IN')}`
              : isLarge
                ? ' · paginated'
                : ''}
          </span>
        )}
      </div>

      <textarea
        id="batch-ids-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        rows={6}
        spellCheck={false}
        autoCapitalize="characters"
        autoCorrect="off"
        placeholder={
          'L17110MH1973PLC019786\nU72900KA2020PTC135421\nAAA-1234\naab4567'
        }
        aria-invalid={emptyError ? true : undefined}
        aria-describedby={emptyError ? 'batch-input-error' : 'batch-input-hint'}
        className={`w-full resize-y rounded-xl border bg-slate-50/70 px-3.5 py-3 font-mono text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 ${
          emptyError
            ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-200'
            : 'border-slate-200 focus:border-brand-600 focus:ring-brand-100'
        }`}
      />

      {emptyError && (
        <p
          id="batch-input-error"
          role="alert"
          className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-700"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{emptyError}</span>
        </p>
      )}

      {!emptyError && exceedsCap && (
        <p className="mt-2 flex items-start gap-1.5 text-xs font-medium text-amber-800">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            You pasted {nonEmptyCount.toLocaleString('en-IN')} non-empty lines.
            Only the first {MAX_BATCH_LINES.toLocaleString('en-IN')} will be
            checked to keep the page responsive.
          </span>
        </p>
      )}

      <div className="mt-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCheck}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-800 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-brand-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 active:scale-[0.99]"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Check Batch</span>
          </button>

          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
          >
            <Sparkles className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
            <span>Load sample batch</span>
          </button>

          {value.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>

        <p id="batch-input-hint" className="text-xs text-slate-500">
          Handles blank lines, Excel quotes &amp; trailing commas ·{' '}
          <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-sans text-[11px] font-medium text-slate-600">
            Ctrl
          </kbd>
          +
          <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-sans text-[11px] font-medium text-slate-600">
            Enter
          </kbd>
        </p>
      </div>
    </section>
  );
}
