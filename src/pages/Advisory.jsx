import { useEffect, useState } from "react";
import Feedback from "../components/Feedback";
import {
  getAdvisory,
  getContextualAdvisory,
  getErrorMessage,
  getFields,
} from "../services/api";

const CATEGORY_LABELS = {
  crop_care: "CROP CARE",
  pest_indicator: "PEST INDICATOR",
  fertiliser_tips: "FERTILISER TIPS",
  general: "GENERAL",
};

function Advisory() {
  const [fields, setFields] = useState([]);
  const [fieldId, setFieldId] = useState("");
  const [tips, setTips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadContextual = (targetFieldId) => {
    setLoading(true);
    setError("");
    return getContextualAdvisory(targetFieldId)
      .then((res) => {
        setTips(res.data?.data || []);
      })
      .catch((err) => {
        setError(getErrorMessage(err, "Unable to load guidance for this field."));
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    let active = true;
    getFields({ limit: 100 })
      .then(async (res) => {
        if (!active) return;
        const list = res.data?.data || [];
        setFields(list);
        if (list.length > 0) {
          const initialId = list[0]._id;
          setFieldId(initialId);
          const advRes = await getContextualAdvisory(initialId);
          if (!active) return;
          setTips(advRes.data?.data || []);
        } else {
          const advRes = await getAdvisory({ limit: 20 });
          if (!active) return;
          setTips(advRes.data?.data || []);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(getErrorMessage(err, "Unable to load advisory guidance."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleFieldChange = (nextId) => {
    setFieldId(nextId);
    loadContextual(nextId);
  };

  const field = fields.find((f) => String(f._id) === String(fieldId));

  return (
    <div className="advisory-page">
      <div className="advisory-header">
        <div>
          <div className="advisory-label">ADVISORY HUB</div>

          <h1>
            Crop Guidance
            <span>For Your Fields</span>
          </h1>

          <p>
            Tips matched to the crop and soil type of the field you choose.
          </p>
        </div>
      </div>

      <div className="advisory-main">
        <div className="advisory-main-heading">
          <div>
            <span>SELECTED FIELD</span>
            <h2>{field ? field.name : "General Guidance"}</h2>
          </div>

          {fields.length > 0 && (
            <select
              className="advisory-select"
              aria-label="Select field"
              value={fieldId}
              onChange={(e) => handleFieldChange(e.target.value)}
            >
              {fields.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.name} ({f.mainCrop})
                </option>
              ))}
            </select>
          )}
        </div>

        {field && (
          <div className="advisory-tags">
            <span className="advisory-tag tag-crop">
              {field.mainCrop.toUpperCase()}
            </span>
            <span className="advisory-tag tag-soil">
              {field.soilType.toUpperCase()}
            </span>
          </div>
        )}

        <Feedback loading={loading} error={error} />

        <div className="advisory-list">
          {!loading && tips.length === 0 ? (
            <p className="advisory-empty">
              No guidance available yet for this crop and soil type.
            </p>
          ) : (
            tips.map((t) => {
              const imgUrl = t.images?.[0]?.url;
              return (
                <article className="advisory-card" key={t._id || t.title}>
                  {imgUrl && <img src={imgUrl} alt={t.title} />}
                  <div className="advisory-card-body">
                    <span className="advisory-card-label">
                      {CATEGORY_LABELS[t.category] || (t.category || "ADVISORY").toUpperCase()}
                      {t.matchType ? ` · ${t.matchType.toUpperCase()}` : ""}
                    </span>
                    <h3>{t.title}</h3>
                    <p>{t.summary || t.content}</p>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default Advisory;
