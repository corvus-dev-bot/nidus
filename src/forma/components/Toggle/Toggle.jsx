/* Vendored from Forma source (src/kit) so components share this app's single React copy. Do not hand-edit except documented adaptations; re-vendor from Forma to update. */
"use client";

import React from "react";
import { Action } from "../Action/Action.jsx";

export function Toggle({
  label,
  value,
  onChange,
  shortTooltip = false,
  size = "md",
}) {
  return (
    <Action
      className="switch"
      role="switch"
      data-size={size}
      aria-label={label}
      aria-checked={value}
      tooltip={
        shortTooltip
          ? label
          : (value ? "Turn off " : "Turn on ") + label.toLowerCase()
      }
      onClick={() => onChange(!value)}
    >
      <span className="toggle-track forma-surface" aria-hidden="true">
        <span className="toggle-thumb" />
      </span>
    </Action>
  );
}
