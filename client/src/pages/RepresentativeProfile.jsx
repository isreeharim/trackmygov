import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { representativeApi } from '../api/index.js';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import Spinner from '../components/Spinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import BookmarkButton from '../components/BookmarkButton.jsx';
import { initials, locationLabel, levelLabel, LEVEL_BADGE, formatDate } from '../utils/format.js';
import { MailIcon, PhoneIcon, MapPinIcon } from '../components/icons.jsx';

const Detail = ({ label, value }) =>
  value ? (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="text-sm text-slate-700">{value}</dd>
    </div>
  ) : null;

const RepresentativeProfile = () => {
  const { id } = useParams();
  const [rep, setRep] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    representativeApi
      .get(id)
      .then((res) => setRep(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  if (loading) return <Spinner label="Loading profile..." />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;
  if (!rep) return null;

  // Determine the location page link based on level.
  const locLink =
    (rep.localBody && `/local-bodies/${rep.localBody._id}`) ||
    (rep.district && `/districts/${rep.district._id}`) ||
    (rep.state && `/states/${rep.state._id}`) ||
    (rep.country && `/countries/${rep.country._id}`) ||
    null;

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Search', to: '/search' },
          { label: rep.name },
        ]}
      />

      <div className="card overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-brand-600 to-brand-400" />
        <div className="px-6 pb-6">
          <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              {rep.photoUrl ? (
                <img
                  src={rep.photoUrl}
                  alt={rep.name}
                  className="h-24 w-24 rounded-2xl object-cover ring-4 ring-white"
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
              ) : (
                <span className="flex h-24 w-24 items-center justify-center rounded-2xl bg-brand-100 text-3xl font-bold text-brand-700 ring-4 ring-white">
                  {initials(rep.name)}
                </span>
              )}
              <div className="pb-1">
                <h1 className="text-2xl font-bold text-slate-800">{rep.name}</h1>
                <p className="font-medium text-brand-700">{rep.position}</p>
              </div>
            </div>
            <BookmarkButton representativeId={rep._id} variant="button" />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className={`badge ${LEVEL_BADGE[rep.level] || 'bg-slate-100 text-slate-600'}`}>
              {levelLabel(rep.level)} level
            </span>
            {rep.party && <span className="badge bg-slate-100 text-slate-600">{rep.party}</span>}
            <span className={`badge ${rep.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
              {rep.isActive ? 'In office' : 'Former'}
            </span>
          </div>

          {rep.bio && <p className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-600">{rep.bio}</p>}

          <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Detail label="Constituency" value={rep.constituency} />
            <Detail
              label="Location"
              value={
                locationLabel(rep) ? (
                  locLink ? (
                    <Link to={locLink} className="inline-flex items-center gap-1 text-brand-600 hover:underline">
                      <MapPinIcon width={14} height={14} /> {locationLabel(rep)}
                    </Link>
                  ) : (
                    locationLabel(rep)
                  )
                ) : null
              }
            />
            <Detail label="Term start" value={formatDate(rep.termStart)} />
            <Detail label="Term end" value={formatDate(rep.termEnd)} />
            <Detail
              label="Email"
              value={
                rep.email ? (
                  <a href={`mailto:${rep.email}`} className="inline-flex items-center gap-1 text-brand-600 hover:underline">
                    <MailIcon width={14} height={14} /> {rep.email}
                  </a>
                ) : null
              }
            />
            <Detail
              label="Phone"
              value={
                rep.phone ? (
                  <span className="inline-flex items-center gap-1">
                    <PhoneIcon width={14} height={14} /> {rep.phone}
                  </span>
                ) : null
              }
            />
          </dl>
        </div>
      </div>
    </div>
  );
};

export default RepresentativeProfile;
