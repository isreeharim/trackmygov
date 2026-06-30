import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { stateApi } from '../api/index.js';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import Spinner from '../components/Spinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import ChildLocationGrid from '../components/ChildLocationGrid.jsx';
import RepresentativesPanel from '../components/RepresentativesPanel.jsx';
import DepartmentsPanel from '../components/DepartmentsPanel.jsx';

const StateDetail = () => {
  const { stateId } = useParams();
  const [state, setState] = useState(null);
  const [districts, setDistricts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    Promise.all([stateApi.get(stateId), stateApi.districts(stateId)])
      .then(([s, d]) => {
        setState(s.data);
        setDistricts(d.data);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [stateId]);

  if (loading) return <Spinner label="Loading state..." />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;
  if (!state) return null;

  const country = state.country;

  return (
    <div className="space-y-10">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Countries', to: '/countries' },
          ...(country ? [{ label: country.name, to: `/countries/${country._id}` }] : []),
          { label: state.name },
        ]}
      />

      <header className="card p-6">
        <span className="badge bg-blue-100 text-blue-700">{state.type}</span>
        <h1 className="mt-2 text-2xl font-bold text-slate-800">{state.name}</h1>
        <p className="text-sm text-slate-500">{state.capital && `Capital: ${state.capital}`}</p>
        {state.description && <p className="mt-2 max-w-2xl text-sm text-slate-600">{state.description}</p>}
      </header>

      <RepresentativesPanel
        title="State Representatives"
        params={{ level: 'state', state: stateId }}
      />

      <ChildLocationGrid
        title="Districts"
        items={districts}
        toPath={(d) => `/districts/${d._id}`}
        subtitle={(d) => (d.headquarters ? `HQ: ${d.headquarters}` : '')}
      />

      <DepartmentsPanel
        title="State Departments"
        params={{ level: 'state', state: stateId }}
      />
    </div>
  );
};

export default StateDetail;
