import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { AUTH_CHANGE_EVENT, getUserRole } from "../services/auth";

const NAV_BY_ROLE = {
  farmer: {
    heading: "FARM SPACE",
    items: [
      { to: "/dashboard", icon: "⌂", label: "Dashboard" },
      { to: "/fields", icon: "◈", label: "Fields" },
      { to: "/activities", icon: "✦", label: "Activities" },
      { to: "/timeline", icon: "◷", label: "Timeline" },
      { to: "/advisory", icon: "❖", label: "Advisory Hub" },
    ],
  },
  advisor: {
    heading: "ADVISORY PORTAL",
    items: [
      { to: "/admin/advisories", icon: "✎", label: "Admin Advisory" },
      { to: "/advisory", icon: "❖", label: "Advisory Hub" },
    ],
  },
  admin: {
    heading: "ADMIN PORTAL",
    items: [
      { to: "/admin/advisories", icon: "✎", label: "Admin Advisory" },
      { to: "/admin/users", icon: "◎", label: "Users" },
      { to: "/advisory", icon: "❖", label: "Advisory Hub" },
    ],
  },
};

function Sidebar() {
  const [role, setRole] = useState(() => getUserRole() || "farmer");

  useEffect(() => {
    const syncRole = () => setRole(getUserRole() || "farmer");
    window.addEventListener(AUTH_CHANGE_EVENT, syncRole);
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, syncRole);
  }, []);

  const config = NAV_BY_ROLE[role] || NAV_BY_ROLE.farmer;

  return (
    <aside className="sidebar" aria-label="Primary navigation">
      <div className="sidebar-top">
        <div className="sidebar-heading">{config.heading}</div>

        <nav className="sidebar-menu">
          {config.items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              title={item.label}
              aria-label={item.label}
            >
              <span className="sidebar-icon" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <NavLink to="/profile" title="Profile" aria-label="Profile">
          <span className="sidebar-icon" aria-hidden="true">
            ○
          </span>
          <span>Profile</span>
        </NavLink>

        <div className="sidebar-brand">
          <div className="sidebar-line"></div>

          <strong>AGROVE</strong>

          <span>
            YOUR LAND.
            <br />
            YOUR STORY.
          </span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
