"use client";

import { useState } from "react";

// Phones: a "Filters" button opens and closes the filter panel, so products come first.
// Desktop (lg and up): the panel is always visible and the button is hidden.
export default function FilterToggle({
  activeCount,
  children,
}: {
  activeCount: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="btn btn-ghost w-full justify-between lg:hidden"
      >
        <span>
          Filters &amp; sort
          {activeCount > 0 && (
            <span className="ml-2 rounded-full bg-brand px-2 py-0.5 text-xs text-white">{activeCount}</span>
          )}
        </span>
        <span aria-hidden>{open ? "−" : "+"}</span>
      </button>
      <div className={`${open ? "mt-3 block" : "hidden"} lg:mt-0 lg:block`}>{children}</div>
    </div>
  );
}
