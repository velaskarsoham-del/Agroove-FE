import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Feedback from "../components/Feedback";
import { getErrorMessage, getFieldById, updateField } from "../services/api";

const SOIL_OPTIONS = [
  "Black Soil",
  "Alluvial Soil",
  "Red Soil",
  "Loamy",
  "Clay",
  "Sandy",
  "Sandy Soil",
  "Laterite Soil",
  "Loam",
  "Clay Loam",
  "Sandy Loam",
  "Silt",
  "Peaty",
  "Chalky",
  "Other",
];

function EditField() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get("id");

  const [name, setName] = useState("");
  const [area, setArea] = useState("");
  const [crop, setCrop] = useState("");
  const [soil, setSoil] = useState("Black Soil");
  const [originalName, setOriginalName] = useState("");
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(!id);

  useEffect(() => {
    if (!id) return;

    let active = true;
    getFieldById(id)
      .then((res) => {
        if (!active) return;
        const field = res.data?.data?.field;
        if (!field) {
          setNotFound(true);
          return;
        }
        setOriginalName(field.name);
        setName(field.name || "");
        setArea(field.area ?? "");
        setCrop(field.mainCrop || "");
        setSoil(field.soilType || "Black Soil");
      })
      .catch((err) => {
        if (!active) return;
        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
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
            <span>EDIT FIELD</span>
            <h2>Field not found</h2>
          </div>
          <button
            className="back-fields-button"
            onClick={() => navigate("/fields")}
          >
            ← My Fields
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
      const cleanCrop = crop.trim();
      const formattedCrop =
        cleanCrop.charAt(0).toUpperCase() + cleanCrop.slice(1).toLowerCase();

      await updateField(id, {
        name: name.trim(),
        area: Number(area),
        mainCrop: formattedCrop,
        soilType: soil,
      });

      navigate("/fields");
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update field."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="add-field-page">
      <section className="add-field-header">
        <div>
          <div className="add-field-label">EDIT FIELD</div>

          <h1>
            Update your
            <span>field.</span>
          </h1>

          <p>
            Update the basic details of your field
            whenever your farm records change.
          </p>
        </div>

        <button
          className="back-fields-button"
          onClick={() => navigate("/fields")}
        >
          ← My Fields
        </button>
      </section>

      <section className="add-field-content">
        <div className="form-intro">
          <span>FIELD DETAILS</span>
          <h2>Update {originalName || "field"}</h2>
        </div>

        <Feedback error={error} />

        <form className="add-field-form" onSubmit={handleSubmit}>
          {/* FIELD NAME */}
          <div className="form-field full-field">
            <label htmlFor="fieldName">Field Name</label>

            <input
              id="fieldName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* AREA */}
          <div className="form-field">
            <label htmlFor="area">Area</label>

            <div className="input-with-unit">
              <input
                id="area"
                type="number"
                step="0.01"
                min="0.01"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                required
              />

              <span>hectares</span>
            </div>
          </div>

          {/* CROP */}
          <div className="form-field">
            <label htmlFor="crop">Main Crop</label>

            <input
              id="crop"
              type="text"
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              required
            />
          </div>

          {/* SOIL */}
          <div className="form-field full-field">
            <label htmlFor="soil">Soil Type</label>

            <select
              id="soil"
              value={soil}
              onChange={(e) => setSoil(e.target.value)}
              required
            >
              {SOIL_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          {/* ACTIONS */}
          <div className="add-field-actions">
            <button
              type="button"
              className="cancel-field-button"
              onClick={() => navigate("/fields")}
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

export default EditField;
