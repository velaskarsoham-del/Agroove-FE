const TOKEN_KEY = "token";
const USER_KEY = "agrove_user";
const FARM_KEY = "agrove_farm_id";
export const AUTH_CHANGE_EVENT = "agrove-auth-change";

const notifyAuthChange = () => {
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
};

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const getStoredFarmId = () => {
  try {
    return localStorage.getItem(FARM_KEY);
  } catch {
    return null;
  }
};

export const setStoredFarmId = (farmId) => {
  try {
    if (farmId) localStorage.setItem(FARM_KEY, farmId);
  } catch {
    // ignore
  }
};

export const setAuthSession = ({ token, user, farm }) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    if (farm?._id) localStorage.setItem(FARM_KEY, farm._id);
  } catch {
    // ignore
  }
  notifyAuthChange();
};

export const updateStoredUser = (user) => {
  try {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // ignore
  }
  notifyAuthChange();
};

export const clearAuthSession = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(FARM_KEY);
  } catch {
    // ignore
  }
  notifyAuthChange();
};

export const isAuthenticated = () => Boolean(getToken());

export const getUserRole = () => getStoredUser()?.role || null;

export const hasRole = (...roles) => {
  const role = getUserRole();
  return Boolean(role && roles.includes(role));
};

export const getHomePath = (role = getUserRole()) => {
  if (role === "admin" || role === "advisor") {
    return "/admin/advisories";
  }
  return "/dashboard";
};
