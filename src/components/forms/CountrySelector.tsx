"use client";

import React, { useMemo, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { COUNTRIES } from "@/lib/countries";
import { cn } from "@/lib/utils";

interface CountrySelectorProps {
  value: string;
  onChange: (code: string) => void;
  id?: string;
}

export function CountrySelector({ value, onChange, id }: CountrySelectorProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selected = useMemo(
    () => COUNTRIES.find((c) => c.code === value.toUpperCase()),
    [value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="relative">
      <button
        id={id}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-11 w-full items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]"
      >
        <span className="flex items-center gap-2 truncate">
          {selected ? (
            <>
              <span aria-hidden="true">{selected.flag}</span>
              <span>{selected.name}</span>
              <span className="text-xs text-[var(--text-secondary)]">({selected.code})</span>
            </>
          ) : (
            <span className="text-[var(--text-secondary)]">Select country or territory...</span>
          )}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
      </button>

      {open && (
        <div className="absolute z-40 mt-2 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2 shadow-2xl">
          <div className="relative mb-2">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search country or ISO code..."
              autoFocus
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] pl-9 pr-3 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]"
            />
          </div>
          <ul
            role="listbox"
            className="max-h-60 overflow-y-auto space-y-0.5"
          >
            {filtered.length === 0 ? (
              <li className="px-3 py-4 text-center text-xs text-[var(--text-secondary)]">
                No matching countries found.
              </li>
            ) : (
              filtered.map((c) => {
                const active = c.code === value.toUpperCase();
                return (
                  <li key={c.code}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        onChange(c.code);
                        setOpen(false);
                        setQuery("");
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors",
                        active
                          ? "bg-[#8B5CF6]/20 text-[var(--text-primary)]"
                          : "hover:bg-[var(--bg-secondary)] text-[var(--text-primary)]"
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <span aria-hidden="true">{c.flag}</span>
                        <span>{c.name}</span>
                      </span>
                      <span className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                        {c.code}
                        {active && <Check className="h-3.5 w-3.5 text-[#22D3EE]" />}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
