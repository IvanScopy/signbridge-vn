/**
 * Dictionary seed data — curated demo set.
 *
 * IMPORTANT: these entries are reference videos signed by sign-language teachers,
 * NOT the VSL400 training data used by the recognition model. Catalog counts in
 * categories below are aspirational (full curated catalog target); only a subset
 * of 12 entries exists today as demo seed for the redesign.
 */

export type SignLevel = 'Cơ bản' | 'Trung cấp' | 'Nâng cao';

export type SignEntry = {
  word: string;
  cat: string;
  duration: string;
  teacher: string;
  level: SignLevel;
  /** Hex accent color used for the card's spotlight + play button. */
  color: string;
};

export type Category = {
  id: string;
  label: string;
  count: number;
};

export const CATEGORIES: Category[] = [
  { id: 'all', label: 'Tất cả', count: 248 },
  { id: 'greet', label: 'Chào hỏi & xã giao', count: 22 },
  { id: 'family', label: 'Gia đình & quan hệ', count: 36 },
  { id: 'food', label: 'Ăn uống & nấu nướng', count: 41 },
  { id: 'feel', label: 'Cảm xúc & trạng thái', count: 28 },
  { id: 'body', label: 'Cơ thể & sức khoẻ', count: 33 },
  { id: 'school', label: 'Học tập & nghề nghiệp', count: 26 },
  { id: 'time', label: 'Thời gian & số đếm', count: 24 },
  { id: 'place', label: 'Địa điểm & giao thông', count: 21 },
  { id: 'object', label: 'Đồ vật & sinh hoạt', count: 17 },
];

export const SIGNS: SignEntry[] = [
  { word: 'xin chào', cat: 'Chào hỏi', duration: '0:04', teacher: 'Cô Nga',   level: 'Cơ bản',   color: '#F2784B' },
  { word: 'cảm ơn',   cat: 'Chào hỏi', duration: '0:03', teacher: 'Cô Nga',   level: 'Cơ bản',   color: '#2546B8' },
  { word: 'tạm biệt', cat: 'Chào hỏi', duration: '0:04', teacher: 'Anh Hùng', level: 'Cơ bản',   color: '#0EA5C4' },
  { word: 'xin lỗi',  cat: 'Chào hỏi', duration: '0:05', teacher: 'Cô Nga',   level: 'Cơ bản',   color: '#0E9F6E' },
  { word: 'mẹ',       cat: 'Gia đình', duration: '0:03', teacher: 'Cô Linh',  level: 'Cơ bản',   color: '#F2784B' },
  { word: 'cha',      cat: 'Gia đình', duration: '0:03', teacher: 'Cô Linh',  level: 'Cơ bản',   color: '#2546B8' },
  { word: 'anh trai', cat: 'Gia đình', duration: '0:04', teacher: 'Cô Linh',  level: 'Cơ bản',   color: '#0EA5C4' },
  { word: 'chị gái',  cat: 'Gia đình', duration: '0:04', teacher: 'Cô Linh',  level: 'Cơ bản',   color: '#0E9F6E' },
  { word: 'ăn cơm',   cat: 'Ăn uống',  duration: '0:05', teacher: 'Anh Hùng', level: 'Trung cấp', color: '#F2784B' },
  { word: 'uống nước',cat: 'Ăn uống',  duration: '0:05', teacher: 'Anh Hùng', level: 'Trung cấp', color: '#2546B8' },
  { word: 'phở',      cat: 'Ăn uống',  duration: '0:04', teacher: 'Cô Mai',   level: 'Trung cấp', color: '#0EA5C4' },
  { word: 'cà phê',   cat: 'Ăn uống',  duration: '0:04', teacher: 'Cô Mai',   level: 'Trung cấp', color: '#0E9F6E' },
];
