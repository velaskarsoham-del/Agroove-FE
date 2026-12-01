import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AUTH_CHANGE_EVENT, getStoredUser } from "../services/auth";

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
      <div className="logo">
        <div className="logo-text">
          <strong>AGROVE</strong>
          <small>Digital Farm Management</small>
        </div>
      </div>

      <div className="navbar-right">
        <div className="welcome-text">
          Welcome back, <strong>{user?.name || "Farmer"}</strong>
        </div>

        <button
          className="navbar-profile"
          onClick={() => navigate("/profile")}
        >
          <span className="profile-icon">○</span>
          <span>Profile</span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;
