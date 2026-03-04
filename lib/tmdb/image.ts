export function tmdbImageUrl(
  path: string | null,
  size: "w500" | "w780" | "w1280" | "original" = "w780"
) {
  if (!path) return null;
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

