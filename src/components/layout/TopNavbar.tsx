import React from 'react';
import { PageRoute } from '../../types';
import { Menu, Plus } from 'lucide-react';

interface TopNavbarProps {
  currentRoute: PageRoute;
  onRouteChange: (route: PageRoute) => void;
  onOpenMobileSidebar: () => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  currentRoute,
  onRouteChange,
  onOpenMobileSidebar,
}) => {
  const pageTitles: Record<PageRoute, string> = {
    dashboard: 'Dashboard',
    create: 'Buat Faktur',
    history: 'Riwayat Faktur',
    settings: 'Pengaturan',
  };

  return (
    <header className="sticky top-0 z-30 h-15 bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center">
      <div className="flex items-center justify-between gap-4 w-full">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Buka menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <h1 className="text-base font-semibold text-slate-900 tracking-tight truncate">
            {pageTitles[currentRoute] || 'Dashboard'}
          </h1>
        </div>

        {currentRoute !== 'create' && (
          <button
            type="button"
            onClick={() => onRouteChange('create')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-[#00A8BF] hover:bg-[#0093A7] active:scale-[0.98] transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.25]" />
            <span>Buat Faktur</span>
          </button>
        )}
      </div>
    </header>
  );
};
