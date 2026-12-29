import type { TextMatch } from "@/app/shared/models/text-match.model";

export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

export function splitByMatch(text: string, searchText: string): TextMatch {
  const normalizedSearch = normalizeText(searchText);
  const start = normalizeText(text).indexOf(normalizedSearch);

  if (!normalizedSearch || start === -1) {
    return { before: text, match: "", after: "" };
  }

  const end = start + normalizedSearch.length;

  return {
    before: text.slice(0, start),
    match: text.slice(start, end),
    after: text.slice(end),
  };
}
