/* Vendored from Forma source (src/kit) so components share this app's single React copy. Do not hand-edit except documented adaptations; re-vendor from Forma to update. */
"use client";

import React, { useId, useState } from "react";
import { Icon } from "../Icon/Icon.jsx";

export function Accordion({ items }) {
  const group = useId();
  const [current, setCurrent] = useState(null);
  return (
    <div className="forma-accordion">
      {items.map(({ title, content }, index) => {
        const open = current === title;
        const panel = group + "-" + index;
        return (
          <div key={title}>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panel}
              onClick={() => setCurrent(open ? null : title)}
            >
              {title}
              <Icon
                name="lucide:chevron-down"
                size={16}
                className="forma-chevron"
              />
            </button>
            <div
              className="forma-fold"
              id={panel}
              data-open={open}
              inert={!open}
            >
              <div>
                <div className="forma-accordion-content">{content}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
