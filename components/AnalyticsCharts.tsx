import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Trade } from '../types';

interface AnalyticsChartsProps {
  trades: Trade[];
}

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({ trades }) => {
  const monthPerformance = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const data = months.map(m => ({ name: m, pnl: 0, count: 0 }));

    trades.forEach(trade => {
      // YYYY-MM-DD
      // Extract month index from date string (01 -> index 0)
      const parts = trade.date.split('-');
      if (parts.length === 3) {
        const monthIndex = parseInt(parts[1], 10) - 1;
        if (monthIndex >= 0 && monthIndex < 12) {
          data[monthIndex].pnl += trade.pnl;
          data[monthIndex].count += 1;
        }
      }
    });

    return data;
  }, [trades]);

  const dayPerformance = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const data = days.map(day => ({ name: day, pnl: 0, count: 0 }));
    
    trades.forEach(trade => {
      // Parse YYYY-MM-DD to avoid timezone issues with straight Date parsing
      const [y, m, d] = trade.date.split('-').map(Number);
      const date = new Date(y, m - 1, d);
      const dayIndex = date.getDay(); // 0 = Sun
      
      data[dayIndex].pnl += trade.pnl;
      data[dayIndex].count += 1;
    });
    
    return data;
  }, [trades]);

  const hourPerformance = useMemo(() => {
    // Initialize 0-23 hours
    const data = Array.from({ length: 24 }, (_, i) => ({ 
      name: `${String(i).padStart(2, '0')}:00`, 
      hour: i, 
      pnl: 0,
      count: 0
    }));

    trades.forEach(trade => {
      // trade.time is HH:MM
      const hour = parseInt(trade.time.split(':')[0], 10);
      if (!isNaN(hour) && hour >= 0 && hour < 24) {
        data[hour].pnl += trade.pnl;
        data[hour].count += 1;
      }
    });

    return data;
  }, [trades]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900 border border-slate-700 p-3 rounded-lg shadow-xl z-50">
          <p className="text-slate-300 font-medium mb-1 text-sm">{label}</p>
          <p className={`text-lg font-bold ${data.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            ${data.pnl.toFixed(2)}
          </p>
          <div className="flex gap-2 mt-1">
             <span className="text-xs text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded">{data.count} {data.count === 1 ? 'Trade' : 'Trades'}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 mt-6">
      {/* Monthly Chart (Full Width) */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <div className="flex justify-between items-center mb-6">
            <h3 className="text-slate-400 font-medium">Performance by Month</h3>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthPerformance} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="#64748b" 
                fontSize={12} 
                tickLine={false} 
                axisLine={false} 
              />
              <YAxis 
                stroke="#64748b" 
                fontSize={12} 
                tickLine={false} 
                axisLine={false} 
                tickFormatter={(val) => `$${val}`} 
              />
              <Tooltip cursor={{ fill: '#334155', opacity: 0.1 }} content={<CustomTooltip />} />
              <Bar dataKey="pnl" radius={[4, 4, 0, 0]} maxBarSize={60}>
                {monthPerformance.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.pnl >= 0 ? '#10b981' : '#f43f5e'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Day of Week Chart */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <div className="flex justify-between items-center mb-6">
              <h3 className="text-slate-400 font-medium">Performance by Day</h3>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dayPerformance} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#64748b" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#64748b" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(val) => `$${val}`} 
                />
                <Tooltip cursor={{ fill: '#334155', opacity: 0.1 }} content={<CustomTooltip />} />
                <Bar dataKey="pnl" radius={[4, 4, 0, 0]} maxBarSize={50}>
                  {dayPerformance.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.pnl >= 0 ? '#10b981' : '#f43f5e'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hourly Chart */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <div className="flex justify-between items-center mb-6">
              <h3 className="text-slate-400 font-medium">Performance by Hour</h3>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourPerformance} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis 
                  dataKey="hour" 
                  stroke="#64748b" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(val) => `${val}h`}
                  interval={2} // Show every 2nd label to prevent crowding
                />
                <YAxis 
                  stroke="#64748b" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(val) => `$${val}`} 
                />
                <Tooltip cursor={{ fill: '#334155', opacity: 0.1 }} content={<CustomTooltip />} />
                <Bar dataKey="pnl" radius={[4, 4, 0, 0]} maxBarSize={40}>
                  {hourPerformance.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.pnl >= 0 ? '#10b981' : '#f43f5e'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};