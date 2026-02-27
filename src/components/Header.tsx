import React from 'react';
import { Loader2 } from 'lucide-react';

interface HeaderProps {
  symbol: string;
  lastPrice: string | null;
  priceChange: string | null;
  tickerData: any;
  onAnalyze: () => void;
  isAnalyzing: boolean;
}

const Header: React.FC<HeaderProps> = ({
  symbol,
  lastPrice,
  priceChange,
  tickerData,
  onAnalyze,
  isAnalyzing
}) => {
  const isPositive = priceChange ? parseFloat(priceChange) >= 0 : true;

  return (
    <header className="h-16 border-b border-[#333B4F] bg-[#252B3B] flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-8">
        <div className="flex flex-col">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">الرمز</span>
          <span className="text-lg font-bold text-white">{symbol}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">السعر</span>
          <span className={`text-lg font-bold ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
            {lastPrice ? `$${parseFloat(lastPrice).toLocaleString()}` : '---'}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">تغيير 24س</span>
          <span className={`text-sm font-bold ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
            {priceChange ? `${isPositive ? '+' : ''}${priceChange}%` : '---'}
          </span>
        </div>
        <div className="hidden md:flex flex-col">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">أعلى 24س</span>
          <span className="text-sm font-semibold text-white">
            {tickerData?.h ? `$${parseFloat(tickerData.h).toLocaleString()}` : '---'}
          </span>
        </div>
        <div className="hidden md:flex flex-col">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">أدنى 24س</span>
          <span className="text-sm font-semibold text-white">
            {tickerData?.l ? `$${parseFloat(tickerData.l).toLocaleString()}` : '---'}
          </span>
        </div>
        <div className="hidden lg:flex flex-col">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">حجم 24س</span>
          <span className="text-sm font-semibold text-white">
            {tickerData?.v ? `${Math.round(parseFloat(tickerData.v)).toLocaleString()} ${symbol.replace('USDT', '')}` : '---'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="bg-[#F0B90B] text-[#1A1F2E] px-6 py-2 rounded-md font-bold hover:bg-[#F0B90B]/90 transition-all transform hover:scale-105 active:scale-95 shadow-lg shadow-[#F0B90B]/20 flex items-center gap-2 disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>جاري التحليل...</span>
            </>
          ) : (
            <span>تحليل AI</span>
          )}
        </button>
      </div>
    </header>
  );
};

export default Header;
