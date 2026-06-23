export type TradeSide = "buy" | "sell";

export type MarketStatus = "open" | "closed" | "unknown";

export type MarketEvent = {
  id: string;
  time: number;
  title: string;
  summary: string;
  impact: "bullish" | "bearish" | "mixed";
  severity: "low" | "medium" | "high" | "crash";
  affectedSymbols: string[];
  affectedSectors: string[];
};

export type Quote = {
  symbol: string;
  price: number;
  change: number;
  percentChange: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  timestamp?: number;
  source: "finnhub" | "demo";
  cached?: boolean;
  message?: string;
};

export type CompanyProfile = {
  symbol: string;
  name: string;
  exchange?: string;
  currency?: string;
  marketCapitalization?: number;
  shareOutstanding?: number;
  industry?: string;
  logo?: string;
  weburl?: string;
  country?: string;
  ipo?: string;
  source: "live" | "demo";
};

export type SearchResult = {
  symbol: string;
  description: string;
  displaySymbol: string;
  type: string;
};

export type CandlePoint = {
  time: number;
  label: string;
  close: number;
  open?: number;
  high?: number;
  low?: number;
  volume?: number;
};

export type Holding = {
  symbol: string;
  companyName: string;
  quantity: number;
  averageCost: number;
  invested: number;
};

export type Trade = {
  id: string;
  symbol: string;
  companyName: string;
  side: TradeSide;
  quantity: number;
  price: number;
  totalValue: number;
  fee: number;
  realizedProfitLoss?: number;
  timestamp: string;
};

export type SimulatorSettings = {
  startingBalance: number;
  transactionFeeEnabled: boolean;
  transactionFee: number;
  slippageEnabled: boolean;
  slippagePercent: number;
};

export type SimulatorState = {
  cash: number;
  holdings: Holding[];
  trades: Trade[];
  watchlist: string[];
  settings: SimulatorSettings;
  realizedProfitLoss: number;
};

export type HoldingValuation = Holding & {
  currentPrice: number;
  currentValue: number;
  gainLoss: number;
  gainLossPercent: number;
};
