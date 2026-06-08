/**
 * Dictionary categories + per-card color helper.
 *
 * Entries themselves come from the real signs DB via GET /api/dictionary
 * (see fetchDictionary in lib/api.ts) — this module only holds the category
 * list shown in the sidebar and a deterministic accent color for each card.
 */

export type Category = {
  id: string; // exact DB `category` value (sent as ?category=...), or 'all'
  label: string;
  count: number;
};

// Real categories from the signs table; counts are live DB row counts.
export const CATEGORIES: Category[] = [
  { id: 'all', label: 'Tất cả', count: 3314 },
  { id: 'Từ vựng thông dụng', label: 'Từ vựng thông dụng', count: 3839 },
  { id: 'Gia đình & Con người', label: 'Gia đình & Con người', count: 249 },
  { id: 'Sức khỏe & Cơ thể', label: 'Sức khỏe & Cơ thể', count: 93 },
  { id: 'Tự nhiên & Động vật', label: 'Tự nhiên & Động vật', count: 69 },
  { id: 'Di chuyển & Phương tiện', label: 'Di chuyển & Phương tiện', count: 37 },
  { id: 'Cảm xúc & Tính cách', label: 'Cảm xúc & Tính cách', count: 29 },
  { id: 'Ẩm thực', label: 'Ẩm thực', count: 21 },
  { id: 'Thời gian & Số lượng', label: 'Thời gian & Số lượng', count: 19 },
  { id: 'Hành động & Mô tả', label: 'Hành động & Mô tả', count: 4 },
  { id: 'Địa điểm & Địa lý', label: 'Địa điểm & Địa lý', count: 2 },
];

// Card spotlight palette — the original redesign accent colors.
const CARD_COLORS = ['#F2784B', '#2546B8', '#0EA5C4', '#0E9F6E'];

// Deterministic accent color per word so each card stays stable across renders.
export function colorForWord(word: string): string {
  let hash = 0;
  for (let i = 0; i < word.length; i++) {
    hash = (hash + word.charCodeAt(i)) % CARD_COLORS.length;
  }
  return CARD_COLORS[hash];
}
