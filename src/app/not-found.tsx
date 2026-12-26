import Link from "next/link";
export default function NotFound() {
  return (
    <div className="gv-container py-20 text-center">
      <p className="text-6xl font-bold text-navy-950">404</p>
      <h1 className="t-h3 mt-3 text-navy-950">This page could not be found</h1>
      <p className="mx-auto mt-2 max-w-md text-slate-600">
        The opportunity may have expired or moved. Search verified records instead — expired items are
        flagged, never hidden silently.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/search" className="btn-primary">Search GlobalVista</Link>
        <Link href="/scholarships" className="btn-secondary">Browse scholarships</Link>
        <Link href="/" className="btn-secondary">Homepage</Link>
      </div>
    </div>
  );
}
