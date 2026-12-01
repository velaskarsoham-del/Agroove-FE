import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import Feedback from "../components/Feedback";
import {
  deleteField,
  getErrorMessage,
  getFieldActivities,
  getFieldById,
} from "../services/api";
import { splitIsoDate } from "../utils/format";

function FieldDetails() {
  const navigate = useNavigate();
  const { id: routeId } = useParams();
  const [params] = useSearchParams();
  const id = routeId || params.get("id");

  const [field, setField] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    let active = true;
    Promise.all([getFieldById(id), getFieldActivities(id)])
      .then(([fieldRes, actRes]) => {
        if (!active) return;
        setField(fieldRes.data?.data?.field || null);
        setActivities(actRes.data?.data || []);
      })
      .catch((err) => {
        if (!active) return;
        if (err.response?.status !== 404) {
          setError(getErrorMessage(err, "Unable to load field details."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this field?"
    );

    if (!confirmDelete) return;

    try {
      await deleteField(field._id);
      navigate("/fields");
    } catch (err) {
      setError(getErrorMessage(err, "Unable to delete field."));
    }
  };

  if (loading) {
    return (
      <div className="field-details-page">
        <Feedback loading={true} />
      </div>
    );
  }

  if (!field) {
    return (
      <div className="field-details-page">
        <div className="field-details-top">
          <button
            onClick={() => navigate("/fields")}
            className="back-to-fields"
          >
            ← My Fields
          </button>
        </div>
        <div className="field-details-header-simple">
          <h1>Field not found</h1>
          <Feedback error={error} />
        </div>
      </div>
    );
  }

  return (
    <div className="field-details-page">
      <div className="field-details-top">
        <button
          type="button"
          onClick={() => navigate("/fields")}
          className="back-to-fields"
          aria-label="Back to My Fields"
        >
          ← My Fields
        </button>

        <button
          type="button"
          onClick={() => navigate(`/edit-field?id=${field._id}`)}
          className="field-edit-top-button"
          aria-label={`Edit ${field.name}`}
        >
          Edit Field
        </button>
      </div>

      <div className="field-details-header-simple">
        <div>
          <div className="field-details-label">FIELD DETAILS</div>

          <h1>{field.name}</h1>

          <p>
            View the details and recent activities recorded
            for this field.
          </p>
        </div>
      </div>

      <Feedback error={error} />

      <div className="field-details-main">
        <div className="field-details-title">
          <div>
            <span>FIELD INFORMATION</span>
            <h2>{field.name}</h2>
          </div>

          <div className="field-status">
            {(field.status || "active").toUpperCase()} FIELD
          </div>
        </div>

        <div className="field-details-information">
          <div className="detail-box">
            <span>AREA</span>
            <strong>{field.area} hectares</strong>
          </div>

          <div className="detail-box">
            <span>MAIN CROP</span>
            <strong>{field.mainCrop}</strong>
          </div>

          <div className="detail-box">
            <span>SOIL TYPE</span>
            <strong>{field.soilType}</strong>
          </div>
        </div>

        <div className="field-activities-section">
          <div className="field-activities-heading">
            <div>
              <span>FIELD ACTIVITIES</span>
              <h2>Recent records</h2>
            </div>

            <button
              className="field-add-activity"
              onClick={() => navigate(`/add-activity?field=${field._id}`)}
            >
              + Add Activity
            </button>
          </div>

          <div className="field-activity-list">
            {activities.length === 0 ? (
              <p className="advisory-empty">
                No activities recorded for this field yet.
              </p>
            ) : (
              activities.map((a) => {
                const { day, monthYear } = splitIsoDate(a.date);

                return (
                  <div className="field-activity-row" key={a._id}>
                    <div className="activity-date-block">
                      <strong>{day}</strong>
                      <span>{monthYear}</span>
                    </div>

                    <div className="activity-row-content">
                      <div>
                        <span>{a.activityType.toUpperCase()}</span>
                        <h3>{a.notes || a.activityType}</h3>
                      </div>

                      <p>{field.name}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="field-details-actions">
          <button
            type="button"
            className="field-edit-button"
            aria-label={`Edit ${field.name}`}
            onClick={() => navigate(`/edit-field?id=${field._id}`)}
          >
            Edit Field
          </button>

          <button
            type="button"
            className="field-delete-button"
            aria-label={`Delete ${field.name}`}
            onClick={handleDelete}
          >
            Delete Field
          </button>
        </div>
      </div>
    </div>
  );
}

export default FieldDetails;
