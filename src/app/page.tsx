'use client';

import { useState, useEffect, useCallback } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import PriceChart from '@/components/PriceChart';
import AIReport from '@/components/AIReport';
import { fetchKlines } from '@/lib/binance';
import { useBinanceWebSocket, useBinanceKlinesWebSocket } from '@/hooks/useBinanceWebSocket';
import { calculateRSI } from '@/lib/indicators';
import axios from 'axios';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const [symbol, setSymbol] = useState('BTCUSDT');
  const [interval, setInterval] = useState('1h');
  const [isFutures, setIsFutures] = useState(false);
  const [chartData, setChartData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // AI Analysis State
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const { lastPrice, priceChange, tickerData } = useBinanceWebSocket(symbol, isFutures);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const klines = await fetchKlines(symbol, interval, isFutures);
        setChartData(klines);
      } catch (error) {
        console.error('Failed to fetch klines:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [symbol, interval, isFutures]);

  const handleKlineUpdate = useCallback((newKline: any) => {
    setChartData((prevData) => {
      if (prevData.length === 0) return [newKline];
      const lastData = prevData[prevData.length - 1];

      if (newKline.time === lastData.time) {
        return [...prevData.slice(0, -1), newKline];
      } else {
        return [...prevData, newKline];
      }
    });
  }, []);

  useBinanceKlinesWebSocket(symbol, interval, isFutures, handleKlineUpdate);

  const handleAIAnalysis = async () => {
    if (chartData.length === 0) return;

    setIsAnalyzing(true);
    setAnalysisError(null);
    try {
      const currentRSI = calculateRSI(chartData).slice(-1)[0]?.value;

      const response = await axios.post('/api/analyze', {
        symbol: `${symbol} (${isFutures ? 'Futures' : 'Spot'})`,
        interval,
        data: chartData,
        indicators: {
          rsi: currentRSI ? currentRSI.toFixed(2) : 'N/A'
        }
      });

      setAnalysis(response.data.analysis);
    } catch (error: any) {
      console.error('AI Analysis failed:', error);
      setAnalysisError(error.response?.data?.error || 'فشل الاتصال بخدمة الذكاء الاصطناعي');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const intervals = ['1m', '5m', '15m', '1h', '4h', '1D', '1W'];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#1A1F2E] text-white">
      <Sidebar
        onSymbolChange={setSymbol}
        currentSymbol={symbol}
        isFutures={isFutures}
        onTypeChange={setIsFutures}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          symbol={symbol}
          lastPrice={lastPrice}
          priceChange={priceChange}
          tickerData={tickerData}
          onAnalyze={handleAIAnalysis}
          isAnalyzing={isAnalyzing}
        />
        <main className="flex-1 overflow-auto p-4 flex flex-col gap-4 custom-scrollbar">
          <div className="bg-[#252B3B] rounded-xl border border-[#333B4F] p-4 flex flex-col shrink-0 h-[600px] shadow-sm">
            <div className="flex items-center justify-between mb-4 border-b border-[#333B4F] pb-4">
              <div className="flex items-center gap-2">
                {intervals.map((i) => (
                  <button
                    key={i}
                    onClick={() => setInterval(i)}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                      interval === i ? 'bg-[#F0B90B] text-[#1A1F2E] shadow-md shadow-[#F0B90B]/20' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {i}
                  </button>
                ))}
              </div>
              <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                بيانات حية من {isFutures ? 'Binance Futures' : 'Binance Spot'}
              </div>
            </div>

            <div className="flex-1 relative">
              {isLoading ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-[#F0B90B]" />
                  <span className="text-[#F0B90B] font-bold tracking-widest text-xs uppercase">جاري تحميل سوق {symbol}...</span>
                </div>
              ) : (
                <PriceChart data={chartData} symbol={symbol} interval={interval} />
              )}
            </div>
          </div>

          <div className="bg-[#252B3B] rounded-xl border border-[#333B4F] p-6 shadow-sm min-h-[400px] flex flex-col">
            <div className="flex items-center justify-between mb-6 border-b border-[#333B4F] pb-4">
              <div className="flex items-center gap-2">
                {analysis && !isAnalyzing && (
                  <button
                    onClick={() => setAnalysis(null)}
                    className="text-xs text-gray-500 hover:text-white transition-colors"
                  >
                    مسح التقرير
                  </button>
                )}
              </div>
              <h3 className="text-lg font-bold text-[#F0B90B] flex items-center gap-2">
                نظرة الذكاء الاصطناعي على السوق
                <span className="w-2 h-6 bg-[#F0B90B] rounded-full inline-block"></span>
              </h3>
            </div>
            <div className="flex-1">
              <AIReport
                analysis={analysis}
                isLoading={isAnalyzing}
                error={analysisError}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
