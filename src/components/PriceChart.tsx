'use client';

import React, { useEffect, useRef } from 'react';
import { createChart, ColorType, IChartApi, ISeriesApi, UTCTimestamp } from 'lightweight-charts';
import { calculateRSI, calculateMACD, calculateBollingerBands } from '@/lib/indicators';

interface PriceChartProps {
  data: any[];
  symbol: string;
  interval: string;
}

const PriceChart: React.FC<PriceChartProps> = ({ data, symbol, interval }) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);

  // Series refs
  const candlestickSeriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<"Histogram"> | null>(null);
  const rsiSeriesRef = useRef<ISeriesApi<"Line"> | null>(null);

  // Bollinger Bands refs
  const bbUpperSeriesRef = useRef<ISeriesApi<"Line"> | null>(null);
  const bbMiddleSeriesRef = useRef<ISeriesApi<"Line"> | null>(null);
  const bbLowerSeriesRef = useRef<ISeriesApi<"Line"> | null>(null);

  // MACD refs
  const macdLineSeriesRef = useRef<ISeriesApi<"Line"> | null>(null);
  const macdSignalSeriesRef = useRef<ISeriesApi<"Line"> | null>(null);
  const macdHistSeriesRef = useRef<ISeriesApi<"Histogram"> | null>(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: '#1A1F2E' },
        textColor: '#D1D4DC',
      },
      grid: {
        vertLines: { color: '#2B2F3E' },
        horzLines: { color: '#2B2F3E' },
      },
      width: chartContainerRef.current.clientWidth,
      height: 600,
      timeScale: {
        borderColor: '#333B4F',
        timeVisible: true,
        secondsVisible: false,
      },
    });

    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
    });

    const volumeSeries = chart.addHistogramSeries({
      color: '#26a69a',
      priceFormat: {
        type: 'volume',
      },
      priceScaleId: 'volume',
    });

    chart.priceScale('volume').applyOptions({
      scaleMargins: {
        top: 0.8,
        bottom: 0,
      },
    });

    // RSI
    const rsiSeries = chart.addLineSeries({
      color: '#F0B90B',
      lineWidth: 2,
      priceScaleId: 'rsi',
    });
    chart.priceScale('rsi').applyOptions({
      scaleMargins: { top: 0.7, bottom: 0.1 },
    });

    // Bollinger Bands
    const bbUpper = chart.addLineSeries({ color: 'rgba(255, 255, 255, 0.3)', lineWidth: 1 });
    const bbMiddle = chart.addLineSeries({ color: 'rgba(255, 255, 255, 0.5)', lineWidth: 1 });
    const bbLower = chart.addLineSeries({ color: 'rgba(255, 255, 255, 0.3)', lineWidth: 1 });

    // MACD (using a separate scale or overlay)
    const macdHist = chart.addHistogramSeries({ priceScaleId: 'macd' });
    const macdLine = chart.addLineSeries({ color: '#2962FF', lineWidth: 1, priceScaleId: 'macd' });
    const macdSignal = chart.addLineSeries({ color: '#FF6D00', lineWidth: 1, priceScaleId: 'macd' });

    chart.priceScale('macd').applyOptions({
      scaleMargins: { top: 0.85, bottom: 0 },
    });

    candlestickSeriesRef.current = candlestickSeries;
    volumeSeriesRef.current = volumeSeries;
    rsiSeriesRef.current = rsiSeries;
    bbUpperSeriesRef.current = bbUpper;
    bbMiddleSeriesRef.current = bbMiddle;
    bbLowerSeriesRef.current = bbLower;
    macdHistSeriesRef.current = macdHist;
    macdLineSeriesRef.current = macdLine;
    macdSignalSeriesRef.current = macdSignal;

    chartRef.current = chart;

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, []);

  useEffect(() => {
    if (candlestickSeriesRef.current && data.length > 0) {
      const formattedData = data.map(d => ({
        time: d.time as UTCTimestamp,
        open: d.open,
        high: d.high,
        low: d.low,
        close: d.close,
      }));

      candlestickSeriesRef.current.setData(formattedData);

      if (volumeSeriesRef.current) {
        volumeSeriesRef.current.setData(data.map(d => ({
          time: d.time as UTCTimestamp,
          value: d.volume,
          color: d.close >= d.open ? 'rgba(38, 166, 154, 0.5)' : 'rgba(239, 83, 80, 0.5)',
        })));
      }

      if (rsiSeriesRef.current) {
        const rsiData = calculateRSI(data);
        rsiSeriesRef.current.setData(rsiData.map(d => ({
          time: d.time as UTCTimestamp,
          value: d.value,
        })));
      }

      if (bbUpperSeriesRef.current && bbMiddleSeriesRef.current && bbLowerSeriesRef.current) {
        const bbData = calculateBollingerBands(data);
        bbUpperSeriesRef.current.setData(bbData.map(d => ({ time: d.time as UTCTimestamp, value: d.upper })));
        bbMiddleSeriesRef.current.setData(bbData.map(d => ({ time: d.time as UTCTimestamp, value: d.middle })));
        bbLowerSeriesRef.current.setData(bbData.map(d => ({ time: d.time as UTCTimestamp, value: d.lower })));
      }

      if (macdHistSeriesRef.current && macdLineSeriesRef.current && macdSignalSeriesRef.current) {
        const { macdLine, signalLine, histogram } = calculateMACD(data);
        macdLineSeriesRef.current.setData(macdLine.map(d => ({ time: d.time as UTCTimestamp, value: d.value })));
        macdSignalSeriesRef.current.setData(signalLine.map(d => ({ time: d.time as UTCTimestamp, value: d.value })));
        macdHistSeriesRef.current.setData(histogram.map(d => ({
          time: d.time as UTCTimestamp,
          value: d.value,
          color: d.value >= 0 ? 'rgba(38, 166, 154, 0.5)' : 'rgba(239, 83, 80, 0.5)'
        })));
      }
    }
  }, [data]);

  return (
    <div className="w-full h-full relative">
      <div ref={chartContainerRef} className="w-full h-full" />
      <div className="absolute top-2 left-2 flex flex-col gap-1 z-10 bg-background/50 p-2 rounded">
        <div className="text-[10px] font-bold text-accent">RSI(14): <span className="text-white">{data.length > 14 ? calculateRSI(data).slice(-1)[0]?.value.toFixed(2) : '--'}</span></div>
        <div className="text-[10px] font-bold text-blue-400">MACD: <span className="text-white">Active</span></div>
        <div className="text-[10px] font-bold text-gray-400">BB(20,2): <span className="text-white">Active</span></div>
      </div>
    </div>
  );
};

export default PriceChart;
