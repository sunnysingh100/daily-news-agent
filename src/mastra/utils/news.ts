export const NEWS_CATEGORIES = ["world", "india", "trade", "politics"] as const;

export type NewsCategory = (typeof NEWS_CATEGORIES)[number];

export function normalizeCategory(category: string): NewsCategory {
  const normalized = category.toLowerCase() as NewsCategory;
  return NEWS_CATEGORIES.includes(normalized) ? normalized : "world";
}

export function clampImportance(value: number): number {
  if (!Number.isFinite(value)) {
    return 5;
  }

  return Math.max(1, Math.min(10, Math.round(value)));
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function getCategoryColor(category: string): string {
  const colors: Record<NewsCategory, string> = {
    world: "#3b82f6",
    india: "#f97316",
    trade: "#10b981",
    politics: "#8b5cf6",
  };

  return colors[normalizeCategory(category)];
}
