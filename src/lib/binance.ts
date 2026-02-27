import axios from 'axios';

const BINANCE_BASE_URL = 'https://api.binance.com/api/v3';
const BINANCE_FUTURES_URL = 'https://fapi.binance.com/fapi/v1';

export interface Kline {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export async function fetchKlines(
  symbol: string,
  interval: string,
  isFutures: boolean = false,
  limit: number = 500
): Promise<Kline[]> {
  const baseUrl = isFutures ? BINANCE_FUTURES_URL : BINANCE_BASE_URL;
  try {
    const response = await axios.get(`${baseUrl}/klines`, {
      params: {
        symbol: symbol.toUpperCase(),
        interval,
        limit,
      },
    });

    return response.data.map((k: any) => ({
      time: k[0] / 1000,
      open: parseFloat(k[1]),
      high: parseFloat(k[2]),
      low: parseFloat(k[3]),
      close: parseFloat(k[4]),
      volume: parseFloat(k[5]),
    }));
  } catch (error: any) {
    if (error.response?.status === 451) {
      const fallbackUrl = isFutures ? 'https://fapi.binance.com/fapi/v1' : 'https://api.binance.us/api/v3';
      const response = await axios.get(`${fallbackUrl}/klines`, {
        params: {
          symbol: symbol.toUpperCase(),
          interval,
          limit,
        },
      });
      return response.data.map((k: any) => ({
        time: k[0] / 1000,
        open: parseFloat(k[1]),
        high: parseFloat(k[2]),
        low: parseFloat(k[3]),
        close: parseFloat(k[4]),
        volume: parseFloat(k[5]),
      }));
    }
    throw error;
  }
}

export async function fetch24hTicker(symbol: string, isFutures: boolean = false) {
  const baseUrl = isFutures ? BINANCE_FUTURES_URL : BINANCE_BASE_URL;
  try {
    const response = await axios.get(`${baseUrl}/ticker/24hr`, {
      params: {
        symbol: symbol.toUpperCase(),
      },
    });
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 451) {
      const fallbackUrl = isFutures ? 'https://fapi.binance.com/fapi/v1' : 'https://api.binance.us/api/v3';
      const response = await axios.get(`${fallbackUrl}/ticker/24hr`, {
        params: {
          symbol: symbol.toUpperCase(),
        },
      });
      return response.data;
    }
    throw error;
  }
}
