import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Feedback from "../components/Feedback";
import { getErrorMessage, getTimeline } from "../services/api";
import {
  formatActivityTitle,
  getTimelineTypeClass,
  splitIsoDate,
} from "../utils/format";

function Timeline() {
  const navigate = useNavigate();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getTimeline()
      .then((res) => {
        if (!active) return;
        setActivities(res.data?.data || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(getErrorMessage(err, "Unable to load activity timeline."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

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
            View your farming activities in chronological order
            throughout the season.
          </p>
        </div>

        <button
          className="timeline-add-button"
          onClick={() => navigate("/add-activity")}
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

        <Feedback loading={loading} error={error} />

        <div className="timeline-list">
          {!loading && activities.length === 0 ? (
            <p className="advisory-empty">
              No activities recorded yet. Add an activity to start your farm timeline.
            </p>
          ) : (
            activities.map((activity) => {
              const { day, month, year } = splitIsoDate(activity.date);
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

                  <div className="timeline-line-area">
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

                      <span className="timeline-field">
                        {activity.fieldId?.name || "Field"}
                      </span>
                    </div>

                    <div className="timeline-notes">
                      <span>NOTES</span>

                      <p>{activity.notes || "No notes recorded."}</p>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        <div className="timeline-bottom">
          <div>
            <span>KEEP YOUR RECORDS UPDATED</span>

            <h2>
              Every activity becomes
              <span>part of your farm story.</span>
            </h2>
          </div>

          <button onClick={() => navigate("/add-activity")}>
            + Record Activity
          </button>
        </div>
      </section>
    </div>
  );
}

export default Timeline;
