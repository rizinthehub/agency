"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="agency">
      <div className="wrap">
        <div className="auth-section">
          <div className="section-head">
            <h2>Couldn&apos;t load your agency</h2>
            <p className="muted">
              {error.message || "Something went wrong reading your agents."}
            </p>
          </div>
          <button className="btn btn-accent btn-sm" onClick={reset}>
            Try again
          </button>
        </div>
      </div>
    </main>
  );
}