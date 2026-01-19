import React, { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Plus, LayoutDashboard, Table as TableIcon, BrainCircuit, Activity, TrendingUp, TrendingDown, DollarSign, Calendar as CalendarIcon, Filter } from 'lucide-react';
import { TradeTable } from './components/TradeTable';
import { AddTradeModal } from './components/AddTradeModal';
import { CircularProgress } from './components/CircularProgress';
import { StatCard } from './components/StatCard';
import { PerformanceCalendar } from './components/PerformanceCalendar';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { calculateStats, MOCK_TRADES } from './utils';
import { Trade } from './types';
import { analyzeTrades } from './services/geminiService';

enum Tab {
  DASHBOARD = 'DASHBOARD',
  CALENDAR = 'CALENDAR',
  JOURNAL = 'JOURNAL',
  INSIGHTS = 'INSIGHTS'
}

export default function App() {
  const [trades, setTrades] = useState<Trade[]>(MOCK_TRADES);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>(Tab.DASHBOARD);
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [filterSetup, setFilterSetup] = useState<string>('All');

  const stats = useMemo(() => calculateStats(trades), [trades]);

  const uniqueSetups = useMemo(() => {
    const setups = new Set(trades.map(t => t.setup).filter(Boolean));
    return ['All', ...Array.from(setups)];
  }, [trades]);

  const filteredTrades = useMemo(() => {
    if (filterSetup === 'All') return trades;
    return trades.filter(t => t.setup === filterSetup);
  }, [trades, filterSetup]);

  const sortedTradesForChart = useMemo(() => {
    return [...trades]
      .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime())
      .reduce((acc: any[], trade) => {
        const lastBalance = acc.length > 0 ? acc[acc.length - 1].balance : 0;
        acc.push({
          date: trade.date,
          balance: lastBalance + trade.pnl,
          pnl: trade.pnl
        });
        return acc;
      }, []);
  }, [trades]);

  const handleAddTrade = (newTradeData: Omit<Trade, 'id'>) => {
    const newTrade: Trade = {
      ...newTradeData,
      id: crypto.randomUUID()
    };
    setTrades(prev => [...prev, newTrade]);
  };

  const handleDeleteTrade = (id: string) => {
    setTrades(prev => prev.filter(t => t.id !== id));
  };

  const handleGenerateAnalysis = async () => {
    setIsAnalyzing(true);
    const analysis = await analyzeTrades(trades);
    setAiAnalysis(analysis);
    setIsAnalyzing(false);
  };

  const renderDashboard = () => (
    <div className="space-y-6 animate-fade-in">
      {/* Top Row: Win Rate Circle & Key Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Win Rate Section */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 flex flex-col items-center justify-center relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
                <Activity size={100} />
            </div>
          <h3 className="text-slate-400 font-medium mb-4 self-start">Performance</h3>
          <CircularProgress percentage={stats.winRate} color={stats.winRate > 50 ? "text-emerald-500" : "text-amber-500"} />
          <div className="grid grid-cols-2 gap-8 mt-6 w-full px-8">
             <div className="text-center">
                <div className="text-2xl font-bold text-emerald-400">{stats.bestStreak}</div>
                <div className="text-xs text-slate-500 uppercase">Best Streak</div>
             </div>
             <div className="text-center">
                <div className="text-2xl font-bold text-rose-400">{Math.abs(stats.worstStreak)}</div>
                <div className="text-xs text-slate-500 uppercase">Worst Streak</div>
             </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <StatCard 
            title="Net P&L" 
            value={`$${stats.totalPnl.toFixed(2)}`} 
            color={stats.totalPnl >= 0 ? "text-emerald-400" : "text-rose-400"}
            icon={<DollarSign size={18} />}
          />
          <StatCard 
            title="Profit Factor" 
            value={stats.profitFactor.toFixed(2)} 
            color="text-blue-400"
            icon={<Activity size={18} />}
          />
          <StatCard 
            title="Avg Risk:Reward" 
            value={`1:${stats.avgRR.toFixed(1)}`} 
            icon={<TrendingUp size={18} />}
          />
          <StatCard 
            title="Max Drawdown" 
            value={`-$${Math.abs(stats.maxDrawdown).toFixed(2)}`} 
            color="text-rose-400"
            icon={<TrendingDown size={18} />}
          />
          <StatCard 
            title="Current Streak" 
            value={Math.abs(stats.currentStreak)} 
            subValue={stats.currentStreak > 0 ? "WINS" : stats.currentStreak < 0 ? "LOSSES" : "NEUTRAL"}
            color={stats.currentStreak > 0 ? "text-emerald-400" : stats.currentStreak < 0 ? "text-rose-400" : "text-slate-400"}
          />
          <StatCard 
            title="Total Trades" 
            value={stats.totalTrades} 
            icon={<LayoutDashboard size={18} />}
          />
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 h-96">
        <h3 className="text-slate-400 font-medium mb-6">Equity Curve</h3>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={sortedTradesForChart}>
            <defs>
              <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="date" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
              itemStyle={{ color: '#3b82f6' }}
              formatter={(value: any) => [`$${parseFloat(value).toFixed(2)}`, 'Balance']}
            />
            <Area type="monotone" dataKey="balance" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorBalance)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* New Analytics Charts Section */}
      <AnalyticsCharts trades={trades} />
    </div>
  );

  const renderInsights = () => (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8 text-center">
        <BrainCircuit size={48} className="mx-auto text-purple-400 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">AI Strategy Consultant</h2>
        <p className="text-slate-400 mb-6">
          Let our Gemini-powered AI analyze your trade history to find hidden patterns, strengths, and weaknesses in your strategy.
        </p>
        <button 
          onClick={handleGenerateAnalysis}
          disabled={isAnalyzing}
          className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-8 rounded-full transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mx-auto"
        >
          {isAnalyzing ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Analyzing Data...
            </>
          ) : (
            'Generate Analysis'
          )}
        </button>
      </div>

      {aiAnalysis && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-8 prose prose-invert max-w-none shadow-lg">
          <div dangerouslySetInnerHTML={{ 
            // Simple markdown parser for the demo. In prod, use a real markdown library.
            __html: aiAnalysis
              .replace(/\*\*(.*?)\*\*/g, '<strong class="text-purple-300">$1</strong>')
              .replace(/\n/g, '<br />')
              .replace(/- /g, '• ')
          }} />
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Activity size={20} className="text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">TradeVault</h1>
          </div>
          
          <nav className="flex items-center gap-1 bg-slate-800/50 p-1 rounded-lg overflow-x-auto">
            <button 
              onClick={() => setActiveTab(Tab.DASHBOARD)}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === Tab.DASHBOARD ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <LayoutDashboard size={16} />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
            <button 
              onClick={() => setActiveTab(Tab.CALENDAR)}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === Tab.CALENDAR ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
            >
               <CalendarIcon size={16} />
               <span className="hidden sm:inline">Calendar</span>
            </button>
            <button 
              onClick={() => setActiveTab(Tab.JOURNAL)}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === Tab.JOURNAL ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <TableIcon size={16} />
              <span className="hidden sm:inline">Journal</span>
            </button>
            <button 
              onClick={() => setActiveTab(Tab.INSIGHTS)}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === Tab.INSIGHTS ? 'bg-purple-900/50 text-purple-200 shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <BrainCircuit size={16} />
              <span className="hidden sm:inline">Insights</span>
            </button>
          </nav>

          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors shadow-lg shadow-blue-900/20"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">Add Trade</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === Tab.DASHBOARD && renderDashboard()}
        
        {activeTab === Tab.CALENDAR && (
          <PerformanceCalendar trades={trades} />
        )}
        
        {activeTab === Tab.JOURNAL && (
          <div className="animate-fade-in space-y-4">
             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                <h2 className="text-2xl font-bold text-white">Trade History</h2>
                
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Filter size={14} className="text-slate-400" />
                    </div>
                    <select 
                      value={filterSetup}
                      onChange={(e) => setFilterSetup(e.target.value)}
                      className="appearance-none bg-slate-800 border border-slate-700 hover:border-slate-600 text-slate-200 text-sm rounded-lg pl-9 pr-8 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors cursor-pointer min-w-[150px]"
                    >
                      {uniqueSetups.map(setup => (
                        <option key={setup} value={setup}>{setup}</option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                    </div>
                  </div>
                  <div className="text-slate-400 text-sm font-medium bg-slate-800/50 px-3 py-2 rounded-lg border border-slate-700/50 whitespace-nowrap">
                      {filteredTrades.length} entries
                  </div>
                </div>
             </div>
            <TradeTable trades={filteredTrades} onDelete={handleDeleteTrade} />
          </div>
        )}

        {activeTab === Tab.INSIGHTS && renderInsights()}
      </main>

      <AddTradeModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onAdd={handleAddTrade} 
      />
    </div>
  );
}