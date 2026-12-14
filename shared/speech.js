// Lia's reply is spoken in two parts, so she starts talking sooner: the first
// sentence on its own (quick to make), then everything after it. A reply that
// is one sentence, or whose first or second part would be a scrap, stays whole.
export function speechParts(text) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  const match = clean.match(/^(.{12,}?[.!?]["”’)]?)\s+(\S.*)$/);
  if (!match || match[2].length < 12) return clean ? [clean] : [];
  return [match[1], match[2]];
}
