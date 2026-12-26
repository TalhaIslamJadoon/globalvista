"use client";
import Link from "next/link";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="gv-container py-20 text-center">
      <h1 className="t-h3 text-navy-950">Something went wrong</h1>
      <p className="mx-auto mt-2 max-w-md text-slate-600">
        This section could not load. Your saved items and profile are safe on this device.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn-primary">Retry</button>
        <Link href="/" className="btn-secondary">Homepage</Link>
        <a href="https://wa.me/923099201051" target="_blank" rel="noopener noreferrer" className="btn-secondary">WhatsApp support</a>
      </div>
    </div>
  );
}
