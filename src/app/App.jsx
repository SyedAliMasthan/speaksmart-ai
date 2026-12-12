import React, { useEffect, useState } from "react";
import { BrowserRouter, HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { DEFAULT_SETUP } from "./sample";
import { Welcome, Today, Call, Report, Practice, Progress } from "./screens";
import "./app.css";

const STORE_KEY = "speaksmart.setup.v1";

function loadSetup() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (saved && typeof saved === "object") return { ...DEFAULT_SETUP, ...saved, done: saved.done === true };
  } catch {
    // Unreadable storage falls back to the defaults.
  }
  return { ...DEFAULT_SETUP, done: false };
}

function Shell() {
  const [setup, setSetup] = useState(loadSetup);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(setup));
    } catch {
      // Private browsing may refuse storage; the app still works for this visit.
    }
  }, [setup]);

  useEffect(() => {
    // The Profile tab scrolls to its own section; every other screen starts at the top.
    if (location.pathname !== "/progress/profile") window.scrollTo(0, 0);
  }, [location.pathname]);

  const change = (patch) => setSetup((current) => ({ ...current, ...patch }));
  const reset = () => {
    change({ done: false });
    navigate("/");
  };
  const needsSetup = (element) => (setup.done ? element : <Navigate to="/" replace />);
  const night = location.pathname === "/call";

  return (
    <div className={`shell ${night ? "night" : ""}`}>
      {!night && <div className="sample-note">Preview build with sample data</div>}
      <Routes>
        <Route
          path="/"
          element={
            setup.done ? (
              <Navigate to="/today" replace />
            ) : (
              <Welcome setup={setup} onChange={change} onDone={() => change({ done: true })} />
            )
          }
        />
        <Route path="/today" element={needsSetup(<Today />)} />
        <Route path="/call" element={needsSetup(<Call />)} />
        <Route path="/report" element={needsSetup(<Report />)} />
        <Route path="/practice" element={needsSetup(<Practice />)} />
        <Route path="/progress/*" element={needsSetup(<Progress setup={setup} onReset={reset} />)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

// A build served from a sub-folder (the phone preview at /preview/) has no server
// rule sending deep links back to it, so it keeps the route in the URL hash instead.
const Router = import.meta.env.BASE_URL === "/" ? BrowserRouter : HashRouter;

export default function App() {
  return (
    <Router>
      <Shell />
    </Router>
  );
}
