import React, { useEffect, useState } from "react";
import { supabase } from "../config/supabase";
import { Orb } from "./screens";

const TITLES = {
  login: "Welcome back",
  signup: "Create your account",
  forgot: "Reset your password",
  reset: "Choose a new password",
};
const BUTTONS = {
  login: "Sign in",
  signup: "Create account",
  forgot: "Send reset link",
  reset: "Update password",
};

// Where the links in Supabase emails bring the learner back to. BASE_URL keeps
// this right when the app is served from a sub-folder.
const home = () => `${window.location.origin}${import.meta.env.BASE_URL}`;

export default function SignIn({ initialMode = "login", onPasswordUpdated }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setMessage("");
    setError("");
    setPassword("");
  }, [mode]);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (mode === "login") {
        const { error: failure } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (failure) throw new Error("Sign-in failed. Check your email and password, and that you confirmed your email.");
      } else if (mode === "signup") {
        const { error: failure } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: name.trim() }, emailRedirectTo: home() },
        });
        if (failure) throw new Error("Could not create the account. Try again later, or reset your password if you already have one.");
        setPassword("");
        setMessage("Check your email and open the confirmation link. Then come back here and sign in.");
      } else if (mode === "forgot") {
        await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: home() });
        setMessage("If that email has an account, a reset link is on its way. Open it in this browser.");
      } else {
        const { error: failure } = await supabase.auth.updateUser({ password });
        if (failure) throw new Error("Could not change the password. Ask for a new reset link and try again.");
        setPassword("");
        onPasswordUpdated?.();
      }
    } catch (failure) {
      setError(failure.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="screen roomy">
      <div className="brand">
        <Orb /> SpeakSmart
      </div>
      <div className="stack" style={{ gap: 8 }}>
        <h1 className="h1 big">{TITLES[mode]}</h1>
        <p className="muted" style={{ fontSize: 15, lineHeight: 1.5 }}>
          Speak English with confidence, one call a day with Lia.
        </p>
      </div>
      <form className="stack form" onSubmit={submit}>
        {mode === "signup" && (
          <label>
            Your name
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} required />
          </label>
        )}
        {mode !== "reset" && (
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={254} required />
          </label>
        )}
        {mode !== "forgot" && (
          <label>
            {mode === "reset" ? "New password" : "Password"}
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              minLength={mode === "login" ? 1 : 15}
              maxLength={128}
              required
            />
            {mode !== "login" && <span className="small muted">At least 15 characters. A short sentence you can remember works well.</span>}
          </label>
        )}
        <button type="submit" className="btn" disabled={busy}>
          {busy ? "Please wait" : BUTTONS[mode]}
        </button>
      </form>
      {error && <p role="alert" className="notice bad">{error}</p>}
      {message && <p role="status" className="notice">{message}</p>}
      <div className="stack push" style={{ gap: 0, alignItems: "center" }}>
        {mode !== "login" && mode !== "reset" && (
          <button type="button" className="link" onClick={() => setMode("login")}>I already have an account</button>
        )}
        {mode === "login" && (
          <>
            <button type="button" className="link" onClick={() => setMode("signup")}>Create an account</button>
            <button type="button" className="link" onClick={() => setMode("forgot")}>Forgot password?</button>
          </>
        )}
      </div>
    </main>
  );
}
