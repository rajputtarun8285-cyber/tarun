export enum Outcome {
  WIN = 'WIN',
  LOSS = 'LOSS',
  BREAKEVEN = 'BREAKEVEN'
}

export interface Trade {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  setup: string;
  pair: string; // Added for context
  outcome: Outcome;
  rr: number; // Risk to Reward ratio
  slPips: number; // Stop Loss in pips
  pnl: number; // Profit and Loss amount in currency
  notes?: string;
}

export interface Stats {
  totalTrades: number;
  winRate: number;
  totalPnl: number;
  avgRR: number;
  maxDrawdown: number;
  currentStreak: number; // Positive for Win, Negative for Loss
  bestStreak: number;
  worstStreak: number;
  profitFactor: number;
}