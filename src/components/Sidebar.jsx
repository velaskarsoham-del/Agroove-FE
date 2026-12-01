import { NavLink } from "react-router-dom";

function Sidebar() {
  return (
    <aside className="sidebar">

      <div className="sidebar-top">

        <div className="sidebar-heading">
          FARM SPACE
        </div>

        <nav className="sidebar-menu">

          <NavLink to="/dashboard">
            <span className="sidebar-icon">⌂</span>
            <span>Dashboard</span>
          </NavLink>

          <NavLink to="/fields">
            <span className="sidebar-icon">◈</span>
            <span>My Fields</span>
          </NavLink>

          <NavLink to="/activities">
            <span className="sidebar-icon">✦</span>
            <span>Activities</span>
          </NavLink>

          <NavLink to="/timeline">
            <span className="sidebar-icon">◷</span>
            <span>Timeline</span>
          </NavLink>

          <NavLink to="/advisory">
            <span className="sidebar-icon">❖</span>
            <span>Advisory</span>
          </NavLink>

        </nav>

      </div>


      <div className="sidebar-bottom">

        <NavLink to="/profile">
          <span className="sidebar-icon">○</span>
          <span>My Profile</span>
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