// Each capture and playback owns its resources and settles exactly once.
export function supportedRecording() {
  return !!(navigator.mediaDevices?.getUserMedia && globalThis.MediaRecorder);
}
// idleMs: when set, a recording in which nobody has spoken for that long ends
// by itself and comes back marked `silent`. Used when the app starts listening
// without being asked, so it does not record an empty room for half a minute.
export async function record({ signal, onLevel = () => {}, idleMs = 0 } = {}) {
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
  audioMode("play-and-record");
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
    // A modest bitrate is plenty for speech and keeps a long answer small to upload.
    const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 32000 });
    const chunks = [];
    let frame;
    let timer;
    let settled = false;
    let hasSpeech = false;
    let quietSince = 0;
    let silent = false;
    let startedAt = 0;
    // For pace and pauses: when the learner first and last made sound, and the
    // longest silence in between. Measured here because only the device hears it.
    let firstSpeech = 0;
    let lastSpeech = 0;
    let longestPause = 0;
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
        audioMode("playback");
        onLevel(0);
        if (error) reject(error);
        else if (cancelled) resolve(null);
        else {
          const blob = new Blob(chunks, { type: mimeType.split(";")[0] });
          blob.silent = silent;
          // Time from the first sound to the last, so waiting before speaking and
          // the silence that ends the recording do not count against the learner.
          blob.speech = firstSpeech && lastSpeech > firstSpeech
            ? { ms: Math.round(lastSpeech - firstSpeech), longestPauseMs: Math.round(longestPause) }
            : null;
          resolve(blob);
        }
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
    startedAt = performance.now();
    timer = setTimeout(stop, 28000);
    const data = new Float32Array(analyser.fftSize);
    function tick() {
      if (settled || recorder.state !== "recording") return;
      analyser.getFloatTimeDomainData(data);
      const rms = Math.sqrt(
        data.reduce((sum, n) => sum + n * n, 0) / data.length,
      );
      onLevel(Math.min(1, rms * 8));
      if (rms > 0.018) {
        const now = performance.now();
        if (!firstSpeech) firstSpeech = now;
        else if (now - lastSpeech > longestPause) longestPause = now - lastSpeech;
        lastSpeech = now;
        hasSpeech = true;
        quietSince = 0;
      } else if (!hasSpeech) {
        if (idleMs && performance.now() - startedAt > idleMs) {
          silent = true;
          return stop();
        }
      } else {
        if (!quietSince) quietSince = Date.now();
        // 2.5 s of silence ends the answer. 3.2 s was tried so that a pause to think
        // is not cut off, but it made every turn feel slow; "Done" sends it sooner.
        if (Date.now() - quietSince > 2500) return stop();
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
// Pronunciation scoring needs plain uncompressed sound (16 kHz, one channel),
// which no phone records directly, so the recording is converted here.
// Returns null when the browser cannot do it; scoring is then skipped.
export function pcmToWav(samples, rate = 16000) {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2));
  const write = (offset, value) => [...value].forEach((char, i) => view.setUint8(offset + i, char.charCodeAt(0)));
  write(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i += 1) {
    const value = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * 2, value < 0 ? value * 0x8000 : value * 0x7fff, true);
  }
  return new Blob([view.buffer], { type: "audio/wav" });
}
export async function toWav(blob, rate = 16000) {
  const Offline = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  if (!Offline) return null;
  try {
    const data = await blob.arrayBuffer();
    // Older iPhones only take callbacks here; newer browsers return a promise.
    const decode = (context) =>
      new Promise((resolve, reject) => {
        const result = context.decodeAudioData(data.slice(0), resolve, reject);
        if (result?.then) result.then(resolve, reject);
      });
    let sound = await decode(new Offline(1, rate, rate));
    if (sound.sampleRate !== rate) {
      const context = new Offline(1, Math.ceil(sound.duration * rate), rate);
      const source = context.createBufferSource();
      source.buffer = sound;
      source.connect(context.destination);
      source.start();
      sound = await context.startRendering();
    }
    const samples = sound.getChannelData(0);
    // Under half a second is not a sentence; over 29 s is more than can be scored.
    if (samples.length < rate / 2 || samples.length > rate * 29) return null;
    return pcmToWav(samples, rate);
  } catch {
    return null;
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
// iPhone Safari only lets a page make sound that starts from a tap, and a reply
// arrives seconds after the tap (record, transcribe, think). So one <audio>
// element is kept for the whole visit and started once inside a tap by
// unlockAudio(); after that Safari lets the same element play later replies.
// An <audio> element is used rather than Web Audio because iPhones mute Web
// Audio whenever the ring/silent switch is on silent.
let sharedAudio = null;
let playing = 0; // id of the playback that currently owns the shared element

// Tells iPhone which audio mode to use. Without this, sound after a recording
// can come out of the quiet earpiece instead of the speaker.
export function audioMode(type) {
  try {
    if (globalThis.navigator?.audioSession) navigator.audioSession.type = type;
  } catch {
    // Not supported on this browser; nothing to do.
  }
}

function silentWav() {
  const samples = 800; // 0.1 s at 8 kHz, 8-bit mono
  const bytes = new Uint8Array(44 + samples).fill(128);
  const view = new DataView(bytes.buffer);
  const text = (offset, value) => [...value].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + samples, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, 8000, true);
  view.setUint32(28, 8000, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  text(36, "data");
  view.setUint32(40, samples, true);
  return new Blob([bytes], { type: "audio/wav" });
}

export function unlockAudio() {
  try {
    if (typeof Audio === "undefined") return false;
    audioMode("playback");
    if (sharedAudio) return true;
    sharedAudio = new Audio();
    sharedAudio.preload = "auto";
    sharedAudio.playsInline = true;
    const url = URL.createObjectURL(silentWav());
    sharedAudio.src = url;
    const started = sharedAudio.play();
    const release = () => URL.revokeObjectURL(url);
    if (started?.then) started.then(release, release);
    return true;
  } catch {
    return false;
  }
}

export function playback(base64, type = "audio/wav") {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bytes], { type }));
  // Before any tap has unlocked the shared element, a fresh one is the only option.
  const audio = sharedAudio || new Audio();
  const id = ++playing;
  let settled = false;
  let finish;
  const done = new Promise((resolve) => {
    finish = (status) => {
      if (settled) return;
      settled = true;
      // Only touch the element if a newer playback has not taken it over.
      if (playing === id) {
        audio.pause();
        audio.onended = null;
        audio.onerror = null;
      }
      URL.revokeObjectURL(url);
      resolve(status);
    };
  });
  audioMode("playback");
  audio.onended = () => finish("ended");
  audio.onerror = () => finish("blocked");
  audio.src = url;
  audio.play().catch(() => finish("blocked"));
  return { done, stop: () => finish("stopped") };
}

// A half-second tone, for the "Test sound" button: it shows whether this device
// will play sound from the app at all, separately from Lia's voice.
export function testTone() {
  const rate = 8000;
  const samples = rate / 2;
  const bytes = new Uint8Array(44 + samples);
  const view = new DataView(bytes.buffer);
  const text = (offset, value) => [...value].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + samples, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  text(36, "data");
  view.setUint32(40, samples, true);
  for (let i = 0; i < samples; i += 1) bytes[44 + i] = 128 + Math.round(90 * Math.sin((2 * Math.PI * 440 * i) / rate));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return playback(btoa(binary));
}
