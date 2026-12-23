/** Count/label pill: the real Forma Badge, vendored from source. */
import { Badge as FormaBadge } from "../forma";
import type { ReactNode } from "react";

export const Badge = ({ children }: { children: ReactNode }) => (
  <FormaBadge>{children}</FormaBadge>
);
