import { NavLink } from 'react-router-dom';

const tabs = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/representatives', label: 'Representatives' },
  { to: '/admin/departments', label: 'Departments' },
  { to: '/admin/locations', label: 'Locations' },
  { to: '/admin/ai-assistant', label: 'AI Assistant ⚡' },
];

const linkClass = ({ isActive }) =>
  `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'
  }`;

const AdminNav = () => (
  <div className="mb-6">
    <h1 className="mb-3 text-2xl font-bold text-slate-800">Admin Panel</h1>
    <nav className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1">
      {tabs.map((t) => (
        <NavLink key={t.to} to={t.to} end={t.end} className={linkClass}>
          {t.label}
        </NavLink>
      ))}
    </nav>
  </div>
);

export default AdminNav;
