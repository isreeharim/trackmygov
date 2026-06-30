import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { countryApi } from '../api/index.js';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import Spinner from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { GlobeIcon, ChevronRight } from '../components/icons.jsx';

const Countries = () => {
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    countryApi
      .list()
      .then((res) => setCountries(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Countries' }]} />
      <h1 className="mb-1 text-2xl font-bold text-slate-800">Countries</h1>
      <p className="mb-6 text-sm text-slate-500">Select a country to explore its government structure.</p>

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage message={error} onRetry={load} />
      ) : countries.length === 0 ? (
        <EmptyState title="No countries yet" message="An administrator needs to add country data." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {countries.map((c) => (
            <Link
              key={c._id}
              to={`/countries/${c._id}`}
              className="card flex items-center justify-between gap-3 p-5 transition-all hover:border-brand-300 hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                {c.flagUrl ? (
                  <img src={c.flagUrl} alt="" className="h-10 w-14 rounded object-cover ring-1 ring-slate-200" />
                ) : (
                  <span className="flex h-10 w-14 items-center justify-center rounded bg-brand-50 text-brand-600">
                    <GlobeIcon />
                  </span>
                )}
                <div>
                  <p className="font-semibold text-slate-800">{c.name}</p>
                  <p className="text-xs text-slate-500">
                    {c.capital ? `Capital: ${c.capital}` : c.code}
                  </p>
                </div>
              </div>
              <ChevronRight className="text-slate-300" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Countries;
