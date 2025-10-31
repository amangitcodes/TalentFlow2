// src/main.jsx
import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";

async function initApp() {
  // 🧩 Start MSW only in development
  if (import.meta.env.MODE === "development") {
    const { worker } = await import("./api/msw/browser"); // fixed correct path
    await worker.start();
  }
}

// ✅ Wait for setup before mounting React app
initApp().then(() => {
  const container = document.getElementById("root");

  // Prevent duplicate mounts (for hot reloads)
  if (!container._rootInitialized) {
    container._rootInitialized = true;

    createRoot(container).render(
      <React.StrictMode>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </React.StrictMode>
    );
  }
});
