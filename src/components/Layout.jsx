import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { FORBIDDEN_EVENT } from "../services/api";

function Layout({ children }) {
  const location = useLocation();
  const [eventNotice, setEventNotice] = useState("");
  const [dismissedRouteNotice, setDismissedRouteNotice] = useState("");

  useEffect(() => {
    const onForbidden = (e) => {
      const msg = e.detail?.message || "You don't have access to that.";
      setEventNotice(msg);
    };
    window.addEventListener(FORBIDDEN_EVENT, onForbidden);
    return () => window.removeEventListener(FORBIDDEN_EVENT, onForbidden);
  }, []);

  const routeNotice =
    location.state?.notice && dismissedRouteNotice !== `${location.key}:${location.state.notice}`
      ? location.state.notice
      : "";
  const notice = eventNotice || routeNotice;

  const dismissNotice = () => {
    setEventNotice("");
    if (location.state?.notice) {
      setDismissedRouteNotice(`${location.key}:${location.state.notice}`);
    }
  };

  return (
    <div className="app-layout">
      <Navbar />

      <div className="content-area">
        <Sidebar />

        <main className="main-content">
          {notice && (
            <div className="access-notice-banner" role="alert">
              <span>{notice}</span>
              <button
                type="button"
                className="access-notice-dismiss"
                onClick={dismissNotice}
                aria-label="Dismiss notice"
              >
                ×
              </button>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}

export default Layout;
