import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/index.js';
import AdminNav from '../../components/AdminNav.jsx';
import Spinner from '../../components/Spinner.jsx';
import ErrorMessage from '../../components/ErrorMessage.jsx';
import { levelLabel, LEVEL_BADGE } from '../../utils/format.js';
import {
  UsersIcon, BuildingIcon, GlobeIcon, MapPinIcon,
} from '../../components/icons.jsx';

const StatCard = ({ label, value, icon, accent }) => (
  <div className="card flex items-center gap-4 p-5">
    <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${accent}`}>{icon}</span>
    <div>
      <p className="text-2xl font-bold text-slate-800">{value ?? 0}</p>
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  </div>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    adminApi
      .stats()
      .then((res) => setStats(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  return (
    <div>
      <AdminNav />

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage message={error} onRetry={load} />
      ) : (
        <div className="space-y-8">
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Representatives" value={stats.totals.representatives} accent="bg-brand-50 text-brand-600" icon={<UsersIcon />} />
            <StatCard label="Departments" value={stats.totals.departments} accent="bg-emerald-50 text-emerald-600" icon={<BuildingIcon />} />
            <StatCard label="Countries" value={stats.totals.countries} accent="bg-purple-50 text-purple-600" icon={<GlobeIcon />} />
            <StatCard label="States" value={stats.totals.states} accent="bg-blue-50 text-blue-600" icon={<MapPinIcon />} />
            <StatCard label="Districts" value={stats.totals.districts} accent="bg-amber-50 text-amber-600" icon={<MapPinIcon />} />
            <StatCard label="Local Bodies" value={stats.totals.localBodies} accent="bg-rose-50 text-rose-600" icon={<BuildingIcon />} />
            <StatCard label="Users" value={stats.totals.users} accent="bg-slate-100 text-slate-600" icon={<UsersIcon />} />
            <StatCard label="Bookmarks" value={stats.totals.bookmarks} accent="bg-indigo-50 text-indigo-600" icon={<UsersIcon />} />
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Level breakdown */}
            <section className="card p-5">
              <h2 className="mb-4 font-semibold text-slate-800">Representatives by level</h2>
              <div className="space-y-3">
                {Object.entries(stats.representativesByLevel).map(([lvl, count]) => {
                  const max = Math.max(...Object.values(stats.representativesByLevel), 1);
                  const pct = Math.round((count / max) * 100);
                  return (
                    <div key={lvl}>
                      <div className="mb-1 flex justify-between text-sm">
                        <span className="text-slate-600">{levelLabel(lvl)}</span>
                        <span className="font-semibold text-slate-700">{count}</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-brand-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Recent representatives */}
            <section className="card p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-semibold text-slate-800">Recently added</h2>
                <Link to="/admin/representatives" className="text-sm font-semibold text-brand-600 hover:underline">
                  Manage →
                </Link>
              </div>
              {stats.recentRepresentatives.length === 0 ? (
                <p className="text-sm text-slate-500">No representatives yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {stats.recentRepresentatives.map((r) => (
                    <li key={r._id} className="flex items-center justify-between py-2.5">
                      <div>
                        <p className="text-sm font-medium text-slate-800">{r.name}</p>
                        <p className="text-xs text-slate-500">{r.position}</p>
                      </div>
                      <span className={`badge ${LEVEL_BADGE[r.level] || 'bg-slate-100 text-slate-600'}`}>
                        {levelLabel(r.level)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
