import { useEffect, useSyncExternalStore } from "react";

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
  const language = useSyncExternalStore(subscribe, readLanguage, () => "pt" as const);

  useEffect(() => {
    document.documentElement.lang = language === "en" ? "en" : "pt-BR";
  }, [language]);

  return language;
}
