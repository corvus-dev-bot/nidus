/* Vendored from Forma source (src/kit) so components share this app's single React copy. Do not hand-edit except documented adaptations; re-vendor from Forma to update. */
/* Adaptation: upstream uses @iconify/react/offline; here the vendored
   icon body renders inline so no extra dependency/second React is needed. */
import React from "react";
import icons from "./icons.json";

export function Icon({ name, size = 20, label, filled = false, className = "", color = "currentColor" }) {
  if (!Object.hasOwn(icons, name)) return null;
  const icon = icons[name];
  return (
    <svg
      className={["forma-icon", filled && "forma-icon-filled", className].filter(Boolean).join(" ")}
      width={size} height={size} color={color}
      viewBox={`0 0 ${icon.width ?? 24} ${icon.height ?? 24}`}
      role={label ? "img" : undefined} aria-hidden={!label} aria-label={label}
      dangerouslySetInnerHTML={{ __html: icon.body }}
    />
  );
}
