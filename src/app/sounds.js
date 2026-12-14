// Small sounds for lessons, made in the browser: no audio files to download.
// They play only after a tap (browsers require that), never during a call, and
// the learner can turn them off; the choice is kept on this device.
const KEY = "speaksmart.sounds";
let context = null;

export function soundsOn() {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundsOn(on) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Private browsing: the choice lasts for this visit only.
  }
}

// Each sound is a few notes: [frequency in Hz, start in seconds, length in seconds].
export const TUNES = {
  right: { wave: "sine", notes: [[660, 0, 0.12], [880, 0.1, 0.2]] },
  wrong: { wave: "triangle", notes: [[233, 0, 0.16], [196, 0.14, 0.24]] },
  tap: { wave: "sine", notes: [[520, 0, 0.05]] },
  done: { wave: "sine", notes: [[523, 0, 0.14], [659, 0.13, 0.14], [784, 0.26, 0.14], [1047, 0.39, 0.4]] },
};

export function play(name) {
  const tune = TUNES[name];
  if (!tune || !soundsOn()) return false;
  try {
    const Maker = window.AudioContext || window.webkitAudioContext;
    if (!Maker) return false;
    context = context || new Maker();
    if (context.state === "suspended") context.resume();
    const now = context.currentTime + 0.01;
    for (const [frequency, start, length] of tune.notes) {
      const tone = context.createOscillator();
      const volume = context.createGain();
      tone.type = tune.wave;
      tone.frequency.value = frequency;
      // A quick fade in and out, so a note never clicks.
      volume.gain.setValueAtTime(0.0001, now + start);
      volume.gain.exponentialRampToValueAtTime(name === "tap" ? 0.06 : 0.16, now + start + 0.015);
      volume.gain.exponentialRampToValueAtTime(0.0001, now + start + length);
      tone.connect(volume).connect(context.destination);
      tone.start(now + start);
      tone.stop(now + start + length + 0.02);
    }
    return true;
  } catch {
    return false; // A lesson works the same without sound.
  }
}
