import { test } from "node:test";
import assert from "node:assert/strict";
import { speechParts } from "../shared/speech.js";

test("a reply is split after its first sentence, and only when both parts are worth it", () => {
  assert.deepEqual(speechParts("That sounds fun! What did you play, and who won?"), ["That sounds fun!", "What did you play, and who won?"]);
  // A very short opener stays with the sentence after it.
  assert.deepEqual(speechParts("Good try. Say: I went to school yesterday. Can you say it again?"), ["Good try. Say: I went to school yesterday.", "Can you say it again?"]);
  assert.deepEqual(speechParts("Yes. I agree with you about that."), ["Yes. I agree with you about that."]);
  assert.deepEqual(speechParts("What is your favourite subject?"), ["What is your favourite subject?"]);
  assert.deepEqual(speechParts("That is a very good answer today. Nice."), ["That is a very good answer today. Nice."]);
  assert.deepEqual(speechParts("   "), []);
  for (const text of ["That sounds fun! What did you play, and who won?", "Good try. Say: I went to school yesterday. Can you say it again?"])
    assert.equal(speechParts(text).join(" "), text, "nothing is lost or added");
});
