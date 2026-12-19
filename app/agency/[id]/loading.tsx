export default function Loading() {
  return (
    <main className="agency detail">
      <div className="wrap">
        <div className="skeleton" style={{ width: 130, height: 14, marginBottom: 24 }} />

        <div className="detail-head">
          <div>
            <div className="skeleton" style={{ width: 160, height: 12, marginBottom: 14 }} />
            <div className="skeleton" style={{ width: 220, height: 36, marginBottom: 10 }} />
            <div className="skeleton" style={{ width: 160, height: 14 }} />
          </div>
          <div className="skeleton" style={{ width: 96, height: 26 }} />
        </div>

        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="sheet">
            <div className="skeleton" style={{ width: 130, height: 22, marginBottom: 14 }} />
            <div className="skeleton" style={{ width: "100%", height: 42 }} />
          </div>
        ))}
      </div>
    </main>
  );
}