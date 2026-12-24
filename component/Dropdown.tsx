"use client";

import { useEffect, useId, useRef, useState } from "react";

type Option = {
  value: string;
  label: string;
  /** Shown at the end of the row */
  detail?: string;
  /** Shown in grey, and cannot be chosen */
  disabled?: boolean;
};

function find(options: Option[], search: string) {
  const query = search.trim().toLowerCase();
  if (!query) return options;
  const starts = (o: Option) => o.label.toLowerCase().startsWith(query);
  return options
    .filter(
      (o) =>
        o.label.toLowerCase().includes(query) ||
        o.detail?.includes(query) ||
        o.value.toLowerCase() === query,
    )
    .sort((a, b) => Number(starts(b)) - Number(starts(a)));
}

/** A list of choices that opens under a button, in the site's own style. */
export default function Dropdown({
  id,
  label,
  options,
  value,
  onChange,
  searchLabel,
  buttonText,
  disabled,
  describedBy,
  className = "",
  buttonClassName = "",
  panelClassName = "left-0 w-full",
}: {
  id?: string;
  /** Names the list for screen readers */
  label: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  /** Adds a search box with this text, for long lists */
  searchLabel?: string;
  /** Shown on the button instead of the chosen option's label */
  buttonText?: string;
  disabled?: boolean;
  /** The id of an error message */
  describedBy?: string;
  className?: string;
  buttonClassName?: string;
  panelClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);
  const shown = find(options, search);
  const activeId = shown[active] ? `${listId}-${active}` : undefined;

  const openList = () => {
    setSearch("");
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    (searchRef.current ?? listRef.current)?.focus();
    listRef.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
    // The list may open below the edge of the screen or of a scrolling form
    panelRef.current?.scrollIntoView({ block: "nearest" });
  }, [open]);

  const close = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  const choose = (option: Option | undefined) => {
    if (!option || option.disabled) return;
    if (option.value !== value) onChange(option.value);
    close();
  };

  const highlight = (index: number) => {
    if (!shown[index]) return;
    setActive(index);
    listRef.current?.children[index]?.scrollIntoView({ block: "nearest" });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const last = shown.length - 1;
    if (e.key === "ArrowDown") highlight(active === last ? 0 : active + 1);
    else if (e.key === "ArrowUp") highlight(active === 0 ? last : active - 1);
    else if (e.key === "Enter") choose(shown[active]);
    else if (e.key === "Escape") close();
    else if (searchLabel) return;
    else if (e.key === "Home") highlight(0);
    else if (e.key === "End") highlight(last);
    else if (e.key === " ") choose(shown[active]);
    else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
      // Typing a letter jumps to the next option that starts with it
      const order = shown.map((_, i) => (active + 1 + i) % shown.length);
      const match = order.find((i) =>
        shown[i].label.toLowerCase().startsWith(e.key.toLowerCase()),
      );
      if (match !== undefined) highlight(match);
    } else return;
    e.preventDefault();
  };

  return (
    <div
      className={`relative ${className}`}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-describedby={describedBy}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${selected?.label ?? "not chosen"}`}
        // Keeps the focus in the list, so this click closes it
        onMouseDown={(e) => open && e.preventDefault()}
        onClick={() => (open ? close() : openList())}
        onKeyDown={(e) => {
          if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            openList();
          }
        }}
        className={`flex cursor-pointer items-center justify-between gap-2 text-left ${buttonClassName}`}
      >
        <span className="truncate tabular-nums">
          {buttonText ?? selected?.label}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 12 12"
          className={`size-3 shrink-0 text-slate-600 transition-transform duration-200 motion-reduce:transition-none ${
            open ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2 4l4 4 4-4" />
        </svg>
      </button>

      {open && (
        <div
          ref={panelRef}
          onKeyDown={handleKeyDown}
          className={`absolute top-full z-20 mt-2 scroll-my-3 rounded-2xl border border-slate-200 bg-white p-1.5 text-left text-base font-normal shadow-xl shadow-blue-900/10 transition duration-150 ease-out motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0 ${panelClassName}`}
        >
          {searchLabel && (
            <input
              ref={searchRef}
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={activeId}
              aria-label={searchLabel}
              placeholder={searchLabel}
              autoComplete="off"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setActive(0);
                listRef.current?.scrollTo({ top: 0 });
              }}
              className="mb-1.5 h-11 w-full rounded-xl bg-slate-100 px-3.5 text-base placeholder:text-slate-500 focus:outline-none"
            />
          )}
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={label}
            aria-activedescendant={searchLabel ? undefined : activeId}
            tabIndex={-1}
            className="max-h-64 overflow-y-auto overscroll-contain focus:outline-none"
          >
            {shown.map((option, index) => (
              <li
                key={option.value}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={option.value === value}
                aria-disabled={option.disabled}
                onMouseDown={(e) => e.preventDefault()}
                onMouseMove={() => index !== active && setActive(index)}
                onClick={() => choose(option)}
                className={`flex min-h-11 items-center justify-between gap-3 rounded-xl px-3.5 py-2 ${
                  option.disabled
                    ? "cursor-not-allowed text-slate-400"
                    : option.value === value
                      ? "cursor-pointer font-medium text-blue-800"
                      : "cursor-pointer text-slate-900"
                } ${index === active ? "bg-blue-50" : ""}`}
              >
                <span className="min-w-0 break-words">{option.label}</span>
                {option.detail ? (
                  <span className="shrink-0 text-slate-600 tabular-nums">
                    {option.detail}
                  </span>
                ) : (
                  option.value === value && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      className="size-4 shrink-0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 8.5l3.5 3.5L13 4.5" />
                    </svg>
                  )
                )}
              </li>
            ))}
          </ul>
          {shown.length === 0 && (
            <p role="status" className="px-3.5 py-3 text-slate-600">
              Nothing matches “{search.trim()}”.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
