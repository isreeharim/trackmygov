import { useEffect, useState } from 'react';
import { representativeApi } from '../api/index.js';
import RepresentativeCard from './RepresentativeCard.jsx';
import Spinner from './Spinner.jsx';
import EmptyState from './EmptyState.jsx';
import ErrorMessage from './ErrorMessage.jsx';
import { UsersIcon } from './icons.jsx';

/**
 * Fetches and renders representatives for the given query params.
 */
const RepresentativesPanel = ({ params, title = 'Representatives', emptyMessage }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    representativeApi
      .list(params)
      .then((res) => setData(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [JSON.stringify(params)]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <UsersIcon width={18} height={18} className="text-brand-600" />
        <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
        {!loading && !error && (
          <span className="badge bg-slate-100 text-slate-600">{data.length}</span>
        )}
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage message={error} onRetry={load} />
      ) : data.length === 0 ? (
        <EmptyState
          title="No representatives found"
          message={emptyMessage || 'There are no representatives recorded for this section yet.'}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((rep) => (
            <RepresentativeCard key={rep._id} rep={rep} />
          ))}
        </div>
      )}
    </section>
  );
};

export default RepresentativesPanel;
