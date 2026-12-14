import { supabase } from "../config/supabase";
export async function request(path, body = {}, signal) {
  if (!supabase)
    throw new Error("Practice is not available yet. Please try again later.");
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("Sign in to continue.");
  const timeout = AbortSignal.timeout(45000);
  let response;
  try {
    // BASE_URL is "/" for the main site and "/preview/" for the staging preview,
    // so each build talks to its own API.
    response = await fetch(`${import.meta.env.BASE_URL}api/${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${data.session.access_token}`,
      },
      body: JSON.stringify(body),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error(
      "Connection interrupted. Your saved conversation is safe. Please retry.",
    );
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(
      payload.error || "Unable to complete this request. Please retry.",
    );
  return payload;
}
// Lia's voice for one reply, handed over part by part as the server makes it:
// onPart({ audio, type }) is called for each, so the first can play at once.
export async function speakInParts(body, signal, onPart) {
  if (!supabase) throw new Error("Practice is not available yet. Please try again later.");
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("Sign in to continue.");
  const timeout = AbortSignal.timeout(45000);
  let response;
  try {
    response = await fetch(`${import.meta.env.BASE_URL}api/voice/speak`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session.access_token}` },
      body: JSON.stringify({ ...body, parts: true }),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error("Connection interrupted. Your saved conversation is safe. Please retry.");
  }
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.error || "Unable to complete this request. Please retry.");
  }
  let pending = "";
  const take = (final) => {
    const lines = pending.split("\n");
    pending = final ? "" : lines.pop();
    for (const line of lines) {
      if (!line.trim()) continue;
      const part = JSON.parse(line);
      if (part.error || typeof part.audio !== "string") return false;
      onPart(part);
    }
    return true;
  };
  if (!response.body?.getReader) {
    pending = await response.text();
    take(true);
    return;
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    pending += decoder.decode(value, { stream: true });
    if (!take(false)) return;
  }
  take(true);
}
export const coach = (action, body, signal) =>
  request(`coach/${action}`, body, signal);
