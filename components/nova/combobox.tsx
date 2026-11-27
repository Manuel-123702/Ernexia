'use client';

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface ComboboxOption {
  value: string;
  label: string;
  hint?: string;
  keywords?: string;
}

interface ComboboxProps {
  id?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  options: ComboboxOption[];
  placeholder?: string;
  icon?: ReactNode;
  /** Let the user commit a value that is not in the list (free-text fields). */
  allowCustom?: boolean;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  emptyHint?: string;
  onBlur?: () => void;
  /** Marks the control invalid; pair with a FieldMessage underneath. */
  invalid?: boolean;
}

/**
 * Typeable select. Behaves like the city/town field on registration: the user
 * can scroll the list, type to filter it, or — where the value is genuinely
 * free text — commit their own answer. Keyboard accessible and theme aware.
 */
export function Combobox({
  id,
  name,
  value,
  onChange,
  options,
  placeholder = 'Type to search…',
  icon,
  allowCustom = true,
  required,
  disabled,
  className = '',
  emptyHint,
  onBlur,
  invalid = false,
}: ComboboxProps) {
  const generatedId = useId();
  const inputId = id ?? `combo-${generatedId}`;
  const listId = `${inputId}-listbox`;

  const selected = options.find((option) => option.value === value);
  const [text, setText] = useState(selected?.label ?? value);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrapper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setText(selected?.label ?? value);
  }, [selected?.label, value]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) {
        setOpen(false);
        // Search-only pickers must never keep text that is not a real value.
        if (!allowCustom) setText(selected?.label ?? value);
        onBlur?.();
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open, onBlur, allowCustom, selected?.label, value]);

  const query = text.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!query || (selected && text === selected.label)) return options;
    return options.filter((option) =>
      `${option.label} ${option.value} ${option.hint ?? ''} ${option.keywords ?? ''}`
        .toLowerCase()
        .includes(query),
    );
  }, [options, query, selected, text]);

  const exactMatch = options.some((option) => option.label.toLowerCase() === query);
  const canCommitCustom = allowCustom && text.trim().length > 0 && !exactMatch;
  const rowCount = filtered.length + (canCommitCustom ? 1 : 0);

  const commit = (next: string) => {
    onChange(next);
    setOpen(false);
  };

  const choose = (option: ComboboxOption) => {
    setText(option.label);
    commit(option.value);
  };

  const closeAndRestore = () => {
    setOpen(false);
    if (!allowCustom) setText(selected?.label ?? value);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setActive((index) => (rowCount === 0 ? 0 : (index + 1) % rowCount));
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      setActive((index) => (rowCount === 0 ? 0 : (index - 1 + rowCount) % rowCount));
      return;
    }
    if (event.key === 'Enter') {
      if (!open) return;
      event.preventDefault();
      if (active < filtered.length) choose(filtered[active]);
      else if (canCommitCustom) {
        onChange(text.trim());
        setOpen(false);
      }
      return;
    }
    if (event.key === 'Escape') {
      closeAndRestore();
    }
    if (event.key === 'Tab') {
      // Let focus move on, but normalise the displayed text first.
      if (!allowCustom) setText(selected?.label ?? value);
      setOpen(false);
    }
  };

  return (
    <div ref={wrapper} className={`relative ${className}`}>
      {icon ? (
        <span className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-[var(--nova-faint)]">
          {icon}
        </span>
      ) : null}

      <input
        id={inputId}
        name={name}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && rowCount > 0 ? `${listId}-${active}` : undefined}
        aria-invalid={invalid || undefined}
        autoComplete="off"
        required={required && !value}
        disabled={disabled}
        value={text}
        placeholder={placeholder}
        onFocus={() => {
          setOpen(true);
          setActive(0);
        }}
        onChange={(event) => {
          const next = event.target.value;
          setText(next);
          setOpen(true);
          setActive(0);
          if (allowCustom) onChange(next);
        }}
        onKeyDown={handleKeyDown}
        className={`field ${icon ? 'pl-9' : ''} pr-9 ${invalid ? 'field-invalid' : ''}`}
      />

      <ChevronDown
        className={`pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--nova-faint)] transition-transform ${
          open ? 'rotate-180' : ''
        }`}
        aria-hidden
      />

      {open ? (
        <div id={listId} role="listbox" className="combo-list">
          {filtered.map((option, index) => (
            <button
              key={option.value}
              id={`${listId}-${index}`}
              type="button"
              role="option"
              aria-selected={option.value === value}
              data-active={index === active}
              data-selected={option.value === value}
              className="combo-option"
              onMouseEnter={() => setActive(index)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(option)}
            >
              <span className="min-w-0 flex-1 truncate">
                {option.label}
                {option.hint ? <span className="ml-2 text-[0.66rem] text-[var(--nova-faint)]">{option.hint}</span> : null}
              </span>
              {option.value === value ? <Check className="h-3.5 w-3.5 shrink-0" /> : null}
            </button>
          ))}

          {canCommitCustom ? (
            <button
              id={`${listId}-${filtered.length}`}
              type="button"
              role="option"
              aria-selected={false}
              data-active={active === filtered.length}
              className="combo-option"
              onMouseEnter={() => setActive(filtered.length)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                onChange(text.trim());
                setOpen(false);
              }}
            >
              <span className="min-w-0 flex-1 truncate">
                Use <span className="font-bold text-[var(--nova-cyan)]">“{text.trim()}”</span>
              </span>
              <span className="combo-hint">Your answer</span>
            </button>
          ) : null}

          {rowCount === 0 ? (
            <p className="px-3 py-2 text-[0.72rem] leading-relaxed text-[var(--nova-muted)]">
              {emptyHint ?? 'No match. Try a shorter word, or pick the closest option.'}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
