/**
 * Typed entry to the vendored Forma source components. Vendoring the JSX
 * source (instead of the prebuilt bundle) means Forma shares this app's
 * single React copy — the fix for the hooks-breaking second-React issue.
 * Only the cast at this boundary is hand-written; components are verbatim.
 */
import type { ComponentType, ReactNode } from "react";
// @ts-expect-error vendored JSX has no type declarations
import { Toggle as FormaToggle } from "./components/Toggle/Toggle.jsx";
// @ts-expect-error vendored JSX has no type declarations
import { Segments as FormaSegments } from "./components/Segments/Segments.jsx";
// @ts-expect-error vendored JSX has no type declarations
import { Badge as FormaBadge } from "./components/Badge/Badge.jsx";
// @ts-expect-error vendored JSX has no type declarations
import { Accordion as FormaAccordion } from "./components/Accordion/Accordion.jsx";

export const Toggle = FormaToggle as ComponentType<{
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  shortTooltip?: boolean;
  size?: "sm" | "md" | "lg";
}>;
export const Segments = FormaSegments as ComponentType<{
  label: string;
  values: string[];
  value: string;
  onChange: (value: string) => void;
}>;
export const Badge = FormaBadge as ComponentType<{ children?: ReactNode }>;
export const Accordion = FormaAccordion as ComponentType<{
  items: Array<{ title: string; content: ReactNode }>;
}>;
