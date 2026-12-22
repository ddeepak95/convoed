export default function RouteLoading() {
  return (
    <div role="status" aria-label="Loading page" aria-busy="true"
      className="mx-auto max-w-6xl space-y-5 px-8 py-12 motion-safe:animate-pulse">
      <div className="h-8 w-1/3 rounded bg-muted" />
      {[1, 2, 3].map((row) => (
        <div key={row} className="h-24 rounded-xl border bg-muted/50" />
      ))}
    </div>
  );
}
