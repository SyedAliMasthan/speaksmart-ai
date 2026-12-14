// Keeps an open app up to date. A phone keeps the app alive in the background
// for days, so reopening it shows the old screens until the page is loaded
// again. When the app comes back to the front it asks the server for the
// current page; if that names a different build, it reloads, unless the
// learner is in the middle of a call or a lesson.
const BUILD = /assets\/index-[\w-]+\.js/;

// The build file named in a page's HTML, or "" if there is none.
export const buildIn = (html) => String(html || "").match(BUILD)?.[0] || "";

// Is the server's page a different build from the one that is running?
// Unknown on either side means "no": never reload on a guess.
export function isNewer(serverHtml, runningSrc) {
  const server = buildIn(serverHtml);
  const running = buildIn(runningSrc);
  return !!server && !!running && server !== running;
}

const busyHere = (path) => /\/(call|lesson|warmup)(\/|$)/.test(path);

export function watchForUpdates({ base = "/", every = 15 * 60 * 1000 } = {}) {
  if (typeof document === "undefined") return;
  const running = document.querySelector('script[type="module"][src*="assets/index-"]')?.getAttribute("src") || "";
  if (!buildIn(running)) return;
  let last = 0;
  let checking = false;
  const check = async () => {
    if (checking || document.visibilityState !== "visible" || Date.now() - last < 30000) return;
    checking = true;
    last = Date.now();
    try {
      const response = await fetch(base, { cache: "no-store", credentials: "omit" });
      if (response.ok && isNewer(await response.text(), running) && !busyHere(`${location.pathname}${location.hash}`)) location.reload();
    } catch {
      // Offline or a blip: try again next time.
    } finally {
      checking = false;
    }
  };
  document.addEventListener("visibilitychange", check);
  window.addEventListener("focus", check);
  window.addEventListener("pageshow", check);
  setInterval(check, every);
}
