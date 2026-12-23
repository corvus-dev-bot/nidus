/* Vendored from Forma source (src/kit) so components share this app's single React copy. Do not hand-edit except documented adaptations; re-vendor from Forma to update. */
"use client";

import { useLayoutEffect, useRef } from "react";

export function reducedMotion() {
  return (
    typeof window === "undefined" ||
    document.documentElement.dataset.still === "true" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function scrollBehavior() {
  return reducedMotion() ? "instant" : "smooth";
}

// The new pill starts at the old button's position, even for unequal labels.
// CSS owns playback so changing motion preferences cancels a running slide.
export function useIndicator(selection) {
  const group = useRef(null);
  const previous = useRef(null);
  useLayoutEffect(() => {
    const pill = group.current?.querySelector(
      ":scope > button > .forma-indicator",
    );
    const active = pill?.parentElement;
    const from = previous.current;
    previous.current = active;
    if (
      !active ||
      !from?.isConnected ||
      from === active ||
      reducedMotion() ||
      !active.offsetWidth ||
      from.offsetTop !== active.offsetTop
    )
      return;
    pill.style.setProperty(
      "--forma-x",
      from.offsetLeft - active.offsetLeft + "px",
    );
    pill.style.setProperty(
      "--forma-ratio",
      from.offsetWidth / active.offsetWidth,
    );
    pill.dataset.slide = "true";
  }, [selection]);
  return group;
}

// Lazy initialization keeps server rendering and browsers without observers usable.
let observer;
export function revealOnEntry(node) {
  if (!node || reducedMotion() || !window.IntersectionObserver) return;
  observer ??= new IntersectionObserver((entries) => {
    let index = 0;
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || target.dataset.formaEntry !== "pending") continue;
      observer.unobserve(target);
      target.style.setProperty(
        "--forma-delay",
        Math.min(index++, 8) * 24 + "ms",
      );
      target.dataset.formaEntry = "visible";
    }
  });
  node.dataset.formaEntry = "pending";
  observer.observe(node);
  return () => {
    observer.unobserve(node);
    delete node.dataset.formaEntry;
    node.style.removeProperty("--forma-delay");
  };
}
