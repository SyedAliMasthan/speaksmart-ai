import { test } from "node:test";
import assert from "node:assert/strict";
import { buildIn, isNewer } from "../src/app/update.js";

test("an open app reloads only when the server clearly has a different build", () => {
  const page = (name) => `<html><script type="module" crossorigin src="/preview/assets/${name}"></script></html>`;
  assert.equal(buildIn(page("index-D-k8Tdxn.js")), "assets/index-D-k8Tdxn.js");
  assert.equal(isNewer(page("index-D-k8Tdxn.js"), "/preview/assets/index-BTvNZME2.js"), true);
  assert.equal(isNewer(page("index-D-k8Tdxn.js"), "/preview/assets/index-D-k8Tdxn.js"), false);
  // The live site and the preview use different folders for the same check.
  assert.equal(isNewer(page("index-AAA.js").replace("/preview", ""), "/assets/index-AAA.js"), false);
  // Never on a guess: an error page, an empty answer, or an unknown running build.
  for (const html of ["", "<html>502 Bad Gateway</html>", null]) assert.equal(isNewer(html, "/assets/index-AAA.js"), false);
  assert.equal(isNewer(page("index-BBB.js"), ""), false);
});
