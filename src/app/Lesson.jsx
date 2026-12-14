import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAppData } from "./data";
import { useStartCall } from "./screens";
import { SayCard } from "./Warmup";
import { LiaFace } from "./Lia";
import { STAGE_MAP } from "./views";
import { play, setSoundsOn, soundsOn } from "./sounds";
import { LESSON_POINTS, isRight, lessonFor } from "../../shared/lesson.js";

// A lesson: one topic in small steps. See the rule, tap the right sentence,
// build one, fill a gap; then say the sentences aloud; then use them with Lia.
// A wrong answer costs nothing: the right one is shown and the step comes back
// once more at the end. Small sounds mark right, wrong and the finish; the
// learner can turn them off.
const CHEERS = ["Correct!", "Nice!", "That's it!", "Well done!", "Spot on!"];
const CONFETTI = Array.from({ length: 18 }, (_, i) => i);
export default function Lesson() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { views, setup, completeLesson } = useAppData();
  const { start, starting, error } = useStartCall();
  // A new set of sentences each day, the same ones all through today's attempt.
  const seed = useMemo(() => Math.floor(Date.now() / 86400000), []);
  const lesson = useMemo(() => lessonFor(id, { stage: STAGE_MAP[setup.stage] || "", seed }), [id, setup.stage, seed]);
  const [queue, setQueue] = useState(() => (lesson ? lesson.steps.map((step, i) => ({ ...step, key: i })) : []));
  const [done, setDone] = useState(0);
  const [given, setGiven] = useState(null); // choose/fill: a string; build: the chosen word positions
  const [checked, setChecked] = useState(null); // null, or { ok }
  const [mistakes, setMistakes] = useState(0);
  const [phase, setPhase] = useState("steps"); // steps -> say -> finished
  const [sayIndex, setSayIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState("");
  const [row, setRow] = useState(0); // right answers in a row
  const [sound, setSound] = useState(soundsOn);

  if (!lesson) {
    return (
      <main className="screen roomy" style={{ justifyContent: "center", textAlign: "center" }}>
        <h1 className="h1">Lesson not found</h1>
        <button type="button" className="btn" onClick={() => navigate("/today")}>Back to Today</button>
      </main>
    );
  }

  const total = lesson.steps.length + lesson.say.length;
  const step = queue[0];
  const progress = phase === "finished" ? 100 : Math.round(((phase === "say" ? lesson.steps.length + sayIndex : Math.min(done, lesson.steps.length)) / total) * 100);

  const finish = async () => {
    setPhase("finished");
    play("done");
    try {
      await completeLesson(lesson.id);
    } catch (failure) {
      setSaved(failure.message);
    }
  };
  const afterSteps = () => {
    if (lesson.say.length && views.capabilities?.voice) setPhase("say");
    else finish();
  };
  const check = () => {
    const answer = step.type === "build" ? given.map((i) => step.words[i]) : given;
    const ok = isRight(step, answer);
    if (!ok) setMistakes((value) => value + 1);
    setRow((value) => (ok ? value + 1 : 0));
    play(ok ? "right" : "wrong");
    setChecked({ ok, cheer: CHEERS[(done + mistakes) % CHEERS.length] });
  };
  const next = () => {
    const rest = queue.slice(1);
    // A missed step comes back once, at the end.
    const again = checked && !checked.ok && !step.retry ? [{ ...step, retry: true, key: `${step.key}r` }] : [];
    const upcoming = [...rest, ...again];
    if (!step.retry) setDone((value) => value + 1);
    setGiven(null);
    setChecked(null);
    setQueue(upcoming);
    if (!upcoming.length) afterSteps();
  };
  const nextSay = () => {
    if (sayIndex + 1 < lesson.say.length) setSayIndex((value) => value + 1);
    else finish();
  };

  const header = (
    <>
      <div className="row between">
        <button type="button" className="link" onClick={() => navigate("/today")} disabled={busy}>Close</button>
        <span className="small muted">{lesson.title}</span>
        <button type="button" className="link" aria-pressed={sound} onClick={() => { setSoundsOn(!sound); setSound(!sound); }} disabled={busy}>
          {sound ? "Sound on" : "Sound off"}
        </button>
      </div>
      <div className="lesson-bar" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Lesson progress">
        <span style={{ width: `${progress}%` }} />
      </div>
    </>
  );

  if (phase === "finished") {
    return (
      <main className="screen roomy" style={{ gap: 16 }}>
        {header}
        <div className="confetti" aria-hidden="true">
          {CONFETTI.map((i) => <span key={i} style={{ left: `${(i * 53) % 100}%`, animationDelay: `${(i % 6) * 0.12}s`, background: ["#f59e0b", "#1f7a4d", "#2563eb", "#db2777"][i % 4] }} />)}
        </div>
        <div className="stack" style={{ gap: 8, textAlign: "center", marginTop: 24 }}>
          <div className="lesson-done"><LiaFace size={104} mood="happy" /></div>
          <h1 className="h1">Lesson complete</h1>
          <p className="muted">
            {mistakes === 0 ? "Every answer right the first time." : `${mistakes} to look at again, and you got there.`} +{LESSON_POINTS} points.
          </p>
        </div>
        <section className="card" style={{ gap: 8 }}>
          <div className="card-title">Now use it with Lia</div>
          <p className="small muted">A short call on this topic. This is where it sticks: Lia listens, and helps if you slip.</p>
        </section>
        {saved && <p role="alert" className="notice bad">Your progress could not be saved: {saved}</p>}
        {error && <p role="alert" className="notice bad">{error}</p>}
        <div className="stack push" style={{ gap: 8 }}>
          <button type="button" className="btn" onClick={() => start(views.today.scenario.id, "", "", lesson.id)} disabled={!!starting}>
            {starting ? "Starting" : "Talk to Lia about it"}
          </button>
          <button type="button" className="link center" onClick={() => navigate("/today")}>Done for now</button>
        </div>
      </main>
    );
  }

  if (phase === "say") {
    const card = lesson.say[sayIndex];
    return (
      <main className="screen roomy" style={{ gap: 16 }}>
        {header}
        <h1 className="h1" style={{ fontSize: 24 }}>Now say it</h1>
        <SayCard key={card.id} card={{ id: card.id, name: card.name, right: card.right }} onBusy={setBusy} onResult={(ok) => play(ok ? "right" : "wrong")} />
        <div className="stack push" style={{ gap: 8 }}>
          <button type="button" className="btn" onClick={nextSay} disabled={busy}>
            {sayIndex + 1 < lesson.say.length ? "Next" : "Finish the lesson"}
          </button>
        </div>
      </main>
    );
  }

  const ready = step.type === "see" || (step.type === "build" ? given?.length === step.words.length : given !== null);
  const built = step.type === "build" ? (given || []) : [];
  return (
    <main className="screen roomy" style={{ gap: 16 }}>
      {header}
      {step.type === "see" && (
        <>
          <h1 className="h1" style={{ fontSize: 24 }}>{step.name}</h1>
          <section className="card" style={{ gap: 12 }}>
            <p style={{ fontSize: 16, lineHeight: 1.5 }}>{step.rule}</p>
            <div className="stack" style={{ gap: 4 }}>
              <span className="small muted">Not this</span>
              <span className="wrong-line">{step.wrong}</span>
            </div>
            <div className="stack" style={{ gap: 4 }}>
              <span className="small muted">Say this</span>
              <span style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.3 }}>{step.right}</span>
            </div>
          </section>
        </>
      )}
      {step.type === "choose" && (
        <>
          <h1 className="h1" style={{ fontSize: 24 }}>Which sentence is right?</h1>
          <div className="stack" style={{ gap: 10 }} role="group" aria-label="Choose the right sentence">
            {step.options.map((option) => (
              <button key={option} type="button" className={`answer ${checked ? (option === step.answer ? "right" : given === option ? "wrong" : "") : ""}`}
                aria-pressed={given === option} onClick={() => !checked && setGiven(option)} disabled={!!checked}>
                {option}
              </button>
            ))}
          </div>
        </>
      )}
      {step.type === "fill" && (
        <>
          <h1 className="h1" style={{ fontSize: 24 }}>Choose the missing words</h1>
          <p className="gap-line">{step.text.split("___")[0]}<span className="gap">{given || " "}</span>{step.text.split("___")[1]}</p>
          <div className="wrap" role="group" aria-label="Choose the missing words">
            {step.options.map((option) => (
              <button key={option} type="button" className={`answer chip ${checked ? (option === step.answer ? "right" : given === option ? "wrong" : "") : ""}`}
                aria-pressed={given === option} onClick={() => !checked && setGiven(option)} disabled={!!checked}>
                {option}
              </button>
            ))}
          </div>
        </>
      )}
      {step.type === "build" && (
        <>
          <h1 className="h1" style={{ fontSize: 24 }}>Put the words in order</h1>
          <div className="build-line" aria-label="Your sentence">
            {built.length === 0 && <span className="small muted">Tap the words below</span>}
            {built.map((position) => (
              <button key={position} type="button" className="answer chip" onClick={() => !checked && setGiven(built.filter((p) => p !== position))} disabled={!!checked}>
                {step.words[position]}
              </button>
            ))}
          </div>
          <div className="wrap" role="group" aria-label="Words to use">
            {step.words.map((word, position) => (
              <button key={position} type="button" className="answer chip" onClick={() => !checked && setGiven([...built, position])}
                disabled={!!checked || built.includes(position)} style={built.includes(position) ? { visibility: "hidden" } : undefined}>
                {word}
              </button>
            ))}
          </div>
        </>
      )}
      {!checked && (
        <div className="stack push" style={{ gap: 8 }}>
          {step.type === "see" ? (
            <button type="button" className="btn big" onClick={next}>Continue</button>
          ) : (
            <button type="button" className="btn big" onClick={check} disabled={!ready}>Check</button>
          )}
        </div>
      )}
      {/* The result slides up from the bottom, with the one button that moves on. */}
      {checked && (
        <>
          <div className="sheet-space" />
          <div className={`sheet ${checked.ok ? "good" : "bad"}`}>
            <div className="row" style={{ gap: 12, alignItems: "center" }} role="status">
              <LiaFace size={56} mood={checked.ok ? "happy" : "oops"} />
              <div className="stack" style={{ gap: 2 }}>
                <span className="sheet-title">{checked.ok ? `${checked.cheer}${row >= 3 ? ` ${row} in a row.` : ""}` : "Not quite"}</span>
                {!checked.ok && <span className="sheet-answer">Right answer: <b>{step.answer}</b></span>}
              </div>
            </div>
            <button type="button" className="btn big" onClick={next}>Continue</button>
          </div>
        </>
      )}
    </main>
  );
}
