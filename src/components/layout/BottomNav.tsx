import { IconButton } from '../ui/Button';
import type { Page } from '../../types';

const TABS: { key: Page; label: string; icon: React.ReactNode; color: 'emerald' | 'protein' | 'carbs' | 'fat' }[] = [
  { key: 'home', label: 'Inicio', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>, color: 'emerald' },
  { key: 'database', label: 'Alimentos', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>, color: 'protein' },
  { key: 'settings', label: 'Ajustes', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75z"/></svg>, color: 'carbs' },
];

interface BottomNavProps {
  page: Page;
  setPage: (p: Page) => void;
}

export default function BottomNav({ page, setPage }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 pb-safe-bottom">
      <div className="bg-white/95 backdrop-blur-md border-t border-slate-100">
        <div className="flex items-center justify-around h-16 pt-safe-bottom">
          {TABS.map((tab) => (
            <IconButton
              key={tab.key}
              variant={page === tab.key ? tab.color : 'default'}
              size="md"
              onClick={() => setPage(tab.key)}
              aria-label={tab.label}
              aria-current={page === tab.key ? 'page' : undefined}
              className="flex flex-col items-center gap-1 px-2"
            >
              {tab.icon}
              <span className="text-[10px] font-semibold">{tab.label}</span>
            </IconButton>
          ))}
        </div>
      </div>
    </nav>
  );
}
