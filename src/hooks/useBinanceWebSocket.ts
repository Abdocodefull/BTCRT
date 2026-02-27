'use client';

import { useEffect, useRef, useState } from 'react';

export function useBinanceWebSocket(symbol: string, isFutures: boolean = false) {
  const [lastPrice, setLastPrice] = useState<string | null>(null);
  const [priceChange, setPriceChange] = useState<string | null>(null);
  const [tickerData, setTickerData] = useState<any>(null);
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    const formattedSymbol = symbol.toLowerCase();
    const baseUrl = isFutures ? 'wss://fstream.binance.com/ws' : 'wss://stream.binance.com:9443/ws';
    ws.current = new WebSocket(`${baseUrl}/${formattedSymbol}@ticker`);

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      // Futures ticker has slightly different mapping if using !miniTicker, but @ticker is consistent
      setLastPrice(data.c);
      setPriceChange(data.P);
      setTickerData(data);
    };

    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, [symbol, isFutures]);

  return { lastPrice, priceChange, tickerData };
}

export function useBinanceKlinesWebSocket(symbol: string, interval: string, isFutures: boolean, onUpdate: (kline: any) => void) {
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    const formattedSymbol = symbol.toLowerCase();
    const baseUrl = isFutures ? 'wss://fstream.binance.com/ws' : 'wss://stream.binance.com:9443/ws';
    ws.current = new WebSocket(`${baseUrl}/${formattedSymbol}@kline_${interval}`);

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.e === 'kline') {
        const k = data.k;
        onUpdate({
          time: k.t / 1000,
          open: parseFloat(k.o),
          high: parseFloat(k.h),
          low: parseFloat(k.l),
          close: parseFloat(k.c),
          volume: parseFloat(k.v),
          isFinal: k.x
        });
      }
    };

    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, [symbol, interval, isFutures, onUpdate]);
}
