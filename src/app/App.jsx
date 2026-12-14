import React, { useEffect, useState } from "react";
import { BrowserRouter, HashRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { supabase } from "../config/supabase";
import { AuthProvider } from "../hooks/useAuth";
import { AppDataProvider, useAppData } from "./data";
import SignIn from "./SignIn";
import { Welcome, Today, Call, Report, Practice, Progress, Profile, Message } from "./screens";
import Warmup from "./Warmup";
import Lesson from "./Lesson";
import "./app.css";

function Shell() {
  const data = useAppData();
  const location = useLocation();
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    // A password-reset link signs the learner in and raises this event; they
    // must choose a new password before going any further.
    if (!supabase) return undefined;
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setRecovering(true);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const night = location.pathname.startsWith("/call") && data.hasProfile && (!data.live || !!data.user);
  let body;
  if (data.authLoading) body = <Message title="Opening SpeakSmart" busy />;
  else if (data.authError) body = <Message title="Could not check your sign-in" text={data.authError} action="Reload" onAction={() => window.location.reload()} />;
  else if (data.live && recovering) body = <SignIn initialMode="reset" onPasswordUpdated={() => setRecovering(false)} />;
  else if (data.live && !data.user) body = <SignIn />;
  else if (data.status === "loading") body = <Message title="Loading your practice" busy />;
  else if (data.status === "error") body = <Message title="Could not load your practice" text={data.error} action="Try again" onAction={data.refresh} />;
  else if (!data.hasProfile) body = <Welcome />;
  else
    body = (
      <Routes>
        <Route path="/today" element={<Today />} />
        <Route path="/warmup" element={<Warmup />} />
        <Route path="/lesson/:id" element={<Lesson />} />
        <Route path="/call/:id" element={<Call />} />
        <Route path="/report/:id" element={<Report />} />
        <Route path="/practice" element={<Practice />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/today" replace />} />
      </Routes>
    );

  return (
    <div className={`shell ${night ? "night" : ""}`}>
      {!data.live && !night && <div className="sample-note">Preview build with sample data</div>}
      {body}
    </div>
  );
}

// A build served from a sub-folder (the phone preview at /preview/) has no server
// rule sending deep links back to it, so it keeps the route in the URL hash instead.
const Router = import.meta.env.BASE_URL === "/" ? BrowserRouter : HashRouter;

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppDataProvider>
          <Shell />
        </AppDataProvider>
      </AuthProvider>
    </Router>
  );
}
