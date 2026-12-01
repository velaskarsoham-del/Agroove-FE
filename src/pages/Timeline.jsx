import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Feedback from "../components/Feedback";
import SeasonFilter from "../components/SeasonFilter";
import { getErrorMessage, getFields, getTimeline } from "../services/api";
import {
  formatActivityTitle,
  getTimelineTypeClass,
  splitIsoDate,
} from "../utils/format";

const ACTIVITY_TYPES = [
  { id: "sowing", label: "Sowing" },
  { id: "irrigation", label: "Irrigation" },
  { id: "pesticide", label: "Pesticide" },
  { id: "fertiliser", label: "Fertiliser" },
  { id: "harvest", label: "Harvest" },
];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DEFAULT_YEAR = new Date().getFullYear();
const PAGE_LIMIT = 15;

function Timeline() {
  const navigate = useNavigate();

  const [fields, setFields] = useState([]);
  const [selectedFieldId, setSelectedFieldId] = useState("");
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [seasonFilter, setSeasonFilter] = useState({
    preset: "all",
    year: DEFAULT_YEAR,
    from: "",
    to: "",
  });
  const [order, setOrder] = useState("desc");
  const [page, setPage] = useState(1);

  const [activities, setActivities] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_LIMIT, total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getFields({ limit: 100 })
      .then((res) => {
        if (!active) return;
        setFields(res.data?.data || []);
      })
      .catch(() => {
        // Non-blocking: timeline still works without field dropdown options
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const params = {
      order,
      page,
      limit: PAGE_LIMIT,
    };
    if (selectedFieldId) params.fieldId = selectedFieldId;
    if (selectedTypes.length > 0) params.type = selectedTypes.join(",");
    if (seasonFilter.from) params.from = seasonFilter.from;
    if (seasonFilter.to) params.to = seasonFilter.to;

    getTimeline(params)
      .then((res) => {
        if (!active) return;
        const rows = res.data?.data || [];
        const pag = res.data?.pagination || {
          page,
          limit: PAGE_LIMIT,
          total: rows.length,
          pages: 1,
        };
        setActivities((prev) => (page === 1 ? rows : [...prev, ...rows]));
        setPagination(pag);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(getErrorMessage(err, "Unable to load activity timeline."));
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          setLoadingMore(false);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedFieldId, selectedTypes, seasonFilter.from, seasonFilter.to, order, page]);

  const toggleType = (typeId) => {
    setLoading(true);
    setPage(1);
    setSelectedTypes((prev) =>
      prev.includes(typeId) ? prev.filter((t) => t !== typeId) : [...prev, typeId]
    );
  };

  const handleFieldChange = (value) => {
    setLoading(true);
    setPage(1);
    setSelectedFieldId(value);
  };

  const handleSeasonChange = (next) => {
    setLoading(true);
    setPage(1);
    setSeasonFilter(next);
  };

  const handleOrderChange = (nextOrder) => {
    if (nextOrder === order) return;
    setLoading(true);
    setPage(1);
    setOrder(nextOrder);
  };

  const handleClearFilters = () => {
    setLoading(true);
    setPage(1);
    setSelectedFieldId("");
    setSelectedTypes([]);
    setSeasonFilter({ preset: "all", year: DEFAULT_YEAR, from: "", to: "" });
    setOrder("desc");
  };

  const hasActiveFilters = Boolean(
    selectedFieldId ||
      selectedTypes.length > 0 ||
      seasonFilter.from ||
      seasonFilter.to
  );

  const groupedByMonth = useMemo(() => {
    const groups = [];
    const map = new Map();

    activities.forEach((act) => {
      const d = new Date(act.date);
      const key = Number.isNaN(d.getTime())
        ? "Unknown"
        : `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
      const label = Number.isNaN(d.getTime())
        ? "Undated"
        : `${MONTH_NAMES[d.getUTCMonth()]} ${d.getUTCFullYear()}`;

      if (!map.has(key)) {
        const entry = { key, label, items: [] };
        map.set(key, entry);
        groups.push(entry);
      }
      map.get(key).items.push(act);
    });

    return groups;
  }, [activities]);

  return (
    <div className="timeline-page">
      <section className="timeline-header">
        <div>
          <div className="timeline-label">FARM TIMELINE</div>

          <h1>
            Your farming journey,
            <span>in one timeline.</span>
          </h1>

          <p>
            Filter and review your farming activities in chronological order
            across seasons and fields.
          </p>
        </div>

        <button
          className="timeline-add-button"
          onClick={() => navigate("/add-activity?from=timeline")}
        >
          + Add Activity
        </button>
      </section>

      <section className="timeline-main">
        <div className="timeline-main-heading">
          <div>
            <span>SEASONAL RECORD</span>
            <h2>Activity timeline</h2>
          </div>

          <button
            className="timeline-view-button"
            onClick={() => navigate("/activities")}
          >
            View Activities →
          </button>
        </div>

        {/* FILTER CONTROLS */}
        <div className="timeline-filters-panel" role="region" aria-label="Timeline filters">
          <div className="timeline-filters-row">
            <div className="timeline-filter-control">
              <label htmlFor="timeline-field-select">Field</label>
              <select
                id="timeline-field-select"
                value={selectedFieldId}
                onChange={(e) => handleFieldChange(e.target.value)}
              >
                <option value="">All fields</option>
                {fields.map((f) => (
                  <option key={f._id} value={f._id}>
                    {f.name} ({f.mainCrop})
                  </option>
                ))}
              </select>
            </div>

            <div className="timeline-filter-control">
              <label htmlFor="timeline-order-select">Order</label>
              <select
                id="timeline-order-select"
                value={order}
                onChange={(e) => handleOrderChange(e.target.value)}
              >
                <option value="desc">Newest first</option>
                <option value="asc">Oldest first</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                className="timeline-clear-filters"
                onClick={handleClearFilters}
              >
                Clear filters
              </button>
            )}
          </div>

          <div className="timeline-type-chips" role="group" aria-label="Filter by activity type">
            {ACTIVITY_TYPES.map((type) => {
              const active = selectedTypes.includes(type.id);
              return (
                <button
                  key={type.id}
                  type="button"
                  className={`timeline-type-chip${active ? " active" : ""}`}
                  aria-pressed={active}
                  onClick={() => toggleType(type.id)}
                >
                  {type.label}
                </button>
              );
            })}
          </div>

          <SeasonFilter
            value={seasonFilter}
            onChange={handleSeasonChange}
            idPrefix="timeline-season"
          />
        </div>

        <Feedback loading={loading} error={error} />

        {!loading && pagination.total > 0 && (
          <p className="timeline-result-summary">
            Showing {activities.length} of {pagination.total}{" "}
            {pagination.total === 1 ? "activity" : "activities"}
          </p>
        )}

        <div className="timeline-list">
          {!loading && activities.length === 0 ? (
            <div className="timeline-empty-box">
              {hasActiveFilters ? (
                <>
                  <p className="advisory-empty">
                    No activities match your selected filters.
                  </p>
                  <button
                    type="button"
                    className="timeline-clear-filters"
                    onClick={handleClearFilters}
                  >
                    Clear filters
                  </button>
                </>
              ) : (
                <>
                  <p className="advisory-empty">
                    No activities recorded yet. Add an activity to start your farm timeline.
                  </p>
                  <button
                    type="button"
                    className="timeline-add-button"
                    onClick={() => navigate("/add-activity?from=timeline")}
                  >
                    + Add Activity
                  </button>
                </>
              )}
            </div>
          ) : (
            groupedByMonth.map((group) => (
              <section key={group.key} className="timeline-month-group">
                <h3 className="timeline-month-heading">{group.label}</h3>

                {group.items.map((activity) => {
                  const { day, month, year } = splitIsoDate(activity.date);
                  const hasYield =
                    activity.activityType === "harvest" &&
                    activity.details?.yieldQuantity > 0;

                  return (
                    <article className="timeline-item" key={activity._id}>
                      <div className="timeline-date">
                        <strong>{day}</strong>
                        <span>
                          {month}
                          <br />
                          {year}
                        </span>
                      </div>

                      <div className="timeline-line-area" aria-hidden="true">
                        <div className="timeline-dot"></div>
                        <div className="timeline-connector"></div>
                      </div>

                      <div className="timeline-activity">
                        <div className="timeline-activity-top">
                          <div>
                            <span
                              className={`timeline-type ${getTimelineTypeClass(
                                activity.activityType
                              )}`}
                            >
                              {activity.activityType.toUpperCase()}
                            </span>

                            <h3>{formatActivityTitle(activity)}</h3>
                          </div>

                          <div className="timeline-item-meta">
                            <span className="timeline-field">
                              {activity.fieldId?.name || "Field"}
                            </span>
                            <button
                              type="button"
                              className="timeline-edit-link"
                              aria-label={`Edit ${formatActivityTitle(activity)}`}
                              onClick={() =>
                                navigate(`/edit-activity?id=${activity._id}&from=timeline`)
                              }
                            >
                              Edit
                            </button>
                          </div>
                        </div>

                        {hasYield && (
                          <div className="timeline-yield-pill">
                            Yield: <strong>{activity.details.yieldQuantity} {activity.details.yieldUnit || "kg"}</strong>
                          </div>
                        )}

                        <div className="timeline-notes">
                          <span>NOTES</span>
                          <p>{activity.notes || "No notes recorded."}</p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>
            ))
          )}
        </div>

        {!loading && page < pagination.pages && (
          <div className="timeline-load-more-wrap">
            <button
              type="button"
              className="timeline-load-more"
              disabled={loadingMore}
              onClick={() => {
                setLoadingMore(true);
                setPage((prev) => prev + 1);
              }}
            >
              {loadingMore ? "Loading..." : "Load more activities"}
            </button>
          </div>
        )}

        <div className="timeline-bottom">
          <div>
            <span>KEEP YOUR RECORDS UPDATED</span>

            <h2>
              Every activity becomes
              <span>part of your farm story.</span>
            </h2>
          </div>

          <button onClick={() => navigate("/add-activity?from=timeline")}>
            + Record Activity
          </button>
        </div>
      </section>
    </div>
  );
}

export default Timeline;
