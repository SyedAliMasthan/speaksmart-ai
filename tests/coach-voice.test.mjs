import { test } from "node:test";
import assert from "node:assert/strict";
import { playback } from "../src/coach/voice.js";
test("manual interruption settles playback instead of hanging the next turn", async () => {
  class FakeAudio {
    play() {
      return Promise.resolve();
    }
    pause() {}
  }
  const previous = globalThis.Audio;
  globalThis.Audio = FakeAudio;
  try {
    const player = playback("AAAA");
    player.stop();
    player.stop();
    assert.equal(await player.done, "stopped");
  } finally {
    globalThis.Audio = previous;
  }
});
test("autoplay rejection settles with a recoverable state", async () => {
  class BlockedAudio {
    play() {
      return Promise.reject(new Error("NotAllowed"));
    }
    pause() {}
  }
  const previous = globalThis.Audio;
  globalThis.Audio = BlockedAudio;
  try {
    const player = playback("AAAA");
    assert.equal(await player.done, "blocked");
  } finally {
    globalThis.Audio = previous;
  }
});
test("after a tap unlocks sound, replies play through the shared audio context", async () => {
  const { unlockAudio } = await import("../src/coach/voice.js");
  const started = [];
  class FakeSource {
    connect() {}
    start() {
      started.push(this.buffer);
      if (this.buffer !== "silent") queueMicrotask(() => this.onended?.());
    }
    stop() {}
  }
  class FakeContext {
    state = "suspended";
    destination = {};
    resume() {
      this.state = "running";
      return Promise.resolve();
    }
    createBuffer() {
      return "silent";
    }
    createBufferSource() {
      return new FakeSource();
    }
    decodeAudioData() {
      return Promise.resolve("reply");
    }
  }
  class RefusedAudio {
    play() {
      return Promise.reject(new Error("NotAllowed"));
    }
    pause() {}
  }
  const previous = { context: globalThis.AudioContext, audio: globalThis.Audio };
  globalThis.AudioContext = FakeContext;
  globalThis.Audio = RefusedAudio;
  try {
    assert.equal(unlockAudio(), true);
    assert.deepEqual(started, ["silent"]);
    const player = playback("AAAA");
    assert.equal(await player.done, "ended");
    assert.deepEqual(started, ["silent", "reply"]);
    const second = playback("AAAA");
    second.stop();
    assert.equal(await second.done, "stopped");
  } finally {
    globalThis.AudioContext = previous.context;
    globalThis.Audio = previous.audio;
  }
});
