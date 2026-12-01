import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

function Layout({ children }) {
  return (
    <div className="app-layout">

      <Navbar />

      <div className="content-area">

        <Sidebar />

        <main className="main-content">
          {children}
        </main>

      </div>

    </div>
  );
}

export default Layout;