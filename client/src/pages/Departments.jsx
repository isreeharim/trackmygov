import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { departmentApi } from '../api/index.js';
import SearchBar from '../components/SearchBar.jsx';
import DepartmentCard from '../components/DepartmentCard.jsx';
import Spinner from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { BuildingIcon } from '../components/icons.jsx';

const LEVELS = [
  { value: '', label: 'All levels' },
  { value: 'country', label: 'Country' },
  { value: 'state', label: 'State' },
  { value: 'district', label: 'District' },
  { value: 'localBody', label: 'Local Body' },
];

const Departments = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const level = searchParams.get('level') || '';

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    const params = {};
    if (q) params.q = q;
    if (level) params.level = level;
    departmentApi
      .list(params)
      .then((res) => setData(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [q, level]);

  useEffect(() => {
    load();
  }, [load]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-1 text-2xl font-bold text-slate-800">Government Departments</h1>
        <p className="text-sm text-slate-500">Browse the directory of government departments and offices.</p>
      </div>

      <div className="space-y-3">
        <SearchBar
          value={q}
          placeholder="Search departments by name or category..."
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
        <ErrorMessage message={error} onRetry={load} />
      ) : data.length === 0 ? (
        <EmptyState
          icon={<BuildingIcon width={40} height={40} />}
          title="No departments found"
          message="Try a different search term or filter."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((dept) => (
            <DepartmentCard key={dept._id} dept={dept} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Departments;
