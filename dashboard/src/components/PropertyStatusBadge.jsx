import React from 'react';
import { cn } from '../utils';

export default function PropertyStatusBadge({ status }) {
  const styles = {
    Available: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    Rented: 'bg-blue-100 text-blue-700 border-blue-200',
    Maintenance: 'bg-amber-100 text-amber-700 border-amber-200',
  };

  const currentStyle = styles[status] || 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <span className={cn(
      "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border",
      currentStyle
    )}>
      {status}
    </span>
  );
}
