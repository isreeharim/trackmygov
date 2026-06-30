import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { countryApi } from '../api/index.js';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import Spinner from '../components/Spinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import ChildLocationGrid from '../components/ChildLocationGrid.jsx';
import RepresentativesPanel from '../components/RepresentativesPanel.jsx';
import DepartmentsPanel from '../components/DepartmentsPanel.jsx';
import { GlobeIcon } from '../components/icons.jsx';

const CountryDetail = () => {
  const { countryId } = useParams();
  const [country, setCountry] = useState(null);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    Promise.all([countryApi.get(countryId), countryApi.states(countryId)])
      .then(([c, s]) => {
        setCountry(c.data);
        setStates(s.data);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [countryId]);

  if (loading) return <Spinner label="Loading country..." />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;
  if (!country) return null;

  return (
    <div className="space-y-10">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Countries', to: '/countries' },
          { label: country.name },
        ]}
      />

      <header className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
        {country.flagUrl ? (
          <img src={country.flagUrl} alt="" className="h-16 w-24 rounded object-cover ring-1 ring-slate-200" />
        ) : (
          <span className="flex h-16 w-24 items-center justify-center rounded bg-brand-50 text-brand-600">
            <GlobeIcon width={28} height={28} />
          </span>
        )}
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{country.name}</h1>
          <p className="text-sm text-slate-500">
            {country.capital && `Capital: ${country.capital} • `}Code: {country.code}
          </p>
          {country.description && <p className="mt-2 max-w-2xl text-sm text-slate-600">{country.description}</p>}
        </div>
      </header>

      <RepresentativesPanel
        title="National Representatives"
        params={{ level: 'country', country: countryId }}
      />

      <ChildLocationGrid
        title="States & Union Territories"
        items={states}
        toPath={(s) => `/states/${s._id}`}
        subtitle={(s) => s.capital || s.type}
      />

      <DepartmentsPanel
        title="National Departments"
        params={{ level: 'country', country: countryId }}
      />
    </div>
  );
};

export default CountryDetail;
