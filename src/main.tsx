/**
 * Entry point: mounts App into #root. StrictMode double-invokes effects
 * in development only, which is why data loading is idempotent.
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./styles.css";

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error("Missing #root element in index.html");
createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
