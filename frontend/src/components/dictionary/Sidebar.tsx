import { Heart, Info } from '@/lib/icons';
import { CATEGORIES, type Category } from '@/data/dictionary';
import { cn } from '@/lib/utils';

type SidebarProps = {
  selected: string;
  onSelect: (id: string) => void;
};

export function Sidebar({ selected, onSelect }: SidebarProps) {
  return (
    <aside className="border-r border-ink-100 py-6 px-4 overflow-y-auto bg-bg-surface">
      <div className="text-[11px] font-bold text-ink-400 uppercase tracking-[0.08em] mb-3 px-2">
        Danh mục học
      </div>
      {CATEGORIES.map((c: Category) => {
        const active = selected === c.id;
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => onSelect(c.id)}
            className={cn(
              'w-full flex items-center justify-between py-[9px] px-3 rounded-md text-[13px] mb-0.5 transition-colors text-left',
              active
                ? 'bg-ink-900 text-white font-semibold'
                : 'bg-transparent text-ink-700 font-medium hover:bg-ink-50'
            )}
          >
            <span>{c.label}</span>
            <span
              className={cn(
                'text-[11px] font-semibold py-0.5 px-2 rounded-full',
                active ? 'bg-white/15 text-white/80' : 'bg-bg-sunken text-ink-500'
              )}
            >
              {c.count}
            </span>
          </button>
        );
      })}

      {/* Important note: this dictionary is NOT the training data */}
      <div className="mt-5 p-3.5 bg-primary-tint rounded-md border border-primary-soft">
        <div className="flex items-center gap-2 mb-1.5 text-primary-deep">
          <Info size={16} />
          <div className="font-semibold text-xs">Khác với mô hình AI</div>
        </div>
        <div className="text-xs text-ink-700 leading-[1.5]">
          Video trong từ điển là <b>tài liệu học</b> do giáo viên ngôn ngữ ký hiệu quay, không phải dữ liệu huấn luyện mô hình.
        </div>
      </div>

      <div className="mt-3 p-3.5 bg-warm-tint rounded-md border border-warm-soft">
        <Heart size={18} className="text-warm-deep" />
        <div className="font-display font-semibold text-sm text-warm-deep mt-1.5">
          Đề xuất từ mới
        </div>
        <div className="text-xs text-ink-700 mt-0.5 leading-[1.4]">
          Không thấy ký hiệu cần? Gửi đề xuất, tụi mình sẽ quay thêm.
        </div>
        <button
          type="button"
          className="mt-2.5 py-[7px] px-3 bg-warm-deep text-white rounded-full text-xs font-semibold hover:bg-warm transition-colors"
        >
          Đề xuất từ
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
