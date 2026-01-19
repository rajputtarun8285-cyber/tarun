import React, { useState } from 'react';
import { Trade, Outcome } from '../types';
import { X } from 'lucide-react';

interface AddTradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (trade: Omit<Trade, 'id'>) => void;
}

export const AddTradeModal: React.FC<AddTradeModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().split(' ')[0].substring(0, 5),
    pair: '',
    setup: '',
    outcome: Outcome.WIN,
    rr: 1.5,
    slPips: 10,
    pnl: 0,
    notes: ''
  });

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'rr' || name === 'slPips' || name === 'pnl' ? parseFloat(value) : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-slate-700 bg-slate-800/50">
          <h2 className="text-xl font-bold text-white">Log New Trade</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Date</label>
              <input 
                type="date" name="date" required
                value={formData.date} onChange={handleChange}
                className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Time</label>
              <input 
                type="time" name="time" required
                value={formData.time} onChange={handleChange}
                className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Pair / Instrument</label>
              <input 
                type="text" name="pair" placeholder="e.g. EURUSD, BTC" required
                value={formData.pair} onChange={handleChange}
                className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Setup Strategy</label>
              <input 
                type="text" name="setup" placeholder="e.g. Bull Flag" required
                value={formData.setup} onChange={handleChange}
                className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Outcome</label>
              <select 
                name="outcome" 
                value={formData.outcome} onChange={handleChange}
                className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value={Outcome.WIN}>WIN</option>
                <option value={Outcome.LOSS}>LOSS</option>
                <option value={Outcome.BREAKEVEN}>BREAKEVEN</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Risk:Reward (1:X)</label>
              <input 
                type="number" step="0.1" name="rr" required
                value={formData.rr} onChange={handleChange}
                className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">SL (Pips)</label>
              <input 
                type="number" name="slPips" required
                value={formData.slPips} onChange={handleChange}
                className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
             <label className="block text-xs font-medium text-slate-400 mb-1">P&L Amount ($)</label>
             <input 
                type="number" step="0.01" name="pnl" required
                value={formData.pnl} onChange={handleChange}
                className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
          </div>

          <button 
            type="submit" 
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-lg transition-colors mt-4"
          >
            Add Trade
          </button>
        </form>
      </div>
    </div>
  );
};