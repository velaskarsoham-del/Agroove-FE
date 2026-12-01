import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Feedback from "../components/Feedback";
import {
  createAdvisory,
  getAdminAdvisoryById,
  getAdvisoryOptions,
  getErrorMessage,
  updateAdvisory,
} from "../services/api";
import { getUserRole } from "../services/auth";

const DEFAULT_SOIL_TYPES = [
  "Clay", "Sandy", "Loamy", "Silt", "Peaty", "Chalky",
  "Loam", "Clay Loam", "Sandy Loam", "Black Soil", "Red Soil",
  "Alluvial", "Alluvial Soil", "Laterite Soil", "Sandy Soil", "Other",
];

const CATEGORY_LABELS = {
  crop_care: "CROP CARE",
  pest_indicator: "PEST INDICATOR",
  fertiliser_tips: "FERTILISER TIPS",
  general: "GENERAL",
};

function AdminAdvisoryForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const role = getUserRole() || "advisor";
  const isAdmin = role === "admin";

  const [soilOptions, setSoilOptions] = useState(DEFAULT_SOIL_TYPES);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("crop_care");
  const [severityLevel, setSeverityLevel] = useState("advisory");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [cropTypes, setCropTypes] = useState([]);
  const [cropInput, setCropInput] = useState("");
  const [soilTypes, setSoilTypes] = useState([]);
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [images, setImages] = useState([]);
  const [brokenPreviewIdx, setBrokenPreviewIdx] = useState({});

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getAdvisoryOptions()
      .then((res) => {
        if (!active) return;
        const soils = res.data?.data?.soilTypes;
        if (Array.isArray(soils) && soils.length > 0) {
          setSoilOptions(soils);
        }
      })
      .catch(() => {
        // Fallback to DEFAULT_SOIL_TYPES
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    let active = true;

    getAdminAdvisoryById(id)
      .then((res) => {
        if (!active) return;
        const adv = res.data?.data;
        if (!adv) {
          setError("Advisory not found.");
          return;
        }
        setTitle(adv.title || "");
        setCategory(adv.category || "crop_care");
        setSeverityLevel(adv.severityLevel || "advisory");
        setSummary(adv.summary || "");
        setContent(adv.content || "");
        setCropTypes(adv.cropTypes || []);
        setSoilTypes((adv.soilTypes || []).map((s) => String(s).toLowerCase()));
        setTags(adv.tags || []);
        setIsPublished(Boolean(adv.isPublished));
        setImages(
          Array.isArray(adv.images)
            ? adv.images.map((img) => ({
                url: img.url || "",
                caption: img.caption || "",
                altText: img.altText || "",
              }))
            : []
        );
      })
      .catch((err) => {
        if (!active) return;
        setError(getErrorMessage(err, "Unable to load advisory."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const addChip = (raw, list, setter, clearInput) => {
    const normalized = raw.trim().toLowerCase();
    if (!normalized) return;
    if (!list.includes(normalized)) {
      setter([...list, normalized]);
    }
    clearInput("");
  };

  const toggleSoil = (soil) => {
    const key = soil.toLowerCase();
    setSoilTypes((prev) =>
      prev.includes(key) ? prev.filter((s) => s !== key) : [...prev, key]
    );
  };

  const addImageRow = () => {
    if (images.length >= 4) return;
    setImages([...images, { url: "", caption: "", altText: "" }]);
  };

  const updateImageField = (index, field, value) => {
    setImages((prev) =>
      prev.map((img, i) => (i === index ? { ...img, [field]: value } : img))
    );
    if (field === "url") {
      setBrokenPreviewIdx((prev) => ({ ...prev, [index]: false }));
    }
  };

  const removeImageRow = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const validateClient = () => {
    if (!title.trim() || title.trim().length > 200) {
      return "Title is required and must be 200 characters or fewer.";
    }
    if (!summary.trim() || summary.trim().length > 350) {
      return "Summary is required and must be 350 characters or fewer.";
    }
    if (!content.trim()) {
      return "Full advisory content is required.";
    }
    if (images.length > 4) {
      return "You can attach at most 4 images.";
    }
    for (let i = 0; i < images.length; i++) {
      const url = images[i].url.trim();
      if (!url) {
        return `Image #${i + 1} URL cannot be empty.`;
      }
      if (!url.startsWith("https://")) {
        return `Image #${i + 1} URL must start with https://`;
      }
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clientErr = validateClient();
    if (clientErr) {
      setError(clientErr);
      return;
    }

    setError("");
    setSaving(true);

    const payload = {
      title: title.trim(),
      category,
      severityLevel,
      summary: summary.trim(),
      content: content.trim(),
      cropTypes,
      soilTypes,
      tags,
      images: images.map((img) => ({
        url: img.url.trim(),
        caption: img.caption.trim(),
        altText: img.altText.trim() || title.trim(),
      })),
    };

    if (isAdmin) {
      payload.isPublished = isPublished;
    }

    try {
      const res = isEdit
        ? await updateAdvisory(id, payload)
        : await createAdvisory(payload);

      const notice =
        res.data?.message ||
        (isEdit ? "Advisory updated successfully." : "Advisory saved.");
      navigate("/admin/advisories", { state: { notice } });
    } catch (err) {
      setError(getErrorMessage(err, "Unable to save advisory."));
    } finally {
      setSaving(false);
    }
  };

  const previewImg = images[0]?.url?.trim();

  return (
    <div className="admin-page">
      <section className="admin-header">
        <div>
          <div className="advisory-label">ADVISORY EDITOR</div>
          <h1>
            {isEdit ? "Edit Advisory" : "New Advisory"}
            <span>{isAdmin ? "Administration" : "Draft Authoring"}</span>
          </h1>
          <p>
            Configure crops, soil targets, severity, and guidance copy with live farmer card preview.
          </p>
        </div>

        <button
          type="button"
          className="back-fields-button"
          onClick={() => navigate("/admin/advisories")}
        >
          ← Back to List
        </button>
      </section>

      <Feedback loading={loading} error={error} />

      {!loading && (
        <div className="advisory-editor-layout">
          <form className="admin-panel advisory-editor-form" onSubmit={handleSubmit}>
            <div className="form-field full-field">
              <label htmlFor="adv-title">Title (max 200 chars)</label>
              <input
                id="adv-title"
                type="text"
                maxLength={200}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Precision Nitrogen Scheduling in Loamy Soil"
                required
              />
            </div>

            <div className="advisory-editor-row">
              <div className="form-field">
                <label htmlFor="adv-category">Category</label>
                <select
                  id="adv-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="crop_care">Crop Care</option>
                  <option value="pest_indicator">Pest Indicator</option>
                  <option value="fertiliser_tips">Fertiliser Tips</option>
                  <option value="general">General</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="adv-severity">Severity Level</label>
                <select
                  id="adv-severity"
                  value={severityLevel}
                  onChange={(e) => setSeverityLevel(e.target.value)}
                >
                  <option value="info">Info</option>
                  <option value="advisory">Advisory</option>
                  <option value="warning">Warning</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>

            <div className="form-field full-field">
              <div className="label-counter-row">
                <label htmlFor="adv-summary">Summary</label>
                <span className={summary.length > 350 ? "counter-over" : "counter-ok"}>
                  {summary.length} / 350
                </span>
              </div>
              <textarea
                id="adv-summary"
                rows={3}
                maxLength={350}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Concise card preview summary..."
                required
              />
            </div>

            <div className="form-field full-field">
              <label htmlFor="adv-content">Full Content</label>
              <textarea
                id="adv-content"
                rows={6}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Detailed actionable agronomy guidance..."
                required
              />
            </div>

            {/* CROP TYPES CHIP INPUT */}
            <div className="form-field full-field">
              <label htmlFor="adv-crop-input">Target Crops (press Enter to add)</label>
              <div className="chip-input-row">
                <input
                  id="adv-crop-input"
                  type="text"
                  value={cropInput}
                  onChange={(e) => setCropInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addChip(cropInput, cropTypes, setCropTypes, setCropInput);
                    }
                  }}
                  placeholder="e.g. wheat, rice"
                />
                <button
                  type="button"
                  className="activity-edit-button"
                  onClick={() => addChip(cropInput, cropTypes, setCropTypes, setCropInput)}
                >
                  Add Crop
                </button>
              </div>

              {cropTypes.length > 0 && (
                <div className="chip-list">
                  {cropTypes.map((crop) => (
                    <span className="chip-pill" key={crop}>
                      {crop}
                      <button
                        type="button"
                        onClick={() => setCropTypes(cropTypes.filter((c) => c !== crop))}
                        aria-label={`Remove crop ${crop}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* SOIL TYPES MULTI-SELECT */}
            <div className="form-field full-field">
              <span className="field-group-label">Target Soil Types</span>
              <div className="soil-checkbox-grid" role="group" aria-label="Target soil types">
                {soilOptions.map((soil) => {
                  const key = soil.toLowerCase();
                  const checked = soilTypes.includes(key);
                  return (
                    <label key={soil} className={`soil-option-pill${checked ? " checked" : ""}`}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSoil(soil)}
                      />
                      <span>{soil}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* TAGS CHIP INPUT */}
            <div className="form-field full-field">
              <label htmlFor="adv-tag-input">Tags (press Enter to add)</label>
              <div className="chip-input-row">
                <input
                  id="adv-tag-input"
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addChip(tagInput, tags, setTags, setTagInput);
                    }
                  }}
                  placeholder="e.g. irrigation, nitrogen"
                />
                <button
                  type="button"
                  className="activity-edit-button"
                  onClick={() => addChip(tagInput, tags, setTags, setTagInput)}
                >
                  Add Tag
                </button>
              </div>

              {tags.length > 0 && (
                <div className="chip-list">
                  {tags.map((tag) => (
                    <span className="chip-pill" key={tag}>
                      #{tag}
                      <button
                        type="button"
                        onClick={() => setTags(tags.filter((t) => t !== tag))}
                        aria-label={`Remove tag ${tag}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* IMAGES (MAX 4 HTTPS) */}
            <div className="form-field full-field">
              <div className="label-counter-row">
                <span className="field-group-label">Images (https:// only, max 4)</span>
                {images.length < 4 && (
                  <button
                    type="button"
                    className="activity-edit-button"
                    onClick={addImageRow}
                  >
                    + Add Image
                  </button>
                )}
              </div>

              {images.map((img, idx) => (
                <div className="advisory-image-row" key={idx}>
                  <div className="advisory-image-fields">
                    <input
                      type="url"
                      aria-label={`Image ${idx + 1} HTTPS URL`}
                      placeholder="https://images.unsplash.com/..."
                      value={img.url}
                      onChange={(e) => updateImageField(idx, "url", e.target.value)}
                    />
                    <input
                      type="text"
                      aria-label={`Image ${idx + 1} caption`}
                      placeholder="Caption (optional)"
                      value={img.caption}
                      onChange={(e) => updateImageField(idx, "caption", e.target.value)}
                    />
                    <input
                      type="text"
                      aria-label={`Image ${idx + 1} alt text`}
                      placeholder="Alt text (optional)"
                      value={img.altText}
                      onChange={(e) => updateImageField(idx, "altText", e.target.value)}
                    />
                  </div>

                  <div className="advisory-image-preview-col">
                    {img.url && !brokenPreviewIdx[idx] ? (
                      <img
                        src={img.url}
                        alt={img.altText || "Preview"}
                        className="advisory-thumb-preview"
                        onError={() =>
                          setBrokenPreviewIdx((prev) => ({ ...prev, [idx]: true }))
                        }
                      />
                    ) : (
                      <div className="advisory-thumb-fallback">No preview</div>
                    )}
                    <button
                      type="button"
                      className="activity-delete-button"
                      onClick={() => removeImageRow(idx)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* PUBLISH CONTROL */}
            <div className="form-field full-field">
              {isAdmin ? (
                <label className="publish-checkbox-label">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                  />
                  <span>Publish advisory (visible to farmers in Advisory Hub)</span>
                </label>
              ) : (
                <p className="advisor-draft-note" role="note">
                  Drafts are reviewed and published by an admin.
                </p>
              )}
            </div>

            <div className="add-field-actions">
              <button
                type="button"
                className="cancel-field-button"
                onClick={() => navigate("/admin/advisories")}
              >
                Cancel
              </button>
              <button type="submit" className="save-field-button" disabled={saving}>
                {saving
                  ? "Saving..."
                  : isEdit
                    ? "Save Changes →"
                    : isAdmin
                      ? "Create Advisory →"
                      : "Save Draft →"}
              </button>
            </div>
          </form>

          {/* LIVE PREVIEW CARD */}
          <aside className="advisory-preview-pane" aria-label="Farmer hub card preview">
            <div className="advisory-preview-label">FARMER HUB PREVIEW</div>
            <article className="advisory-card">
              {previewImg && !brokenPreviewIdx[0] && (
                <img
                  src={previewImg}
                  alt={images[0]?.altText || title || "Advisory preview"}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              )}
              <div className="advisory-card-body">
                <span className="advisory-card-label">
                  {CATEGORY_LABELS[category] || "ADVISORY"} · {severityLevel.toUpperCase()}
                </span>
                <h3>{title.trim() || "Advisory title preview"}</h3>
                <p>{summary.trim() || "Your summary preview appears here as farmers see it."}</p>
              </div>
            </article>
          </aside>
        </div>
      )}
    </div>
  );
}

export default AdminAdvisoryForm;
