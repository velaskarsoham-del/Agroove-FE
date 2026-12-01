import axios from "axios";
import {
  clearAuthSession,
  getHomePath,
  getStoredFarmId,
  getStoredUser,
  getToken,
  setStoredFarmId,
} from "./auth";

export const FORBIDDEN_EVENT = "agrove-forbidden";
export const UNAUTHORIZED_EVENT = "agrove-unauthorized";

let lastForbiddenAt = 0;

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV ? "/api/v1" : "http://localhost:5000/api/v1"),
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    const isAuthAction = url.includes("/auth/login") || url.includes("/auth/signup");

    if (status === 401 && !isAuthAction) {
      clearAuthSession();
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
      if (window.location.pathname !== "/login" && window.location.pathname !== "/signup") {
        window.location.assign("/login");
      }
    } else if (status === 403 && !url.includes("/auth/login")) {
      const now = Date.now();
      if (now - lastForbiddenAt > 1500) {
        lastForbiddenAt = now;
        const redirectTo = getHomePath();
        window.dispatchEvent(
          new CustomEvent(FORBIDDEN_EVENT, {
            detail: {
              message: "You don't have access to that.",
              redirectTo,
            },
          })
        );
      }
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (err, fallback = "Something went wrong. Please try again.") => {
  if (!err?.response) {
    return "Cannot connect to the backend server. Please wait a few seconds for the backend to finish starting or check that it is running on port 5000.";
  }
  const data = err.response.data;
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors[0].message || data.message || fallback;
  }
  return data?.message || err?.message || fallback;
};

/* ---------- AUTH ---------- */
export const signup = (payload) => api.post("/auth/signup", payload);
export const login = (payload) => api.post("/auth/login", payload);
export const getProfile = () => api.get("/auth/me");
export const updateProfile = (payload) => api.put("/auth/me", payload);
export const changePassword = (payload) => api.put("/auth/change-password", payload);
export const logout = () => api.post("/auth/logout");

/* ---------- FARMS ---------- */
export const getFarms = (params = { limit: 100 }) => api.get("/farms", { params });
export const getFarmById = (id) => api.get(`/farms/${id}`);
export const createFarm = (payload) => api.post("/farms", payload);
export const updateFarm = (id, payload) => api.put(`/farms/${id}`, payload);

export const ensureDefaultFarmId = async () => {
  const cached = getStoredFarmId();
  if (cached) return cached;

  const res = await getFarms({ limit: 10 });
  const farms = res.data?.data || [];
  if (farms.length > 0) {
    setStoredFarmId(farms[0]._id);
    return farms[0]._id;
  }

  const user = getStoredUser();
  const created = await createFarm({
    name: `${user?.name || "My"}'s Farm`,
    description: "Default farm holding",
  });
  const farmId = created.data?.data?.farm?._id;
  if (farmId) setStoredFarmId(farmId);
  return farmId;
};

/* ---------- FIELDS ---------- */
export const getFields = (params = { limit: 100 }) => api.get("/fields", { params });
export const getFieldById = (id) => api.get(`/fields/${id}`);
export const createField = (payload) => api.post("/fields", payload);
export const updateField = (id, payload) => api.put(`/fields/${id}`, payload);
export const deleteField = (id) => api.delete(`/fields/${id}`);
export const exportFieldsCSV = () => api.get("/fields/export/csv", { responseType: "blob" });

/* ---------- ACTIVITIES ---------- */
export const getActivities = (params = { limit: 100 }) => api.get("/activities", { params });
export const getTimeline = (params) => api.get("/activities/timeline", { params });
export const getFieldActivities = (fieldId, params) =>
  api.get(`/fields/${fieldId}/activities`, { params });
export const getActivityById = (id) => api.get(`/activities/${id}`);
export const createActivity = (fieldId, payload) =>
  api.post(`/fields/${fieldId}/activities`, payload);
export const updateActivity = (id, payload) => api.put(`/activities/${id}`, payload);
export const deleteActivity = (id) => api.delete(`/activities/${id}`);
export const getHarvests = () => api.get("/activities", { params: { type: "harvest", limit: 200 } });
export const getYieldSummary = (params) => api.get("/activities/yield-summary", { params });
export const exportActivitiesCSV = () => api.get("/activities/export/csv", { responseType: "blob" });

/* ---------- ADVISORIES ---------- */
export const getAdvisory = (params) => api.get("/advisories", { params });
export const getContextualAdvisory = (fieldId) => api.get(`/advisories/contextual/${fieldId}`);
export const getAdminAdvisories = (params) => api.get("/advisories/admin", { params });
export const getAdminAdvisoryById = (id) => api.get(`/advisories/admin/${id}`);
export const getAdvisoryMetrics = () => api.get("/advisories/admin/metrics");
export const getAdvisoryOptions = () => api.get("/advisories/admin/options");
export const createAdvisory = (payload) => api.post("/advisories/admin", payload);
export const updateAdvisory = (id, payload) => api.put(`/advisories/admin/${id}`, payload);
export const togglePublishAdvisory = (id, isPublished) =>
  api.patch(`/advisories/admin/${id}/publish`, { isPublished });
export const deleteAdvisory = (id) => api.delete(`/advisories/admin/${id}`);

/* ---------- USERS (ADMIN) ---------- */
export const getUsers = (params) => api.get("/users", { params });
export const updateUserRole = (id, role) => api.patch(`/users/${id}/role`, { role });

/* ---------- WEATHER ---------- */
export const getWeather = (farmId) => api.get("/weather", { params: { farmId } });

export default api;
