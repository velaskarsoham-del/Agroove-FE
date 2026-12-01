import { getSeasonDateRange, SEASON_PRESETS } from "../utils/format";

const DEFAULT_YEAR = new Date().getFullYear();

function SeasonFilter({ value, onChange, idPrefix = "season" }) {
  const preset = value?.preset || "all";
  const year = Number(value?.year) || DEFAULT_YEAR;
  const from = value?.from || "";
  const to = value?.to || "";

  const years = [DEFAULT_YEAR - 2, DEFAULT_YEAR - 1, DEFAULT_YEAR, DEFAULT_YEAR + 1];

  const handlePresetClick = (nextPreset) => {
    if (nextPreset === "custom") {
      onChange({ preset: "custom", year, from, to });
      return;
    }
    const range = getSeasonDateRange(nextPreset, year);
    onChange({ preset: nextPreset, year, ...range });
  };

  const handleYearChange = (nextYear) => {
    const numYear = Number(nextYear);
    const range = getSeasonDateRange(preset, numYear);
    onChange({ preset, year: numYear, ...range });
  };

  return (
    <div className="season-filter" role="group" aria-label="Season and date range filter">
      <div className="season-presets">
        {SEASON_PRESETS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`season-preset-btn${preset === item.id ? " active" : ""}`}
            aria-pressed={preset === item.id}
            onClick={() => handlePresetClick(item.id)}
          >
            {item.label}
          </button>
        ))}

        {(preset === "kharif" || preset === "rabi" || preset === "zaid") && (
          <div className="season-year-wrap">
            <label htmlFor={`${idPrefix}-year`} className="sr-only">
              Season start year
            </label>
            <select
              id={`${idPrefix}-year`}
              className="season-year-select"
              aria-label="Season start year"
              value={year}
              onChange={(e) => handleYearChange(e.target.value)}
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {preset === "rabi" ? `${y}–${String(y + 1).slice(-2)}` : y}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {preset === "custom" && (
        <div className="season-custom-dates">
          <label htmlFor={`${idPrefix}-from`}>
            From
            <input
              id={`${idPrefix}-from`}
              type="date"
              value={from}
              onChange={(e) => onChange({ preset: "custom", year, from: e.target.value, to })}
            />
          </label>
          <label htmlFor={`${idPrefix}-to`}>
            To
            <input
              id={`${idPrefix}-to`}
              type="date"
              value={to}
              onChange={(e) => onChange({ preset: "custom", year, from, to: e.target.value })}
            />
          </label>
        </div>
      )}
    </div>
  );
}

export default SeasonFilter;
