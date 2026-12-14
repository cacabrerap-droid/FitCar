import { Home, Search, Settings, Plus } from 'lucide-react';
import { cn } from '../ui/utils';
import type { Page } from '../../types';

interface BottomNavProps {
  page: Page;
  setPage: (p: Page) => void;
  onRegister: () => void;
}

const TABS: { key: Page; label: string; icon: React.ElementType }[] = [
  { key: 'home', label: 'Inicio', icon: Home },
  { key: 'database', label: 'Mis alimentos', icon: Search },
  { key: 'settings', label: 'Ajustes', icon: Settings },
];

export default function BottomNav({ page, setPage, onRegister }: BottomNavProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 safe-area-bottom">
      <div className="flex justify-center py-3 px-4 bg-white dark:bg-slate-900/90 backdrop-blur border-t border-slate-200 dark:border-slate-700 relative">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setPage(tab.key)}
            className={cn('flex flex-col items-center gap-1 px-3 py-2 rounded-xl text-sm font-medium transition-colors', page === tab.key ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:bg-slate-800')}
          >
            <tab.icon className="w-5 h-5" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
      <button
        onClick={onRegister}
        className="absolute -top-9 z-10 w-14 h-14 rounded-full bg-emerald-50 dark:bg-emerald-900/300 text-white shadow-card flex items-center justify-center"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
}
