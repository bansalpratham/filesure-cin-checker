import { AlertTriangle, RotateCcw, SearchX, XCircle } from 'lucide-react';
import type { ValidationResult } from '../lib/types';
import { DuplicateBadge, ListingBadge, ValidityBadge } from './StatusBadge';

interface ResultsTableProps {
  rows: ValidationResult[];
  hasFiltersActive: boolean;
  onResetFilters: () => void;
}

function RowNotes({ row }: { row: ValidationResult }) {
  if (row.errors.length === 0 && row.warnings.length === 0) {
    if (row.entityKind === 'Company' && (row.nicCode || row.registrationNumber)) {
      return (
        <span className="font-mono text-[11px] text-slate-400">
          NIC {row.nicCode ?? '—'} · Reg {row.registrationNumber ?? '—'}
        </span>
      );
    }
    return <span className="text-xs text-slate-400">—</span>;
  }

  return (
    <div className="space-y-1.5">
      {row.errors.length > 0 && (
        <ul className="space-y-1">
          {row.errors.map((error, index) => (
            <li
              key={index}
              className="flex items-start gap-1.5 text-xs leading-snug text-rose-700"
            >
              <XCircle
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600"
                aria-hidden="true"
              />
              <span>{error}</span>
            </li>
          ))}
        </ul>
      )}

      {row.warnings.length > 0 && (
        <ul className="space-y-1">
          {row.warnings.map((warning, index) => (
            <li
              key={index}
              className="flex items-start gap-1.5 text-xs leading-snug text-amber-800"
            >
              <AlertTriangle
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600"
                aria-hidden="true"
              />
              <span>{warning}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ResultsTable({
  rows,
  hasFiltersActive,
  onResetFilters,
}: ResultsTableProps) {
  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center bg-white px-6 py-14 text-center">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          <SearchX className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="mt-3 text-sm font-semibold text-slate-900">
          No matching rows
        </h3>
        <p className="mt-1 max-w-sm text-xs text-slate-500">
          No entries match the active search or filter criteria.
        </p>
        {hasFiltersActive && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset filters</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      {/* Desktop table view (md and up) */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[920px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="w-14 px-4 py-2.5">#</th>
              <th className="px-3 py-2.5">CIN / LLPIN</th>
              <th className="px-3 py-2.5">Status</th>
              <th className="px-3 py-2.5">Entity</th>
              <th className="px-3 py-2.5">Listing</th>
              <th className="px-3 py-2.5">State / ROC</th>
              <th className="px-3 py-2.5">Year</th>
              <th className="px-3 py-2.5">Company Type</th>
              <th className="min-w-[260px] px-4 py-2.5">Reason / Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {rows.map((row) => {
              const showRawDiff =
                row.rawInput.trim().toUpperCase() !== row.normalizedId &&
                row.normalizedId.length > 0;
              return (
                <tr
                  key={row.rowIndex}
                  className={`align-top transition-colors hover:bg-slate-50/80 ${
                    !row.isValid
                      ? 'bg-rose-50/20'
                      : row.warnings.length > 0
                        ? 'bg-amber-50/20'
                        : ''
                  }`}
                >
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-400">
                    {row.rowIndex}
                  </td>

                  <td className="px-3 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="break-all font-mono text-[13px] font-semibold text-slate-900">
                        {row.normalizedId || row.rawInput}
                      </span>
                      {row.isDuplicate && (
                        <DuplicateBadge duplicateOfRow={row.duplicateOfRow} />
                      )}
                    </div>
                    {showRawDiff && (
                      <div className="mt-0.5 break-all font-mono text-[11px] text-slate-400">
                        Input: {row.rawInput.trim()}
                      </div>
                    )}
                  </td>

                  <td className="px-3 py-3">
                    <ValidityBadge
                      isValid={row.isValid}
                      hasWarnings={row.warnings.length > 0}
                    />
                  </td>

                  <td className="px-3 py-3 text-xs font-medium text-slate-700">
                    {row.entityKind}
                  </td>

                  <td className="px-3 py-3">
                    <ListingBadge status={row.listingStatus} />
                  </td>

                  <td className="px-3 py-3 text-xs text-slate-700">
                    {row.stateCode ? (
                      <div>
                        <span className="font-mono font-semibold text-slate-900">
                          {row.stateCode}
                        </span>
                        <div className="text-[11px] text-slate-500">
                          {row.stateName}
                        </div>
                      </div>
                    ) : (
                      <span className="text-slate-400">N/A</span>
                    )}
                  </td>

                  <td className="px-3 py-3 font-mono text-xs tabular-nums text-slate-700">
                    {row.incorporationYear ?? (
                      <span className="font-sans text-slate-400">N/A</span>
                    )}
                  </td>

                  <td className="px-3 py-3 text-xs text-slate-700">
                    {row.companyTypeCode ? (
                      <div>
                        <span className="font-mono font-semibold text-slate-900">
                          {row.companyTypeCode}
                        </span>
                        <div className="text-[11px] text-slate-500">
                          {row.companyTypeName}
                        </div>
                      </div>
                    ) : (
                      <span className="text-slate-400">N/A</span>
                    )}
                  </td>

                  <td className="px-4 py-3">
                    <RowNotes row={row} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked card view (< md) */}
      <div className="divide-y divide-slate-200 bg-white md:hidden">
        {rows.map((row) => {
          const showRawDiff =
            row.rawInput.trim().toUpperCase() !== row.normalizedId &&
            row.normalizedId.length > 0;
          return (
            <article
              key={row.rowIndex}
              className={`p-4 ${
                !row.isValid
                  ? 'bg-rose-50/20'
                  : row.warnings.length > 0
                    ? 'bg-amber-50/20'
                    : ''
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[11px] text-slate-400">
                      #{row.rowIndex}
                    </span>
                    <span className="break-all font-mono text-sm font-semibold text-slate-900">
                      {row.normalizedId || row.rawInput}
                    </span>
                  </div>
                  {showRawDiff && (
                    <div className="mt-0.5 break-all font-mono text-[11px] text-slate-400">
                      Input: {row.rawInput.trim()}
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                  <ValidityBadge
                    isValid={row.isValid}
                    hasWarnings={row.warnings.length > 0}
                  />
                  {row.isDuplicate && (
                    <DuplicateBadge duplicateOfRow={row.duplicateOfRow} />
                  )}
                </div>
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                <div>
                  <dt className="text-[11px] font-medium text-slate-400">Entity</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">
                    {row.entityKind}
                  </dd>
                </div>

                <div>
                  <dt className="text-[11px] font-medium text-slate-400">Listing</dt>
                  <dd className="mt-0.5">
                    <ListingBadge status={row.listingStatus} />
                  </dd>
                </div>

                <div>
                  <dt className="text-[11px] font-medium text-slate-400">
                    State / ROC
                  </dt>
                  <dd className="mt-0.5 text-slate-800">
                    {row.stateCode ? (
                      <>
                        <span className="font-mono font-semibold">{row.stateCode}</span>{' '}
                        <span className="text-slate-500">· {row.stateName}</span>
                      </>
                    ) : (
                      <span className="text-slate-400">N/A</span>
                    )}
                  </dd>
                </div>

                <div>
                  <dt className="text-[11px] font-medium text-slate-400">Year</dt>
                  <dd className="mt-0.5 font-mono tabular-nums text-slate-800">
                    {row.incorporationYear ?? (
                      <span className="font-sans text-slate-400">N/A</span>
                    )}
                  </dd>
                </div>

                <div className="col-span-2">
                  <dt className="text-[11px] font-medium text-slate-400">
                    Company Type
                  </dt>
                  <dd className="mt-0.5 text-slate-800">
                    {row.companyTypeCode ? (
                      <>
                        <span className="font-mono font-semibold">
                          {row.companyTypeCode}
                        </span>{' '}
                        <span className="text-slate-500">· {row.companyTypeName}</span>
                      </>
                    ) : (
                      <span className="text-slate-400">N/A</span>
                    )}
                  </dd>
                </div>

                {row.entityKind === 'Company' &&
                  (row.nicCode || row.registrationNumber) && (
                    <div className="col-span-2">
                      <dt className="text-[11px] font-medium text-slate-400">
                        NIC / Registration No.
                      </dt>
                      <dd className="mt-0.5 font-mono text-[11px] text-slate-600">
                        NIC {row.nicCode ?? '—'} · Reg {row.registrationNumber ?? '—'}
                      </dd>
                    </div>
                  )}
              </dl>

              {row.errors.length > 0 && (
                <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2">
                  <ul className="space-y-1">
                    {row.errors.map((error, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-1.5 text-xs leading-snug text-rose-800"
                      >
                        <XCircle
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600"
                          aria-hidden="true"
                        />
                        <span>{error}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {row.warnings.length > 0 && (
                <div className="mt-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">
                  <ul className="space-y-1">
                    {row.warnings.map((warning, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-1.5 text-xs leading-snug text-amber-900"
                      >
                        <AlertTriangle
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600"
                          aria-hidden="true"
                        />
                        <span>{warning}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}
