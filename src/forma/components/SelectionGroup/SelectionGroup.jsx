/* Vendored from Forma source (src/kit) so components share this app's single React copy. Do not hand-edit except documented adaptations; re-vendor from Forma to update. */
"use client";

import React from "react";
import { Icon } from "../Icon/Icon.jsx";
import { Action } from "../Action/Action.jsx";
import { useIndicator, scrollBehavior } from "../../motion.js";

export function SelectionGroup({
  label,
  values,
  value,
  onChange,
  icons = [],
  navigation = false,
  sticky = false,
  scrollRef,
  shortTooltip = false,
}) {
  const start = React.useRef(null);
  const [compact, setCompact] = React.useState(false);
  const group = useIndicator(compact ? null : value);
  React.useEffect(() => {
    if (!sticky) return;
    const target = scrollRef?.current ?? window;
    const position = () =>
      target === window ? window.scrollY : target.scrollTop;
    let last = position();
    function scroll() {
      const y = position();
      // Ignore small scroll adjustments from focus and scroll anchoring during expansion.
      if (Math.abs(y - last) > 16 || y < 60) {
        setCompact(
          y > 90 && y > last && !group.current?.matches(":has(:focus-visible)"),
        );
        last = y;
      }
    }
    target.addEventListener("scroll", scroll, { passive: true });
    return () => target.removeEventListener("scroll", scroll);
  }, [sticky, group, scrollRef]);
  function choose(next) {
    onChange(next);
    if (sticky)
      (scrollRef?.current ?? window).scrollTo({
        top: 0,
        behavior: scrollBehavior(),
      });
  }
  const Group = navigation ? "nav" : "div";
  return (
    <Group
      ref={group}
      role={navigation ? undefined : "group"}
      aria-label={label}
      className={
        "forma-track " +
        (navigation
          ? "forma-nav " + (compact ? "forma-compact" : "forma-settle")
          : "segments")
      }
      onTouchStart={(e) => {
        start.current =
          navigation && !compact && e.touches.length === 1
            ? e.touches[0]
            : null;
      }}
      onTouchCancel={() => {
        start.current = null;
      }}
      onTouchEnd={(e) => {
        const origin = start.current;
        start.current = null;
        if (!origin) return;
        const dx = e.changedTouches[0].clientX - origin.clientX;
        const dy = e.changedTouches[0].clientY - origin.clientY;
        if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
        const next = values[values.indexOf(value) - Math.sign(dx)];
        if (next !== undefined) choose(next);
      }}
      data-sticky={sticky || undefined}
    >
      {compact ? (
        <Action
          aria-label="Expand navigation"
          tooltip="Show all pages"
          className="current-page"
          onClick={(e) => {
            const keyboard = e.detail === 0;
            setCompact(false);
            if (keyboard)
              requestAnimationFrame(() =>
                group.current
                  ?.querySelector('[aria-current="page"]')
                  ?.focus({ preventScroll: true }),
              );
          }}
        >
          {icons.length > 0 && <span>{icons[values.indexOf(value)]}</span>}
          {value}
          <Icon name="lucide:chevron-down" size={14} />
        </Action>
      ) : (
        values.map((v, i) => (
          <Action
            key={v}
            type="button"
            className={navigation ? "btn" : undefined}
            tooltip={
              shortTooltip
                ? v
                : navigation
                  ? "View " + v
                  : label + " · " + v[0].toUpperCase() + v.slice(1)
            }
            aria-current={navigation && v === value ? "page" : undefined}
            aria-pressed={navigation ? undefined : v === value}
            onClick={() => choose(v)}
          >
            {v === value && <span className="forma-indicator" />}
            {icons[i]}
            {v[0].toUpperCase() + v.slice(1)}
          </Action>
        ))
      )}
    </Group>
  );
}
