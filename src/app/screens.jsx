import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { SETUP_OPTIONS, TODAY, CALL_SCRIPT, REPORT, PRACTICE, PROGRESS } from "./sample";

// Liya's mark: a circle with three voice bars.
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
      <NavLink to="/progress" end>Progress</NavLink>
      <NavLink to="/progress/profile">Profile</NavLink>
    </nav>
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

export function Welcome({ setup, onChange, onDone }) {
  const navigate = useNavigate();
  const finish = () => {
    onDone();
    navigate("/today");
  };
  return (
    <main className="screen roomy">
      <div className="brand">
        <Orb /> SpeakSmart
      </div>
      <div className="stack" style={{ gap: 8 }}>
        <h1 className="h1 big">Speak English with confidence, one call a day.</h1>
        <p className="muted" style={{ fontSize: 15, lineHeight: 1.5 }}>
          Three quick questions so Liya, your coach, can start at the right place.
        </p>
      </div>
      <ChoiceGroup label="Explain things to me in" columns={4} options={SETUP_OPTIONS.language}
        value={setup.language} onChange={(language) => onChange({ language })} />
      <ChoiceGroup label="My speaking level today" columns={3} options={SETUP_OPTIONS.level}
        value={setup.level} onChange={(level) => onChange({ level })} />
      <ChoiceGroup label="I want English for" columns={2} options={SETUP_OPTIONS.goal}
        value={setup.goal} onChange={(goal) => onChange({ goal })} />
      <div className="stack push" style={{ gap: 8 }}>
        <button type="button" className="btn" onClick={finish}>Continue</button>
        <p className="small muted" style={{ textAlign: "center" }}>
          Sign-in is not connected yet. This build uses sample data.
        </p>
      </div>
    </main>
  );
}

export function Today() {
  return (
    <>
      <main className="screen">
        <div className="row between">
          <h1 className="h1">Welcome back</h1>
          <span className="pill">{TODAY.streakDays}-day streak</span>
        </div>
        <section className="card hero" aria-label="Today's call">
          <Orb size={64} variant="inverse" />
          <div className="label" style={{ color: "#d9dafb" }}>Today's call with Liya</div>
          <div style={{ fontSize: 24, fontWeight: 800, lineHeight: 1.2 }}>{TODAY.scenario}</div>
          <p style={{ fontSize: 14, lineHeight: 1.5, color: "#e4e5fc" }}>
            About {TODAY.minutes} minutes. Liya asks, you answer by voice, and you get a report at the end.
          </p>
          <Link className="btn light" to="/call">Start call</Link>
        </section>
        <section className="card">
          <div className="eyebrow">Warm-up · 2 minutes</div>
          <div className="card-title">Say {TODAY.warmupCount} sentences from yesterday again</div>
          <Link className="link" to="/practice">Start warm-up</Link>
        </section>
        <section className="card">
          <div className="eyebrow">Yesterday's report</div>
          <div className="card-title">{TODAY.lastReport}</div>
          <Link className="link" to="/report">Open report</Link>
        </section>
        <p className="small muted" style={{ textAlign: "center" }}>
          {TODAY.freeMinutesLeft} of {TODAY.freeMinutesPerDay} free minutes left today
        </p>
      </main>
      <Tabs />
    </>
  );
}

function clock(seconds) {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export function Call() {
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const id = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <main className="screen roomy" style={{ gap: 20 }}>
      <div className="row between call-top">
        <span>{TODAY.scenario}</span>
        <span className="timer" aria-label="Call time">{clock(seconds)}</span>
      </div>
      <div className="call-stage">
        <div className="ring">
          <Orb size={124} variant="call" live={!muted} />
        </div>
        <h1 className="h1" style={{ fontSize: 22 }} aria-live="polite">
          {muted ? "You are muted" : "Liya is listening"}
        </h1>
      </div>
      {CALL_SCRIPT.map((line) => (
        <div key={line.who} className={`bubble ${line.who === "Liya" ? "liya" : "you"}`}>
          <span className="who">{line.who}</span>
          <span>{line.text}</span>
        </div>
      ))}
      {typing && (
        <form className="type-box" onSubmit={(event) => event.preventDefault()}>
          <label htmlFor="typed" style={{ position: "absolute", left: -9999 }}>Type your answer</label>
          <input id="typed" placeholder="Type your answer" autoComplete="off" />
          <button type="submit" className="call-btn" style={{ padding: "0 16px", minHeight: 48 }}>Send</button>
        </form>
      )}
      <div className="call-controls push">
        <button type="button" className="call-btn" aria-pressed={muted} onClick={() => setMuted((value) => !value)}>
          {muted ? "Unmute" : "Mute"}
        </button>
        <button type="button" className="call-btn" aria-pressed={typing} onClick={() => setTyping((value) => !value)}>
          Type instead
        </button>
        <Link className="call-btn end" to="/report">End call</Link>
      </div>
    </main>
  );
}

