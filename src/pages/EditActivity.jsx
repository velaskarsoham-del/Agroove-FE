import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Feedback from "../components/Feedback";
import {
  deleteActivity,
  getActivityById,
  getErrorMessage,
  getFields,
  updateActivity,
} from "../services/api";
import { splitIsoDate } from "../utils/format";

function EditActivity() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get("id");
  const returnPath = params.get("from") === "timeline" ? "/timeline" : "/activities";

  const [fields, setFields] = useState([]);
  const [fieldId, setFieldId] = useState("");
  const [activityType, setActivityType] = useState("sowing");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [yieldQuantity, setYieldQuantity] = useState("");
  const [yieldUnit, setYieldUnit] = useState("kg");
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(!id);

  useEffect(() => {
    if (!id) return;

    let active = true;
    Promise.all([getActivityById(id), getFields({ limit: 100 })])
      .then(([actRes, fieldsRes]) => {
        if (!active) return;
        const act = actRes.data?.data;
        if (!act) {
          setNotFound(true);
          return;
        }
        setFields(fieldsRes.data?.data || []);
        setFieldId(act.fieldId?._id || act.fieldId || "");
        setActivityType(act.activityType || "sowing");
        setDate(splitIsoDate(act.date).inputDate || "");
        setNotes(act.notes || "");
        setYieldQuantity(
          act.details?.yieldQuantity !== undefined
            ? String(act.details.yieldQuantity)
            : ""
        );
        setYieldUnit(act.details?.yieldUnit || "kg");
      })
      .catch((err) => {
        if (!active) return;
        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setError(getErrorMessage(err, "Unable to load activity."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="add-field-page">
        <section className="add-field-content">
          <Feedback loading={true} />
        </section>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="add-field-page">
        <section className="add-field-content">
          <div className="form-intro">
            <span>EDIT ACTIVITY</span>
            <h2>Activity not found</h2>
          </div>
          <button
            className="back-fields-button"
            onClick={() => navigate("/activities")}
          >
            ← Activities
          </button>
        </section>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const payload = {
        fieldId,
        activityType,
        date,
        notes: notes.trim(),
      };
      if (activityType === "harvest" && yieldQuantity !== "") {
        payload.details = {
          yieldQuantity: Number(yieldQuantity),
          yieldUnit: yieldUnit || "kg",
        };
      }

      await updateActivity(id, payload);
      navigate(returnPath);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update activity."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this activity?")) return;
    setError("");
    setSaving(true);
    try {
      await deleteActivity(id);
      navigate(returnPath);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to delete activity."));
      setSaving(false);
    }
  };

  return (
    <div className="add-field-page">
      <section className="add-field-header">
        <div>
          <div className="add-field-label">EDIT ACTIVITY</div>

          <h1>
            Update your
            <span>activity.</span>
          </h1>

          <p>
            Update the details of a recorded farming
            activity whenever needed.
          </p>
        </div>

        <button
          className="back-fields-button"
          onClick={() => navigate(returnPath)}
        >
          ← Back
        </button>
      </section>

      <section className="add-field-content">
        <div className="form-intro">
          <span>ACTIVITY DETAILS</span>
          <h2>Update farming record</h2>
        </div>

        <Feedback error={error} />

        <form className="add-field-form" onSubmit={handleSubmit}>
          {/* FIELD */}
          <div className="form-field full-field">
            <label htmlFor="field">Field</label>

            <select
              id="field"
              value={fieldId}
              onChange={(e) => setFieldId(e.target.value)}
              required
            >
              {fields.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.name} ({f.mainCrop})
                </option>
              ))}
            </select>
          </div>

          {/* ACTIVITY TYPE */}
          <div className="form-field">
            <label htmlFor="activityType">Activity Type</label>

            <select
              id="activityType"
              value={activityType}
              onChange={(e) => setActivityType(e.target.value)}
              required
            >
              <option value="sowing">Sowing</option>
              <option value="irrigation">Irrigation</option>
              <option value="pesticide">Pesticide</option>
              <option value="fertiliser">Fertiliser</option>
              <option value="harvest">Harvest</option>
            </select>
          </div>

          {/* DATE */}
          <div className="form-field">
            <label htmlFor="date">Date</label>

            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          {activityType === "harvest" && (
            <>
              <div className="form-field">
                <label htmlFor="yieldQuantity">Harvest Yield</label>

                <input
                  id="yieldQuantity"
                  type="number"
                  min="0"
                  step="0.1"
                  value={yieldQuantity}
                  onChange={(e) => setYieldQuantity(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="yieldUnit">Yield Unit</label>

                <select
                  id="yieldUnit"
                  value={yieldUnit}
                  onChange={(e) => setYieldUnit(e.target.value)}
                >
                  <option value="kg">Kilograms (kg)</option>
                  <option value="tonnes">Tonnes (t)</option>
                  <option value="quintals">Quintals (q)</option>
                  <option value="bags">Bags (50 kg)</option>
                </select>
              </div>
            </>
          )}

          {/* NOTES */}
          <div className="form-field full-field">
            <label htmlFor="notes">Notes</label>

            <textarea
              id="notes"
              rows="5"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about this activity"
            ></textarea>
          </div>

          {/* ACTIONS */}
          <div className="add-field-actions">
            <button
              type="button"
              className="activity-delete-button"
              onClick={handleDelete}
              disabled={saving}
            >
              Delete
            </button>

            <button
              type="button"
              className="cancel-field-button"
              onClick={() => navigate(returnPath)}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="save-field-button"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes →"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default EditActivity;
