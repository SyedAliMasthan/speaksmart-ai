// Each capture and playback owns its resources and settles exactly once.
export function supportedRecording() {
  return !!(navigator.mediaDevices?.getUserMedia && globalThis.MediaRecorder);
}
export async function record({ signal, onLevel = () => {} } = {}) {
  if (!supportedRecording())
    throw new Error(
      "Microphone recording is unavailable here. You can type your answer.",
    );
  const types = [
    "audio/webm;codecs=opus",
    "audio/mp4",
    "audio/ogg;codecs=opus",
    "audio/webm",
  ];
  const mimeType = types.find((t) => MediaRecorder.isTypeSupported(t));
  if (!mimeType)
    throw new Error(
      "This browser cannot record a supported format. You can type your answer.",
    );
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
  });
  if (signal?.aborted) {
    stream.getTracks().forEach((t) => t.stop());
    throw new DOMException("Cancelled", "AbortError");
  }
  let context;
  try {
    context = new (window.AudioContext || window.webkitAudioContext)();
    await context.resume();
    const analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    context.createMediaStreamSource(stream).connect(analyser);
    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks = [];
    let frame;
    let timer;
    let settled = false;
    let hasSpeech = false;
    let quietSince = 0;
    let finish;
    const done = new Promise((resolve, reject) => {
      finish = (error, cancelled = false) => {
        if (settled) return;
        settled = true;
        cancelAnimationFrame(frame);
        clearTimeout(timer);
        signal?.removeEventListener("abort", abort);
        stream.getTracks().forEach((t) => t.stop());
        context.close().catch(() => {});
        onLevel(0);
        if (error) reject(error);
        else
          resolve(
            cancelled
              ? null
              : new Blob(chunks, { type: mimeType.split(";")[0] }),
          );
      };
    });
    const stop = () => {
      if (recorder.state === "recording") recorder.stop();
    };
    const abort = () => {
      stop();
      finish(null, true);
    };
    signal?.addEventListener("abort", abort, { once: true });
    recorder.ondataavailable = (event) => {
      if (event.data.size) chunks.push(event.data);
    };
    recorder.onerror = () => {
      stop();
      finish(new Error("Recording failed. Please retry or type your answer."));
    };
    recorder.onstop = () => finish();
    recorder.start();
    timer = setTimeout(stop, 25000);
    const data = new Float32Array(analyser.fftSize);
    function tick() {
      if (settled || recorder.state !== "recording") return;
      analyser.getFloatTimeDomainData(data);
      const rms = Math.sqrt(
        data.reduce((sum, n) => sum + n * n, 0) / data.length,
      );
      onLevel(Math.min(1, rms * 8));
      if (rms > 0.018) {
        hasSpeech = true;
        quietSince = 0;
      } else if (hasSpeech) {
        if (!quietSince) quietSince = Date.now();
        if (Date.now() - quietSince > 1800) return stop();
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return { done, stop, cancel: abort };
  } catch (error) {
    stream.getTracks().forEach((t) => t.stop());
    context?.close().catch(() => {});
    throw error;
  }
}
export function toBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Unable to read recording."));
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.readAsDataURL(blob);
  });
}
// iPhone Safari only lets a page make sound that starts from a tap. A reply
// arrives seconds after the tap (record, transcribe, think), so a plain
// <audio>.play() at that point is refused. One shared AudioContext, switched on
// inside a tap by unlockAudio(), stays allowed to play for the rest of the visit.
let sharedContext = null;
export function unlockAudio() {
  try {
    const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Context) return false;
    if (!sharedContext || sharedContext.state === "closed") sharedContext = new Context();
    if (sharedContext.state !== "running") sharedContext.resume().catch(() => {});
    // A one-sample silent sound, started inside the tap, is what unlocks output.
    const source = sharedContext.createBufferSource();
    source.buffer = sharedContext.createBuffer(1, 1, 22050);
    source.connect(sharedContext.destination);
    source.start(0);
    return true;
  } catch {
    return false;
  }
}
function decode(context, bytes) {
  // Older Safari only supports the callback form.
  return new Promise((resolve, reject) => {
    const result = context.decodeAudioData(bytes.buffer.slice(0), resolve, reject);
    if (result?.then) result.then(resolve, reject);
  });
}
function elementPlayback(bytes, finishWith) {
  const url = URL.createObjectURL(new Blob([bytes], { type: "audio/wav" }));
  const audio = new Audio(url);
  const finish = (status) => {
    audio.pause();
    audio.onended = null;
    audio.onerror = null;
    URL.revokeObjectURL(url);
    finishWith(status);
  };
  audio.onended = () => finish("ended");
  audio.onerror = () => finish("blocked");
  audio.play().catch(() => finish("blocked"));
  return () => finish("stopped");
}
export function playback(base64) {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  let settled = false;
  let resolveDone;
  let stopCurrent = () => {};
  const done = new Promise((resolve) => {
    resolveDone = resolve;
  });
  const settle = (status) => {
    if (settled) return;
    settled = true;
    resolveDone(status);
  };
  const context = sharedContext && sharedContext.state !== "closed" ? sharedContext : null;
  if (!context) {
    stopCurrent = elementPlayback(bytes, settle);
    return { done, stop: () => stopCurrent() };
  }
  let stopped = false;
  stopCurrent = () => {
    stopped = true;
    settle("stopped");
  };
  (async () => {
    try {
      // Recording can leave the context paused on iPhone; wake it before playing.
      if (context.state !== "running") await context.resume();
      const buffer = await decode(context, bytes);
      if (stopped) return;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(context.destination);
      source.onended = () => settle("ended");
      stopCurrent = () => {
        stopped = true;
        try {
          source.stop();
        } catch {
          // Already finished.
        }
        settle("stopped");
      };
      source.start(0);
    } catch {
      // Fall back to a plain audio element; it reports "blocked" if refused.
      if (!stopped) stopCurrent = elementPlayback(bytes, settle);
    }
  })();
  return { done, stop: () => stopCurrent() };
}
