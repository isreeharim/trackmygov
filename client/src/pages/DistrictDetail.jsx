import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { districtApi } from '../api/index.js';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import Spinner from '../components/Spinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import ChildLocationGrid from '../components/ChildLocationGrid.jsx';
import RepresentativesPanel from '../components/RepresentativesPanel.jsx';
import DepartmentsPanel from '../components/DepartmentsPanel.jsx';
import { BuildingIcon } from '../components/icons.jsx';

const DistrictDetail = () => {
  const { districtId } = useParams();
  const [district, setDistrict] = useState(null);
  const [localBodies, setLocalBodies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    Promise.all([districtApi.get(districtId), districtApi.localBodies(districtId)])
      .then(([d, lb]) => {
        setDistrict(d.data);
        setLocalBodies(lb.data);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [districtId]);

  if (loading) return <Spinner label="Loading district..." />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;
  if (!district) return null;

  const state = district.state;

  return (
    <div className="space-y-10">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Countries', to: '/countries' },
          ...(state ? [{ label: state.name, to: `/states/${state._id}` }] : []),
          { label: district.name },
        ]}
      />

      <header className="card p-6">
        <h1 className="text-2xl font-bold text-slate-800">{district.name} District</h1>
        <p className="text-sm text-slate-500">{district.headquarters && `Headquarters: ${district.headquarters}`}</p>
        {district.description && <p className="mt-2 max-w-2xl text-sm text-slate-600">{district.description}</p>}
      </header>

      <RepresentativesPanel
        title="District Representatives"
        params={{ level: 'district', district: districtId }}
      />

      <ChildLocationGrid
        title="Local Bodies"
        icon={<BuildingIcon width={18} height={18} className="text-brand-600" />}
        items={localBodies}
        toPath={(lb) => `/local-bodies/${lb._id}`}
        subtitle={(lb) => lb.type}
      />

      <DepartmentsPanel
        title="District Departments"
        params={{ level: 'district', district: districtId }}
      />
    </div>
  );
};

export default DistrictDetail;
