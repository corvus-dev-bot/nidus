/**
 * Small pill label. Styled with the page's single teal accent so badges
 * match charts/stats in both themes (Forma tokens handle the surface).
 */
import type { ReactNode } from "react";

export const Badge = ({ children }: { children: ReactNode }) => (
  <span className="badge">{children}</span>
);
