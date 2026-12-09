import React, { useId, useMemo, useState } from "react";
import { Search, LocateFixed, X } from "lucide-react";
import { getSuggestions } from "../../lib/filters";

/**
 * Location/station search with accessible suggestions (ARIA combobox pattern).
 * Calls onSubmit(text) on Enter, button press or suggestion pick.
 */
export default function SearchBar({
  value,
  onChange,
  onSubmit,
  stations = [],
  onLocate,
  locating = false,
  size = "md",
  placeholder = "Area or station",
  submitLabel = "Search",
  autoFocus = false,
  locateLabel = "Use my location",
}) {
  const id = useId();
  const listId = `${id}-list`;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const suggestions = useMemo(() => getSuggestions(stations, value), [stations, value]);
  const showList = open && suggestions.length > 0;

  const choose = (text) => {
    onChange(text);
    setOpen(false);
    setActive(-1);
    onSubmit(text);
  };

  const onKeyDown = (e) => {
    if (!showList) {
      if (e.key === "ArrowDown" && suggestions.length) setOpen(true);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      choose(suggestions[active].value);
    } else if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  };

  return (
    <form
      className={`cm-search cm-search--${size}`}
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        setOpen(false);
        onSubmit(value);
      }}
    >
      <div className="cm-search__field">
        <Search size={size === "lg" ? 20 : 18} aria-hidden="true" className="cm-search__icon" />
        <label htmlFor={id} className="cm-visually-hidden">
          Search charging stations
        </label>
        <input
          id={id}
          type="search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete="off"
          placeholder={placeholder}
          value={value}
          autoFocus={autoFocus}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKeyDown}
        />
        {value && (
          <button
            type="button"
            className="cm-search__clear"
            aria-label="Clear search"
            onClick={() => {
              onChange("");
              onSubmit("");
            }}
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
        <ul id={listId} role="listbox" className="cm-search__list" hidden={!showList} aria-label="Suggestions">
          {suggestions.map((s, i) => (
            <li
              key={`${s.kind}-${s.value}`}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={i === active ? "is-active" : ""}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(s.value);
              }}
            >
              <span>{s.value}</span>
              <small>{s.kind}</small>
            </li>
          ))}
        </ul>
      </div>
      {onLocate && (
        <button
          type="button"
          className="cm-btn cm-btn--secondary cm-search__locate"
          onClick={onLocate}
          aria-busy={locating || undefined}
          aria-label={locateLabel}
          title={locateLabel}
        >
          {locating ? <span className="cm-spinner" aria-hidden="true" /> : <LocateFixed size={20} aria-hidden="true" />}
        </button>
      )}
      <button type="submit" className="cm-btn cm-btn--primary cm-search__submit">
        <span>{submitLabel}</span>
      </button>
    </form>
  );
}
