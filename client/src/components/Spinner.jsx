const Spinner = ({ label = 'Loading...', className = '' }) => (
  <div className={`flex flex-col items-center justify-center gap-3 py-12 text-slate-500 ${className}`}>
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-brand-600" />
    {label && <p className="text-sm">{label}</p>}
  </div>
);

export default Spinner;
