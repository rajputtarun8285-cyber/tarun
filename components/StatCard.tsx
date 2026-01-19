import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  subValue?: string;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  color?: string; // Tailwind color class for value text
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, subValue, icon, trend, color = "text-white" }) => {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 flex flex-col justify-between hover:border-slate-600 transition-colors">
      <div className="flex justify-between items-start mb-2">
        <span className="text-slate-400 text-sm font-medium uppercase tracking-wider">{title}</span>
        {icon && <div className="text-slate-400">{icon}</div>}
      </div>
      <div className="flex items-baseline gap-2">
        <span className={`text-2xl font-bold ${color}`}>{value}</span>
        {subValue && <span className="text-slate-500 text-xs">{subValue}</span>}
      </div>
    </div>
  );
};