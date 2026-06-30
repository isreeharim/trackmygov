const Footer = () => (
  <footer className="mt-auto border-t border-slate-200 bg-white">
    <div className="mx-auto max-w-6xl px-4 py-6 text-center text-sm text-slate-500">
      <p>
        <span className="font-semibold text-slate-700">TrackMyGov</span> — explore your
        government, from country to your local body.
      </p>
      <p className="mt-1 text-xs text-slate-400">
        © {new Date().getFullYear()} TrackMyGov. Built for civic transparency.
      </p>
    </div>
  </footer>
);

export default Footer;
