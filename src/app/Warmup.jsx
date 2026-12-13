import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppData } from "./data";
import { useStartCall } from "./screens";
import { request } from "../coach/api";
import { playback, record, toBase64, toWav, unlockAudio } from "../coach/voice";
import { saidIt } from "../../shared/learning.js";

// The warm-up before a call: see today's pattern, hear the right sentence, say
// it, and only then talk to Lia. It gives a beginner something to stand on
// before the open conversation. Everything here uses sentences from the guide,
// so the learner's attempt can be compared with a known sentence.
const BUSY = { speaking: "Lia is saying it", starting: "Getting the microphone ready", recording: "Listening. Say it now", checking: "Checking" };

export default function Warmup() {
  const { views } = useAppData();
  const navigate = useNavigate();
  // The call style chosen on Today travels with the learner through the warm-up.
  const style = useLocation().state?.style || "";
  const { start, starting, error } = useStartCall();
  const cards = views.today.warmup?.cards || [];
  const canSpeak = !!views.capabilities?.voice;
  const [index, setIndex] = useState(0);
  const [state, setState] = useState("idle");
  const [result, setResult] = useState(null);
  const [problem, setProblem] = useState("");
  const capture = useRef(null);
  const sound = useRef(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      capture.current?.cancel();
      sound.current?.stop();
    };
  }, []);

  if (!cards.length) {
    return (
      <main className="screen roomy" style={{ justifyContent: "center", textAlign: "center" }}>
        <h1 className="h1">No warm-up today</h1>
        <button type="button" className="btn" onClick={() => navigate("/today")}>Back to Today</button>
      </main>
    );
  }
  const card = cards[index];
  const last = index === cards.length - 1;
  const busy = state !== "idle";
  const beginCall = () => start(views.today.scenario.id, "", style);

  async function hear() {
    if (busy) return;
    unlockAudio();
    setProblem("");
    setState("speaking");
    try {
      const { audio } = await request("voice/speak", { text: card.right, language: "en-IN", pace: 0.85 });
      if (!alive.current) return;
      const player = playback(audio);
      sound.current = player;
      await player.done;
      sound.current = null;
    } catch (failure) {
      if (alive.current) setProblem(failure.message);
    } finally {
      if (alive.current) setState("idle");
    }
  }

  async function say() {
    if (capture.current) {
      capture.current.stop();
      return;
    }
    if (busy) return;
    unlockAudio();
    setProblem("");
    setResult(null);
    setState("starting");
    try {
      const recording = await record({});
      capture.current = recording;
      if (alive.current) setState("recording");
      const blob = await recording.done;
      capture.current = null;
      if (!alive.current || !blob) return;
      setState("checking");
      const { text } = await request("voice/transcribe", { audio: await toBase64(blob), mimeType: blob.type, language: "en-IN" });
      if (!alive.current) return;
      if (!text.trim()) throw new Error("No speech was recognised. Please try again.");
      // How clearly it was said, measured against the sentence on the card.
      let clarity = null;
      if (views.capabilities?.pronunciation) {
        try {
          const wav = await toWav(blob);
          if (wav) clarity = await request("voice/pronounce", { audio: await toBase64(wav), text: card.right });
        } catch {
          // No score this time; the attempt still counts.
        }
      }
      if (!alive.current) return;
      setResult({ heard: text, ok: saidIt(text, card.right), score: typeof clarity?.score === "number" ? clarity.score : null, weak: Array.isArray(clarity?.weak) ? clarity.weak : [] });
    } catch (failure) {
      capture.current = null;
      if (alive.current) setProblem(failure.message);
    } finally {
      if (alive.current) setState("idle");
    }
  }

  const next = () => {
    setResult(null);
    setProblem("");
    setIndex((value) => value + 1);
  };

  return (
    <main className="screen roomy" style={{ gap: 16 }}>
      <div className="row between">
        <h1 className="h1">Warm-up</h1>
        <span className="pill word">{index + 1} of {cards.length}</span>
      </div>
      <p className="muted">See the pattern, hear it, say it. Then talk to Lia.</p>
      <section className="card" style={{ gap: 12 }}>
        <div className="eyebrow">{card.name}</div>
        <p style={{ fontSize: 15, lineHeight: 1.5 }}>{card.rule}</p>
        <div className="stack" style={{ gap: 4 }}>
          <span className="small muted">Not this</span>
          <span className="wrong-line">{card.wrong}</span>
        </div>
        <div className="stack" style={{ gap: 4 }}>
          <span className="small muted">Say this</span>
          <span style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.3 }}>{card.right}</span>
        </div>
        {canSpeak && (
          <div className="row" style={{ gap: 10 }}>
            <button type="button" className="btn ghost" style={{ flex: 1 }} onClick={hear} disabled={busy}>Hear it</button>
            <button type="button" className="btn" style={{ flex: 1 }} onClick={say} disabled={busy && state !== "recording"} aria-pressed={state === "recording"}>
              {state === "recording" ? "Done" : "Say it"}
            </button>
          </div>
        )}
        {busy && <p className="small muted" role="status">{BUSY[state]}</p>}
        {result && (
          <div className="stack" style={{ gap: 6 }} role="status">
            <p className={`notice ${result.ok ? "" : "bad"}`}>
              {result.ok ? "That's it. Well said." : "Not quite yet. Listen once more and try again."}
            </p>
            <p className="small muted">Lia heard: {result.heard}</p>
            {result.score !== null && (
              <p className="small muted">
                How it sounded: {Math.round(result.score / 10)} out of 10.
                {result.weak.length ? ` Say these clearly: ${result.weak.join(", ")}.` : " Every word was clear."}
              </p>
            )}
          </div>
        )}
        {problem && <p role="alert" className="notice bad">{problem}</p>}
      </section>
      {error && <p role="alert" className="notice bad">{error}</p>}
      <div className="stack push" style={{ gap: 8 }}>
        {last ? (
          <button type="button" className="btn" onClick={beginCall} disabled={!!starting || busy}>
            {starting ? "Starting" : "Start the call with Lia"}
          </button>
        ) : (
          <button type="button" className="btn" onClick={next} disabled={busy}>Next pattern</button>
        )}
        {!last && (
          <button type="button" className="link center" onClick={beginCall} disabled={!!starting || busy}>
            Skip to the call
          </button>
        )}
        <button type="button" className="link center" onClick={() => navigate("/today")} disabled={busy}>Back</button>
      </div>
    </main>
  );
}
