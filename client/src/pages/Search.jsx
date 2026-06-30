import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { representativeApi } from '../api/index.js';
import SearchBar from '../components/SearchBar.jsx';
import RepresentativeCard from '../components/RepresentativeCard.jsx';
import Spinner from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { SearchIcon } from '../components/icons.jsx';

const LEVELS = [
  { value: '', label: 'All levels' },
  { value: 'country', label: 'Country' },
  { value: 'state', label: 'State' },
  { value: 'district', label: 'District' },
  { value: 'localBody', label: 'Local Body' },
];

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const level = searchParams.get('level') || '';

  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const runSearch = useCallback(() => {
    setLoading(true);
    setError('');
    setSearched(true);
    const params = {};
    if (q) params.q = q;
    if (level) params.level = level;
    representativeApi
      .list({ ...params, limit: 50 })
      .then((res) => {
        setData(res.data);
        setTotal(res.total);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [q, level]);

  useEffect(() => {
    runSearch();
  }, [runSearch]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-1 text-2xl font-bold text-slate-800">Search representatives</h1>
        <p className="text-sm text-slate-500">Find officials by name, party or constituency.</p>
      </div>

      <div className="space-y-3">
        <SearchBar
          value={q}
          autoFocus
          placeholder="e.g. Modi, Mayor, Congress, Ernakulam..."
          onSubmit={(value) => updateParam('q', value)}
        />
        <div className="flex flex-wrap gap-2">
          {LEVELS.map((l) => (
            <button
              key={l.value}
              onClick={() => updateParam('level', l.value)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                level === l.value
                  ? 'bg-brand-600 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage message={error} onRetry={runSearch} />
      ) : data.length === 0 ? (
        <EmptyState
          icon={<SearchIcon width={40} height={40} />}
          title={searched && (q || level) ? 'No matches found' : 'Start searching'}
          message={
            searched && (q || level)
              ? 'Try a different name, party, or remove filters.'
              : 'Type a query above to find representatives.'
          }
        />
      ) : (
        <div>
          <p className="mb-3 text-sm text-slate-500">{total} result{total === 1 ? '' : 's'}</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((rep) => (
              <RepresentativeCard key={rep._id} rep={rep} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Search;
