import { GoogleGenAI } from "@google/genai";
import { Trade } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeTrades = async (trades: Trade[]): Promise<string> => {
  if (trades.length === 0) {
    return "No trades available to analyze. Please add some trade data first.";
  }

  // Sanitize data to send a clean prompt
  const tradeDataStr = JSON.stringify(trades.map(t => ({
    date: t.date,
    time: t.time,
    setup: t.setup,
    outcome: t.outcome,
    rr: t.rr,
    slPips: t.slPips,
    pnl: t.pnl
  })));

  const prompt = `
    You are a professional trading mentor and data analyst. 
    Analyze the following trading journal data (JSON format) and provide a concise, actionable report to help the trader improve.
    
    Data:
    ${tradeDataStr}

    Please cover:
    1. **Key Strengths**: What is working well? (e.g., high win rate setups, good risk management).
    2. **Weaknesses**: Where is money being lost? (e.g., specific times, oversizing SL, bad RR).
    3. **Pattern Recognition**: Do you see correlations between Time of Day, Setup type, and Outcome?
    4. **Actionable Advice**: Give 3 specific bullet points on what to change next week.

    Format the response in clear Markdown. Be direct and professional.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Fast response for UI
      }
    });
    return response.text || "Could not generate analysis.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "An error occurred while analyzing your trades. Please check your API key or try again later.";
  }
};