import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  trendText?: string;
  trendType?: 'positive' | 'warning' | 'negative' | 'neutral';
  icon: LucideIcon;
  variant?: 'teal' | 'orange' | 'rose' | 'slate';
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  trendText,
  trendType = 'neutral',
  icon: Icon,
  variant = 'teal',
}) => {
  const iconBg = {
    teal: 'bg-[#00A8BF]/10 text-[#00A8BF]',
    orange: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
    slate: 'bg-slate-100 text-slate-600',
  }[variant];

  const trendTextCls = {
    positive: 'text-emerald-600',
    warning: 'text-amber-600',
    negative: 'text-rose-600',
    neutral: 'text-slate-500',
  }[trendType];

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-[#00A8BF]/40 transition-colors">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-500">{title}</span>
        <div className={`p-2 rounded-xl ${iconBg}`}>
          <Icon className="w-4 h-4 stroke-[2]" />
        </div>
      </div>

      <div className="mt-3 text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
        {value}
      </div>

      {trendText && (
        <div className={`mt-1.5 text-[11px] font-medium ${trendTextCls}`}>
          {trendText}
        </div>
      )}
    </div>
  );
};
