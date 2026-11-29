export default function Loading() {
  return (
    <main className="page" aria-busy="true" aria-label="Loading booking sheet">
      <div className="skeleton skeleton-header" />
      <div className="skeleton skeleton-block" />
      <div className="skeleton skeleton-block" />
    </main>
  );
}
