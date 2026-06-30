import { BuildingIcon, MailIcon, PhoneIcon } from './icons.jsx';
import { locationLabel, levelLabel, LEVEL_BADGE } from '../utils/format.js';

const DepartmentCard = ({ dept }) => {
  if (!dept) return null;
  return (
    <div className="card p-4 transition-shadow hover:shadow-md">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          <BuildingIcon />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-slate-800">{dept.name}</h3>
          <div className="mt-1 flex flex-wrap gap-1.5">
            <span className={`badge ${LEVEL_BADGE[dept.level] || 'bg-slate-100 text-slate-600'}`}>
              {levelLabel(dept.level)}
            </span>
            {dept.category && (
              <span className="badge bg-slate-100 text-slate-600">{dept.category}</span>
            )}
          </div>
        </div>
      </div>

      {dept.description && (
        <p className="mt-3 line-clamp-2 text-sm text-slate-600">{dept.description}</p>
      )}

      <div className="mt-3 space-y-1 text-xs text-slate-500">
        {dept.head && (
          <p>
            <span className="font-medium text-slate-600">Head:</span> {dept.head}
          </p>
        )}
        {locationLabel(dept) && <p>{locationLabel(dept)}</p>}
        {dept.email && (
          <p className="flex items-center gap-1">
            <MailIcon width={13} height={13} />
            <a href={`mailto:${dept.email}`} className="hover:text-brand-600">{dept.email}</a>
          </p>
        )}
        {dept.phone && (
          <p className="flex items-center gap-1">
            <PhoneIcon width={13} height={13} /> {dept.phone}
          </p>
        )}
        {dept.website && (
          <a
            href={dept.website}
            target="_blank"
            rel="noreferrer"
            className="inline-block font-medium text-brand-600 hover:underline"
          >
            Visit website →
          </a>
        )}
      </div>
    </div>
  );
};

export default DepartmentCard;
