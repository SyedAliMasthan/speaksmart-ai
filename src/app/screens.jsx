import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate, useParams } from "react-router-dom";
import { SETUP_OPTIONS, SAMPLE_LINES } from "./sample";
import { SAMPLE_REPORT, reportView, useAppData } from "./data";
import { LEVEL_MAP, STAGE_MAP } from "./views";
import { liaPace, speakingMeasures } from "../../shared/learning.js";
import { coach, request } from "../coach/api";
import { playback, testTone, unlockAudio } from "../coach/voice";
import useConversation from "../coach/useConversation";

// Lia's mark: a circle with three voice bars.
export function Orb({ size = 36, variant = "", live = false }) {
  const bar = Math.max(3, Math.round(size / 13));
  const heights = [0.22, 0.44, 0.31];
  return (
    <span
      className={`orb ${variant} ${live ? "live" : ""}`}
      style={{ width: size, height: size, gap: bar }}
      aria-hidden="true"
    >
      {heights.map((h, i) => (
        <span key={i} style={{ width: bar, height: Math.round(size * h) }} />
      ))}
    </span>
  );
}

export function Tabs() {
  return (
    <nav className="tabs" aria-label="Main">
      <NavLink to="/today">Today</NavLink>
      <NavLink to="/practice">Practice</NavLink>
      <NavLink to="/progress">Progress</NavLink>
      <NavLink to="/profile">Profile</NavLink>
    </nav>
  );
}

export function Message({ title, text, action, onAction, busy = false }) {
  return (
    <main className="screen roomy" style={{ justifyContent: "center", textAlign: "center" }}>
      <div style={{ alignSelf: "center" }}><Orb size={64} live={busy} /></div>
      <h1 className="h1">{title}</h1>
      {text && <p className="muted" role={busy ? "status" : "alert"}>{text}</p>}
      {action && <button type="button" className="btn" onClick={onAction}>{action}</button>}
    </main>
  );
}

