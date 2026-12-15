import * as React from "react";

import { createRoot } from "react-dom/client";

import App from "./App.tsx";
import { ErrorBoundary } from "./components/ErrorBoundary";

import "./index.css";

// Register service worker for PWA offline support.
// Only in production builds: vite-plugin-pwa generates /sw.js at build time,
// so in dev this fetch resolves to index.html and the browser rejects it with
// an unsupported MIME type (and then keeps a stale precache around).
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        console.log("SW registered:", registration.scope);
      })
      .catch((error) => {
        console.log("SW registration failed:", error);
      });
  });
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
