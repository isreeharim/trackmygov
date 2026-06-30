import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { GlobeIcon } from '../components/icons.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2 font-extrabold text-slate-800">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <GlobeIcon width={20} height={20} />
          </span>
          <span className="text-xl">
            Track<span className="text-brand-600">My</span>Gov
          </span>
        </Link>

        <div className="card p-6 sm:p-8">
          <h1 className="text-xl font-bold text-slate-800">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-500">Log in to continue exploring.</p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {error && <ErrorMessage message={error} />}
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={form.email}
                onChange={onChange}
                className="input"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={form.password}
                onChange={onChange}
                className="input"
                placeholder="••••••••"
              />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? 'Logging in...' : 'Log in'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-brand-600 hover:underline">
              Sign up
            </Link>
          </p>

          <div className="mt-6 rounded-lg bg-slate-50 p-3 text-center text-xs text-slate-500">
            <p className="font-semibold text-slate-600">Demo accounts</p>
            <p>Admin: admin@trackmygov.com / Admin@12345</p>
            <p>User: user@trackmygov.com / User@12345</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
