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
test("after a tap unlocks sound, later replies reuse the same audio element", async () => {
  const { unlockAudio } = await import("../src/coach/voice.js");
  const created = [];
  class TapOnlyAudio {
    constructor() {
      this.plays = 0;
      created.push(this);
    }
    play() {
      this.plays += 1;
      queueMicrotask(() => this.onended?.());
      return Promise.resolve();
    }
    pause() {}
  }
  const previous = globalThis.Audio;
  globalThis.Audio = TapOnlyAudio;
  try {
    assert.equal(unlockAudio(), true);
    assert.equal(unlockAudio(), true);
    assert.equal(created.length, 1);
    assert.equal(created[0].plays, 1);
    const first = playback("AAAA");
    assert.equal(await first.done, "ended");
    const second = playback("AAAA");
    second.stop();
    assert.equal(await second.done, "stopped");
    assert.equal(created.length, 1, "no new element after the unlock");
    assert.equal(created[0].plays, 3);
  } finally {
    globalThis.Audio = previous;
  }
});
