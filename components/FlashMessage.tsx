export function FlashMessage({
  message,
  error,
  details
}: {
  message?: string;
  error?: string;
  details?: string;
}) {
  if (!message && !error && !details) return null;

  return (
    <div className="mb-5 space-y-2">
      {message ? (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          {message}
        </div>
      ) : null}
      {error ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">
          {error}
        </div>
      ) : null}
      {details ? (
        <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">{details}</div>
      ) : null}
    </div>
  );
}
