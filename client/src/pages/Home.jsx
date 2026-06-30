import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { countryApi, representativeApi } from '../api/index.js';
import SearchBar from '../components/SearchBar.jsx';
import RepresentativeCard from '../components/RepresentativeCard.jsx';
import Spinner from '../components/Spinner.jsx';
import { GlobeIcon, UsersIcon, BuildingIcon, MapPinIcon, ChevronRight } from '../components/icons.jsx';

const FeatureCard = ({ icon, title, desc }) => (
  <div className="card p-5">
    <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
      {icon}
    </span>
    <h3 className="font-semibold text-slate-800">{title}</h3>
    <p className="mt-1 text-sm text-slate-500">{desc}</p>
  </div>
);

const Home = () => {
  const navigate = useNavigate();
  const [countries, setCountries] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      countryApi.list().catch(() => ({ data: [] })),
      representativeApi.list({ level: 'country', limit: 6 }).catch(() => ({ data: [] })),
    ])
      .then(([c, r]) => {
        setCountries(c.data);
        setFeatured(r.data);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 to-brand-500 px-6 py-12 text-white sm:px-10 sm:py-16">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl">
            Know who governs you, from the nation to your neighbourhood.
          </h1>
          <p className="mt-3 text-brand-50">
            Explore the structure of government — Country, State, District and Local Body — and
            discover the representatives and departments that serve you.
          </p>
          <div className="mt-6 max-w-lg">
            <SearchBar
              placeholder="Search a representative, party or constituency..."
              onSubmit={(q) => navigate(`/search?q=${encodeURIComponent(q)}`)}
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link to="/countries" className="btn bg-white text-brand-700 hover:bg-brand-50">
              Start exploring <ChevronRight width={16} height={16} />
            </Link>
            <Link to="/departments" className="btn border border-white/40 text-white hover:bg-white/10">
              Browse departments
            </Link>
          </div>
        </div>
      </section>

      {/* Feature cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <FeatureCard icon={<GlobeIcon />} title="Hierarchical navigation" desc="Drill down from Country to Local Body in a few clicks." />
        <FeatureCard icon={<UsersIcon />} title="Representatives" desc="Presidents, PMs, Governors, CMs, MPs, MLAs, Mayors and more." />
        <FeatureCard icon={<BuildingIcon />} title="Departments" desc="Find the right government department and how to reach it." />
        <FeatureCard icon={<MapPinIcon />} title="Local focus" desc="See who serves your district and local body." />
      </section>

      {/* Explore entry */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-800">Explore by country</h2>
          <Link to="/countries" className="text-sm font-semibold text-brand-600 hover:underline">
            View all →
          </Link>
        </div>
        {loading ? (
          <Spinner />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {countries.slice(0, 6).map((c) => (
              <Link
                key={c._id}
                to={`/countries/${c._id}`}
                className="card flex items-center justify-between gap-3 p-4 transition-all hover:border-brand-300 hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  {c.flagUrl ? (
                    <img src={c.flagUrl} alt="" className="h-8 w-12 rounded object-cover ring-1 ring-slate-200" />
                  ) : (
                    <span className="flex h-8 w-12 items-center justify-center rounded bg-brand-50 text-brand-600">
                      <GlobeIcon width={18} height={18} />
                    </span>
                  )}
                  <div>
                    <p className="font-semibold text-slate-800">{c.name}</p>
                    <p className="text-xs text-slate-500">{c.capital || c.code}</p>
                  </div>
                </div>
                <ChevronRight className="text-slate-300" />
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured representatives */}
      {featured.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-bold text-slate-800">Top national figures</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((rep) => (
              <RepresentativeCard key={rep._id} rep={rep} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
