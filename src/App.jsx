import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";

import Layout from "./components/Layout";
import Feedback from "./components/Feedback";
import { FORBIDDEN_EVENT, getProfile } from "./services/api";
import {
  AUTH_CHANGE_EVENT,
  clearAuthSession,
  getHomePath,
  getToken,
  getUserRole,
  isAuthenticated,
  updateStoredUser,
} from "./services/auth";

import Landing from "./pages/Landing";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";

import Fields from "./pages/Fields";
import AddField from "./pages/AddField";
import FieldDetails from "./pages/FieldDetails";
import EditField from "./pages/EditField";

import Activities from "./pages/Activities";
import AddActivity from "./pages/AddActivity";
import EditActivity from "./pages/EditActivity";
import EditProfile from "./pages/EditProfile";
import ChangePassword from "./pages/ChangePassword";
import Timeline from "./pages/Timeline";
import Advisory from "./pages/Advisory";
import AdminAdvisories from "./pages/AdminAdvisories";
import AdminAdvisoryForm from "./pages/AdminAdvisoryForm";
import AdminUsers from "./pages/AdminUsers";

const ALL_ROLES = ["farmer", "advisor", "admin"];

function ProtectedLayout({ allowedRoles, verifyingSession, children }) {
  const [role, setRole] = useState(() => getUserRole());

  useEffect(() => {
    const syncRole = () => setRole(getUserRole());
    window.addEventListener(AUTH_CHANGE_EVENT, syncRole);
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, syncRole);
  }, []);

  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (verifyingSession) {
    return (
      <Layout>
        <div style={{ padding: "32px" }}>
          <Feedback loading={true} />
        </div>
      </Layout>
    );
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return (
      <Navigate
        to={getHomePath(role)}
        replace
        state={{ notice: "You don't have access to that." }}
      />
    );
  }

  return <Layout>{children}</Layout>;
}

function ForbiddenRedirectListener() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleForbidden = (e) => {
      const target = e.detail?.redirectTo || getHomePath();
      const notice = e.detail?.message || "You don't have access to that.";
      if (location.pathname !== target) {
        navigate(target, { replace: true, state: { notice } });
      }
    };

    window.addEventListener(FORBIDDEN_EVENT, handleForbidden);
    return () => window.removeEventListener(FORBIDDEN_EVENT, handleForbidden);
  }, [navigate, location.pathname]);

  return null;
}

function CatchAllRedirect() {
  if (!isAuthenticated()) {
    return <Navigate to="/" replace />;
  }
  return <Navigate to={getHomePath()} replace />;
}

function App() {
  const [verifyingSession, setVerifyingSession] = useState(() => Boolean(getToken()));

  useEffect(() => {
    let active = true;
    const token = getToken();
    if (!token) {
      return;
    }

    getProfile()
      .then((res) => {
        if (!active) return;
        const user = res.data?.data?.user;
        if (user) {
          updateStoredUser(user);
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err?.response?.status === 401) {
          clearAuthSession();
        }
      })
      .finally(() => {
        if (active) setVerifyingSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <BrowserRouter>
      <ForbiddenRedirectListener />
      <Routes>
        {/* Landing & Auth */}
        <Route path="/" element={<Landing />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />

        {/* Farmer-only routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedLayout allowedRoles={["farmer"]} verifyingSession={verifyingSession}>
              <Dashboard />
            </ProtectedLayout>
          }
        />
        <Route
          path="/fields"
          element={
            <ProtectedLayout allowedRoles={["farmer"]} verifyingSession={verifyingSession}>
              <Fields />
            </ProtectedLayout>
          }
        />
        <Route
          path="/fields/:id"
          element={
            <ProtectedLayout allowedRoles={["farmer"]} verifyingSession={verifyingSession}>
              <FieldDetails />
            </ProtectedLayout>
          }
        />
        <Route
          path="/add-field"
          element={
            <ProtectedLayout allowedRoles={["farmer"]} verifyingSession={verifyingSession}>
              <AddField />
            </ProtectedLayout>
          }
        />
        <Route
          path="/field-details"
          element={
            <ProtectedLayout allowedRoles={["farmer"]} verifyingSession={verifyingSession}>
              <FieldDetails />
            </ProtectedLayout>
          }
        />
        <Route
          path="/edit-field"
          element={
            <ProtectedLayout allowedRoles={["farmer"]} verifyingSession={verifyingSession}>
              <EditField />
            </ProtectedLayout>
          }
        />
        <Route
          path="/activities"
          element={
            <ProtectedLayout allowedRoles={["farmer"]} verifyingSession={verifyingSession}>
              <Activities />
            </ProtectedLayout>
          }
        />
        <Route
          path="/add-activity"
          element={
            <ProtectedLayout allowedRoles={["farmer"]} verifyingSession={verifyingSession}>
              <AddActivity />
            </ProtectedLayout>
          }
        />
        <Route
          path="/edit-activity"
          element={
            <ProtectedLayout allowedRoles={["farmer"]} verifyingSession={verifyingSession}>
              <EditActivity />
            </ProtectedLayout>
          }
        />
        <Route
          path="/timeline"
          element={
            <ProtectedLayout allowedRoles={["farmer"]} verifyingSession={verifyingSession}>
              <Timeline />
            </ProtectedLayout>
          }
        />

        {/* Admin & Advisor advisory routes */}
        <Route
          path="/admin/advisories"
          element={
            <ProtectedLayout allowedRoles={["admin", "advisor"]} verifyingSession={verifyingSession}>
              <AdminAdvisories />
            </ProtectedLayout>
          }
        />
        <Route
          path="/admin/advisories/new"
          element={
            <ProtectedLayout allowedRoles={["admin", "advisor"]} verifyingSession={verifyingSession}>
              <AdminAdvisoryForm />
            </ProtectedLayout>
          }
        />
        <Route
          path="/admin/advisories/:id/edit"
          element={
            <ProtectedLayout allowedRoles={["admin", "advisor"]} verifyingSession={verifyingSession}>
              <AdminAdvisoryForm />
            </ProtectedLayout>
          }
        />

        {/* Admin-only routes */}
        <Route
          path="/admin/users"
          element={
            <ProtectedLayout allowedRoles={["admin"]} verifyingSession={verifyingSession}>
              <AdminUsers />
            </ProtectedLayout>
          }
        />

        {/* Shared authenticated routes */}
        <Route
          path="/advisory"
          element={
            <ProtectedLayout allowedRoles={ALL_ROLES} verifyingSession={verifyingSession}>
              <Advisory />
            </ProtectedLayout>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedLayout allowedRoles={ALL_ROLES} verifyingSession={verifyingSession}>
              <Profile />
            </ProtectedLayout>
          }
        />
        <Route
          path="/edit-profile"
          element={
            <ProtectedLayout allowedRoles={ALL_ROLES} verifyingSession={verifyingSession}>
              <EditProfile />
            </ProtectedLayout>
          }
        />
        <Route
          path="/change-password"
          element={
            <ProtectedLayout allowedRoles={ALL_ROLES} verifyingSession={verifyingSession}>
              <ChangePassword />
            </ProtectedLayout>
          }
        />

        {/* Catch-all */}
        <Route path="*" element={<CatchAllRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
