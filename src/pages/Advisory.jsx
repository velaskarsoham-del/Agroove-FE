import { useEffect, useState } from "react";
import Feedback from "../components/Feedback";
import {
  getAdvisory,
  getContextualAdvisory,
  getErrorMessage,
  getFields,
} from "../services/api";
import { getUserRole } from "../services/auth";

const CATEGORY_LABELS = {
  crop_care: "CROP CARE",
  pest_indicator: "PEST INDICATOR",
  fertiliser_tips: "FERTILISER TIPS",
  general: "GENERAL",
};

function Advisory() {
  const role = getUserRole() || "farmer";
  const isFarmer = role === "farmer";

  const [fields, setFields] = useState([]);
  const [fieldId, setFieldId] = useState("");
  const [tips, setTips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [categoryFilter, setCategoryFilter] = useState("");
  const [cropFilter, setCropFilter] = useState("");
  const [soilFilter, setSoilFilter] = useState("");
  const [searchFilter, setSearchFilter] = useState("");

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

    if (!isFarmer) {
      getAdvisory({
        limit: 50,
        category: categoryFilter || undefined,
        crop: cropFilter.trim() || undefined,
        soil: soilFilter.trim() || undefined,
        q: searchFilter.trim() || undefined,
      })
        .then((res) => {
          if (!active) return;
          setError("");
          setTips(res.data?.data || []);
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
    }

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
  }, [isFarmer, categoryFilter, cropFilter, soilFilter, searchFilter]);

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
            <span>{isFarmer ? "For Your Fields" : "Published Library"}</span>
          </h1>

          <p>
            {isFarmer
              ? "Tips matched to the crop and soil type of the field you choose."
              : "Browse all published agronomy guidance available to farmers."}
          </p>
        </div>
      </div>

      <div className="advisory-main">
        <div className="advisory-main-heading">
          <div>
            <span>{isFarmer ? "SELECTED FIELD" : "PUBLISHED GUIDANCE"}</span>
            <h2>
              {isFarmer ? (field ? field.name : "General Guidance") : "All Published Advisories"}
            </h2>
          </div>

          {isFarmer && fields.length > 0 && (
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

        {!isFarmer && (
          <div className="advisory-filter-bar">
            <select
              className="advisory-select"
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => {
                setLoading(true);
                setCategoryFilter(e.target.value);
              }}
            >
              <option value="">All Categories</option>
              <option value="crop_care">Crop Care</option>
              <option value="pest_indicator">Pest Indicator</option>
              <option value="fertiliser_tips">Fertiliser Tips</option>
              <option value="general">General</option>
            </select>

            <input
              type="text"
              className="advisory-filter-input"
              aria-label="Filter by crop"
              placeholder="Crop (e.g. Wheat)"
              value={cropFilter}
              onChange={(e) => {
                setLoading(true);
                setCropFilter(e.target.value);
              }}
            />

            <input
              type="text"
              className="advisory-filter-input"
              aria-label="Filter by soil type"
              placeholder="Soil (e.g. Loamy)"
              value={soilFilter}
              onChange={(e) => {
                setLoading(true);
                setSoilFilter(e.target.value);
              }}
            />

            <input
              type="search"
              className="advisory-filter-input"
              aria-label="Search published advisories"
              placeholder="Search keywords..."
              value={searchFilter}
              onChange={(e) => {
                setLoading(true);
                setSearchFilter(e.target.value);
              }}
            />
          </div>
        )}

        {isFarmer && field && (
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
              const firstImg = t.images?.[0];
              return (
                <article className="advisory-card" key={t._id || t.title}>
                  {firstImg?.url && (
                    <img
                      src={firstImg.url}
                      alt={firstImg.altText || t.title}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  )}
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
