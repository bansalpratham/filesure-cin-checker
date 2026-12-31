import { useMemo, useState } from 'react';
import { BatchInput } from './components/BatchInput';
import { EmptyState } from './components/EmptyState';
import { Header } from './components/Header';
import { Pagination } from './components/Pagination';
import { ResultsTable } from './components/ResultsTable';
import { ResultsToolbar } from './components/ResultsToolbar';
import { SummaryBar } from './components/SummaryBar';
import { DEFAULT_PAGE_SIZE, SAMPLE_BATCH } from './lib/constants';
import { parseBatch } from './lib/parseBatch';
import type { BatchParseResult, FilterKey, ValidationResult } from './lib/types';

function matchesFilter(row: ValidationResult, filter: FilterKey): boolean {
  switch (filter) {
    case 'valid':
      return row.isValid;
    case 'warnings':
      return row.isValid && row.warnings.length > 0;
    case 'invalid':
      return !row.isValid;
    case 'company':
      return row.entityKind === 'Company';
    case 'llp':
      return row.entityKind === 'LLP';
    case 'duplicate':
      return row.isDuplicate;
    case 'all':
    default:
      return true;
  }
}

function matchesSearch(row: ValidationResult, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;

  const fields = [
    row.normalizedId,
    row.rawInput,
    row.entityKind,
    row.listingStatus,
    row.stateCode,
    row.stateName,
    row.incorporationYear?.toString(),
    row.companyTypeCode,
    row.companyTypeName,
    row.nicCode,
    row.registrationNumber,
    ...row.errors,
    ...row.warnings,
  ];

  return fields.some((field) => field?.toLowerCase().includes(needle));
}

export function App() {
  const [inputText, setInputText] = useState('');
  const [batchResult, setBatchResult] = useState<BatchParseResult | null>(null);
  const [emptyError, setEmptyError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(DEFAULT_PAGE_SIZE);

  const runBatchCheck = (text: string) => {
    const parsed = parseBatch(text);
    if (parsed.summary.nonEmptyLines === 0) {
      setEmptyError('Please paste at least one CIN or LLPIN before checking.');
      setBatchResult(null);
      return;
    }

    setEmptyError(null);
    setBatchResult(parsed);
    setActiveFilter('all');
    setSearchQuery('');
    setCurrentPage(1);
  };

  const handleLoadSample = () => {
    setInputText(SAMPLE_BATCH);
    runBatchCheck(SAMPLE_BATCH);
  };

  const handleClear = () => {
    setInputText('');
    setBatchResult(null);
    setEmptyError(null);
    setActiveFilter('all');
    setSearchQuery('');
    setCurrentPage(1);
  };

  const handleFilterChange = (filter: FilterKey) => {
    setActiveFilter(filter);
    setCurrentPage(1);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setActiveFilter('all');
    setSearchQuery('');
    setCurrentPage(1);
  };

  const filteredResults = useMemo(() => {
    if (!batchResult) return [];
    return batchResult.results.filter(
      (row) => matchesFilter(row, activeFilter) && matchesSearch(row, searchQuery)
    );
  }, [batchResult, activeFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredResults.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredResults.slice(start, start + pageSize);
  }, [filteredResults, safePage, pageSize]);

  const hasFiltersActive = activeFilter !== 'all' || searchQuery.trim().length > 0;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Header />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        <BatchInput
          value={inputText}
          emptyError={emptyError}
          onChange={(next) => {
            setInputText(next);
            if (emptyError) setEmptyError(null);
          }}
          onCheck={() => runBatchCheck(inputText)}
          onLoadSample={handleLoadSample}
          onClear={handleClear}
        />

        {!batchResult ? (
          <EmptyState onLoadSample={handleLoadSample} />
        ) : (
          <>
            <SummaryBar
              summary={batchResult.summary}
              activeFilter={activeFilter}
              onSelectFilter={handleFilterChange}
            />

            <section
              aria-label="Validation results"
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              <ResultsToolbar
                summary={batchResult.summary}
                filteredResults={filteredResults}
                activeFilter={activeFilter}
                searchQuery={searchQuery}
                pageSize={pageSize}
                onFilterChange={handleFilterChange}
                onSearchChange={handleSearchChange}
                onPageSizeChange={handlePageSizeChange}
              />

              <ResultsTable
                rows={paginatedRows}
                hasFiltersActive={hasFiltersActive}
                onResetFilters={handleResetFilters}
              />

              <Pagination
                currentPage={safePage}
                pageSize={pageSize}
                totalItems={filteredResults.length}
                onPageChange={setCurrentPage}
              />
            </section>
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>
            Offline structural validation based on Indian MCA CIN &amp; LLPIN formats.
          </span>
          <span>Always confirm live entity status on mca.gov.in before filing.</span>
        </div>
      </footer>
    </div>
  );
}
