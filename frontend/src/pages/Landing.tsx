import { Link } from 'react-router-dom';
import { Logo } from '@/components/Logo';
import { ArrowRight } from '@/lib/icons';
import { HeroCopy } from '@/components/landing/HeroCopy';
import { HeroVisual } from '@/components/landing/HeroVisual';
import { BottomStrip } from '@/components/landing/BottomStrip';

export default function LandingPage() {
  return (
    <div className="bg-bg-base min-h-screen flex flex-col lg:overflow-hidden">
      {/* Top nav */}
      <div className="flex items-center justify-between px-4 lg:px-14 py-4 lg:py-5">
        <Logo />
        <nav className="hidden lg:flex gap-7 text-sm font-medium text-ink-700">
          <span className="cursor-default">Tính năng</span>
          <Link to="/dictionary" className="hover:text-ink-900 transition-colors">
            Từ điển
          </Link>
          <span className="cursor-default">Mô hình</span>
          <Link to="/about" className="hover:text-ink-900 transition-colors">
            Giới thiệu
          </Link>
        </nav>
        <div className="flex gap-2.5 items-center">
          <Link
            to="/login"
            className="hidden sm:inline-flex items-center gap-2 bg-transparent text-ink-700 px-4 py-2.5 rounded-full text-sm font-medium hover:text-ink-900 transition-colors"
          >
            Đăng nhập
          </Link>
          <Link
            to="/translate"
            className="inline-flex items-center justify-center gap-2 bg-ink-900 text-white px-[22px] py-3 rounded-full text-[15px] font-semibold shadow-brand-sm hover:bg-ink-800 transition-colors"
          >
            Bắt đầu dịch <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {/* Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-8 lg:gap-14 px-4 lg:px-14 flex-1 items-center py-8 lg:py-0">
        <HeroCopy />
        <HeroVisual />
      </div>

      <BottomStrip />
    </div>
  );
}
