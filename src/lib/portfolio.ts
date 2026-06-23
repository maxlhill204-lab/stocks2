import type {
  Holding,
  HoldingValuation,
  Quote,
  SimulatorSettings,
  SimulatorState,
  Trade,
  TradeSide,
} from "./types";

export const defaultSettings: SimulatorSettings = {
  startingBalance: 10000,
  transactionFeeEnabled: false,
  transactionFee: 0,
  slippageEnabled: false,
  slippagePercent: 0.05,
};

export const defaultState: SimulatorState = {
  cash: defaultSettings.startingBalance,
  holdings: [],
  trades: [],
  watchlist: ["AAPL", "MSFT", "NVDA"],
  settings: defaultSettings,
  realizedProfitLoss: 0,
};

export function executionPrice(price: number, side: TradeSide, settings: SimulatorSettings) {
  if (!settings.slippageEnabled) return price;
  const adjustment = price * (settings.slippagePercent / 100);
  return side === "buy" ? price + adjustment : Math.max(0.01, price - adjustment);
}

export function tradeFee(settings: SimulatorSettings) {
  return settings.transactionFeeEnabled ? Math.max(0, settings.transactionFee) : 0;
}

export function applyTrade(
  state: SimulatorState,
  input: {
    symbol: string;
    companyName: string;
    side: TradeSide;
    quantity: number;
    marketPrice: number;
  },
): SimulatorState {
  const quantity = Number(input.quantity);
  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new Error("Enter a quantity greater than zero.");
  }

  const price = executionPrice(input.marketPrice, input.side, state.settings);
  const fee = tradeFee(state.settings);
  const totalValue = price * quantity;
  const current = state.holdings.find((holding) => holding.symbol === input.symbol);

  if (input.side === "buy") {
    const totalCost = totalValue + fee;
    if (totalCost > state.cash + 0.000001) {
      throw new Error("This trade exceeds your available virtual cash.");
    }

    const previousQuantity = current?.quantity ?? 0;
    const previousInvested = current?.invested ?? 0;
    const newQuantity = previousQuantity + quantity;
    const newInvested = previousInvested + totalValue;
    const nextHolding: Holding = {
      symbol: input.symbol,
      companyName: input.companyName,
      quantity: newQuantity,
      invested: newInvested,
      averageCost: newInvested / newQuantity,
    };

    return recordTrade(
      {
        ...state,
        cash: state.cash - totalCost,
        holdings: upsertHolding(state.holdings, nextHolding),
      },
      input,
      price,
      totalValue,
      fee,
    );
  }

  if (!current || quantity > current.quantity + 0.000001) {
    throw new Error("You cannot sell more shares than you own.");
  }

  const realizedProfitLoss = (price - current.averageCost) * quantity - fee;
  const remainingQuantity = current.quantity - quantity;
  const remainingInvested = current.averageCost * remainingQuantity;
  const nextHoldings =
    remainingQuantity <= 0.000001
      ? state.holdings.filter((holding) => holding.symbol !== input.symbol)
      : upsertHolding(state.holdings, {
          ...current,
          quantity: remainingQuantity,
          invested: remainingInvested,
          averageCost: current.averageCost,
        });

  return recordTrade(
    {
      ...state,
      cash: state.cash + totalValue - fee,
      holdings: nextHoldings,
      realizedProfitLoss: (state.realizedProfitLoss ?? 0) + realizedProfitLoss,
    },
    input,
    price,
    totalValue,
    fee,
    realizedProfitLoss,
  );
}

function upsertHolding(holdings: Holding[], next: Holding) {
  const found = holdings.some((holding) => holding.symbol === next.symbol);
  return found
    ? holdings.map((holding) => (holding.symbol === next.symbol ? next : holding))
    : [...holdings, next].sort((a, b) => a.symbol.localeCompare(b.symbol));
}

function recordTrade(
  state: SimulatorState,
  input: { symbol: string; companyName: string; side: TradeSide; quantity: number },
  price: number,
  totalValue: number,
  fee: number,
  realizedProfitLoss?: number,
): SimulatorState {
  const trade: Trade = {
    id: crypto.randomUUID(),
    symbol: input.symbol,
    companyName: input.companyName,
    side: input.side,
    quantity: input.quantity,
    price,
    totalValue,
    fee,
    realizedProfitLoss,
    timestamp: new Date().toISOString(),
  };

  return { ...state, trades: [trade, ...state.trades] };
}

export function valueHoldings(holdings: Holding[], quotes: Record<string, Quote | undefined>): HoldingValuation[] {
  return holdings.map((holding) => {
    const currentPrice = quotes[holding.symbol]?.price ?? holding.averageCost;
    const currentValue = currentPrice * holding.quantity;
    const gainLoss = currentValue - holding.invested;
    return {
      ...holding,
      currentPrice,
      currentValue,
      gainLoss,
      gainLossPercent: holding.invested ? (gainLoss / holding.invested) * 100 : 0,
    };
  });
}

export function portfolioSummary(state: SimulatorState, quotes: Record<string, Quote | undefined>) {
  const holdings = valueHoldings(state.holdings, quotes);
  const investedAmount = state.holdings.reduce((sum, holding) => sum + holding.invested, 0);
  const holdingsValue = holdings.reduce((sum, holding) => sum + holding.currentValue, 0);
  const unrealizedProfitLoss = holdings.reduce((sum, holding) => sum + holding.gainLoss, 0);
  const totalValue = state.cash + holdingsValue;
  const profitLoss = totalValue - state.settings.startingBalance;
  const dailyGainLoss = state.holdings.reduce((sum, holding) => {
    const quote = quotes[holding.symbol];
    return sum + (quote ? quote.change * holding.quantity : 0);
  }, 0);

  return {
    holdings,
    cash: state.cash,
    buyingPower: state.cash,
    investedAmount,
    holdingsValue,
    totalValue,
    profitLoss,
    profitLossPercent: state.settings.startingBalance ? (profitLoss / state.settings.startingBalance) * 100 : 0,
    dailyGainLoss,
    realizedProfitLoss: state.realizedProfitLoss ?? 0,
    unrealizedProfitLoss,
  };
}
