import React from 'react';
import { Trade, Outcome } from '../types';
import { Trash2 } from 'lucide-react';

interface TradeTableProps {
  trades: Trade[];
  onDelete: (id: string) => void;
}

export const TradeTable: React.FC<TradeTableProps> = ({ trades, onDelete }) => {
  if (trades.length === 0) {
    return (
      <div className="text-center py-12 bg-slate-800/30 rounded-lg border border-slate-700 border-dashed">
        <p className="text-slate-400">No trades recorded yet. Start by adding a trade.</p>
      </div>
    );
  }

  const getOutcomeColor = (outcome: Outcome) => {
    switch (outcome) {
      case Outcome.WIN: return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case Outcome.LOSS: return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
      case Outcome.BREAKEVEN: return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      default: return 'bg-slate-700 text-slate-300';
    }
  };

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-700">
      <table className="w-full text-left text-sm text-slate-400">
        <thead className="bg-slate-800 text-slate-200 uppercase text-xs font-semibold tracking-wider">
          <tr>
            <th className="px-6 py-4">Date / Time</th>
            <th className="px-6 py-4">Pair</th>
            <th className="px-6 py-4">Setup</th>
            <th className="px-6 py-4">Outcome</th>
            <th className="px-6 py-4 text-right">RR</th>
            <th className="px-6 py-4 text-right">SL (Pips)</th>
            <th className="px-6 py-4 text-right">P&L ($)</th>
            <th className="px-6 py-4 text-center">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-700 bg-slate-900/50">
          {trades.map((trade) => (
            <tr key={trade.id} className="hover:bg-slate-800/50 transition-colors">
              <td className="px-6 py-4">
                <div className="flex flex-col">
                  <span className="text-slate-200 font-medium">{trade.date}</span>
                  <span className="text-xs">{trade.time}</span>
                </div>
              </td>
              <td className="px-6 py-4 font-medium text-slate-300">{trade.pair}</td>
              <td className="px-6 py-4">
                <span className="px-2 py-1 bg-slate-700 rounded text-xs text-slate-300">
                  {trade.setup}
                </span>
              </td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 rounded text-xs border font-medium ${getOutcomeColor(trade.outcome)}`}>
                  {trade.outcome}
                </span>
              </td>
              <td className="px-6 py-4 text-right text-slate-300">1:{trade.rr}</td>
              <td className="px-6 py-4 text-right text-slate-300">{trade.slPips}</td>
              <td className={`px-6 py-4 text-right font-bold ${trade.pnl > 0 ? 'text-emerald-400' : trade.pnl < 0 ? 'text-rose-400' : 'text-slate-400'}`}>
                {trade.pnl > 0 ? '+' : ''}{trade.pnl.toFixed(2)}
              </td>
              <td className="px-6 py-4 text-center">
                <button 
                  onClick={() => onDelete(trade.id)}
                  className="p-1 hover:bg-rose-500/20 hover:text-rose-400 rounded transition-colors text-slate-500"
                  title="Delete Trade"
                >
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};