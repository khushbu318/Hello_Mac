// search.js — Shared client-side search helper for both shortcut sheets and global guide search.

export function normalizeQuery(query) {
  return String(query || '').trim().toLowerCase();
}

export function tokenizeQuery(query) {
  return normalizeQuery(query).split(/\s+/).filter(Boolean);
}

export function filterItems(items, query, getSearchText) {
  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) return items;

  return items.filter((item) => {
    const haystack = String(getSearchText(item) || '').toLowerCase();
    return tokens.every((tok) => haystack.includes(tok));
  });
}

export function searchGlobalIndex(index, query, maxResults = 30) {
  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) return [];

  const scored = [];
  for (const entry of index) {
    const titleLow = entry.title.toLowerCase();
    const haystack = `${entry.title} ${entry.snippet} ${entry.keywords || ''}`.toLowerCase();
    if (!tokens.every((tok) => haystack.includes(tok))) continue;

    let score = 0;
    for (const tok of tokens) {
      if (titleLow === tok) score += 10;
      else if (titleLow.startsWith(tok)) score += 6;
      else if (titleLow.includes(tok)) score += 4;
      else score += 1;
    }
    scored.push({ entry, score });
  }

  scored.sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title));
  return scored.slice(0, maxResults).map((s) => s.entry);
}
