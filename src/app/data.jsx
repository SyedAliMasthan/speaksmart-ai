import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "../config/supabase";
import { useAuth } from "../hooks/useAuth";
import { coach } from "../coach/api";
import { DEFAULT_SETUP, MEMORY } from "./sample";
import { GOAL_MAP, LEVEL_MAP, STAGE_MAP, liveViews, sampleViews, setupFromProfile, stageLabel } from "./views";

export { SAMPLE_REPORT, reportView } from "./views";

// "live" when the build has a Supabase project configured; otherwise the app
// runs on the sample content in sample.js and says so on screen.
export const LIVE = !!supabase;

const STORE_KEY = "speaksmart.setup.v1";

function loadSampleSetup() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (saved && typeof saved === "object") return { ...DEFAULT_SETUP, ...saved, done: saved.done === true };
  } catch {
    // Unreadable storage falls back to the defaults.
  }
  return { ...DEFAULT_SETUP, done: false };
}

const DataContext = createContext(null);

export function AppDataProvider({ children }) {
  const { user, loading: authLoading, error: authError, signOut } = useAuth();
  const [overview, setOverview] = useState(null);
  const [sampleLessons, setSampleLessons] = useState([]);
  const [status, setStatus] = useState(LIVE ? "loading" : "ready");
  const [error, setError] = useState("");
  const [sampleSetup, setSampleSetup] = useState(loadSampleSetup);
  const [redo, setRedo] = useState(false);
  const [sampleMemory, setSampleMemory] = useState(MEMORY);
  // "auto" matches Lia's speed to the learner's; kept on the device.
  const [voiceSpeed, setVoiceSpeedState] = useState(() => {
    try {
      const saved = localStorage.getItem("speaksmart.voice-speed");
      return ["auto", "slow", "normal"].includes(saved) ? saved : "auto";
    } catch {
      return "auto";
    }
  });

  const refresh = useCallback(async () => {
    if (!LIVE) return;
    setError("");
    try {
      setOverview(await coach("overview"));
      setStatus("ready");
    } catch (failure) {
      setError(failure.message);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    if (!LIVE) return;
    if (!user) {
      setOverview(null);
      setStatus("loading");
      return;
    }
    setStatus("loading");
    refresh();
  }, [user?.id, refresh]);

  useEffect(() => {
    if (LIVE) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(sampleSetup));
    } catch {
      // Private browsing may refuse storage; the app still works for this visit.
    }
  }, [sampleSetup]);

  const value = useMemo(() => {
    const saveSetup = async (setup) => {
      if (!LIVE) {
        setSampleSetup({ ...setup, done: true });
        return;
      }
      await coach("profile", {
        native_language: setup.language,
        level: LEVEL_MAP[setup.level],
        goal: GOAL_MAP[setup.goal],
        daily_minutes: 10,
      });
      // Who is learning is kept with the learner's name, beside Lia's note.
      if (setup.stage && STAGE_MAP[setup.stage]) await coach("memory-settings", { stage: STAGE_MAP[setup.stage] });
      await refresh();
      setRedo(false);
    };
    // mode "level" starts a level check instead of an ordinary call.
    // style: "talk" (a relaxed chat), "lesson" (the default) or "push" (harder).
    // focusId: the topic of a lesson just finished, so the call practises it.
    const startCall = async (scenarioId, mode = "", style = "", focusId = "") => {
      if (!LIVE) return "sample";
      const sessionId = crypto.randomUUID();
      await coach("start", { sessionId, scenarioId, ...(mode ? { mode } : {}), ...(style && style !== "lesson" ? { style } : {}), ...(focusId ? { focusId } : {}) });
      return sessionId;
    };
    // Marks a lesson as finished. In the sample build it is remembered for the visit only.
    const completeLesson = async (id) => {
      if (!LIVE) {
        setSampleLessons((current) => (current.includes(id) ? current : [...current, id]));
        return;
      }
      await coach("memory-settings", { lessonDone: id });
      await refresh();
    };
    // The learner's name and the date they are working towards. Pass only what changes.
    const saveAbout = async (about) => {
      if (!LIVE) return;
      await coach("memory-settings", about);
      await refresh();
    };
    const forgetMemory = async () => {
      if (!LIVE) {
        setSampleMemory(null);
        return;
      }
      await coach("forget");
      await refresh();
    };
    // Whether Lia may open a call with "Last time you told me...".
    const setMentionLastCall = async (on) => {
      if (!LIVE) {
        setSampleMemory((current) => (current ? { ...current, quiet: !on } : current));
        return;
      }
      await coach("memory-settings", { mentionLastCall: on });
      await refresh();
    };
    // Deletes the account and everything stored for it, then signs this device out.
    const deleteAccount = async () => {
      await coach("delete-account", { confirm: "DELETE" });
      try {
        for (const key of Object.keys(localStorage)) if (key.startsWith("speaksmart.")) localStorage.removeItem(key);
      } catch {
        // Nothing stored, or storage unavailable.
      }
      try {
        await signOut();
      } catch {
        // The sign-in no longer exists on the server; the device copy goes on reload.
      }
    };
    const profile = LIVE ? overview?.profile || null : sampleSetup.done ? sampleSetup : null;
    return {
      live: LIVE,
      user,
      authLoading: LIVE && authLoading,
      authError,
      signOut,
      status,
      error,
      refresh,
      hasProfile: !!profile && !redo,
      setup: LIVE ? { ...setupFromProfile(overview?.profile), stage: stageLabel(overview?.you?.stage) } : sampleSetup,
      redoSetup: () => (LIVE ? setRedo(true) : setSampleSetup((current) => ({ ...current, done: false }))),
      saveSetup,
      startCall,
      saveAbout,
      completeLesson,
      you: LIVE ? overview?.you || { name: "", goalDate: "", stage: "", lessons: [] } : { name: "", goalDate: "", stage: "", lessons: sampleLessons },
      // What Lia has noted about this learner, or null when she remembers nothing.
      memory: LIVE ? overview?.memory || null : sampleMemory,
      forgetMemory,
      deleteAccount,
      setMentionLastCall,
      voiceSpeed,
      setVoiceSpeed: (value) => {
        setVoiceSpeedState(value);
        try {
          localStorage.setItem("speaksmart.voice-speed", value);
        } catch {
          // Kept for this visit only.
        }
      },
      views: LIVE ? (overview ? liveViews(overview) : null) : sampleViews(sampleLessons),
    };
  }, [user, authLoading, authError, signOut, status, error, refresh, overview, sampleSetup, redo, sampleMemory, voiceSpeed, sampleLessons]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useAppData() {
  const context = useContext(DataContext);
  if (!context) throw new Error("useAppData requires AppDataProvider");
  return context;
}
