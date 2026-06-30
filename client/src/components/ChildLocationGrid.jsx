import { Link } from 'react-router-dom';
import { ChevronRight, MapPinIcon } from './icons.jsx';
import EmptyState from './EmptyState.jsx';

/**
 * Renders a grid of child locations as navigable cards.
 * items:  array of location docs
 * toPath: (item) => string route
 * subtitle: (item) => string  (optional secondary line)
 */
const ChildLocationGrid = ({ title, items = [], toPath, subtitle, icon }) => (
  <section>
    <div className="mb-3 flex items-center gap-2">
      {icon || <MapPinIcon width={18} height={18} className="text-brand-600" />}
      <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
      <span className="badge bg-slate-100 text-slate-600">{items.length}</span>
    </div>

    {items.length === 0 ? (
      <EmptyState title={`No ${title.toLowerCase()} found`} />
    ) : (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Link
            key={item._id}
            to={toPath(item)}
            className="card flex items-center justify-between gap-2 p-4 transition-all hover:border-brand-300 hover:shadow-md"
          >
            <div className="min-w-0">
              <p className="truncate font-semibold text-slate-800">{item.name}</p>
              {subtitle && <p className="truncate text-xs text-slate-500">{subtitle(item)}</p>}
            </div>
            <ChevronRight className="shrink-0 text-slate-300" />
          </Link>
        ))}
      </div>
    )}
  </section>
);

export default ChildLocationGrid;
