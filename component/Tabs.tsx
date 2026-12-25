"use client";

import { glide } from "@/utils/fluidMove";
import { useRef, useState } from "react";

type Tab = { id: string; label: string; content: React.ReactNode };

/** A toggle that shows one section at a time. */
export default function Tabs({
  label,
  tabs,
  initial,
}: {
  /** Names the toggle for screen readers */
  label: string;
  tabs: Tab[];
  /** The tab to open first. The first one is used if this is not a tab */
  initial?: string;
}) {
  const [selected, setSelected] = useState(() =>
    Math.max(
      0,
      tabs.findIndex((tab) => tab.id === initial),
    ),
  );
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const pillRef = useRef<HTMLSpanElement>(null);

  const select = (index: number) => {
    const pill = pillRef.current;
    const button = buttons.current[index];
    if (pill && button) {
      // Read first: after a quick second click, start from where the pill is now
      const from = { left: pill.offsetLeft, width: pill.offsetWidth };
      pill.getAnimations().forEach((animation) => animation.cancel());
      glide(pill, from, { left: button.offsetLeft, width: button.offsetWidth });
    }
    setSelected(index);
    // Reloading the page opens the same tab again
    window.history.replaceState(null, "", `?tab=${tabs[index].id}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const last = tabs.length - 1;
    const target = {
      ArrowRight: selected === last ? 0 : selected + 1,
      ArrowLeft: selected === 0 ? last : selected - 1,
      Home: 0,
      End: last,
    }[e.key];
    if (target === undefined) return;
    e.preventDefault();
    select(target);
    buttons.current[target]?.focus();
  };

  return (
    <>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={handleKeyDown}
        className="relative grid w-full rounded-2xl bg-slate-100 p-1"
        style={{
          gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))`,
          maxWidth: `${tabs.length * 12}rem`,
        }}
      >
        {/* The white pill slides behind the selected label */}
        <span
          ref={pillRef}
          aria-hidden="true"
          className="absolute inset-y-1 rounded-xl bg-white shadow-sm"
          style={{
            width: `calc((100% - 0.5rem) / ${tabs.length})`,
            left: `calc(0.25rem + (100% - 0.5rem) * ${selected / tabs.length})`,
          }}
        />
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={(element) => {
              buttons.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={index === selected}
            aria-controls={`panel-${tab.id}`}
            tabIndex={index === selected ? 0 : -1}
            onClick={() => select(index)}
            className={`relative h-11 cursor-pointer rounded-xl px-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-blue-700 sm:text-base ${
              index === selected
                ? "text-slate-900"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Hidden, not removed, so switching does not lose unsaved changes */}
      {tabs.map((tab, index) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`panel-${tab.id}`}
          aria-labelledby={`tab-${tab.id}`}
          hidden={index !== selected}
        >
          {tab.content}
        </div>
      ))}
    </>
  );
}
