export default function AdminLoading() {
  return (
    <div role="status" aria-label="Ачаалж байна" className="space-y-6">
      <div className="skeleton h-9 w-64" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="skeleton h-28" /><div className="skeleton h-28" /><div className="skeleton h-28" />
      </div>
      <div className="skeleton h-72" />
    </div>
  );
}
