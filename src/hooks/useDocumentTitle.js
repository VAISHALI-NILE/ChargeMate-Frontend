import { useEffect } from "react";

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ChargeMate` : "ChargeMate — Find EV charging stations";
  }, [title]);
}
