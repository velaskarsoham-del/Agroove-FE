const COLORS = [
  'var(--olivine)',
  'var(--light-orange)',
  'var(--auburn)',
  'var(--dark-moss)',
  'var(--sky-blue)',
];

function CropAreaDonut({ fields }) {
  const totals = {};
  fields.forEach((f) => {
    const cropName = f.mainCrop || f.crop || 'Other';
    totals[cropName] = (totals[cropName] || 0) + Number(f.area || 0);
  });
  const entries = Object.entries(totals);
  const total = entries.reduce((sum, [, area]) => sum + area, 0);

  if (total === 0) {
    return <p className="yield-empty">Add a field to see your crop distribution.</p>;
  }

  let start = 0;
  const stops = entries.map(([, area], i) => {
    const end = start + (area / total) * 360;
    const stop = `${COLORS[i % COLORS.length]} ${start}deg ${end}deg`;
    start = end;
    return stop;
  });

  const ariaSummary = entries
    .map(([crop, area]) => `${crop} ${area.toFixed(1)} ha (${Math.round((area / total) * 100)}%)`)
    .join(", ");

  return (
    <div className="crop-content">
      <div
        className="crop-circle"
        role="img"
        aria-label={`Area by crop: ${total.toFixed(1)} hectares total. ${ariaSummary}`}
        style={{ background: `conic-gradient(${stops.join(', ')})` }}
      >
        <div className="crop-circle-inner">
          <strong>{total.toFixed(1)}</strong>
          <span>hectares</span>
        </div>
      </div>

      <div className="crop-legend">
        {entries.map(([crop, area], i) => (
          <div className="crop-legend-item" key={crop}>
            <div className="legend-name">
              <span
                className="legend-dot"
                style={{ background: COLORS[i % COLORS.length] }}
              />
              {crop}
            </div>
            <div>
              <strong>{area.toFixed(1)} ha</strong>
              <small>{Math.round((area / total) * 100)}%</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CropAreaDonut;
