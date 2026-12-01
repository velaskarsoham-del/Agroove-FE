import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Feedback from "../components/Feedback";
import { exportFieldsCSV, getErrorMessage, getFields } from "../services/api";
import { downloadCsvBlob } from "../utils/format";

function Fields() {
  const navigate = useNavigate();
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getFields({ limit: 100 })
      .then((res) => {
        if (!active) return;
        setFields(res.data?.data || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(getErrorMessage(err, "Unable to load fields."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const totalArea = fields.reduce((sum, f) => sum + Number(f.area || 0), 0);
  const cropCount = new Set(fields.map((f) => f.mainCrop).filter(Boolean)).size;

  const handleExportCSV = async () => {
    setExporting(true);
    setError("");
    try {
      const res = await exportFieldsCSV();
      downloadCsvBlob(res.data, "agrove_fields");
    } catch (err) {
      setError(getErrorMessage(err, "Unable to export fields CSV."));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="fields-page">
      {/* PAGE HEADER */}
      <section className="fields-header">
        <div>
          <div className="fields-label">MY FIELDS</div>

          <h1>
            Your fields,
            <span>all in one place.</span>
          </h1>

          <p>
            Keep your field details organized and easily accessible
            throughout the farming season.
          </p>
        </div>

        <div className="fields-header-actions">
          {fields.length > 0 && (
            <button
              type="button"
              className="fields-export-button"
              onClick={handleExportCSV}
              disabled={exporting}
              aria-label="Export fields as CSV"
            >
              {exporting ? "Exporting..." : "Export CSV"}
            </button>
          )}

          <button
            className="fields-add-button"
            onClick={() => navigate("/add-field")}
          >
            + Add New Field
          </button>
        </div>
      </section>

      {/* FIELD SUMMARY */}
      <section className="fields-summary">
        <div className="summary-item summary-green">
          <span>REGISTERED FIELDS</span>
          <strong>{fields.length}</strong>
        </div>

        <div className="summary-item summary-blue">
          <span>TOTAL AREA</span>
          <strong>
            {totalArea.toFixed(1)} <small>ha</small>
          </strong>
        </div>

        <div className="summary-item summary-orange">
          <span>CURRENT CROPS</span>
          <strong>{cropCount}</strong>
        </div>
      </section>

      {/* FIELD LIST */}
      <section className="fields-list-section">
        <div className="fields-list-heading">
          <div>
            <div className="fields-list-label">REGISTERED FIELDS</div>
            <h2>Farm Overview</h2>
          </div>

          <span className="field-count">
            {fields.length} {fields.length === 1 ? "field" : "fields"}
          </span>
        </div>

        <Feedback loading={loading} error={error} />

        <div className="fields-grid">
          {fields.map((field, index) => (
            <article className="field-large-card" key={field._id}>
              <div className="field-card-top">
                <div
                  className={`field-color-tag ${
                    index % 2 === 0 ? "tag-olive" : "tag-blue"
                  }`}
                ></div>

                <div className="field-card-title">
                  <span>FIELD {String(index + 1).padStart(2, "0")}</span>
                  <h3>{field.name}</h3>
                </div>

                <button
                  type="button"
                  className="field-menu-button"
                  aria-label={`Edit ${field.name}`}
                  onClick={() => navigate(`/edit-field?id=${field._id}`)}
                >
                  Edit
                </button>
              </div>

              <div className="field-card-crop">
                <strong>{field.mainCrop}</strong>
                <span>Main crop</span>
              </div>

              <div className="field-info-grid">
                <div>
                  <span>AREA</span>
                  <strong>{field.area} ha</strong>
                </div>

                <div>
                  <span>SOIL TYPE</span>
                  <strong>{field.soilType}</strong>
                </div>
              </div>

              <div className="field-card-footer">
                <button
                  type="button"
                  onClick={() => navigate(`/field-details?id=${field._id}`)}
                  className="field-details-button"
                  aria-label={`View field details for ${field.name}`}
                >
                  View Field Details
                  <span>→</span>
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* ADD FIELD */}
        <button
          className="empty-add-field"
          onClick={() => navigate("/add-field")}
        >
          <span>+</span>
          Add another field
        </button>
      </section>
    </div>
  );
}

export default Fields;
