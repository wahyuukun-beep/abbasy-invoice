import React from 'react';
import { PageRoute } from '../../types';
import { Plus, ReceiptText, Building2, ArrowUpRight } from 'lucide-react';

interface QuickActionsProps {
  onNavigate: (route: PageRoute) => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({ onNavigate }) => {
  const actions: { route: PageRoute; label: string; icon: React.ElementType; accent?: boolean }[] = [
    { route: 'create', label: 'Buat Faktur Baru', icon: Plus, accent: true },
    { route: 'history', label: 'Riwayat Faktur', icon: ReceiptText },
    { route: 'settings', label: 'Profil & Rekening', icon: Building2 },
  ];

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 h-full flex flex-col justify-between">
      <div>
        <h3 className="font-semibold text-slate-900 text-sm mb-3">Aksi Cepat</h3>
        <div className="space-y-2">
          {actions.map(({ route, label, icon: Icon, accent }) => (
            <button
              key={route}
              type="button"
              onClick={() => onNavigate(route)}
              className="w-full group p-3 rounded-xl border border-slate-200/80 hover:border-[#00A8BF]/50 hover:bg-[#00A8BF]/5 flex items-center justify-between transition-all text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`p-2 rounded-lg ${
                    accent
                      ? 'bg-[#00A8BF] text-white'
                      : 'bg-slate-100 text-slate-600 group-hover:text-[#00A8BF]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-slate-800 group-hover:text-[#008FA6]">
                  {label}
                </span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-[#00A8BF] transition-colors" />
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
        <span>Mata Uang</span>
        <span className="font-semibold text-slate-600">IDR (Rp)</span>
      </div>
    </div>
  );
};
