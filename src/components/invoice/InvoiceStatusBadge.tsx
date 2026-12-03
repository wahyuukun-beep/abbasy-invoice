import React from 'react';
import { InvoiceStatus } from '../../types';
import { CheckCircle2, Clock, AlertCircle, FileEdit } from 'lucide-react';

interface InvoiceStatusBadgeProps {
  status: InvoiceStatus;
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const InvoiceStatusBadge: React.FC<InvoiceStatusBadgeProps> = ({
  status,
  showIcon = true,
  size = 'md',
}) => {
  const configs = {
    paid: {
      label: 'Lunas',
      enLabel: 'PAID',
      bgColor: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
      dotColor: 'bg-emerald-500',
      Icon: CheckCircle2,
    },
    pending: {
      label: 'Menunggu',
      enLabel: 'PENDING',
      bgColor: 'bg-[#FF8A3D]/10 text-[#E7752B] border-[#FF8A3D]/30',
      dotColor: 'bg-[#FF8A3D]',
      Icon: Clock,
    },
    overdue: {
      label: 'Jatuh Tempo',
      enLabel: 'OVERDUE',
      bgColor: 'bg-rose-50 text-rose-700 border-rose-200',
      dotColor: 'bg-rose-500',
      Icon: AlertCircle,
    },
    draft: {
      label: 'Draf',
      enLabel: 'DRAFT',
      bgColor: 'bg-slate-100 text-slate-700 border-slate-200',
      dotColor: 'bg-slate-400',
      Icon: FileEdit,
    },
  };

  const config = configs[status] || configs.draft;
  const { label, enLabel, bgColor, Icon } = config;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1.5 gap-2',
  }[size];

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border transition-all ${bgColor} ${sizeClasses}`}
      title={`${label} (${enLabel})`}
    >
      {showIcon && <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />}
      <span>{label}</span>
      <span className="text-[10px] opacity-60 uppercase font-semibold tracking-wider">
        {enLabel}
      </span>
    </span>
  );
};
