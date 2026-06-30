import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="flex flex-col items-center justify-center py-20 text-center">
    <p className="text-6xl font-extrabold text-brand-600">404</p>
    <h1 className="mt-3 text-xl font-bold text-slate-800">Page not found</h1>
    <p className="mt-1 text-sm text-slate-500">The page you&apos;re looking for doesn&apos;t exist.</p>
    <Link to="/" className="btn-primary mt-6">
      Back to home
    </Link>
  </div>
);

export default NotFound;
