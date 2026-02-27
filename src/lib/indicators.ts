export function calculateRSI(data: any[], period: number = 14) {
  if (data.length <= period) return [];

  const rsi = [];
  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const diff = data[i].close - data[i - 1].close;
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  for (let i = period + 1; i < data.length; i++) {
    const diff = data[i].close - data[i - 1].close;
    let gain = 0;
    let loss = 0;
    if (diff >= 0) gain = diff;
    else loss = -diff;

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;

    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    rsi.push({
      time: data[i].time,
      value: 100 - 100 / (1 + rs),
    });
  }

  return rsi;
}

export function calculateEMA(data: any[], period: number) {
  if (data.length < period) return [];

  const ema = [];
  const k = 2 / (period + 1);
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += data[i].close;
  }
  let prevEma = sum / period;
  ema.push({ time: data[period - 1].time, value: prevEma });

  for (let i = period; i < data.length; i++) {
    const currentEma = (data[i].close - prevEma) * k + prevEma;
    ema.push({ time: data[i].time, value: currentEma });
    prevEma = currentEma;
  }

  return ema;
}

export function calculateMACD(data: any[], fastPeriod: number = 12, slowPeriod: number = 26, signalPeriod: number = 9) {
  const fastEMA = calculateEMA(data, fastPeriod);
  const slowEMA = calculateEMA(data, slowPeriod);

  const macdLine: any[] = [];
  const slowEMAMap = new Map(slowEMA.map(d => [d.time, d.value]));

  for (const f of fastEMA) {
    const sValue = slowEMAMap.get(f.time);
    if (sValue !== undefined) {
      macdLine.push({ time: f.time, value: f.value - sValue });
    }
  }

  const signalLine: any[] = [];
  if (macdLine.length >= signalPeriod) {
    const k = 2 / (signalPeriod + 1);
    let sum = 0;
    for (let i = 0; i < signalPeriod; i++) {
      sum += macdLine[i].value;
    }
    let prevSignal = sum / signalPeriod;
    signalLine.push({ time: macdLine[signalPeriod - 1].time, value: prevSignal });

    for (let i = signalPeriod; i < macdLine.length; i++) {
      const currentSignal = (macdLine[i].value - prevSignal) * k + prevSignal;
      signalLine.push({ time: macdLine[i].time, value: currentSignal });
      prevSignal = currentSignal;
    }
  }

  const histogram: any[] = [];
  const signalMap = new Map(signalLine.map(d => [d.time, d.value]));
  for (const m of macdLine) {
    const sValue = signalMap.get(m.time);
    if (sValue !== undefined) {
      histogram.push({
        time: m.time,
        value: m.value - sValue,
      });
    }
  }

  return { macdLine, signalLine, histogram };
}

export function calculateBollingerBands(data: any[], period: number = 20, multiplier: number = 2) {
  if (data.length < period) return [];

  const bands = [];
  for (let i = period - 1; i < data.length; i++) {
    const slice = data.slice(i - period + 1, i + 1);
    const mean = slice.reduce((sum, d) => sum + d.close, 0) / period;
    const variance = slice.reduce((sum, d) => sum + Math.pow(d.close - mean, 2), 0) / period;
    const stdDev = Math.sqrt(variance);

    bands.push({
      time: data[i].time,
      middle: mean,
      upper: mean + multiplier * stdDev,
      lower: mean - multiplier * stdDev,
    });
  }

  return bands;
}