function ChoiceGroup({ label, options, value, onChange, columns }) {
  return (
    <div className="stack" style={{ gap: 8 }} role="group" aria-label={label}>
      <div className="label">{label}</div>
      <div className={`choices c${columns}`}>
        {options.map((option) => (
          <button
            key={option}
            type="button"
            className="choice"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Welcome() {
  const { live, setup: saved, saveSetup } = useAppData();
  const navigate = useNavigate();
  const [setup, setSetup] = useState({ language: saved.language, level: saved.level, goal: saved.goal, stage: saved.stage || "" });
  const student = setup.stage === "At school";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const change = (patch) => setSetup((current) => ({ ...current, ...patch }));
  const finish = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await saveSetup(setup);
      navigate("/today");
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  };
  return (
    <main className="screen roomy">
      <div className="brand">
        <Orb /> SpeakSmart
      </div>
      <div className="stack" style={{ gap: 8 }}>
        <h1 className="h1 big">Speak English with confidence, one call a day.</h1>
        <p className="muted" style={{ fontSize: 15, lineHeight: 1.5 }}>
          A few quick questions so Lia, your coach, can start at the right place.
        </p>
      </div>
      <ChoiceGroup label="I am" columns={2} options={SETUP_OPTIONS.stage}
        value={setup.stage} onChange={(stage) => change(stage === "At school" ? { stage, goal: SETUP_OPTIONS.goal[0] } : { stage })} />
      <ChoiceGroup label="Explain things to me in" columns={4} options={SETUP_OPTIONS.language}
        value={setup.language} onChange={(language) => change({ language })} />
      <ChoiceGroup label="My speaking level today" columns={3} options={SETUP_OPTIONS.level}
        value={setup.level} onChange={(level) => change({ level })} />
      {!student && (
        <ChoiceGroup label="I want English for" columns={2} options={SETUP_OPTIONS.goal}
          value={setup.goal} onChange={(goal) => change({ goal })} />
      )}
      {error && <p role="alert" className="notice bad">{error}</p>}
      <div className="stack push" style={{ gap: 8 }}>
        <button type="button" className="btn" onClick={finish} disabled={busy || !setup.stage}>
          {busy ? "Saving" : setup.stage ? "Continue" : "Choose who is learning"}
        </button>
        {!live && (
          <p className="small muted" style={{ textAlign: "center" }}>
            Sign-in is not connected in this build. It uses sample data.
          </p>
        )}
      </div>
    </main>
  );
}

// Starts a call for a scenario, then opens the call screen for the new session.
export function useStartCall() {
  const { startCall } = useAppData();
  const navigate = useNavigate();
  const [starting, setStarting] = useState("");
  const [error, setError] = useState("");
  const start = async (scenarioId, mode = "", style = "", focusId = "") => {
    unlockAudio(); // the tap that starts a call also allows sound for the call
    if (starting) return;
    setStarting(mode || scenarioId);
    setError("");
    try {
      navigate(`/call/${await startCall(scenarioId, mode, style, focusId)}`);
    } catch (failure) {
      setError(failure.message);
      setStarting("");
    }
  };
  return { start, starting, error };
}

// How the learner wants today's call to go. Asked before every call, because
// the right call for a tired evening is not the right call for a good morning.
const STYLES = [
  ["talk", "Just talk", "A relaxed chat about anything. Lia does not stop you; the fixes wait for your report."],
  ["lesson", "Today's lesson", "Today's topic, with hints and corrections as you go."],
  ["push", "Push me", "Harder questions and longer answers."],
];

// A one-line form to tell Lia your name.
function NameCard() {
  const { saveAbout } = useAppData();
  const [name, setName] = useState("");
  const [state, setState] = useState("");
  const save = async (event) => {
    event.preventDefault();
    if (!name.trim() || state === "busy") return;
    setState("busy");
    try {
      await saveAbout({ name: name.trim() });
    } catch (failure) {
      setState(failure.message);
    }
  };
  return (
    <form className="card stack form" style={{ gap: 10 }} onSubmit={save}>
      <label>
        What should Lia call you?
        <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="given-name" maxLength={24} placeholder="Your first name" />
      </label>
      <button type="submit" className="btn ghost" disabled={!name.trim() || state === "busy"}>{state === "busy" ? "Saving" : "Save"}</button>
      {state && state !== "busy" && <p role="alert" className="notice bad">{state}</p>}
    </form>
  );
}

// Asked once of learners who set up before this question existed.
function StageCard() {
  const { saveAbout } = useAppData();
  const [state, setState] = useState("");
  const choose = async (label) => {
    if (state === "busy") return;
    setState("busy");
    try {
      await saveAbout({ stage: STAGE_MAP[label] });
    } catch (failure) {
      setState(failure.message);
    }
  };
  return (
    <section className="card" style={{ gap: 10 }}>
      <div className="card-title">Who is learning?</div>
      <p className="small muted">So Lia talks about your world: school, college, work or home.</p>
      <div className="choices c2">
        {SETUP_OPTIONS.stage.map((label) => (
          <button key={label} type="button" className="choice" onClick={() => choose(label)} disabled={state === "busy"}>{label}</button>
        ))}
      </div>
      {state && state !== "busy" && <p role="alert" className="notice bad">{state}</p>}
    </section>
  );
}

export function Today() {
  const { views, live, you } = useAppData();
  const { today } = views;
  const { start, starting, error } = useStartCall();
  const [style, setStyle] = useState("lesson");
  const lesson = style !== "talk";
  return (
    <>
      <main className="screen">
        <div className="row between">
          <h1 className="h1">{today.heading}{today.name ? `, ${today.name}` : ""}</h1>
          <span className="wrap" style={{ justifyContent: "flex-end" }}>
            <span className="pill">{today.streakDays ? `${today.streakDays}-day streak` : "Start your streak today"}</span>
            {today.points > 0 && <span className="pill word">{today.points} points</span>}
          </span>
        </div>
        <section className="card hero" aria-label="Today's call">
          <Orb size={64} variant="inverse" />
          <div className="label" style={{ color: "#d9dafb" }}>Today's call with Lia</div>
          <div style={{ fontSize: 24, fontWeight: 800, lineHeight: 1.2 }}>{today.scenario.title}</div>
          <p style={{ fontSize: 14, lineHeight: 1.5, color: "#e4e5fc" }}>
            About {today.scenario.minutes} minutes. Lia asks, you answer by voice, and you get a report at the end.
          </p>
          <div className="stack" style={{ gap: 8 }} role="group" aria-label="How are you today?">
            <span className="focus-label" style={{ color: "#d9dafb" }}>How are you today?</span>
            <div className="choices c3">
              {STYLES.map(([id, label]) => (
                <button key={id} type="button" className="choice" aria-pressed={style === id} onClick={() => setStyle(id)}>{label}</button>
              ))}
            </div>
            <span style={{ fontSize: 13, lineHeight: 1.45, color: "#e4e5fc" }}>{STYLES.find(([id]) => id === style)[2]}</span>
          </div>
          {today.focus && lesson && (
            <div className="focus-note">
              <span className="focus-label">Today's focus</span>
              <span className="focus-title">{today.focus.title}</span>
              <span className="focus-aim">{today.focus.aim}</span>
              {today.review && <span className="focus-aim">Lia starts with a quick review: {today.review.name}.</span>}
            </div>
          )}
          {today.lesson && !today.lesson.done && lesson && (today.warmup?.suggested || you.stage === "school") ? (
            <>
              <Link className="btn light" to={`/lesson/${today.lesson.id}`}>Start with the lesson · 4 minutes</Link>
              <button type="button" className="link on-night light" onClick={() => start(today.scenario.id, "", style)} disabled={!!starting}>
                {starting ? "Starting" : "Skip to the call"}
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn light" onClick={() => start(today.scenario.id, "", style)} disabled={!!starting}>
                {starting ? "Starting" : lesson ? "Start call" : "Start talking"}
              </button>
              {today.lesson && lesson && <Link className="link on-night light" to={`/lesson/${today.lesson.id}`}>{today.lesson.done ? "Do the lesson again" : "Do the 4-minute lesson first"}: {today.lesson.title}</Link>}
            </>
          )}
        </section>
        {live && !you.stage && <StageCard />}
        {live && !today.name && <NameCard />}
        {today.plan?.length > 0 && (
          <section className="card" aria-label="Your plan">
            <div className="eyebrow">Your plan{today.goal ? ` · ${today.goal.days === 0 ? "your goal date is today" : `${today.goal.days} day${today.goal.days === 1 ? "" : "s"} to your goal date`}` : ""}</div>
            <div className="card-title">Next for you</div>
            <div className="stack" style={{ gap: 10 }}>
              {today.plan.map((topic, i) => (
                <div key={topic.id}>
                  <span className="item-title">{i + 1}. {topic.title}</span>
                  <span className="item-sub">{topic.reason}</span>
                </div>
              ))}
            </div>
            <p className="small muted">Chosen from your own calls: what you slip on comes first.</p>
          </section>
        )}
        {today.retell && (
          <section className="card">
            <div className="eyebrow">Tell it again · about 5 minutes</div>
            <div className="card-title">Tell the same story, better</div>
            <p className="small muted">{today.retell.line} Telling it a second time is one of the quickest ways to sound more fluent.</p>
            <button type="button" className="link" onClick={() => start(today.scenario.id, "retell")} disabled={!!starting}>
              {starting === "retell" ? "Starting" : "Tell it again"}
            </button>
          </section>
        )}
        {today.path && (
          <section className="card" aria-label="Your path">
            <div className="eyebrow">Your path · {today.path.level}</div>
            <div className="card-title">{today.lesson ? `${today.lesson.finished} of ${today.lesson.total} lessons done · ` : ""}{today.path.practised} of {today.path.total} topics practised</div>
            <PathDots steps={today.path.steps} />
            <Link className="link" to="/progress">See your path</Link>
          </section>
        )}
        {error && <p role="alert" className="notice bad">{error}</p>}
        {today.levelCheck?.due && (
          <section className="card">
            <div className="eyebrow">Level check · about 5 minutes</div>
            <div className="card-title">
              {today.levelCheck.last ? "Time to check your level again" : "Find your real level"}
            </div>
            <p className="small muted">
              Six questions, easiest first. Lia does not correct you until the end.
              {today.levelCheck.last ? ` Last result: ${today.levelCheck.last.level}, ${today.levelCheck.last.when.toLowerCase()}.` : ""}
            </p>
            <button type="button" className="link" onClick={() => start(today.scenario.id, "level")} disabled={!!starting}>
              {starting === "level" ? "Starting" : "Start level check"}
            </button>
          </section>
        )}
        {today.warmupCount > 0 && (
          <section className="card">
            <div className="eyebrow">Earlier fixes · 2 minutes</div>
            <div className="card-title">
              Say {today.warmupCount} corrected sentence{today.warmupCount === 1 ? "" : "s"} again
            </div>
            <Link className="link" to="/practice">Practise them</Link>
          </section>
        )}
        {today.lastReport && (
          <section className="card">
            <div className="eyebrow">{today.lastReport.label}</div>
            <div className="card-title">{today.lastReport.text}</div>
            <Link className="link" to={`/report/${today.lastReport.id}`}>Open report</Link>
          </section>
        )}
        {today.allowance && (
          <p className="small muted" style={{ textAlign: "center" }}>
            {today.allowance.left} of {today.allowance.perDay} free minutes left today
          </p>
        )}
      </main>
      <Tabs />
    </>
  );
}

const STEP_LABEL = { strong: "Strong", practised: "Practised", new: "Not started" };
// One dot for each topic on the learner's path; today's has a ring.
function PathDots({ steps }) {
  return (
    <div className="path" role="img" aria-label={steps.map((step) => `${step.title}: ${step.today ? "today, " : ""}${STEP_LABEL[step.state]}`).join("; ")}>
      {steps.map((step) => (
        <span key={step.id} className={`step ${step.state} ${step.today ? "today" : ""}`} title={step.title} />
      ))}
    </div>
  );
}

function clock(seconds) {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function CallFrame({ title, seconds, status, live, children, controls }) {
  return (
    <main className="screen roomy" style={{ gap: 20 }}>
      <div className="row between call-top">
        <span>{title}</span>
        <span className="timer" aria-label="Call time">{clock(seconds)}</span>
      </div>
      <div className="call-stage">
        <div className="ring">
          <Orb size={124} variant="call" live={live} />
        </div>
        <h1 className="h1" style={{ fontSize: 22 }} aria-live="polite">{status}</h1>
      </div>
      {children}
      <div className="call-controls push">{controls}</div>
    </main>
  );
}

// Sample call: Lia's lines are a fixed script, so the preview can be tried
// without a server. No microphone and no network are used.
function SampleCall() {
  const { views } = useAppData();
  const [seconds, setSeconds] = useState(0);
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState("");
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  useEffect(() => {
    const id = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const send = (event) => {
    event.preventDefault();
    if (thinking || !draft.trim()) return;
    setAnswer(draft.trim());
    setDraft("");
    setThinking(true);
    setTimeout(() => {
      setStep((value) => Math.min(value + 1, SAMPLE_LINES.length - 1));
      setThinking(false);
    }, 900);
  };
  return (
    <CallFrame
      title={views.today.scenario.title}
      seconds={seconds}
      status={thinking ? "Lia is thinking" : "Your turn"}
      live={thinking}
      controls={
        <>
          <button type="button" className="call-btn primary" disabled>Speak</button>
          <button type="button" className="call-btn" aria-pressed="true" disabled>Type instead</button>
          <Link className="call-btn end" to="/report/sample">End call</Link>
        </>
      }
    >
      <div className="bubble liya">
        <span className="who">Lia</span>
        <span>{SAMPLE_LINES[step]}</span>
      </div>
      {answer && (
        <div className="bubble you">
          <span className="who">You</span>
          <span>{answer}</span>
        </div>
      )}
      <p className="small" style={{ color: "var(--night-muted)", textAlign: "center" }}>
        Sample conversation. Lia's lines here are a fixed script, not AI, and the microphone is off.
      </p>
      <form className="type-box" onSubmit={send}>
        <label htmlFor="typed" className="hidden-label">Type your answer</label>
        <input id="typed" placeholder="Type your answer" autoComplete="off" maxLength={2000}
          value={draft} onChange={(event) => setDraft(event.target.value)} />
        <button type="submit" className="call-btn" style={{ padding: "0 16px", minHeight: 48 }} disabled={thinking || !draft.trim()}>
          Send
        </button>
      </form>
    </CallFrame>
  );
}

const CALL_STATUS = {
  loading: "Connecting",
  ready: "Your turn",
  starting: "Getting the microphone ready",
  recording: "Lia is listening. Speak now",
  transcribing: "Working out what you said",
  thinking: "Lia is thinking",
  speaking: "Lia is speaking. Wait, or tap Answer now",
  saving: "Preparing your report",
  completed: "Call finished",
  error: "Could not open this call",
};

function LiveCall({ sessionId }) {
  const navigate = useNavigate();
  const { refresh, views, setup, voiceSpeed } = useAppData();
  // Lia's speed for each reply: from how fast the learner has spoken in this
  // call so far, else in their recent calls, else from their level.
  const [typing, setTyping] = useState(false);
  // Hands-free is the normal way to talk: Lia listens after she speaks. It can
  // be turned off for a noisy place, and the choice is remembered.
  const [handsFree, setHandsFree] = useState(() => {
    try {
      return localStorage.getItem("speaksmart.hands-free") !== "off";
    } catch {
      return true;
    }
  });
  const toggleHandsFree = () => {
    setHandsFree((value) => {
      try {
        localStorage.setItem("speaksmart.hands-free", value ? "off" : "on");
      } catch {
        // Not remembered; still works for this call.
      }
      return !value;
    });
  };
  const call = useConversation(sessionId, {
    handsFree: handsFree && !typing,
    score: !!views?.capabilities?.pronunciation,
    pace: (transcript, speech) =>
      liaPace({
        wordsPerMinute: speakingMeasures(transcript, speech)?.words_per_minute ?? views?.progress.pace?.now ?? null,
        level: LEVEL_MAP[setup.level],
        setting: voiceSpeed,
      }),
  });
  const spokeOpening = useRef(false);
  const { session, state } = call;

  useEffect(() => {
    if (state === "completed") refresh().finally(() => navigate(`/report/${sessionId}`, { replace: true }));
  }, [state, sessionId]);

  if (state === "error" && !session) {
    return <Message title={CALL_STATUS.error} text={call.error} action="Back to Today" onAction={() => navigate("/today")} />;
  }

  const transcript = session?.transcript || [];
  const lastLia = [...transcript].reverse().find((turn) => turn.role === "assistant");
  const lastYou = [...transcript].reverse().find((turn) => turn.role === "user");
  const answers = session?.revision || 0;
  const waiting = ["starting", "thinking", "transcribing", "saving", "loading"].includes(state);
  const recording = state === "recording";
  const openingPending = !spokeOpening.current && answers === 0 && state === "ready";

  const speak = () => {
    unlockAudio();
    // The first tap plays Lia's opening line, since browsers only allow sound
    // after the learner has touched the page. The next tap records.
    if (openingPending && lastLia) {
      spokeOpening.current = true;
      call.repeat(lastLia.content);
      return;
    }
    spokeOpening.current = true;
    call.listen();
  };
  const end = () => {
    if (answers < 2) {
      call.stop();
      navigate("/today");
      return;
    }
    call.complete();
  };

  return (
    <CallFrame
      title={session?.profile?.mode === "level" ? "Level check" : session?.profile?.mode === "retell" ? "Tell it again" : session?.profile?.style === "talk" ? "Just talking with Lia" : session?.profile?.focus?.title ? `Focus: ${session.profile.focus.title}` : "Call with Lia"}
      seconds={call.seconds}
      status={state === "ready" && call.idle ? "Tap Speak when you are ready" : CALL_STATUS[state] || "Your turn"}
      live={recording || state === "speaking"}
      controls={
        <>
          <button type="button" className="call-btn primary" aria-pressed={recording} onClick={speak} disabled={waiting}>
            {recording ? "Done" : openingPending ? "Hear Lia" : state === "speaking" ? "Answer now" : "Speak"}
          </button>
          <button type="button" className="call-btn" aria-pressed={typing} onClick={() => setTyping((value) => !value)} disabled={waiting}>
            Type instead
          </button>
          <button type="button" className="call-btn end" onClick={end} disabled={state === "saving" || state === "loading"}>
            {answers < 2 ? "Leave" : "End call"}
          </button>
        </>
      }
    >
      {answers === 0 && session?.profile?.focus?.example && session.profile.mode !== "level" && !session.profile.review && (
        <div className="bubble fix">
          <span className="who">What it sounds like</span>
          <span style={{ fontWeight: 700 }}>{session.profile.focus.example}</span>
        </div>
      )}
      {lastYou?.correction?.stage === "translated" && (
        <div className="bubble fix">
          <span className="who">In English</span>
          <span style={{ fontWeight: 700 }}>{lastYou.content}</span>
          <button type="button" className="link on-night" onClick={() => { unlockAudio(); call.repeat(lastYou.content); }} disabled={waiting || recording}>
            Hear it
          </button>
        </div>
      )}
      {lastYou?.correction?.stage === "hint" && (
        <div className="bubble fix">
          <span className="who">Try that sentence again</span>
          <span style={{ fontWeight: 700 }}>{lastYou.correction.hint}</span>
          <span className="small">Lia will tell you the answer if it is still not right.</span>
        </div>
      )}
      {lastYou?.correction?.self_corrected && (
        <div className="bubble fix">
          <span className="who">You fixed it yourself</span>
          <span style={{ fontWeight: 700 }}>{lastYou.content}</span>
        </div>
      )}
      {lastYou && call.scores[lastYou.turn_id] && (
        <div className="bubble fix">
          <span className="who">How it sounded</span>
          <span style={{ fontWeight: 700 }}>{Math.round(call.scores[lastYou.turn_id].score / 10)} out of 10</span>
          <span className="small">
            {call.scores[lastYou.turn_id].weak.length
              ? `Say these again clearly: ${call.scores[lastYou.turn_id].weak.join(", ")}`
              : "Every word was clear."}
          </span>
        </div>
      )}
      {lastYou?.correction?.corrected && !lastYou.correction.silent && (
        <div className="bubble fix">
          <span className="who">Say it like this</span>
          <span style={{ fontWeight: 700 }}>{lastYou.correction.corrected}</span>
          {lastYou.correction.explanation && <span className="small">{lastYou.correction.explanation}</span>}
          <button type="button" className="link on-night" onClick={() => { unlockAudio(); call.repeat(lastYou.correction.corrected); }} disabled={waiting || recording}>
            Hear it
          </button>
        </div>
      )}
      {lastLia && (
        <div className="bubble liya">
          <span className="who">Lia</span>
          <span>{lastLia.content}</span>
          {answers > 0 && (
            <button type="button" className="link on-night light" onClick={() => { unlockAudio(); call.repeat(lastLia.content); }} disabled={waiting || recording || state === "speaking"}>
              Hear Lia again
            </button>
          )}
        </div>
      )}
      {(lastYou || call.draft) && (
        <div className="bubble you">
          <span className="who">You</span>
          <span>
            {state === "transcribing" || state === "thinking"
              ? call.draft || lastYou?.content
              : lastYou?.correction?.stage === "translated"
                ? lastYou.correction.native
                : lastYou?.content || call.draft}
          </span>
        </div>
      )}
      {call.error && <p role="alert" className="notice bad on-night">{call.error}</p>}
      {!typing && (
        <p className="small" style={{ color: "var(--night-muted)", textAlign: "center" }}>
          {handsFree ? "Hands-free: Lia listens when she finishes speaking. " : "Hands-free is off: tap Speak for each answer. "}
          <button type="button" className="link on-night light" onClick={toggleHandsFree} aria-pressed={handsFree}>
            {handsFree ? "Turn off" : "Turn on"}
          </button>
        </p>
      )}
      {answers < 2 && state === "ready" && !call.error && (
        <p className="small" style={{ color: "var(--night-muted)", textAlign: "center" }}>
          Answer at least twice to get a report at the end.
        </p>
      )}
      {typing && (
        <form
          className="type-box"
          onSubmit={(event) => {
            event.preventDefault();
            unlockAudio();
            spokeOpening.current = true;
            call.send(call.draft);
          }}
        >
          <label htmlFor="typed" className="hidden-label">Type your answer</label>
          <input id="typed" placeholder="Type your answer" autoComplete="off" maxLength={2000}
            value={call.draft} onChange={(event) => call.setDraft(event.target.value)} disabled={waiting} />
          <button type="submit" className="call-btn" style={{ padding: "0 16px", minHeight: 48 }} disabled={waiting || !call.draft.trim()}>
            Send
          </button>
        </form>
      )}
    </CallFrame>
  );
}

export function Call() {
  const { live } = useAppData();
  const { id } = useParams();
  return live ? <LiveCall key={id} sessionId={id} /> : <SampleCall />;
}

// Copies the whole call as text, so a learner or parent can share exactly what
// was said when something felt wrong.
function CopyCall({ text }) {
  const [state, setState] = useState("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("Copied. Paste it wherever you like.");
    } catch {
      // Older phones and some in-app browsers: select the text for a manual copy.
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      let done = false;
      try { done = document.execCommand("copy"); } catch { done = false; }
      area.remove();
      setState(done ? "Copied. Paste it wherever you like." : "Could not copy on this phone.");
    }
  };
  return (
    <div className="stack" style={{ gap: 4 }}>
      <button type="button" className="link center" onClick={copy}>Copy this call as text</button>
      {state && <p className="small muted" role="status" style={{ textAlign: "center" }}>{state}</p>}
    </div>
  );
}

export function Report() {
  const { live, setup, saveSetup } = useAppData();
  const { id } = useParams();
  const navigate = useNavigate();
  const [view, setView] = useState(live ? null : SAMPLE_REPORT);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [savingLevel, setSavingLevel] = useState(false);
  const [levelSaved, setLevelSaved] = useState(false);
  const useLevel = async () => {
    setSavingLevel(true);
    setError("");
    try {
      await saveSetup({ language: setup.language, goal: setup.goal, level: view.levelCheck.level });
      setLevelSaved(true);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSavingLevel(false);
    }
  };

  useEffect(() => {
    if (!live) return undefined;
    const controller = new AbortController();
    setError("");
    setView(null);
    coach("session", { sessionId: id }, controller.signal)
      .then(({ session }) => {
        if (session.status !== "completed") navigate(`/call/${id}`, { replace: true });
        else setView(reportView(session));
      })
      .catch((failure) => {
        if (!controller.signal.aborted) setError(failure.message);
      });
    return () => controller.abort();
  }, [live, id, attempt]);

  if (error) return <Message title="Could not open this report" text={error} action="Try again" onAction={() => setAttempt((value) => value + 1)} />;
  if (!view) return <Message title="Opening your report" busy />;

  return (
    <main className="screen roomy" style={{ gap: 18, paddingTop: 20 }}>
      <Link className="link" to="/today" style={{ alignSelf: "flex-start" }}>Back to Today</Link>
      <div className="stack" style={{ gap: 4 }}>
        <h1 className="h1" style={{ fontSize: 28 }}>Call report</h1>
        <p className="muted" style={{ fontSize: 14 }}>
          {view.scenario} · {view.minutes} minute{view.minutes === 1 ? "" : "s"} · {view.when}
        </p>
      </div>
      {view.levelCheck && (
        <section className="card focus" aria-label="Your level">
          <div className="eyebrow" style={{ color: "var(--primary-deep)" }}>Your level today</div>
          <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.25 }}>{view.levelCheck.level}</div>
          {view.levelCheck.reason && <p className="small muted">{view.levelCheck.reason}</p>}
          {view.levelCheck.level === setup.level ? (
            <p className="small muted">This matches the level Lia already uses with you.</p>
          ) : levelSaved ? (
            <p className="notice">Lia will now use this level.</p>
          ) : (
            <button type="button" className="btn mid" onClick={useLevel} disabled={savingLevel}>
              {savingLevel ? "Saving" : `Use this level (now ${setup.level})`}
            </button>
          )}
          <p className="small muted">Judged by AI from six answers. It is a guide for practice, not a certificate.</p>
        </section>
      )}
      {view.summary && <p style={{ fontSize: 15, lineHeight: 1.5 }}>{view.summary}</p>}
      {view.wentWell.length > 0 && (
        <section className="card good">
          <div className="label" style={{ color: "var(--good)", fontWeight: 800 }}>What went well</div>
          {view.wentWell.map((line) => (
            <p key={line} style={{ fontSize: 15, lineHeight: 1.45 }}>{line}</p>
          ))}
        </section>
      )}
      <h2 className="h2" style={{ fontSize: 18 }}>
        {view.fixes.length ? "Things to fix" : "Nothing to fix this time"}
      </h2>
      {view.fixes.map((fix) => (
        <section key={fix.right} className="card" style={{ padding: 16 }}>
          <div className="wrong"><span className="hidden-label">You said: </span>{fix.wrong}</div>
          <div className="right"><span className="hidden-label">Better: </span>{fix.right}</div>
          {fix.rule && <p className="small muted">{fix.rule}</p>}
        </section>
      ))}
      {view.nextSteps.length > 0 && (
        <>
          <h2 className="h2" style={{ fontSize: 18 }}>What to do next</h2>
          <div className="list">
            {view.nextSteps.map((step) => (
              <div key={step}><span style={{ fontSize: 15, lineHeight: 1.45 }}>{step}</span></div>
            ))}
          </div>
        </>
      )}
      {view.translated?.length > 0 && (
        <>
          <h2 className="h2" style={{ fontSize: 18 }}>Said in your language</h2>
          <p className="small muted">Lia answered in English. Here is how to say each one.</p>
          {view.translated.map((item) => (
            <section key={item.english} className="card" style={{ padding: 16 }}>
              {item.native && <div className="small muted" lang={item.language || undefined}>{item.native}</div>}
              <div className="right">{item.english}</div>
            </section>
          ))}
        </>
      )}
      {view.style === "talk" && view.fixes.length > 0 && (
        <p className="small muted">This was a just-talk call, so Lia kept these for now instead of stopping you.</p>
      )}
      {view.words?.length > 0 && (
        <>
          <h2 className="h2" style={{ fontSize: 18 }}>Words to try next time</h2>
          {view.words.map((item) => (
            <section key={item.word} className="card" style={{ padding: 16, gap: 6 }}>
              <div style={{ fontSize: 17, fontWeight: 800 }}>{item.word}</div>
              <div className="small muted">{item.meaning}</div>
              {item.example && <div style={{ fontSize: 15 }}>{item.example}</div>}
            </section>
          ))}
        </>
      )}
      {view.selfCorrected > 0 && (
        <p className="notice">
          You fixed {view.selfCorrected} sentence{view.selfCorrected === 1 ? "" : "s"} yourself after a hint.
        </p>
      )}
      {view.speaking && (
        <>
          <h2 className="h2" style={{ fontSize: 18 }}>How you spoke</h2>
          <div className="stats">
            <div className="stat"><b>{view.speaking.words_per_minute}</b><span>Words a minute</span></div>
            <div className="stat"><b>{view.speaking.longest_pause_seconds}s</b><span>Longest pause</span></div>
            <div className="stat"><b>{view.speaking.fillers_per_100_words}</b><span>Fillers per 100 words</span></div>
          </div>
          <p className="small muted">
            Measured on your phone across {view.speaking.answers} spoken answer{view.speaking.answers === 1 ? "" : "s"}. Fluent
            speakers usually talk at about 120 to 150 words a minute; clear matters more than fast.
          </p>
        </>
      )}
      <div className="stack" style={{ gap: 4 }}>
        <h2 className="h2" style={{ fontSize: 18 }}>Say it again</h2>
        <p className="small muted">
          {view.repeats
            ? "Measured from your voice, only on sentences you repeated."
            : "Pronunciation scores are not available yet. This report is based on the words of your answers."}
        </p>
      </div>
      {(view.repeats || []).map((repeat) => (
        <section key={repeat.sentence} className="card" style={{ padding: 16, gap: 10 }}>
          <div className="row between">
            <div style={{ fontSize: 15, fontWeight: 700 }}>{repeat.sentence}</div>
            <div className={`score ${repeat.score >= 8 ? "high" : "mid"}`}>{repeat.score} / 10</div>
          </div>
          {repeat.words.length === 0 ? (
            <p className="small muted">Every word was clear.</p>
          ) : (
            <div className="wrap">
              <span className="small muted">Words to work on</span>
              {repeat.words.map((word) => (
                <span key={word} className="pill" style={{ minHeight: 28 }}>{word}</span>
              ))}
            </div>
          )}
        </section>
      ))}
      <div className="stack push" style={{ gap: 8 }}>
        {view.fixes.length > 0 && <Link className="btn" to="/practice">Practise these now</Link>}
        <Link className={view.fixes.length ? "link center" : "btn"} to="/today">Done</Link>
        {view.text && <CopyCall text={view.text} />}
      </div>
    </main>
  );
}

export function Practice() {
  const { views, setup, voiceSpeed } = useAppData();
  const { practice } = views;
  const { start, starting, error: startError } = useStartCall();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const total = practice.drills.length;
  const sentence = practice.drills[index % Math.max(total, 1)];

  const listen = async () => {
    unlockAudio();
    if (playing || !sentence) return;
    setPlaying(true);
    setError("");
    try {
      const pace = liaPace({ wordsPerMinute: views.progress.pace?.now ?? null, level: LEVEL_MAP[setup.level], setting: voiceSpeed });
      const { audio } = await request("voice/speak", { text: sentence.slice(0, 600), language: "en-IN", pace });
      if ((await playback(audio).done) === "blocked") throw new Error("Audio could not play on this device.");
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPlaying(false);
    }
  };

  return (
    <>
      <main className="screen">
        <h1 className="h1">Practice</h1>
        {total > 0 ? (
          <section className="card focus" aria-label="Say it again drill">
            <div className="eyebrow" style={{ color: "var(--primary-deep)" }}>
              Say it again · {(index % total) + 1} of {total}
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.25 }} aria-live="polite">{sentence}</div>
            <p className="small muted">
              {practice.canListen ? "Listen, then say it aloud yourself." : "Read it aloud yourself. Listening is not connected in this build."}
            </p>
            {error && <p role="alert" className="notice bad">{error}</p>}
            <div className="choices c2" style={{ gap: 10, marginTop: 4 }}>
              <button type="button" className="btn ghost mid" onClick={listen} disabled={!practice.canListen || playing}>
                {playing ? "Playing" : "Listen"}
              </button>
              <button type="button" className="btn mid" onClick={() => setIndex((value) => (value + 1) % total)}>
                Next
              </button>
            </div>
          </section>
        ) : (
          <section className="card">
            <div className="card-title">No sentences to repeat yet</div>
            <p className="small muted">After your first call, the sentences Lia corrected appear here.</p>
          </section>
        )}
        {practice.mistakes.length > 0 && (
          <>
            <h2 className="h2">Your mistakes</h2>
            <div className="list">
              {practice.mistakes.map((mistake) => (
                <div key={mistake.title}>
                  <span className="item-title">{mistake.title}</span>
                  <span className="item-sub">{mistake.note}</span>
                </div>
              ))}
            </div>
          </>
        )}
        {practice.words && (
          <>
            <h2 className="h2">Saved words</h2>
            <div className="wrap">
              {practice.words.map((word) => (
                <span key={word} className="pill word">{word}</span>
              ))}
            </div>
          </>
        )}
        <h2 className="h2">Scenarios</h2>
        {startError && <p role="alert" className="notice bad">{startError}</p>}
        <div className="scenarios">
          {practice.scenarios.map((scenario) => (
            <button key={scenario.title} type="button" className="scenario" onClick={() => start(scenario.id)} disabled={!!starting}>
              {scenario.title}
            </button>
          ))}
        </div>
      </main>
      <Tabs />
    </>
  );
}

const STATUS_LABEL = { learning: "Learning", improving: "Improving", mastered: "Mastered", strong: "Strong" };

export function Progress() {
  const { views } = useAppData();
  const { progress } = views;
  const peak = Math.max(...progress.week.map((day) => day.minutes), 1);
  const summary = progress.week.map((day) => `${day.day} ${day.minutes}`).join(", ");
  return (
    <>
      <main className="screen">
        <h1 className="h1">Progress</h1>
        <div className="stats">
          {progress.stats.map((stat) => (
            <div key={stat.label} className="stat">
              <b>{stat.value}</b>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
        <section className="card" style={{ gap: 14 }}>
          <div className="label" style={{ fontSize: 15, fontWeight: 800 }}>Minutes spoken each day</div>
          <div className="bars" role="img" aria-label={`Minutes spoken: ${summary}`}>
            {progress.week.map((day, i) => (
              <div
                key={i}
                className={`bar ${day.minutes === 0 ? "zero" : ""}`}
                title={`${day.day}: ${day.minutes} minutes`}
                style={{ height: day.minutes === 0 ? 3 : Math.max(6, Math.round((day.minutes / peak) * 110)) }}
              />
            ))}
          </div>
          <div className="days" aria-hidden="true">
            {progress.week.map((day, i) => (
              <div key={i}>{day.short}</div>
            ))}
          </div>
        </section>
        {progress.path && (
          <>
            <h2 className="h2">Your path · {progress.path.level}</h2>
            <div className="list">
              {progress.path.steps.map((step, i) => (
                <Link key={step.id} className="row between" to={`/lesson/${step.id}`}>
                  <span className="row" style={{ gap: 12 }}>
                    <span className={`step ${step.state} ${step.today ? "today" : ""}`} aria-hidden="true" />
                    <span>
                      <span className="item-title">{i + 1}. {step.title}</span>
                      <span className="item-sub">{step.lesson ? "Lesson done" : "Lesson · 4 minutes"}{step.today ? " · today's topic" : ""}</span>
                    </span>
                  </span>
                  <span className="small muted">{STEP_LABEL[step.state]}</span>
                </Link>
              ))}
            </div>
            <p className="small muted">
              Tap a topic to do its lesson. A topic is practised once you have used its patterns in a call, and strong when you get them right.
            </p>
          </>
        )}
        {progress.points > 0 && (
          <section className="card" style={{ gap: 4 }}>
            <div className="label" style={{ fontSize: 15, fontWeight: 800 }}>Points</div>
            <div className="trend">
              <b>{progress.points}</b>
            </div>
            <p className="small muted">
5 for every lesson, 10 for every call, 2 each time you use a pattern correctly, 5 when you fix a sentence yourself, 3 for a repeat that sounds clear. Mistakes never cost points.
            </p>
          </section>
        )}
        {progress.score && (
          <section className="card" style={{ gap: 4 }}>
            <div className="label" style={{ fontSize: 15, fontWeight: 800 }}>Say-it-again score</div>
            <div className="trend">
              <b>{progress.score.now}</b>
              <span>{progress.score.change}</span>
            </div>
            <p className="small muted">Average out of 10, from repeated sentences only.</p>
          </section>
        )}
        {progress.weekly?.length > 0 && (
          <>
            <h2 className="h2">This week against last week</h2>
            <div className="list">
              {progress.weekly.map((line) => (
                <div key={line}><span style={{ fontSize: 15, lineHeight: 1.45 }}>{line}</span></div>
              ))}
            </div>
          </>
        )}
        {progress.patterns?.length > 0 && (
          <>
            <h2 className="h2">What you are working on</h2>
            <div className="list">
              {progress.patterns.map((pattern) => (
                <div key={pattern.name} className="row between">
                  <span>
                    <span className="item-title">{pattern.name}</span>
                    <span className="item-sub">Right {pattern.right} of {pattern.total} times</span>
                  </span>
                  <span className={`status ${pattern.status}`}>{STATUS_LABEL[pattern.status]}</span>
                </div>
              ))}
            </div>
          </>
        )}
        {progress.pace && (
          <section className="card" style={{ gap: 4 }}>
            <div className="label" style={{ fontSize: 15, fontWeight: 800 }}>Speaking pace</div>
            <div className="trend">
              <b>{progress.pace.now}</b>
              <span>words a minute in your last spoken call</span>
            </div>
            {progress.pace.before !== null && (
              <p className="small muted">It was {progress.pace.before} at the start of your last {progress.pace.calls} spoken calls.</p>
            )}
          </section>
        )}
        <h2 className="h2">Recent calls</h2>
        {progress.calls.length > 0 ? (
          <div className="list">
            {progress.calls.map((call, i) => (
              <Link key={i} to={`/report/${call.id}`}>
                <span className="item-title">{call.title}</span>
                <span className="item-sub">{call.note}</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="small muted">Your finished calls appear here.</p>
        )}
      </main>
      <Tabs />
    </>
  );
}

export function Profile() {
  const { live, views, setup, redoSetup, signOut, user, memory, forgetMemory, deleteAccount, setMentionLastCall, voiceSpeed, setVoiceSpeed, you, saveAbout } = useAppData();
  const [aboutName, setAboutName] = useState(you.name);
  const [aboutDate, setAboutDate] = useState(you.goalDate);
  const [aboutStage, setAboutStage] = useState(setup.stage || "");
  const [aboutState, setAboutState] = useState("");
  const saveYou = async (event) => {
    event.preventDefault();
    setAboutState("busy");
    try {
      await saveAbout({ name: aboutName.trim(), goalDate: aboutDate || "", ...(aboutStage ? { stage: STAGE_MAP[aboutStage] } : {}) });
      setAboutState("saved");
    } catch (failure) {
      setAboutState(failure.message);
    }
  };
  const [deleting, setDeleting] = useState("");
  const [typed, setTyped] = useState("");
  const removeAccount = async (event) => {
    event.preventDefault();
    if (typed.trim() !== "DELETE" || deleting === "busy") return;
    setDeleting("busy");
    setError("");
    try {
      await deleteAccount();
      window.location.assign(import.meta.env.BASE_URL);
    } catch (failure) {
      setError(failure.message);
      setDeleting("open");
    }
  };
  const yourPace = views.progress.pace?.now ?? null;
  const paceNow = liaPace({ wordsPerMinute: yourPace, level: LEVEL_MAP[setup.level], setting: voiceSpeed });
  const [switching, setSwitching] = useState(false);
  const toggleMention = async () => {
    setSwitching(true);
    setError("");
    try {
      await setMentionLastCall(memory.quiet === true);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSwitching(false);
    }
  };
  const { progress } = views;
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [sound, setSound] = useState("");
  const [forgetting, setForgetting] = useState("");
  const forget = async () => {
    // Two taps: the first asks, the second erases. Erasing cannot be undone.
    if (forgetting !== "ask") {
      setForgetting("ask");
      return;
    }
    setForgetting("busy");
    setError("");
    try {
      await forgetMemory();
      setForgetting("");
    } catch (failure) {
      setError(failure.message);
      setForgetting("");
    }
  };
  const checkSound = async () => {
    unlockAudio();
    setSound("Playing a short tone");
    const result = await testTone().done;
    setSound(result === "ended" ? "Tone finished. If you heard nothing, check the volume and the silent switch." : "This device refused to play sound.");
  };
  const leave = async () => {
    setError("");
    try {
      await signOut();
      navigate("/");
    } catch (failure) {
      setError(failure.message);
    }
  };
  return (
    <>
      <main className="screen">
        <h1 className="h1">Profile</h1>
        {live && (
          <>
            <h2 className="h2">About you</h2>
            <form className="card stack form" style={{ gap: 12 }} onSubmit={saveYou}>
              <label>
                Your name (Lia will use it)
                <input value={aboutName} onChange={(event) => { setAboutName(event.target.value); setAboutState(""); }} autoComplete="given-name" maxLength={24} />
              </label>
              <ChoiceGroup label="I am" columns={2} options={SETUP_OPTIONS.stage} value={aboutStage} onChange={(value) => { setAboutStage(value); setAboutState(""); }} />
              <label>
                A date you are working towards (interview, exam, trip)
                <input type="date" value={aboutDate} onChange={(event) => { setAboutDate(event.target.value); setAboutState(""); }} />
              </label>
              <button type="submit" className="btn ghost" disabled={aboutState === "busy"}>{aboutState === "busy" ? "Saving" : aboutState === "saved" ? "Saved" : "Save"}</button>
              {aboutState && !["busy", "saved"].includes(aboutState) && <p role="alert" className="notice bad">{aboutState}</p>}
            </form>
          </>
        )}
        <h2 className="h2">Your setup</h2>
        <div className="list">
          {user?.email && (
            <div className="row between">
              <span className="item-title">Signed in as</span>
              <span className="muted" style={{ fontSize: 14, overflowWrap: "anywhere", textAlign: "right" }}>{user.email}</span>
            </div>
          )}
          <div className="row between">
            <span className="item-title">Explanations in</span>
            <span className="muted" style={{ fontSize: 14 }}>{setup.language}</span>
          </div>
          <div className="row between">
            <span className="item-title">Level and goal</span>
            <span className="muted" style={{ fontSize: 14, textAlign: "right" }}>{setup.level} · {setup.goal}</span>
          </div>
          {progress.reminder && (
            <div className="row between">
              <span className="item-title">Daily reminder</span>
              <span className="muted" style={{ fontSize: 14 }}>{progress.reminder}</span>
            </div>
          )}
          {progress.plan && (
            <div className="row between">
              <span>
                <span className="item-title">{progress.plan.name}</span>
                <span className="item-sub">{progress.plan.allowance}</span>
              </span>
              <span className="muted" style={{ fontSize: 14, fontWeight: 700 }}>{progress.plan.upgrade}</span>
            </div>
          )}
          <div className="stack" style={{ gap: 8 }} role="group" aria-label="Lia's speaking speed">
            <span>
              <span className="item-title">Lia's speaking speed</span>
              <span className="item-sub">
                {voiceSpeed === "auto"
                  ? yourPace
                    ? `Matched to you: you speak about ${yourPace} words a minute, so Lia speaks at ${Math.round(paceNow * 100)}% of normal speed.`
                    : `Matched to you. Until Lia has heard you, she uses your level: ${Math.round(paceNow * 100)}% of normal speed.`
                  : `Fixed at ${Math.round(paceNow * 100)}% of normal speed.`}
              </span>
            </span>
            <div className="choices c3">
              {[["auto", "Match me"], ["slow", "Slow"], ["normal", "Normal"]].map(([value, label]) => (
                <button key={value} type="button" className="choice" aria-pressed={voiceSpeed === value} onClick={() => setVoiceSpeed(value)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <button type="button" className="link" onClick={checkSound}>Test sound</button>
            {sound && <span className="item-sub" role="status">{sound}</span>}
          </div>
          <div>
            <button type="button" className="link" onClick={() => { redoSetup(); navigate("/"); }}>
              Change my setup answers
            </button>
          </div>
          {live && (
            <div>
              <button type="button" className="link" onClick={leave}>Sign out</button>
            </div>
          )}
        </div>
        <h2 className="h2">What Lia remembers</h2>
        {memory ? (
          <div className="list">
            {memory.last_call && (
              <div>
                <span className="item-sub" style={{ marginTop: 0 }}>Your last call</span>
                <span style={{ fontSize: 15, lineHeight: 1.45 }}>{memory.last_call}</span>
              </div>
            )}
            {memory.about?.length > 0 && (
              <div>
                <span className="item-sub" style={{ marginTop: 0 }}>About you</span>
                {memory.about.map((item) => (
                  <span key={item} style={{ display: "block", fontSize: 15, lineHeight: 1.45 }}>{item}</span>
                ))}
              </div>
            )}
            {memory.working_on?.length > 0 && (
              <div>
                <span className="item-sub" style={{ marginTop: 0 }}>What you are working on</span>
                {memory.working_on.map((item) => (
                  <span key={item} style={{ display: "block", fontSize: 15, lineHeight: 1.45 }}>{item}</span>
                ))}
              </div>
            )}
            {memory.avoid?.length > 0 && (
              <div>
                <span className="item-sub" style={{ marginTop: 0 }}>Lia will not bring up</span>
                {memory.avoid.map((item) => (
                  <span key={item} style={{ display: "block", fontSize: 15, lineHeight: 1.45 }}>{item}</span>
                ))}
              </div>
            )}
            <div className="row between">
              <span>
                <span className="item-title">Mention my last call</span>
                <span className="item-sub">
                  {memory.quiet ? "Off. Lia starts each call fresh." : "On. Lia says it once, at the start of your next call."}
                </span>
              </span>
              <button type="button" className="link" role="switch" aria-checked={!memory.quiet} onClick={toggleMention} disabled={switching}>
                {switching ? "Saving" : memory.quiet ? "Turn on" : "Turn off"}
              </button>
            </div>
            <div>
              <button type="button" className="link" onClick={forget} disabled={forgetting === "busy"}>
                {forgetting === "ask" ? "Tap again to erase this for good" : forgetting === "busy" ? "Erasing" : "Forget everything"}
              </button>
            </div>
          </div>
        ) : (
          <p className="small muted">
            Nothing yet. After each finished call, Lia keeps a short note so the next call can pick up where you left off.
          </p>
        )}
        {live && (
          <>
            <h2 className="h2">Delete my account</h2>
            {deleting === "" ? (
              <div className="list">
                <div>
                  <span className="item-sub" style={{ marginTop: 0 }}>
                    Removes your account and everything stored for it: your calls, reports, progress and what Lia remembers. This cannot be undone.
                  </span>
                  <button type="button" className="link danger" onClick={() => setDeleting("open")}>Delete my account</button>
                </div>
              </div>
            ) : (
              <form className="stack form card" onSubmit={removeAccount}>
                <label>
                  Type DELETE to confirm
                  <input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoCapitalize="characters" maxLength={10} />
                </label>
                <button type="submit" className="btn danger" disabled={typed.trim() !== "DELETE" || deleting === "busy"}>
                  {deleting === "busy" ? "Deleting" : "Delete everything for good"}
                </button>
                <button type="button" className="link center" onClick={() => { setDeleting(""); setTyped(""); }} disabled={deleting === "busy"}>
                  Keep my account
                </button>
              </form>
            )}
          </>
        )}
        {error && <p role="alert" className="notice bad">{error}</p>}
      </main>
      <Tabs />
    </>
  );
}
