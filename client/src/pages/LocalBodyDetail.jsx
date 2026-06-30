import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { localBodyApi } from '../api/index.js';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import Spinner from '../components/Spinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import RepresentativesPanel from '../components/RepresentativesPanel.jsx';
import DepartmentsPanel from '../components/DepartmentsPanel.jsx';

const LocalBodyDetail = () => {
  const { localBodyId } = useParams();
  const [lb, setLb] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    localBodyApi
      .get(localBodyId)
      .then((res) => setLb(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [localBodyId]);

  if (loading) return <Spinner label="Loading local body..." />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;
  if (!lb) return null;

  const district = lb.district;

  return (
    <div className="space-y-10">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Countries', to: '/countries' },
          ...(district ? [{ label: `${district.name} District`, to: `/districts/${district._id}` }] : []),
          { label: lb.name },
        ]}
      />

      <header className="card p-6">
        <span className="badge bg-amber-100 text-amber-700">{lb.type}</span>
        <h1 className="mt-2 text-2xl font-bold text-slate-800">{lb.name}</h1>
        {lb.population > 0 && (
          <p className="text-sm text-slate-500">Population: {lb.population.toLocaleString()}</p>
        )}
        {lb.description && <p className="mt-2 max-w-2xl text-sm text-slate-600">{lb.description}</p>}
      </header>

      <RepresentativesPanel
        title="Local Representatives"
        params={{ level: 'localBody', localBody: localBodyId }}
      />

      <DepartmentsPanel
        title="Local Departments"
        params={{ level: 'localBody', localBody: localBodyId }}
      />
    </div>
  );
};

export default LocalBodyDetail;
