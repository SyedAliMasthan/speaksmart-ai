import React from "react";
import ReactDOM from "react-dom/client";
import App from "./app/App";
import { watchForUpdates } from "./app/update";
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () =>
    navigator.serviceWorker.register("/sw.js").catch(() => {}),
  );
}
if (import.meta.env.PROD) watchForUpdates({ base: import.meta.env.BASE_URL });
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
