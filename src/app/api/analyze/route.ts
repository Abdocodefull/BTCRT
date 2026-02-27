import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
  try {
    const { symbol, interval, data, indicators } = await req.json();

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
      You are an expert crypto trader and technical analyst.
      Analyze the following market data for ${symbol} on the ${interval} timeframe.

      Recent Price Data (last 50 candles):
      ${JSON.stringify(data.slice(-50))}

      Current Indicators:
      - RSI: ${indicators.rsi}

      Please provide a comprehensive analysis in Arabic, including:
      1. Executive Summary: Market sentiment (Bullish/Bearish/Neutral) and confidence level.
      2. Recommended Entry Point with justification.
      3. Stop Loss level with risk calculation.
      4. Take Profit levels (TP1, TP2, TP3).
      5. Risk/Reward Ratio.
      6. Recommended timeframe for this trade.
      7. Step-by-step instructions on how to open this trade on Binance.
      8. Indicator Analysis: Explain what the indicators are saying.

      Format the response in a structured way that's easy to read on a dashboard.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    return NextResponse.json({ analysis: text });
  } catch (error: any) {
    console.error("AI Analysis Error:", error);
    return NextResponse.json(
      { error: "Failed to generate analysis" },
      { status: 500 }
    );
  }
}
