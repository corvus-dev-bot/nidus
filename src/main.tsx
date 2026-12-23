/**
 * Entry point: mounts App into #root. StrictMode double-invokes effects
 * in development only, which is why data loading is idempotent.
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./forma/motion.css";
import "./forma/components/Action/Action.css";
import "./forma/components/Toggle/Toggle.css";
import "./forma/components/SelectionGroup/SelectionGroup.css";
import "./forma/components/Segments/Segments.css";
import "./forma/components/Accordion/Accordion.css";
import "./forma/components/Badge/Badge.css";
import "./forma/components/Icon/Icon.css";
import "./styles.css";

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error("Missing #root element in index.html");
createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
