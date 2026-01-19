import React, { useState, useMemo } from 'react';
import { Trade, Outcome } from '../types';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';

interface PerformanceCalendarProps {
  trades: Trade[];
}

export const PerformanceCalendar: React.FC<PerformanceCalendarProps> = ({ trades }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const getDaysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
  const getFirstDayOfMonth = (y: number, m: number) => new Date(y, m, 1).getDay();

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const resetToToday = () => setCurrentDate(new Date());

  // Aggregate data per day
  const dailyData = useMemo(() => {
    const data: Record<string, { pnl: number; count: number; wins: number }> = {};
    
    trades.forEach(trade => {
      // Assuming trade.date is YYYY-MM-DD
      if (data[trade.date]) {
        data[trade.date].pnl += trade.pnl;
        data[trade.date].count += 1;
        if (trade.outcome === Outcome.WIN) data[trade.date].wins += 1;
      } else {
        data[trade.date] = {
          pnl: trade.pnl,
          count: 1,
          wins: trade.outcome === Outcome.WIN ? 1 : 0
        };
      }
    });
    return data;
  }, [trades]);

  const renderCalendarCells = () => {
    const cells = [];
    const totalSlots = Math.ceil((daysInMonth + firstDay) / 7) * 7; // Full weeks

    for (let i = 0; i < totalSlots; i++) {
      const dayNum = i - firstDay + 1;
      const isCurrentMonth = dayNum > 0 && dayNum <= daysInMonth;
      
      if (!isCurrentMonth) {
         cells.push(<div key={`empty-${i}`} className="bg-slate-900/40 border border-slate-800/50 min-h-[120px] rounded-xl"></div>);
         continue;
      }

      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      const dayStats = dailyData[dateStr];
      
      const isProfit = dayStats && dayStats.pnl > 0;
      const isLoss = dayStats && dayStats.pnl < 0;
      
      let bgClass = "bg-slate-800/40";
      let borderClass = "border-slate-700/50";
      
      if (isProfit) {
        bgClass = "bg-emerald-900/20";
        borderClass = "border-emerald-500/50";
      } else if (isLoss) {
        bgClass = "bg-rose-900/20";
        borderClass = "border-rose-500/50";
      } else if (dayStats) {
        bgClass = "bg-slate-700/30";
      }

      cells.push(
        <div key={dayNum} className={`${bgClass} border ${borderClass} rounded-xl p-3 min-h-[120px] flex flex-col justify-between transition-all hover:brightness-110 relative group`}>
          <div className="flex justify-between items-start">
             <CalendarIcon size={14} className="text-slate-600 opacity-50 group-hover:opacity-100 transition-opacity" />
             <span className="text-slate-500 text-sm font-semibold">{dayNum}</span>
          </div>
          
          {dayStats ? (
            <div className="flex flex-col items-center justify-center flex-1">
               <div className={`text-lg font-bold ${isProfit ? 'text-emerald-400' : isLoss ? 'text-rose-400' : 'text-slate-300'}`}>
                 ${Math.abs(dayStats.pnl).toFixed(0)}
               </div>
               <div className="text-[10px] text-slate-500 font-medium uppercase mt-1">
                  {dayStats.count} {dayStats.count === 1 ? 'Trade' : 'Trades'}
               </div>
               <div className={`text-[10px] mt-1 px-1.5 py-0.5 rounded-full ${isProfit ? 'bg-emerald-500/10 text-emerald-400' : isLoss ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-700 text-slate-400'}`}>
                  {Math.round((dayStats.wins / dayStats.count) * 100)}% WR
               </div>
            </div>
          ) : (
             <div className="flex-1"></div>
          )}
        </div>
      );
    }
    return cells;
  };

  const getWeeklyStats = () => {
    const weeks = [];
    const totalSlots = Math.ceil((daysInMonth + firstDay) / 7) * 7;
    let weekData = { pnl: 0, count: 0, daysActive: 0 };
    
    for (let i = 0; i < totalSlots; i++) {
        // Start of new week (Sunday)
        if (i > 0 && i % 7 === 0) {
            weeks.push({...weekData});
            weekData = { pnl: 0, count: 0, daysActive: 0 };
        }
        
        const dayNum = i - firstDay + 1;
        if (dayNum > 0 && dayNum <= daysInMonth) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const dayStats = dailyData[dateStr];
            if (dayStats) {
                weekData.pnl += dayStats.pnl;
                weekData.count += dayStats.count;
                weekData.daysActive += 1;
            }
        }
    }
    // Push last week
    weeks.push({...weekData});
    
    return weeks.map((w, idx) => ({ ...w, weekNum: idx + 1 }));
  };
  
  const weeklyStats = getWeeklyStats();
  const monthlyTotal = weeklyStats.reduce((acc, w) => acc + w.pnl, 0);

  return (
    <div className="animate-fade-in flex flex-col xl:flex-row gap-6">
      {/* Main Calendar */}
      <div className="flex-1">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between mb-6 bg-slate-800/50 p-4 rounded-xl border border-slate-700">
           <div className="flex items-center gap-4 mb-4 sm:mb-0">
              <h2 className="text-2xl font-bold text-white capitalize tracking-tight">
                {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
              </h2>
           </div>
           
           <div className="flex items-center gap-2 bg-slate-900/50 p-1 rounded-lg border border-slate-700">
             <button onClick={prevMonth} className="p-2 hover:bg-slate-700 rounded-md text-slate-400 hover:text-white transition-colors">
                <ChevronLeft size={20} />
             </button>
             <button onClick={resetToToday} className="px-4 py-1.5 text-xs font-semibold uppercase tracking-wider bg-slate-800 hover:bg-slate-700 rounded-md text-slate-300 transition-colors border border-slate-600">
                Today
             </button>
             <button onClick={nextMonth} className="p-2 hover:bg-slate-700 rounded-md text-slate-400 hover:text-white transition-colors">
                <ChevronRight size={20} />
             </button>
           </div>
        </div>

        {/* Days Header */}
        <div className="grid grid-cols-7 gap-4 mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-center py-2 bg-slate-800/30 rounded-lg border border-slate-800 text-slate-500 font-bold text-xs uppercase tracking-widest">{day}</div>
            ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-4">
            {renderCalendarCells()}
        </div>
      </div>

      {/* Weekly Stats Sidebar */}
      <div className="w-full xl:w-72 space-y-4">
         <div className="flex items-center justify-between">
            <h3 className="text-slate-400 font-medium uppercase tracking-wider text-sm">Monthly Stats</h3>
            <span className={`text-sm font-bold ${monthlyTotal >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                ${monthlyTotal.toFixed(2)}
            </span>
         </div>
         
         <div className="space-y-3">
            {weeklyStats.map((week, idx) => (
                <div key={idx} className="bg-slate-800/50 border border-slate-700 hover:border-slate-600 transition-colors rounded-xl p-4 flex flex-col">
                    <div className="flex justify-between items-start mb-2">
                        <span className="text-emerald-500 font-bold text-sm">Week {week.weekNum}</span>
                        <div className={`text-lg font-bold ${week.pnl > 0 ? 'text-emerald-400' : week.pnl < 0 ? 'text-rose-400' : 'text-slate-400'}`}>
                            {week.pnl > 0 ? '+' : ''}${Math.abs(week.pnl).toFixed(0)}
                        </div>
                    </div>
                    <div className="w-full bg-slate-700/50 h-1.5 rounded-full overflow-hidden mb-3">
                        <div 
                            className={`h-full rounded-full ${week.pnl >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`} 
                            style={{ width: `${Math.min(Math.abs(week.pnl) / 1000 * 100, 100)}%` }} // decorative progress
                        ></div>
                    </div>
                    <div className="flex justify-between text-xs text-slate-500 font-medium">
                        <span className="bg-slate-700/50 px-2 py-1 rounded">{week.daysActive} Days Active</span>
                        <span className="bg-slate-700/50 px-2 py-1 rounded">{week.count} Trades</span>
                    </div>
                </div>
            ))}
         </div>
         
         <div className="mt-4 bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-xl p-5 text-center">
            <div className="text-slate-400 text-xs uppercase tracking-widest mb-1">Total P&L</div>
            <div className={`text-3xl font-black ${monthlyTotal >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {monthlyTotal >= 0 ? '+' : ''}${monthlyTotal.toFixed(2)}
            </div>
            <div className="text-slate-600 text-xs mt-2">For {currentDate.toLocaleString('default', { month: 'long' })}</div>
         </div>
      </div>
    </div>
  );
};
