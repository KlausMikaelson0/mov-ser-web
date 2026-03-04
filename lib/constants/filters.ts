import type { CountryCode } from "@/lib/types/movie";

export const COUNTRY_FILTERS: Array<{ code: CountryCode; label: string }> = [
  { code: "TR", label: "Turkish" },
  { code: "IN", label: "Indian" },
  { code: "SA", label: "Arabic" },
  { code: "KR", label: "Korean" },
  { code: "GLOBAL", label: "Global" }
];

export const COUNTRY_TO_LANGUAGE: Record<CountryCode, string | undefined> = {
  TR: "tr",
  IN: "hi",
  SA: "ar",
  KR: "ko",
  GLOBAL: undefined
};

export const DEFAULT_COUNTRY: CountryCode = "GLOBAL";

export const isCountryCode = (value?: string): value is CountryCode =>
  COUNTRY_FILTERS.some((filter) => filter.code === value);
