const EmptyState = ({ title = 'Nothing here yet', message = '', icon = null, action = null }) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white py-14 px-6 text-center">
    {icon && <div className="mb-3 text-slate-300">{icon}</div>}
    <h3 className="text-base font-semibold text-slate-700">{title}</h3>
    {message && <p className="mt-1 max-w-sm text-sm text-slate-500">{message}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default EmptyState;
