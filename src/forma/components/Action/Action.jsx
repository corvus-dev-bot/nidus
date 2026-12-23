/* Vendored from Forma source (src/kit) so components share this app's single React copy. Do not hand-edit except documented adaptations; re-vendor from Forma to update. */
"use client";

import React, { useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

// Portal into the nearest modal (or body) to escape clipped panels.
function Tooltip({ target, id, text, hide, side }) {
  const tip = useRef(null);
  useLayoutEffect(() => {
    const node = tip.current;
    const place = () => {
      const rect = target.getBoundingClientRect();
      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      let left = rect.left + (rect.width - node.offsetWidth) / 2;
      const down = rect.bottom + 8;
      let top =
        down + node.offsetHeight + 8 <= height
          ? down
          : rect.top - node.offsetHeight - 8;
      if (side === "side") {
        if (
          rect.right + node.offsetWidth + 16 <= width ||
          rect.left > node.offsetWidth + 16
        ) {
          left =
            rect.right + node.offsetWidth + 16 <= width
              ? rect.right + 8
              : rect.left - node.offsetWidth - 8;
          top = rect.top + (rect.height - node.offsetHeight) / 2;
        } else {
          const list = target
            .closest('[role="listbox"]')
            .getBoundingClientRect();
          top =
            list.top > node.offsetHeight + 16
              ? list.top - node.offsetHeight - 8
              : list.bottom + 8;
        }
      }
      node.style.left =
        Math.max(8, Math.min(width - node.offsetWidth - 8, left)) + "px";
      node.style.top =
        Math.max(8, Math.min(height - node.offsetHeight - 8, top)) + "px";
    };
    place();
    const escape = (event) => {
      if (event.key === "Escape") hide();
    };
    window.addEventListener("keydown", escape);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    // Don't leave a keyboard tooltip behind when the pointer moves to a different control.
    const dismissOthers = () => hide();
    document.dispatchEvent(new Event("forma:tooltip"));
    document.addEventListener("forma:tooltip", dismissOthers);
    return () => {
      window.removeEventListener("keydown", escape);
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
      document.removeEventListener("forma:tooltip", dismissOthers);
    };
  }, [target, text, hide, side]);
  return createPortal(
    <div ref={tip} id={id} className="forma-tooltip" role="tooltip">
      {text}
    </div>,
    target.closest("dialog") || document.body,
  );
}

// No wrapper, so measured navigation buttons remain direct children of the track.
export function Action({
  tooltip,
  tooltipSide,
  children,
  onClick,
  onFocus,
  onBlur,
  onPointerEnter,
  onPointerLeave,
  ...props
}) {
  const id = useId();
  const [target, setTarget] = useState(null);
  const hide = React.useCallback(() => setTarget(null), []);
  const text =
    tooltip ||
    props["aria-label"] ||
    (typeof children === "string" ? children : target?.textContent.trim());
  const visible = target && text && !props.disabled;
  return (
    <>
      <button
        type="button"
        data-forma-action=""
        {...props}
        aria-describedby={
          visible
            ? [props["aria-describedby"], id].filter(Boolean).join(" ")
            : props["aria-describedby"]
        }
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setTarget(e.currentTarget);
          onPointerEnter?.(e);
        }}
        onPointerLeave={(e) => {
          hide();
          onPointerLeave?.(e);
        }}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible"))
            setTarget(e.currentTarget);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          hide();
          onBlur?.(e);
        }}
        onClick={(e) => {
          hide();
          onClick?.(e);
        }}
      >
        {children}
      </button>
      {visible && (
        <Tooltip
          side={tooltipSide}
          id={id}
          target={target}
          text={text}
          hide={hide}
        />
      )}
    </>
  );
}
