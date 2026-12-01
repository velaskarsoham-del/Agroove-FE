import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AUTH_CHANGE_EVENT, getHomePath, getStoredUser } from "../services/auth";
import { formatRoleLabel } from "../utils/format";

function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => getStoredUser());

  useEffect(() => {
    const syncUser = () => setUser(getStoredUser());
    window.addEventListener(AUTH_CHANGE_EVENT, syncUser);
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, syncUser);
  }, []);

  return (
    <header className="navbar">
      <button
        type="button"
        className="logo"
        onClick={() => navigate(getHomePath(user?.role))}
        style={{ background: "transparent", border: "none", padding: 0, textAlign: "left", cursor: "pointer" }}
        aria-label="Agrove home"
      >
        <div className="logo-text">
          <strong>AGROVE</strong>
          <small>Digital Farm Management</small>
        </div>
      </button>

      <div className="navbar-right">
        <div className="welcome-text">
          Welcome back, <strong>{user?.name || formatRoleLabel(user?.role || "farmer")}</strong>
        </div>

        <button
          type="button"
          className="navbar-profile"
          onClick={() => navigate("/profile")}
        >
          <span className="profile-icon" aria-hidden="true">○</span>
          <span>Profile</span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;
