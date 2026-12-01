import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Feedback from "../components/Feedback";
import {
  deleteAdvisory,
  getAdminAdvisories,
  getAdvisoryMetrics,
  getErrorMessage,
  togglePublishAdvisory,
} from "../services/api";
import { getStoredUser, getUserRole } from "../services/auth";
import { splitIsoDate } from "../utils/format";

const CATEGORY_LABELS = {
  crop_care: "Crop Care",
  pest_indicator: "Pest Indicator",
  fertiliser_tips: "Fertiliser Tips",
  general: "General",
};

const PAGE_LIMIT = 10;

function AdminAdvisories() {
  const navigate = useNavigate();
  const location = useLocation();
  const role = getUserRole() || "advisor";
  const isAdmin = role === "admin";
  const currentUser = getStoredUser();
  const currentUserId = currentUser?.id || currentUser?._id;

  const [advisories, setAdvisories] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [published, setPublished] = useState("");

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState(() => location.state?.notice || "");
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let active = true;
    getAdvisoryMetrics()
      .then((res) => {
        if (active) setMetrics(res.data?.data || null);
      })
      .catch(() => {
        // Non-blocking metrics summary
      });
    return () => {
      active = false;
    };
  }, [refreshTick]);

  useEffect(() => {
    let active = true;
    const params = { page, limit: PAGE_LIMIT };
    if (search.trim()) params.q = search.trim();
    if (category) params.category = category;
    if (published) params.published = published;

    getAdminAdvisories(params)
      .then((res) => {
        if (!active) return;
        setAdvisories(res.data?.data || []);
        setTotal(res.data?.total || 0);
        setTotalPages(res.data?.totalPages || 1);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(getErrorMessage(err, "Unable to load advisories."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, search, category, published, refreshTick]);

  const canEdit = (item) => {
    if (isAdmin) return true;
    const authorId = item.authorId?._id || item.authorId;
    return Boolean(currentUserId && authorId && String(authorId) === String(currentUserId));
  };

  const handleTogglePublish = async (item) => {
    setBusyId(item._id);
    setError("");
    setStatusMessage("");
    try {
      const res = await togglePublishAdvisory(item._id, !item.isPublished);
      setStatusMessage(
        res.data?.message ||
          (!item.isPublished ? "Advisory published." : "Advisory unpublished.")
      );
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update publish state."));
    } finally {
      setBusyId("");
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete advisory "${item.title}"? This action cannot be undone.`)) {
      return;
    }
    setBusyId(item._id);
    setError("");
    setStatusMessage("");
    try {
      await deleteAdvisory(item._id);
      setStatusMessage(`Deleted "${item.title}".`);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to delete advisory."));
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="admin-page">
      <section className="admin-header">
        <div>
          <div className="advisory-label">ADVISORY MANAGEMENT</div>
          <h1>
            Admin Advisory
            <span>Portal</span>
          </h1>
          <p>
            {isAdmin
              ? "Author, review, publish, and manage agronomic guidance for all farmers."
              : "Author new advisory drafts and manage your own submissions for admin review."}
          </p>
        </div>

        <button
          type="button"
          className="fields-add-button"
          onClick={() => navigate("/admin/advisories/new")}
        >
          + New Advisory
        </button>
      </section>

      {metrics && (
        <section className="admin-metrics-grid" aria-label="Advisory counts">
          <div className="summary-item summary-green">
            <span>TOTAL ADVISORIES</span>
            <strong>{metrics.totalCount ?? total}</strong>
          </div>
          <div className="summary-item summary-blue">
            <span>PUBLISHED</span>
            <strong>{metrics.publishedCount ?? 0}</strong>
          </div>
          <div className="summary-item summary-orange">
            <span>DRAFTS</span>
            <strong>{metrics.draftCount ?? 0}</strong>
          </div>
        </section>
      )}

      <section className="admin-panel">
        <div className="admin-filters">
          <div className="admin-filter-group">
            <label htmlFor="admin-adv-search">Search</label>
            <input
              id="admin-adv-search"
              type="search"
              placeholder="Search title, summary, or tags..."
              value={search}
              onChange={(e) => {
                setLoading(true);
                setPage(1);
                setSearch(e.target.value);
              }}
            />
          </div>

          <div className="admin-filter-group">
            <label htmlFor="admin-adv-category">Category</label>
            <select
              id="admin-adv-category"
              value={category}
              onChange={(e) => {
                setLoading(true);
                setPage(1);
                setCategory(e.target.value);
              }}
            >
              <option value="">All Categories</option>
              <option value="crop_care">Crop Care</option>
              <option value="pest_indicator">Pest Indicator</option>
              <option value="fertiliser_tips">Fertiliser Tips</option>
              <option value="general">General</option>
            </select>
          </div>

          <div className="admin-filter-group">
            <label htmlFor="admin-adv-status">Status</label>
            <select
              id="admin-adv-status"
              value={published}
              onChange={(e) => {
                setLoading(true);
                setPage(1);
                setPublished(e.target.value);
              }}
            >
              <option value="">All Statuses</option>
              <option value="true">Published</option>
              <option value="false">Drafts Only</option>
            </select>
          </div>
        </div>

        {statusMessage && (
          <p className="feedback feedback-success" role="status">
            {statusMessage}
          </p>
        )}

        <Feedback loading={loading} error={error} />

        {!loading && advisories.length === 0 ? (
          <p className="advisory-empty">No advisories match your current filters.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Crops &amp; Soils</th>
                  <th>Status</th>
                  <th>Author</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {advisories.map((item) => {
                  const editable = canEdit(item);
                  const isBusy = busyId === item._id;
                  const { fullDate } = splitIsoDate(item.updatedAt || item.createdAt);

                  return (
                    <tr key={item._id}>
                      <td>
                        <strong className="admin-row-title">{item.title}</strong>
                        <span className="admin-row-sub">{item.summary}</span>
                      </td>
                      <td>
                        <span className="admin-badge badge-category">
                          {CATEGORY_LABELS[item.category] || item.category}
                        </span>
                      </td>
                      <td>
                        <div className="admin-chips-cell">
                          {item.cropTypes?.length > 0 && (
                            <span>Crops: {item.cropTypes.join(", ")}</span>
                          )}
                          {item.soilTypes?.length > 0 && (
                            <span>Soils: {item.soilTypes.join(", ")}</span>
                          )}
                          {!item.cropTypes?.length && !item.soilTypes?.length && (
                            <span>General</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`admin-badge ${
                            item.isPublished ? "badge-published" : "badge-draft"
                          }`}
                        >
                          {item.isPublished ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td>{item.authorId?.name || "Staff"}</td>
                      <td>{fullDate}</td>
                      <td>
                        <div className="admin-row-actions">
                          {editable && (
                            <button
                              type="button"
                              className="activity-edit-button"
                              onClick={() => navigate(`/admin/advisories/${item._id}/edit`)}
                              disabled={isBusy}
                            >
                              Edit
                            </button>
                          )}

                          {isAdmin && (
                            <button
                              type="button"
                              className="admin-publish-btn"
                              onClick={() => handleTogglePublish(item)}
                              disabled={isBusy}
                            >
                              {isBusy
                                ? "..."
                                : item.isPublished
                                  ? "Unpublish"
                                  : "Publish"}
                            </button>
                          )}

                          {isAdmin && (
                            <button
                              type="button"
                              className="activity-delete-button"
                              onClick={() => handleDelete(item)}
                              disabled={isBusy}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="admin-pagination">
            <button
              type="button"
              className="admin-page-btn"
              disabled={page <= 1 || loading}
              onClick={() => {
                setLoading(true);
                setPage((p) => p - 1);
              }}
            >
              ← Previous
            </button>
            <span>
              Page {page} of {totalPages} ({total} total)
            </span>
            <button
              type="button"
              className="admin-page-btn"
              disabled={page >= totalPages || loading}
              onClick={() => {
                setLoading(true);
                setPage((p) => p + 1);
              }}
            >
              Next →
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminAdvisories;
