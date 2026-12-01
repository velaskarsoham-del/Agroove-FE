import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Feedback from "../components/Feedback";
import {
  deleteActivity,
  exportActivitiesCSV,
  getActivities,
  getErrorMessage,
} from "../services/api";
import {
  downloadCsvBlob,
  formatActivityTitle,
  getActivityTypeClass,
  splitIsoDate,
} from "../utils/format";

function Activities() {
  const navigate = useNavigate();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getActivities({ limit: 100 })
      .then((res) => {
        if (!active) return;
        setActivities(res.data?.data || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(getErrorMessage(err, "Unable to load activities."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this activity?"
    );

    if (!confirmDelete) return;

    try {
      await deleteActivity(id);
      setActivities((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      setError(getErrorMessage(err, "Unable to delete activity."));
    }
  };

  const handleExportCSV = async () => {
    setExporting(true);
    setError("");
    try {
      const res = await exportActivitiesCSV();
      downloadCsvBlob(res.data, "agrove_activities");
    } catch (err) {
      setError(getErrorMessage(err, "Unable to export activities CSV."));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="activities-page">
      <section className="activities-header">
        <div>
          <div className="activities-label">FARM ACTIVITIES</div>

          <h1>
            Your activities,
            <span>kept organized.</span>
          </h1>

          <p>
            Record and manage the farming activities
            carried out across your fields.
          </p>
        </div>

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          {activities.length > 0 && (
            <button
              type="button"
              className="activity-edit-button"
              onClick={handleExportCSV}
              disabled={exporting}
              aria-label="Export activities as CSV"
            >
              {exporting ? "Exporting..." : "Export CSV"}
            </button>
          )}

          <button
            className="activities-add-button"
            onClick={() => navigate("/add-activity")}
          >
            + Add Activity
          </button>
        </div>
      </section>

      <section className="activities-main">
        <div className="activities-main-heading">
          <div>
            <span>ACTIVITY RECORDS</span>
            <h2>Recent activities</h2>
          </div>

          <div className="activities-count">
            {activities.length}{" "}
            {activities.length === 1 ? "record" : "records"}
          </div>
        </div>

        <Feedback loading={loading} error={error} />

        <div className="activities-list">
          {!loading && activities.length === 0 ? (
            <div className="no-activities">
              <h3>No activities recorded</h3>
              <p>
                Add a farming activity to start your seasonal records.
              </p>

              <button onClick={() => navigate("/add-activity")}>
                + Add Activity
              </button>
            </div>
          ) : (
            activities.map((activity) => {
              const { day, monthYear, fullDate } = splitIsoDate(activity.date);
              return (
                <article className="activity-record" key={activity._id}>
                  <div className="activity-date-block">
                    <strong>{day}</strong>
                    <span>{monthYear}</span>
                  </div>

                  <div className="activity-record-content">
                    <div className="activity-record-heading">
                      <div>
                        <span
                          className={`activity-type ${getActivityTypeClass(
                            activity.activityType
                          )}`}
                        >
                          {activity.activityType.toUpperCase()}
                        </span>

                        <h3>{formatActivityTitle(activity)}</h3>
                      </div>

                      <div className="activity-record-actions">
                        <button
                          type="button"
                          className="activity-edit-button"
                          aria-label={`Edit ${formatActivityTitle(activity)}`}
                          onClick={() =>
                            navigate(`/edit-activity?id=${activity._id}`)
                          }
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="activity-delete-button"
                          aria-label={`Delete ${formatActivityTitle(activity)}`}
                          onClick={() => handleDelete(activity._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <div className="activity-record-details">
                      <div>
                        <span>FIELD</span>
                        <strong>{activity.fieldId?.name || "Field"}</strong>
                      </div>

                      <div>
                        <span>DATE</span>
                        <strong>{fullDate}</strong>
                      </div>

                      {activity.activityType === "harvest" &&
                        activity.details?.yieldQuantity > 0 && (
                          <div>
                            <span>YIELD</span>
                            <strong>
                              {activity.details.yieldQuantity}{" "}
                              {activity.details.yieldUnit || "kg"}
                            </strong>
                          </div>
                        )}
                    </div>

                    <div className="activity-notes">
                      <span>NOTES</span>

                      <p>{activity.notes || "No notes recorded."}</p>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {activities.length > 0 && (
          <div className="activities-bottom">
            <p>
              Keep recording your farming activities to maintain
              an organized seasonal record.
            </p>

            <button
              className="activities-bottom-button"
              onClick={() => navigate("/add-activity")}
            >
              + Record New Activity
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export default Activities;
