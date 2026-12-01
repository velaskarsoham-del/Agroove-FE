import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Feedback from "./Feedback";
import SeasonFilter from "./SeasonFilter";
import { getErrorMessage, getYieldSummary } from "../services/api";
import { formatYieldWeight } from "../utils/format";

const CURRENT_YEAR = new Date().getFullYear();

function YieldSummary() {
  const [groupBy, setGroupBy] = useState("crop");
  const [seasonFilter, setSeasonFilter] = useState({
    preset: "all",
    year: CURRENT_YEAR,
    from: "",
    to: "",
  });
  const [summary, setSummary] = useState({
    totals: {
      totalYieldKg: 0,
      harvestCount: 0,
      harvestedAreaHa: 0,
      avgYieldPerHaKg: 0,
      topCrop: null,
    },
    groups: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const params = { groupBy };
    if (seasonFilter.from) params.from = seasonFilter.from;
    if (seasonFilter.to) params.to = seasonFilter.to;

    getYieldSummary(params)
      .then((res) => {
        if (!active) return;
        const payload = res.data?.data;
        if (payload && payload.totals) {
          setSummary(payload);
        }
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(getErrorMessage(err, "Unable to load yield summary."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [groupBy, seasonFilter.from, seasonFilter.to]);

  const handleSeasonChange = (nextFilter) => {
    setLoading(true);
    setSeasonFilter(nextFilter);
  };

  const handleGroupChange = (nextGroup) => {
    if (nextGroup === groupBy) return;
    setLoading(true);
    setGroupBy(nextGroup);
  };

  const { totals, groups = [] } = summary;
  const maxYieldPerHa = Math.max(
    1,
    ...groups.map((g) => Number(g.yieldPerHaKg || 0))
  );

  return (
    <section className="dashboard-card yield-card" aria-label="Yield Summary">
      <div className="dashboard-card-heading yield-card-heading">
        <div>
          <div className="card-label">HARVEST ANALYTICS</div>
          <h2>Yield Summary</h2>
        </div>

        <div className="yield-toggle" role="group" aria-label="Group yield summary by">
          <button
            type="button"
            className={`yield-toggle-btn${groupBy === "crop" ? " active" : ""}`}
            aria-pressed={groupBy === "crop"}
            onClick={() => handleGroupChange("crop")}
          >
            By crop
          </button>
          <button
            type="button"
            className={`yield-toggle-btn${groupBy === "field" ? " active" : ""}`}
            aria-pressed={groupBy === "field"}
            onClick={() => handleGroupChange("field")}
          >
            By field
          </button>
        </div>
      </div>

      <div className="yield-filter-wrap">
        <SeasonFilter
          value={seasonFilter}
          onChange={handleSeasonChange}
          idPrefix="yield-season"
        />
      </div>

      <Feedback loading={loading} error={error} />

      {!loading && !error && totals.harvestCount === 0 ? (
        <div className="yield-empty-state">
          <p className="yield-empty">No harvests recorded yet.</p>
          <Link to="/add-activity" className="yield-empty-cta">
            + Record a harvest activity
          </Link>
        </div>
      ) : (
        <>
          <div className="yield-stats-grid">
            <div className="summary-item summary-green">
              <span>TOTAL HARVESTED</span>
              <strong>{formatYieldWeight(totals.totalYieldKg)}</strong>
              <small>{Number(totals.totalYieldKg || 0).toLocaleString()} kg</small>
            </div>

            <div className="summary-item summary-blue">
              <span>AVG YIELD / HA</span>
              <strong>
                {Number(totals.avgYieldPerHaKg || 0).toLocaleString()} <small>kg/ha</small>
              </strong>
              <small>{totals.harvestedAreaHa || 0} ha harvested</small>
            </div>

            <div className="summary-item summary-orange">
              <span>HARVESTS RECORDED</span>
              <strong>{totals.harvestCount || 0}</strong>
              <small>Across {groups.length} {groupBy === "field" ? "fields" : "crops"}</small>
            </div>

            <div className="summary-item summary-green">
              <span>TOP CROP</span>
              <strong>{totals.topCrop || "—"}</strong>
              <small>Highest normalized yield</small>
            </div>
          </div>

          <div className="yield-bar-list">
            {groups.map((item) => {
              const pct = Math.min(
                100,
                Math.round((Number(item.yieldPerHaKg || 0) / maxYieldPerHa) * 100)
              );
              const title =
                groupBy === "field"
                  ? `${item.fieldName} (${item.crop})`
                  : item.crop;

              return (
                <div className="yield-bar-row" key={item.key}>
                  <div className="yield-bar-header">
                    <div>
                      <strong>{title}</strong>
                      <span className="yield-bar-meta">
                        {item.areaHa} ha · {item.harvestCount}{" "}
                        {item.harvestCount === 1 ? "harvest" : "harvests"}
                      </span>
                    </div>

                    <div className="yield-bar-numbers">
                      <strong>{formatYieldWeight(item.totalYieldKg)}</strong>
                      <span>{Number(item.yieldPerHaKg || 0).toLocaleString()} kg/ha</span>
                    </div>
                  </div>

                  <div
                    className="yield-bar-track"
                    role="progressbar"
                    aria-label={`${title} yield per hectare: ${item.yieldPerHaKg} kg/ha`}
                    aria-valuenow={item.yieldPerHaKg}
                    aria-valuemin={0}
                    aria-valuemax={maxYieldPerHa}
                  >
                    <div
                      className="yield-bar-fill"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

export default YieldSummary;
