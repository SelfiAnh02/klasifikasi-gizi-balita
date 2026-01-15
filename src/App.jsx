import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useApp } from "./context/AppContext";

export default function App() {
  const { k } = useApp();

  return (
    <div className="app-root">
      <header className="app-header">
        <div className="brand">
          <h1>Klasifikasi Gizi Balita</h1>
          <div className="tag">Simple K-NN classifier</div>
        </div>
        <nav className="main-nav" aria-label="Primary navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              "nav-link" + (isActive ? " active" : "")
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/new"
            className={({ isActive }) =>
              "nav-link" + (isActive ? " active" : "")
            }
          >
            New Assessment
          </NavLink>
          <NavLink
            to="/history"
            className={({ isActive }) =>
              "nav-link" + (isActive ? " active" : "")
            }
          >
            History
          </NavLink>
          <NavLink
            to="/dataset"
            className={({ isActive }) =>
              "nav-link" + (isActive ? " active" : "")
            }
          >
            Dataset
          </NavLink>
        </nav>
      </header>

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
