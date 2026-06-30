const ErrorMessage = ({ message, onRetry }) => {
  if (!message) return null;
  return (
    <div className="flex flex-col items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      <span>{message}</span>
      {onRetry && (
        <button onClick={onRetry} className="font-semibold text-red-800 underline">
          Try again
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
