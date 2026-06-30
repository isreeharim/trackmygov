import { Link } from 'react-router-dom';
import { ChevronRight } from './icons.jsx';

/**
 * items: [{ label, to }]  — the last item is rendered as the current page.
 */
const Breadcrumbs = ({ items = [] }) => (
  <nav className="mb-5 flex flex-wrap items-center gap-1 text-sm text-slate-500">
    {items.map((item, idx) => {
      const isLast = idx === items.length - 1;
      return (
        <span key={`${item.label}-${idx}`} className="flex items-center gap-1">
          {isLast || !item.to ? (
            <span className="font-semibold text-slate-700">{item.label}</span>
          ) : (
            <Link to={item.to} className="hover:text-brand-600">
              {item.label}
            </Link>
          )}
          {!isLast && <ChevronRight width={14} height={14} className="text-slate-300" />}
        </span>
      );
    })}
  </nav>
);

export default Breadcrumbs;
