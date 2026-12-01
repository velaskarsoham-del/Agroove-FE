import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Feedback from "../components/Feedback";
import {
  createField,
  ensureDefaultFarmId,
  getErrorMessage,
} from "../services/api";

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

function AddField() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [area, setArea] = useState("");
  const [crop, setCrop] = useState("");
  const [soil, setSoil] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const farmId = await ensureDefaultFarmId();
      const cleanCrop = crop.trim();
      const formattedCrop =
        cleanCrop.charAt(0).toUpperCase() + cleanCrop.slice(1).toLowerCase();

      await createField({
        name: name.trim(),
        farm: farmId,
        area: Number(area),
        mainCrop: formattedCrop,
        soilType: soil,
      });

      navigate("/fields");
    } catch (err) {
      setError(getErrorMessage(err, "Unable to save field. Please verify your inputs."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-field-page">
      {/* HEADER */}
      <section className="add-field-header">
        <div>
          <div className="add-field-label">FIELD REGISTRATION</div>

          <h1>
            Add a new
            <span>field.</span>
          </h1>

          <p>
            Enter the basic details of your field to keep
            your farm records organized.
          </p>
        </div>

        <button
          className="back-fields-button"
          onClick={() => navigate("/fields")}
        >
          ← My Fields
        </button>
      </section>

      {/* FORM AREA */}
      <section className="add-field-content">
        <div className="form-intro">
          <span>FIELD DETAILS</span>
          <h2>Tell us about this field</h2>
        </div>

        <Feedback error={error} />

        <form className="add-field-form" onSubmit={handleSubmit}>
          {/* FIELD NAME */}
          <div className="form-field full-field">
            <label htmlFor="fieldName">Field Name</label>

            <input
              id="fieldName"
              type="text"
              placeholder="e.g. Main Field"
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
                placeholder="e.g. 2.5"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                required
              />

              <span>hectares</span>
            </div>
          </div>

          {/* MAIN CROP */}
          <div className="form-field">
            <label htmlFor="crop">Main Crop</label>

            <input
              id="crop"
              type="text"
              placeholder="e.g. Wheat"
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              required
            />
          </div>

          {/* SOIL TYPE */}
          <div className="form-field full-field">
            <label htmlFor="soil">Soil Type</label>

            <select
              id="soil"
              required
              value={soil}
              onChange={(e) => setSoil(e.target.value)}
            >
              <option value="" disabled>
                Select soil type
              </option>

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
              disabled={loading}
            >
              {loading ? "Saving..." : "Save Field →"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default AddField;
