import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import CropAreaDonut from "../components/CropAreaDonut";
import Feedback from "../components/Feedback";
import YieldSummary from "../components/YieldSummary";
import { getErrorMessage, getFields, getTimeline } from "../services/api";
import {
  formatActivityTitle,
  getDashboardPillClass,
  splitIsoDate,
} from "../utils/format";

function Dashboard() {
  const navigate = useNavigate();
  const [fields, setFields] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([getFields({ limit: 100 }), getTimeline()])
      .then(([fieldsRes, timelineRes]) => {
        if (!active) return;
        setFields(fieldsRes.data?.data || []);
        setActivities(timelineRes.data?.data || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(getErrorMessage(err, "Unable to load dashboard data."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const totalHectares = useMemo(
    () => fields.reduce((sum, f) => sum + Number(f.area || 0), 0),
    [fields]
  );

  const harvests = useMemo(() => {
    const totals = {};
    activities.forEach((act) => {
      if (act.activityType === "harvest" && act.details?.yieldQuantity > 0) {
        const fid = act.fieldId?._id || act.fieldId;
        if (fid) {
          totals[fid] = (totals[fid] || 0) + Number(act.details.yieldQuantity);
        }
      }
    });
    return Object.entries(totals).map(([fieldId, yieldKg]) => ({
      fieldId,
      yieldKg,
    }));
  }, [activities]);

  const previewFields = fields.slice(0, 4);
  const recentActivities = activities.slice(0, 5);

  return (
    <div className="new-dashboard">
      {/* ================= HERO ================= */}
      <section className="dashboard-hero">
        <div className="hero-heading">
          <div className="dashboard-label">DASHBOARD</div>

          <h1>
            Your farm,
            <span>better organized.</span>
          </h1>

          <p>
            Manage your fields and keep track of your farming
            activities in one organized space.
          </p>
        </div>

        <button
          className="hero-add-button"
          onClick={() => navigate("/add-field")}
        >
          + Add Field
        </button>
      </section>

      <Feedback loading={loading} error={error} />

      {/* ================= MAIN GRID ================= */}
      <section className="dashboard-main-grid">
        {/* -------- MY FIELDS -------- */}
        <div className="dashboard-card fields-card">
          <div className="dashboard-card-heading">
            <div>
              <div className="card-label">MY FIELDS</div>
              <h2>Field Overview</h2>
            </div>

            <button
              className="card-link"
              onClick={() => navigate("/fields")}
            >
              View all →
            </button>
          </div>

          <div className="field-items">
            {!loading && previewFields.length === 0 ? (
              <p className="yield-empty">
                No fields registered yet. Add your first field to get started.
              </p>
            ) : (
              previewFields.map((field, index) => (
                <div className="field-item" key={field._id}>
                  <div
                    className={`field-accent ${
                      index % 2 === 0 ? "accent-olive" : "accent-blue"
                    }`}
                  ></div>

                  <div className="field-information">
                    <h3>{field.name}</h3>

                    <p>
                      {field.mainCrop}
                      <span>•</span>
                      {field.soilType}
                    </p>

                    <div className="field-details">
                      <span>
                        <b>AREA</b>
                        {field.area} hectares
                      </span>

                      <span>
                        <b>CROP</b>
                        {field.mainCrop}
                      </span>

                      <span>
                        <b>SOIL</b>
                        {field.soilType}
                      </span>
                    </div>
                  </div>

                  <div className="field-size">
                    <strong>{field.area}</strong>
                    <span>hectares</span>
                  </div>

                  <button
                    className="field-arrow"
                    onClick={() => navigate(`/field-details?id=${field._id}`)}
                  >
                    →
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* -------- CROP AREA -------- */}
        <div className="dashboard-card crop-card">
          <div className="dashboard-card-heading">
            <div>
              <div className="card-label">CROP AREA</div>
              <h2>Area by Crop</h2>
            </div>
          </div>

          <CropAreaDonut fields={fields} />
        </div>
      </section>

      {/* ================= ACTIVITIES ================= */}
      <section className="dashboard-card activities-card">
        <div className="activities-top">
          <div>
            <div className="card-label">RECENT ACTIVITY</div>
            <h2>Farming Records</h2>
          </div>

          <button
            className="card-link"
            onClick={() => navigate("/activities")}
          >
            View all →
          </button>
        </div>

        <div className="activity-table">
          <div className="activity-heading-row">
            <span>DATE</span>
            <span>ACTIVITY</span>
            <span>FIELD</span>
            <span>TYPE</span>
          </div>

          {!loading && recentActivities.length === 0 ? (
            <p className="yield-empty">
              No activities recorded yet. Record your first farming activity below.
            </p>
          ) : (
            recentActivities.map((act) => {
              const { day, monthYear } = splitIsoDate(act.date);
              return (
                <div className="activity-row" key={act._id}>
                  <div className="activity-date">
                    <strong>{day}</strong>
                    <span>{monthYear}</span>
                  </div>

                  <div className="activity-name">
                    {formatActivityTitle(act)}
                  </div>

                  <div className="activity-field-name">
                    {act.fieldId?.name || "Field"}
                  </div>

                  <div>
                    <span
                      className={`activity-pill ${getDashboardPillClass(
                        act.activityType
                      )}`}
                    >
                      {act.activityType.toUpperCase()}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <button
          className="record-activity-button"
          onClick={() => navigate("/add-activity")}
        >
          + Record Activity
        </button>
      </section>

      {/* ================= YIELD SUMMARY ================= */}
      <YieldSummary fields={fields} harvests={harvests} />

      {/* ================= BOTTOM ================= */}
      <section className="dashboard-bottom">
        <div className="bottom-message">
          <div className="card-label">YOUR FARM SPACE</div>

          <h2>
            Keep your farm
            <span>clear and organized.</span>
          </h2>

          <p>
            Your fields and activities stay together in one place,
            making everyday farm records easier to manage.
          </p>
        </div>

        <div className="bottom-summary">
          <div>
            <strong>{fields.length}</strong>
            <span>Fields</span>
          </div>

          <div>
            <strong>{totalHectares.toFixed(1)}</strong>
            <span>Hectares</span>
          </div>

          <div>
            <strong>{activities.length}</strong>
            <span>Activities</span>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
