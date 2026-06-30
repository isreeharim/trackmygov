import { Link } from 'react-router-dom';
import BookmarkButton from './BookmarkButton.jsx';
import { initials, locationLabel, levelLabel, LEVEL_BADGE } from '../utils/format.js';

const RepresentativeCard = ({ rep }) => {
  if (!rep) return null;
  return (
    <div className="card flex flex-col p-4 transition-shadow hover:shadow-md">
      <div className="flex items-start gap-3">
        <Link to={`/representatives/${rep._id}`} className="shrink-0">
          {rep.photoUrl ? (
            <img
              src={rep.photoUrl}
              alt={rep.name}
              className="h-14 w-14 rounded-full object-cover ring-2 ring-slate-100"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-lg font-bold text-brand-700">
              {initials(rep.name)}
            </span>
          )}
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <Link to={`/representatives/${rep._id}`} className="min-w-0">
              <h3 className="truncate font-semibold text-slate-800 hover:text-brand-600">
                {rep.name}
              </h3>
              <p className="truncate text-sm text-brand-700">{rep.position}</p>
            </Link>
            <BookmarkButton representativeId={rep._id} />
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className={`badge ${LEVEL_BADGE[rep.level] || 'bg-slate-100 text-slate-600'}`}>
              {levelLabel(rep.level)}
            </span>
            {rep.party && (
              <span className="badge bg-slate-100 text-slate-600">{rep.party}</span>
            )}
          </div>
        </div>
      </div>

      {(rep.constituency || locationLabel(rep)) && (
        <p className="mt-3 truncate text-xs text-slate-500">
          {rep.constituency ? `${rep.constituency} • ` : ''}
          {locationLabel(rep)}
        </p>
      )}
    </div>
  );
};

export default RepresentativeCard;
