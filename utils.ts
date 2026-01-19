import { Trade, Stats, Outcome } from './types';

export const calculateStats = (trades: Trade[]): Stats => {
  if (trades.length === 0) {
    return {
      totalTrades: 0,
      winRate: 0,
      totalPnl: 0,
      avgRR: 0,
      maxDrawdown: 0,
      currentStreak: 0,
      bestStreak: 0,
      worstStreak: 0,
      profitFactor: 0
    };
  }

  const wins = trades.filter(t => t.outcome === Outcome.WIN);
  const losses = trades.filter(t => t.outcome === Outcome.LOSS);
  
  const winRate = (wins.length / trades.length) * 100;
  const totalPnl = trades.reduce((sum, t) => sum + t.pnl, 0);
  const avgRR = trades.reduce((sum, t) => sum + t.rr, 0) / trades.length;

  const grossProfit = wins.reduce((sum, t) => sum + t.pnl, 0);
  const grossLoss = Math.abs(losses.reduce((sum, t) => sum + t.pnl, 0));
  const profitFactor = grossLoss === 0 ? grossProfit : grossProfit / grossLoss;

  // Drawdown Calculation
  let maxDrawdown = 0;
  let peak = 0;
  let runningPnl = 0;
  
  // Sorting trades by date/time for accurate sequence analysis
  const sortedTrades = [...trades].sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime());

  sortedTrades.forEach(t => {
    runningPnl += t.pnl;
    if (runningPnl > peak) peak = runningPnl;
    const drawdown = peak - runningPnl;
    if (drawdown > maxDrawdown) maxDrawdown = drawdown;
  });

  // Streak Calculation
  let currentStreak = 0;
  let bestStreak = 0;
  let worstStreak = 0;
  let tempStreak = 0;

  sortedTrades.forEach((t) => {
    if (t.outcome === Outcome.WIN) {
      if (tempStreak < 0) tempStreak = 0;
      tempStreak++;
    } else if (t.outcome === Outcome.LOSS) {
      if (tempStreak > 0) tempStreak = 0;
      tempStreak--;
    }
    // Breakeven doesn't reset streak in some philosophies, but here we treat it as neutral or ignore. 
    // Let's reset on BE for strict streak counting or keep it? Let's treat BE as neutral (streak doesn't change).
    // Actually simplicity: Win adds, Loss resets positive streak.
    
    if (tempStreak > bestStreak) bestStreak = tempStreak;
    if (tempStreak < worstStreak) worstStreak = tempStreak;
  });
  
  // Set current streak based on last trade status and working backwards? 
  // Easier: Just look at tempStreak at the end of loop.
  currentStreak = tempStreak;

  return {
    totalTrades: trades.length,
    winRate,
    totalPnl,
    avgRR,
    maxDrawdown, // This is monetary drawdown
    currentStreak,
    bestStreak,
    worstStreak,
    profitFactor
  };
};

export const MOCK_TRADES: Trade[] = [
  { id: '1', date: '2023-10-01', time: '09:30', pair: 'EURUSD', setup: 'Bull Flag', outcome: Outcome.WIN, rr: 2, slPips: 10, pnl: 200 },
  { id: '2', date: '2023-10-02', time: '10:15', pair: 'GBPUSD', setup: 'Breakout', outcome: Outcome.LOSS, rr: 1.5, slPips: 15, pnl: -150 },
  { id: '3', date: '2023-10-02', time: '14:00', pair: 'XAUUSD', setup: 'Rejection', outcome: Outcome.WIN, rr: 3, slPips: 20, pnl: 600 },
  { id: '4', date: '2023-10-03', time: '08:45', pair: 'US30', setup: 'Trend Following', outcome: Outcome.WIN, rr: 1, slPips: 30, pnl: 300 },
  { id: '5', date: '2023-10-04', time: '11:30', pair: 'EURUSD', setup: 'Bull Flag', outcome: Outcome.LOSS, rr: 2, slPips: 12, pnl: -120 },
  { id: '6', date: '2023-10-05', time: '09:00', pair: 'BTCUSD', setup: 'Breakout', outcome: Outcome.BREAKEVEN, rr: 2, slPips: 50, pnl: 0 },
  { id: '7', date: '2023-10-06', time: '10:00', pair: 'GBPUSD', setup: 'Rejection', outcome: Outcome.WIN, rr: 2.5, slPips: 10, pnl: 250 },
];
