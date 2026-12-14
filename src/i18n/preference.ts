export type Language = "ml" | "en";

export function languageFromStorage(value: string | null): Language {
  return value === "en" ? "en" : "ml";
}
