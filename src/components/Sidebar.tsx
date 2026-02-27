'use client';

import React, { useState } from 'react';
import { Search, TrendingUp, BarChart2, Bell, Settings } from 'lucide-react';

interface SidebarProps {
  onSymbolChange: (symbol: string) => void;
  currentSymbol: string;
  isFutures: boolean;
  onTypeChange: (isFutures: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onSymbolChange, currentSymbol, isFutures, onTypeChange }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const popularSymbols = ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'ADAUSDT', 'XRPUSDT', 'DOTUSDT'];

  const filteredSymbols = popularSymbols.filter(s =>
    s.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSearch = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchTerm) {
      let s = searchTerm.toUpperCase();
      // Improved logic: if it doesn't have a quote currency, assume USDT
      // but only if it's not already a likely full pair
      if (!s.endsWith('USDT') && !s.endsWith('BUSD') && !s.endsWith('BTC') && !s.endsWith('ETH')) {
        s += 'USDT';
      }
      onSymbolChange(s);
      setSearchTerm('');
    }
  };

  return (
    <aside className="w-64 bg-[#252B3B] border-r border-[#333B4F] h-screen flex flex-col shrink-0">
      <div className="p-6 flex items-center gap-2">
        <div className="w-8 h-8 bg-[#F0B90B] rounded-lg flex items-center justify-center">
          <TrendingUp className="text-[#1A1F2E] w-5 h-5" />
        </div>
        <span className="text-xl font-bold text-[#F0B90B]">CryptoVision</span>
      </div>

      <div className="px-4 mb-4 flex gap-2">
        <button
          onClick={() => onTypeChange(false)}
          className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${!isFutures ? 'bg-[#F0B90B] text-[#1A1F2E] shadow-lg shadow-[#F0B90B]/20' : 'bg-[#1A1F2E] text-gray-400 hover:text-white'}`}
        >
          فوري (Spot)
        </button>
        <button
          onClick={() => onTypeChange(true)}
          className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${isFutures ? 'bg-[#F0B90B] text-[#1A1F2E] shadow-lg shadow-[#F0B90B]/20' : 'bg-[#1A1F2E] text-gray-400 hover:text-white'}`}
        >
          عقود (Futures)
        </button>
      </div>

      <div className="px-4 mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="بحث عن عملة..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleSearch}
            className="w-full bg-[#1A1F2E] border border-[#333B4F] rounded-md py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-[#F0B90B] text-white"
            dir="rtl"
          />
        </div>
      </div>

      <nav className="flex-1 px-2 overflow-y-auto custom-scrollbar">
        <div className="space-y-1">
          <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">
            العملات الشائعة
          </div>
          {filteredSymbols.map((symbol) => (
            <button
              key={symbol}
              onClick={() => onSymbolChange(symbol)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md transition-colors ${
                currentSymbol === symbol ? 'text-[#F0B90B] bg-[#F0B90B]/10' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-3">
                <BarChart2 className="w-4 h-4" />
                <span className="font-medium">{symbol}</span>
              </div>
            </button>
          ))}

          <div className="mt-4 px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">
            القائمة
          </div>
          <button className="w-full flex items-center justify-end gap-3 px-3 py-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-md transition-colors">
            <span>التنبيهات</span>
            <Bell className="w-5 h-5" />
          </button>
          <button className="w-full flex items-center justify-end gap-3 px-3 py-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-md transition-colors">
            <span>الإعدادات</span>
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </nav>

      <div className="p-4 border-t border-[#333B4F]">
        <div className="flex items-center justify-center gap-3 px-3 py-2 text-[10px] text-gray-500 text-center">
          مدعوم بواسطة Binance API
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
