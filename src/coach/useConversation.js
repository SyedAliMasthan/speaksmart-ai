import { useCallback, useEffect, useRef, useState } from "react";
import { coach, request, speakInParts } from "./api";
import { playback, record, toBase64, toWav } from "./voice";
import { awaitingRepeat } from "../../shared/learning.js";
// options.pace(transcript, speech) may return how fast Lia should speak (see
// liaPace); it is asked afresh for every reply, so her speed follows the call.
export default function useConversation(sessionId, options = {}) {
  const settings = useRef(options);
  settings.current = options;
  const [session, setSession] = useState(null);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [level, setLevel] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const current = useRef(null);
  const active = useRef(null);
  const recording = useRef(null);
  const sound = useRef(null);
  const pendingTurn = useRef(null);
  const busy = useRef(false);
  const secondsRef = useRef(0);
  // Timings of the answers spoken in this call, sent with the final report.
  const speech = useRef([]);
  // Pronunciation of sentences said again after a hint, by turn. Kept in state
  // for the screen and in a ref for the final report.
  const [scores, setScores] = useState({});
  // Hands-free: true after Lia listened by herself and nobody spoke, so the
  // screen can say "tap Speak when you are ready" instead of listening forever.
  const [idle, setIdle] = useState(false);
  // Hands-free calls: once Lia has finished speaking she listens by herself, so
  // the learner talks back as in a real call instead of pressing a button each
  // turn. Skipped if anything else happened meanwhile (stop, end, a new action).
  function listenNext(controller) {
    if (!settings.current.handsFree || controller.signal.aborted) return;
    setTimeout(() => {
      if (active.current !== controller || busy.current || recording.current) return;
      if (!settings.current.handsFree || current.current?.status !== "active") return;
      listen(true);
    }, 350);
  }
  const scored = useRef(new Map());
  const scoring = useRef(false);
  // Runs beside the conversation and never holds it up: if the phone cannot
  // convert the recording, or the score is slow or fails, the call carries on.
  async function scoreSaid(blob, text, turnId) {
    if (scoring.current) return;
    scoring.current = true;
    try {
      const wav = await toWav(blob);
      if (!wav) return;
      const result = await request("voice/pronounce", { audio: await toBase64(wav), text });
      if (typeof result?.score !== "number") return;
      const pron = { score: result.score, weak: Array.isArray(result.weak) ? result.weak : [] };
      scored.current.set(turnId, pron);
      setScores((previous) => ({ ...previous, [turnId]: pron }));
    } catch {
      // No score for this sentence.
    } finally {
      scoring.current = false;
    }
  }
  const update = (value) => {
    current.current = value;
    setSession(value);
  };
  const cancel = useCallback(() => {
    active.current?.abort();
    active.current = null;
    recording.current?.cancel();
    recording.current = null;
    sound.current?.stop();
    sound.current = null;
    busy.current = false;
    setLevel(0);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    active.current = controller;
    busy.current = true;
    setState("loading");
    setError("");
    coach("session", { sessionId }, controller.signal)
      .then(({ session: value }) => {
        if (controller.signal.aborted) return;
        update(value);
        setState(value.status === "completed" ? "completed" : "ready");
        setSeconds(value.duration_seconds || 0);
        secondsRef.current = value.duration_seconds || 0;
      })
      .catch((e) => {
        if (!controller.signal.aborted) {
          setError(e.message);
          setState("error");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) busy.current = false;
      });
    return cancel;
  }, [sessionId, cancel]);
  useEffect(() => {
    if (!session || session.status === "completed") return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") {
        secondsRef.current = Math.min(secondsRef.current + 1, 3600);
        setSeconds(secondsRef.current);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [session?.id, session?.status]);
  // Lia's reply arrives as one or two pieces of sound. The first plays as soon
  // as it is here; the second follows it without the learner waiting for both.
  async function speakText(text, controller) {
    setState("speaking");
    const waiting = [];
    let wake = null;
    let ended = false;
    let failure = null;
    const nudge = () => { const go = wake; wake = null; go?.(); };
    speakInParts(
      {
        text: text.slice(0, 600),
        language: "en-IN",
        ...(settings.current.pace ? { pace: settings.current.pace(current.current?.transcript || [], speech.current) } : {}),
      },
      controller.signal,
      (part) => { waiting.push(part); nudge(); },
    ).then(() => { ended = true; nudge(); }, (error) => { failure = error; ended = true; nudge(); });
    let played = 0;
    for (;;) {
      if (!waiting.length && !ended) await new Promise((resolve) => { wake = resolve; });
      if (controller.signal.aborted) return;
      const part = waiting.shift();
      if (!part) {
        if (ended) {
          // Nothing could be spoken at all: say so. If only the second part
          // failed, the words are still on screen.
          if (failure && !played) throw failure;
          return;
        }
        continue;
      }
      const player = playback(part.audio, part.type);
      sound.current = player;
      const result = await player.done;
      sound.current = null;
      if (result === "blocked")
        throw new Error(
          "Audio could not play. Your tutor’s reply is available in the transcript.",
        );
      // The learner tapped to answer: the rest is not spoken.
      if (result === "stopped") return;
      played += 1;
    }
  }
  // native = { language, original } when the learner spoke another language and
  // `text` is the English the app made of it.
  async function send(text, voice = false, timing = null, native = null) {
    if (
      busy.current ||
      !text.trim() ||
      !current.current ||
      current.current.status !== "active"
    )
      return;
    busy.current = true;
    let spoke = false;
    setError("");
    setState("thinking");
    const controller = new AbortController();
    active.current = controller;
    try {
      const snapshot = current.current;
      if (
        !pendingTurn.current ||
        pendingTurn.current.text !== text.trim() ||
        pendingTurn.current.revision !== snapshot.revision
      )
        pendingTurn.current = {
          turnId: crypto.randomUUID(),
          text: text.trim(),
          revision: snapshot.revision,
        };
      const { session: value } = await coach(
        "turn",
        {
          sessionId,
          ...pendingTurn.current,
          durationSeconds: secondsRef.current,
          ...(native ? { native } : {}),
        },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      update(value);
      if (timing || voice) speech.current.push({ turnId: pendingTurn.current.turnId, ...(timing || {}) });
      pendingTurn.current = null;
      setDraft("");
      if (voice) {
        await speakText(value.transcript.at(-1).content, controller);
        spoke = true;
      }
    } catch (e) {
      if (!controller.signal.aborted) setError(e.message);
    } finally {
      if (!controller.signal.aborted) {
        busy.current = false;
        setState("ready");
      }
    }
    if (spoke) listenNext(controller);
  }
  // auto is true only when the app starts listening by itself (hands-free).
  async function listen(auto) {
    if (recording.current) {
      recording.current.stop();
      return;
    }
    // Tapping while Lia is still speaking stops her and listens at once, so a
    // learner who is ready to answer does not lose their first words waiting.
    if (sound.current && auto !== true) {
      cancel();
      setState("ready");
    }
    if (busy.current || !current.current || current.current.status !== "active")
      return;
    busy.current = true;
    setError("");
    // The microphone takes a moment to switch on (longer on some phones). The
    // screen says "listening" only once it really is, so the learner does not
    // start speaking into a microphone that is not on yet and lose their first words.
    setState("starting");
    setIdle(false);
    const controller = new AbortController();
    active.current = controller;
    try {
      const capture = await record({
        signal: controller.signal,
        onLevel: setLevel,
        // Listening that the learner did not ask for gives up after 9 quiet seconds.
        idleMs: auto === true ? 9000 : 0,
      });
      recording.current = capture;
      setState("recording");
      const blob = await capture.done;
      recording.current = null;
      if (controller.signal.aborted || !blob) return;
      if (blob.silent) {
        busy.current = false;
        setIdle(true);
        setState("ready");
        return;
      }
      if (blob.size > 1536 * 1024)
        throw new Error("That recording was too long. Try a shorter answer.");
      setState("transcribing");
      const { text, language, original } = await request(
        "voice/transcribe",
        { audio: await toBase64(blob), mimeType: blob.type, language: "en-IN" },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      if (!text.trim())
        throw new Error("No speech was recognised. Please try again.");
      setDraft(text);
      // Said again after a hint, in English: score how it sounded. The turn gets
      // its id here so the score can be matched to the saved answer.
      if (settings.current.score && !original && awaitingRepeat(current.current.transcript)) {
        const turnId = crypto.randomUUID();
        pendingTurn.current = { turnId, text: text.trim(), revision: current.current.revision };
        scoreSaid(blob, text.trim(), turnId);
      }
      busy.current = false;
      // An answer in another language has no English pace, so it is not timed.
      if (original) await send(text, true, null, { language, original });
      else await send(text, true, blob.speech || null);
    } catch (e) {
      if (!controller.signal.aborted) {
        setError(e.message);
        busy.current = false;
        setState("ready");
      }
    }
  }
  async function repeat(text) {
    if (busy.current) return;
    const controller = new AbortController();
    active.current = controller;
    busy.current = true;
    let spoke = false;
    setError("");
    try {
      await speakText(text, controller);
      spoke = true;
    } catch (e) {
      if (!controller.signal.aborted) setError(e.message);
    } finally {
      if (!controller.signal.aborted) {
        busy.current = false;
        setState(
          current.current?.status === "completed" ? "completed" : "ready",
        );
      }
    }
    if (spoke) listenNext(controller);
  }
  // Ending the call wins over whatever is going on. In a hands-free call Lia is
  // nearly always listening, thinking or speaking, so waiting for a quiet
  // moment would mean the call could never be ended.
  const ending = useRef(false);
  async function complete() {
    if (ending.current || !current.current) return;
    ending.current = true;
    cancel();
    busy.current = true;
    setError("");
    setIdle(false);
    setState("saving");
    const controller = new AbortController();
    active.current = controller;
    const finish = (revision) =>
      coach(
        "complete",
        {
          sessionId,
          revision,
          durationSeconds: secondsRef.current,
          speech: speech.current.slice(-40).map((item) => (scored.current.has(item.turnId) ? { ...item, pron: scored.current.get(item.turnId) } : item)),
        },
        controller.signal,
      );
    try {
      let value;
      try {
        ({ session: value } = await finish(current.current.revision));
      } catch (e) {
        if (controller.signal.aborted) throw e;
        // An answer that was on its way when the call was ended may have been
        // saved after all; look at the saved call and finish that.
        const { session: saved } = await coach("session", { sessionId }, controller.signal);
        if (saved.status === "completed") value = saved;
        else if (saved.revision !== current.current.revision) ({ session: value } = await finish(saved.revision));
        else throw e;
      }
      if (!controller.signal.aborted) {
        update(value);
        setState("completed");
      }
    } catch (e) {
      if (!controller.signal.aborted) {
        setError(e.message);
        setState("ready");
      }
    } finally {
      ending.current = false;
      if (!controller.signal.aborted) busy.current = false;
    }
  }
  const stop = () => {
    cancel();
    setState(current.current?.status === "completed" ? "completed" : "ready");
  };
  return {
    session,
    state,
    error,
    draft,
    setDraft,
    seconds,
    level,
    scores,
    idle,
    send,
    listen,
    repeat,
    complete,
    stop,
  };
}
