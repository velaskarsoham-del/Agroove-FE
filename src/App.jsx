import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Layout from "./components/Layout";
import { isAuthenticated } from "./services/auth";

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

function ProtectedLayout({ children }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return <Layout>{children}</Layout>;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing */}
        <Route path="/" element={<Landing />} />

        {/* Authentication */}
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedLayout>
              <Dashboard />
            </ProtectedLayout>
          }
        />

        {/* Profile */}
        <Route
          path="/profile"
          element={
            <ProtectedLayout>
              <Profile />
            </ProtectedLayout>
          }
        />

        <Route
          path="/edit-profile"
          element={
            <ProtectedLayout>
              <EditProfile />
            </ProtectedLayout>
          }
        />

        <Route
          path="/change-password"
          element={
            <ProtectedLayout>
              <ChangePassword />
            </ProtectedLayout>
          }
        />

        {/* Fields */}
        <Route
          path="/fields"
          element={
            <ProtectedLayout>
              <Fields />
            </ProtectedLayout>
          }
        />

        <Route
          path="/add-field"
          element={
            <ProtectedLayout>
              <AddField />
            </ProtectedLayout>
          }
        />

        <Route
          path="/field-details"
          element={
            <ProtectedLayout>
              <FieldDetails />
            </ProtectedLayout>
          }
        />

        <Route
          path="/edit-field"
          element={
            <ProtectedLayout>
              <EditField />
            </ProtectedLayout>
          }
        />

        {/* Activities */}
        <Route
          path="/activities"
          element={
            <ProtectedLayout>
              <Activities />
            </ProtectedLayout>
          }
        />

        <Route
          path="/add-activity"
          element={
            <ProtectedLayout>
              <AddActivity />
            </ProtectedLayout>
          }
        />

        <Route
          path="/edit-activity"
          element={
            <ProtectedLayout>
              <EditActivity />
            </ProtectedLayout>
          }
        />

        {/* Timeline */}
        <Route
          path="/timeline"
          element={
            <ProtectedLayout>
              <Timeline />
            </ProtectedLayout>
          }
        />

        {/* Advisory */}
        <Route
          path="/advisory"
          element={
            <ProtectedLayout>
              <Advisory />
            </ProtectedLayout>
          }
        />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
