import React from 'react';
import { PageRoute } from '../../types';
import {
  LayoutDashboard,
  FilePlus2,
  ReceiptText,
  Settings,
  X,
  FileSpreadsheet,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

interface SidebarProps {
  currentRoute: PageRoute;
  onRouteChange: (route: PageRoute) => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  invoiceCount?: number;
  businessName?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentRoute,
  onRouteChange,
  isMobileOpen,
  onCloseMobile,
  isCollapsed,
  onToggleCollapse,
  invoiceCount = 0,
  businessName = 'Abbasy Creative Studio',
}) => {
  const navItems: {
    id: PageRoute;
    label: string;
    icon: React.ElementType;
    badge?: string;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'create', label: 'Buat Faktur', icon: FilePlus2 },
    { id: 'history', label: 'Riwayat', icon: ReceiptText, badge: String(invoiceCount) },
    { id: 'settings', label: 'Pengaturan', icon: Settings },
  ];

  const handleNavClick = (route: PageRoute) => {
    onRouteChange(route);
    onCloseMobile();
  };

  const initials =
    businessName
      .split(' ')
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || 'AI';

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/20 z-40 lg:hidden backdrop-blur-xs"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 bg-white text-slate-700 flex flex-col justify-between border-r border-slate-200/80 transition-all duration-200 ease-in-out lg:translate-x-0 ${
          isCollapsed ? 'lg:w-[72px]' : 'lg:w-60'
        } w-60 ${isMobileOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full'}`}
      >
        {/* Header */}
        <div
          className={`h-15 px-4 border-b border-slate-100 flex items-center ${
            isCollapsed ? 'lg:justify-center' : 'justify-between'
          }`}
        >
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            title="ABBASY INVOICE"
            className="flex items-center gap-2.5 min-w-0 cursor-pointer"
          >
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#00A8BF]/10 text-[#00A8BF] shrink-0">
              <FileSpreadsheet className="w-[18px] h-[18px] stroke-[2]" />
            </div>
            {!isCollapsed && (
              <span className="font-bold text-sm tracking-tight text-slate-900 truncate">
                ABBASY
              </span>
            )}
          </button>

          {!isCollapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Ciutkan navigasi"
              aria-label="Ciutkan navigasi"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Tutup menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 py-4 px-2.5 overflow-y-auto space-y-1">
          {isCollapsed && (
            <div className="hidden lg:flex justify-center pb-2 mb-1 border-b border-slate-100">
              <button
                type="button"
                onClick={onToggleCollapse}
                className="p-2 rounded-lg text-slate-400 hover:text-[#00A8BF] hover:bg-[#00A8BF]/10 transition-colors cursor-pointer"
                title="Perluas navigasi"
                aria-label="Perluas navigasi"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            </div>
          )}

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentRoute === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  title={isCollapsed ? item.label : undefined}
                  className={`w-full group relative flex items-center rounded-xl text-sm transition-all cursor-pointer ${
                    isCollapsed
                      ? 'lg:justify-center lg:px-2 lg:py-2.5 px-3 py-2 justify-between'
                      : 'justify-between px-3 py-2'
                  } ${
                    isActive
                      ? 'bg-[#00A8BF]/10 text-[#008FA6] font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 font-medium'
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r-full bg-[#00A8BF]" />
                  )}

                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                        isActive
                          ? 'text-[#00A8BF]'
                          : 'text-slate-400 group-hover:text-slate-700'
                      }`}
                    />
                    {!isCollapsed && (
                      <span className="text-[13px] truncate">{item.label}</span>
                    )}
                  </div>

                  {!isCollapsed && item.badge && (
                    <span
                      className={`text-[11px] px-1.5 py-0.5 rounded-md font-medium ${
                        isActive
                          ? 'bg-[#00A8BF]/15 text-[#008FA6]'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer */}
        <div className="p-2.5 border-t border-slate-100">
          <div
            className={`flex items-center gap-2.5 p-1.5 rounded-xl ${
              isCollapsed ? 'lg:justify-center' : ''
            }`}
            title={isCollapsed ? businessName : undefined}
          >
            <div className="w-7 h-7 rounded-lg bg-[#00A8BF]/10 flex items-center justify-center font-bold text-[11px] text-[#008FA6] shrink-0">
              {initials}
            </div>
            {!isCollapsed && (
              <div className="text-xs font-medium text-slate-700 truncate">
                {businessName}
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
