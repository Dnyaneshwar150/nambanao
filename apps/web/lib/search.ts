export function searchPath(term: string) {
  return `/search?q=${encodeURIComponent(term)}`;
}
