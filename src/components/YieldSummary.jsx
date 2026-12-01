const ACCENTS = ['summary-green', 'summary-blue', 'summary-orange'];

function YieldSummary({ fields, harvests }) {
  const rows = harvests
    .map((h) => {
      const f = fields.find(
        (x) => String(x._id || x.id) === String(h.fieldId)
      );
      if (!f || !f.area) return null;
      const fid = f._id || f.id;
      const crop = f.mainCrop || f.crop || 'Crop';
      return {
        id: fid,
        name: f.name,
        crop,
        total: h.yieldKg,
        perHa: Math.round(h.yieldKg / Number(f.area)),
      };
    })
    .filter(Boolean);

  return (
    <section className="dashboard-card yield-card">
      <div className="dashboard-card-heading">
        <div>
          <div className="card-label">HARVEST</div>
          <h2>Yield Summary</h2>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="yield-empty">No harvests recorded yet.</p>
      ) : (
        <div className="fields-summary yield-grid">
          {rows.map((r, i) => (
            <div className={`summary-item ${ACCENTS[i % 3]}`} key={r.id}>
              <span>{r.name.toUpperCase()} · {r.crop.toUpperCase()}</span>
              <strong>{r.perHa} <small>kg/ha</small></strong>
              <small>{r.total} kg total</small>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default YieldSummary;