export function Report() {
  return (
    <main className="screen roomy" style={{ gap: 18, paddingTop: 20 }}>
      <Link className="link" to="/today" style={{ alignSelf: "flex-start" }}>Back to Today</Link>
      <div className="stack" style={{ gap: 4 }}>
        <h1 className="h1" style={{ fontSize: 28 }}>Call report</h1>
        <p className="muted" style={{ fontSize: 14 }}>
          {REPORT.scenario} · {REPORT.minutes} minutes · {REPORT.when}
        </p>
      </div>
      <section className="card good">
        <div className="label" style={{ color: "var(--good)", fontWeight: 800 }}>What went well</div>
        {REPORT.wentWell.map((line) => (
          <p key={line} style={{ fontSize: 15, lineHeight: 1.45 }}>{line}</p>
        ))}
      </section>
      <h2 className="h2" style={{ fontSize: 18 }}>Three things to fix</h2>
      {REPORT.fixes.map((fix) => (
        <section key={fix.right} className="card" style={{ padding: 16 }}>
          <div className="wrong"><span style={{ position: "absolute", left: -9999 }}>You said: </span>{fix.wrong}</div>
          <div className="right"><span style={{ position: "absolute", left: -9999 }}>Better: </span>{fix.right}</div>
          <p className="small muted">{fix.rule}</p>
        </section>
      ))}
      <div className="stack" style={{ gap: 4 }}>
        <h2 className="h2" style={{ fontSize: 18 }}>Say it again</h2>
        <p className="small muted">Measured from your voice, only on sentences you repeated.</p>
      </div>
      {REPORT.repeats.map((repeat) => (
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
        <Link className="btn" to="/practice">Practise these now</Link>
        <Link className="link center" to="/today">Done</Link>
      </div>
    </main>
  );
}

export function Practice() {
  const [index, setIndex] = useState(0);
  const total = PRACTICE.drills.length;
  return (
    <>
      <main className="screen">
        <h1 className="h1">Practice</h1>
        <section className="card focus" aria-label="Say it again drill">
          <div className="eyebrow" style={{ color: "var(--primary-deep)" }}>
            Say it again · {index + 1} of {total}
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.25 }} aria-live="polite">
            {PRACTICE.drills[index]}
          </div>
          <p className="small muted">Listening and recording are not connected yet in this build.</p>
          <div className="choices c2" style={{ gap: 10, marginTop: 4 }}>
            <button type="button" className="btn ghost mid" disabled>Listen</button>
            <button type="button" className="btn mid" onClick={() => setIndex((value) => (value + 1) % total)}>
              Next
            </button>
          </div>
        </section>
        <h2 className="h2">Your mistakes</h2>
        <div className="list">
          {PRACTICE.mistakes.map((mistake) => (
            <div key={mistake.title}>
              <span className="item-title">{mistake.title}</span>
              <span className="item-sub">{mistake.note}</span>
            </div>
          ))}
        </div>
        <h2 className="h2">Saved words</h2>
        <div className="wrap">
          {PRACTICE.words.map((word) => (
            <span key={word} className="pill word">{word}</span>
          ))}
        </div>
        <h2 className="h2">Scenarios</h2>
        <div className="scenarios">
          {PRACTICE.scenarios.map((scenario) => (
            <Link key={scenario} className="scenario" to="/call">{scenario}</Link>
          ))}
        </div>
      </main>
      <Tabs />
    </>
  );
}

export function Progress({ setup, onReset }) {
  const peak = Math.max(...PROGRESS.week.map((day) => day.minutes), 1);
  const summary = PROGRESS.week.map((day) => `${day.day} ${day.minutes}`).join(", ");
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname === "/progress/profile") document.getElementById("profile")?.scrollIntoView();
  }, [pathname]);
  return (
    <>
      <main className="screen">
        <h1 className="h1">Progress</h1>
        <div className="stats">
          {PROGRESS.stats.map((stat) => (
            <div key={stat.label} className="stat">
              <b>{stat.value}</b>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
        <section className="card" style={{ gap: 14 }}>
          <div className="label" style={{ fontSize: 15, fontWeight: 800 }}>Minutes spoken each day</div>
          <div className="bars" role="img" aria-label={`Minutes spoken: ${summary}`}>
            {PROGRESS.week.map((day) => (
              <div
                key={day.day}
                className={`bar ${day.minutes === 0 ? "zero" : ""}`}
                title={`${day.day}: ${day.minutes} minutes`}
                style={{ height: day.minutes === 0 ? 3 : Math.round((day.minutes / peak) * 110) }}
              />
            ))}
          </div>
          <div className="days" aria-hidden="true">
            {PROGRESS.week.map((day) => (
              <div key={day.day}>{day.short}</div>
            ))}
          </div>
        </section>
        <section className="card" style={{ gap: 4 }}>
          <div className="label" style={{ fontSize: 15, fontWeight: 800 }}>Say-it-again score</div>
          <div className="trend">
            <b>{PROGRESS.score.now}</b>
            <span>{PROGRESS.score.change}</span>
          </div>
          <p className="small muted">Average out of 10, from repeated sentences only.</p>
        </section>
        <h2 className="h2">Recent calls</h2>
        <div className="list">
          {PROGRESS.calls.map((call) => (
            <Link key={call.title} to="/report">
              <span className="item-title">{call.title}</span>
              <span className="item-sub">{call.note}</span>
            </Link>
          ))}
        </div>
        <h2 className="h2" id="profile">Profile</h2>
        <div className="list">
          <div className="row between">
            <span className="item-title">Explanations in</span>
            <span className="muted" style={{ fontSize: 14 }}>{setup.language}</span>
          </div>
          <div className="row between">
            <span className="item-title">Daily reminder</span>
            <span className="muted" style={{ fontSize: 14 }}>{PROGRESS.reminder}</span>
          </div>
          <div className="row between">
            <span>
              <span className="item-title">{PROGRESS.plan.name}</span>
              <span className="item-sub">{PROGRESS.plan.allowance}</span>
            </span>
            <span className="muted" style={{ fontSize: 14, fontWeight: 700 }}>{PROGRESS.plan.upgrade}</span>
          </div>
          <div>
            <button type="button" className="link" onClick={onReset}>Change my setup answers</button>
          </div>
        </div>
      </main>
      <Tabs />
    </>
  );
}
