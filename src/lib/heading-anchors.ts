export function createSlugger(taken: Iterable<string> = []) {
  const used = new Set(taken);
  return (text: string): string => {
    const slug = text.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\s-]/gu, "").replace(/\s/g, "-");
    if (!slug) return "";

    let id = slug;
    for (let n = 1; used.has(id); n++) id = `${slug}-${n}`;
    used.add(id);
    return id;
  };
}

export function findAnchor<T>(fragment: string, find: (id: string) => T | null | undefined): T | null {
  const found = find(fragment);
  if (found) return found;
  try {
    return find(decodeURIComponent(fragment)) ?? null;
  } catch {
    return null;
  }
}
