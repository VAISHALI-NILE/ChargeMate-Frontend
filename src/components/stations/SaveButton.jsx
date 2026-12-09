import React from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { usePreferences } from "../../context/PreferencesContext";

export default function SaveButton({ station, withLabel = false, size = "sm" }) {
  const { isSaved, toggleSaved } = usePreferences();
  const saved = isSaved(station.id);
  const Icon = saved ? BookmarkCheck : Bookmark;
  return (
    <button
      type="button"
      className={`cm-btn cm-btn--${withLabel ? "secondary" : "ghost"} cm-btn--${size} cm-save ${saved ? "is-saved" : ""}`}
      aria-pressed={saved}
      aria-label={withLabel ? undefined : saved ? `Remove ${station.name} from saved` : `Save ${station.name}`}
      onClick={(e) => {
        e.stopPropagation();
        toggleSaved(station.id);
      }}
    >
      <Icon size={18} aria-hidden="true" />
      {withLabel && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}
