export default function Loading() {
  return (
    <main className="agency">
      <div className="wrap">
        <div className="agency-head">
          <div>
            <div className="skeleton" style={{ width: 200, height: 12, marginBottom: 14 }} />
            <div className="skeleton" style={{ width: 260, height: 38, marginBottom: 10 }} />
            <div className="skeleton" style={{ width: 340, height: 14 }} />
          </div>
        </div>

        <div className="agent-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="agent-sheet">
              <div className="agent-meta">
                <div style={{ flex: 1 }}>
                  <div className="skeleton" style={{ width: 130, height: 20, marginBottom: 12 }} />
                  <div className="skeleton" style={{ width: 90, height: 12 }} />
                </div>
                <div className="skeleton" style={{ width: 80, height: 22 }} />
              </div>
              <div className="skeleton" style={{ width: 150, height: 14, marginTop: 8 }} />
              <div className="skeleton" style={{ width: 150, height: 34, marginTop: 12 }} />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}