import { IconButton } from '../ui/Button';
import type { Page } from '../../types';

const TABS: { key: Page; label: string; icon: React.ReactNode; color: string }[] = [
  { key: 'home', label: 'Plan', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#EAB308" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>, color: 'gold' },
  { key: 'voice', label: 'Voz', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="8" y1="19" x2="8" y2="22"/><line x1="16" y1="19" x2="16" y2="22"/></svg>, color: 'emerald' },
  { key: 'social', label: 'Social', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>, color: 'protein' },
  { key: 'progress', label: 'Progreso', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>, color: 'gold' },
  { key: 'coach', label: 'Coach', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#A855F7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z"/><path d="M12 6v6l4 2"/></svg>, color: 'purple' },
];

interface BottomNavProps {
  page: Page;
  setPage: (p: Page) => void;
}

export default function BottomNav({ page, setPage }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 pb-safe-bottom">
      <div className="glass-strong border-t border-border">
        <div className="flex items-center justify-around h-16 pt-safe-bottom">
          {TABS.map((tab) => (
            <IconButton
              key={tab.key}
              variant={page === tab.key ? tab.color as any : 'default'}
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