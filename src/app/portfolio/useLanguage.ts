import { useEffect, useState, useSyncExternalStore } from "react";

const key = "rickson-portfolio-lang";

function readLanguage() {
  try {
    if (localStorage.getItem(key) === "en") return "en";
  } catch {
    // Storage can be disabled.
  }
  return "pt";
}

function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  return () => window.removeEventListener("storage", update);
}

export function useLanguage() {
  const stored = useSyncExternalStore(subscribe, readLanguage, () => "pt" as const);
  const [selection, setSelection] = useState<"pt" | "en">();
  const language = selection ?? stored;

  useEffect(() => {
    document.documentElement.lang = language === "en" ? "en" : "pt-BR";
  }, [language]);

  function toggleLanguage() {
    const next = language === "en" ? "pt" : "en";
    setSelection(next);
    try {
      localStorage.setItem(key, next);
    } catch {
      // Keep the selection for this page.
    }
  }

  return { language, toggleLanguage };
}
