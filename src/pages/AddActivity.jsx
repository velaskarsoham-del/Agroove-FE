import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Feedback from "../components/Feedback";
import { createActivity, getErrorMessage, getFields } from "../services/api";

function AddActivity() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const preselectedField = params.get("field") || "";
  const returnPath = params.get("from") === "timeline" ? "/timeline" : "/activities";

  const [fields, setFields] = useState([]);
  const [fieldId, setFieldId] = useState(preselectedField);
  const [activityType, setActivityType] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");
  const [yieldQuantity, setYieldQuantity] = useState("");
  const [yieldUnit, setYieldUnit] = useState("kg");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getFields({ limit: 100 })
      .then((res) => {
        if (!active) return;
        const list = res.data?.data || [];
        setFields(list);
        if (preselectedField) {
          setFieldId(preselectedField);
        } else if (list.length > 0) {
          setFieldId((prev) => prev || list[0]._id);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(getErrorMessage(err, "Unable to load your fields."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [preselectedField]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!fieldId) {
      setError("Please select a field first.");
      return;
    }

    setSaving(true);
    try {
      const details = {};
      if (activityType === "harvest" && yieldQuantity !== "") {
        details.yieldQuantity = Number(yieldQuantity);
        details.yieldUnit = yieldUnit || "kg";
      }

      await createActivity(fieldId, {
        activityType,
        date,
        notes: notes.trim(),
        details,
      });

      navigate(returnPath);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to save activity."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="add-activity-page">
      {/* HEADER */}
      <section className="add-activity-header">
        <div>
          <div className="add-activity-label">FARM ACTIVITY</div>

          <h1>
            Record a new
            <span>activity.</span>
          </h1>

          <p>
            Add a farming activity to keep your
            seasonal records organized.
          </p>
        </div>

        <button
          className="back-activities-button"
          onClick={() => navigate(returnPath)}
        >
          ← Back
        </button>
      </section>

      {/* FORM CONTENT */}
      <section className="add-activity-content">
        <div className="activity-form-intro">
          <span>ACTIVITY DETAILS</span>
          <h2>Record farming activity</h2>
        </div>

        <Feedback loading={loading} error={error} />

        {!loading && fields.length === 0 ? (
          <div className="no-activities">
            <h3>No fields available</h3>
            <p>Add a field before recording a farming activity.</p>
            <button onClick={() => navigate("/add-field")}>+ Add Field</button>
          </div>
        ) : (
          <form className="add-activity-form" onSubmit={handleSubmit}>
            {/* FIELD */}
            <div className="activity-form-field">
              <label htmlFor="activityField">Field</label>

              <select
                id="activityField"
                value={fieldId}
                onChange={(e) => setFieldId(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select field
                </option>

                {fields.map((f) => (
                  <option key={f._id} value={f._id}>
                    {f.name} ({f.mainCrop})
                  </option>
                ))}
              </select>
            </div>

            {/* ACTIVITY TYPE */}
            <div className="activity-form-field">
              <label htmlFor="activityType">Activity Type</label>

              <select
                id="activityType"
                value={activityType}
                onChange={(e) => setActivityType(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select activity
                </option>

                <option value="sowing">Sowing</option>
                <option value="irrigation">Irrigation</option>
                <option value="pesticide">Pesticide</option>
                <option value="fertiliser">Fertiliser</option>
                <option value="harvest">Harvest</option>
              </select>
            </div>

            {/* DATE */}
            <div className="activity-form-field">
              <label htmlFor="activityDate">Date</label>

              <input
                id="activityDate"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            {activityType === "harvest" && (
              <>
                <div className="activity-form-field">
                  <label htmlFor="yieldQuantity">Harvest Yield</label>

                  <input
                    id="yieldQuantity"
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="e.g. 4500"
                    value={yieldQuantity}
                    onChange={(e) => setYieldQuantity(e.target.value)}
                  />
                </div>

                <div className="activity-form-field">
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
            <div className="activity-form-field full-field">
              <label htmlFor="activityNotes">Notes</label>

              <textarea
                id="activityNotes"
                placeholder="Add notes about this activity"
                rows="5"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              ></textarea>
            </div>

            {/* ACTIONS */}
            <div className="add-activity-actions">
              <button
                type="button"
                className="cancel-activity-button"
                onClick={() => navigate(returnPath)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="save-activity-button"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Activity →"}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

export default AddActivity;
