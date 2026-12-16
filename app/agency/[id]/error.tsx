"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="agency detail">
      <div className="wrap">
        <div className="auth-section">
          <div className="section-head">
            <h2>Couldn&apos;t load this agent</h2>
            <p className="muted">
              {error.message || "Something went wrong reading the agent."}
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