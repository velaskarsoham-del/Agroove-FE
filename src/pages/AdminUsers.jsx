import { useEffect, useState } from "react";
import Feedback from "../components/Feedback";
import { getErrorMessage, getUsers, updateUserRole } from "../services/api";
import { getStoredUser } from "../services/auth";
import { formatRoleLabel, splitIsoDate } from "../utils/format";

const PAGE_LIMIT = 15;

function AdminUsers() {
  const currentUser = getStoredUser();
  const currentUserId = currentUser?.id || currentUser?._id;

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let active = true;
    const params = { page, limit: PAGE_LIMIT };
    if (search.trim()) params.q = search.trim();
    if (roleFilter) params.role = roleFilter;

    getUsers(params)
      .then((res) => {
        if (!active) return;
        setUsers(res.data?.data || []);
        const pag = res.data?.meta?.pagination;
        setTotal(pag?.totalRecords ?? (res.data?.data?.length || 0));
        setTotalPages(pag?.totalPages || 1);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(getErrorMessage(err, "Unable to load users."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, search, roleFilter, refreshTick]);

  const handleRoleChange = async (user, nextRole) => {
    if (nextRole === user.role) return;
    const confirmed = window.confirm(
      `Change ${user.name}'s role from ${formatRoleLabel(user.role)} to ${formatRoleLabel(nextRole)}?`
    );
    if (!confirmed) return;

    setBusyId(user._id);
    setError("");
    setStatusMessage("");
    try {
      await updateUserRole(user._id, nextRole);
      setStatusMessage(`${user.name} is now ${formatRoleLabel(nextRole)}.`);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update user role."));
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="admin-page">
      <section className="admin-header">
        <div>
          <div className="advisory-label">USER ADMINISTRATION</div>
          <h1>
            User Roles
            <span>Management</span>
          </h1>
          <p>
            Promote farmers to agronomy advisors or revert advisor accounts back to farmer access.
          </p>
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-filters">
          <div className="admin-filter-group">
            <label htmlFor="admin-users-search">Search Users</label>
            <input
              id="admin-users-search"
              type="search"
              placeholder="Search name or email..."
              value={search}
              onChange={(e) => {
                setLoading(true);
                setPage(1);
                setSearch(e.target.value);
              }}
            />
          </div>

          <div className="admin-filter-group">
            <label htmlFor="admin-users-role">Filter by Role</label>
            <select
              id="admin-users-role"
              value={roleFilter}
              onChange={(e) => {
                setLoading(true);
                setPage(1);
                setRoleFilter(e.target.value);
              }}
            >
              <option value="">All Roles</option>
              <option value="farmer">Farmer</option>
              <option value="advisor">Advisor</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>

        {statusMessage && (
          <p className="feedback feedback-success" role="status">
            {statusMessage}
          </p>
        )}

        <Feedback loading={loading} error={error} />

        {!loading && users.length === 0 ? (
          <p className="advisory-empty">No users match your search or filter.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Manage Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = currentUserId && String(u._id) === String(currentUserId);
                  const isAdminRow = u.role === "admin";
                  const { fullDate } = splitIsoDate(u.createdAt);

                  return (
                    <tr key={u._id}>
                      <td>
                        <strong className="admin-row-title">{u.name}</strong>
                        {isSelf && <span className="admin-row-sub">You</span>}
                      </td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`admin-badge badge-role-${u.role}`}>
                          {formatRoleLabel(u.role)}
                        </span>
                      </td>
                      <td>{fullDate}</td>
                      <td>
                        {isSelf || isAdminRow ? (
                          <span className="admin-locked-note">
                            {isSelf ? "Own account (read-only)" : "Admin (protected)"}
                          </span>
                        ) : (
                          <select
                            className="admin-role-select"
                            aria-label={`Role for ${u.name}`}
                            value={u.role}
                            disabled={busyId === u._id}
                            onChange={(e) => handleRoleChange(u, e.target.value)}
                          >
                            <option value="farmer">Farmer</option>
                            <option value="advisor">Advisor</option>
                          </select>
                        )}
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

export default AdminUsers;
