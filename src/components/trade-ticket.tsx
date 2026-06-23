"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ShoppingCart, TrendingDown } from "lucide-react";
import { executionPrice, tradeFee } from "@/lib/portfolio";
import { money, number } from "@/lib/format";
import type { Holding, SimulatorSettings, TradeSide } from "@/lib/types";
import { Card } from "./ui";

export function TradeTicket({
  symbol,
  price,
  cash,
  holding,
  settings,
  onTrade,
}: {
  symbol: string;
  companyName: string;
  price: number;
  cash: number;
  holding?: Holding;
  settings: SimulatorSettings;
  onTrade: (input: { side: TradeSide; quantity: number }) => void | Promise<void>;
}) {
  const [side, setSide] = useState<TradeSide>("buy");
  const [quantity, setQuantity] = useState("1");
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const quantityNumber = Number(quantity);
  const fillPrice = executionPrice(price, side, settings);
  const fee = tradeFee(settings);
  const estimatedTotal = useMemo(() => Math.max(0, quantityNumber || 0) * fillPrice + (side === "buy" ? fee : -fee), [quantityNumber, fillPrice, fee, side]);

  async function submit() {
    setSubmitting(true);
    try {
      await onTrade({ side, quantity: quantityNumber });
      setMessage(`${side === "buy" ? "Bought" : "Sold"} ${number(quantityNumber)} ${symbol} in your paper portfolio.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Trade failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="sticky top-24">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Trade ticket</p>
          <h2 className="mt-1 text-xl font-semibold text-white">{symbol}</h2>
        </div>
        <p className="text-right text-sm text-slate-400">Virtual cash<br /><span className="text-white">{money(cash)}</span></p>
      </div>
      <div className="grid grid-cols-2 rounded border border-white/10 bg-black/20 p-1">
        {(["buy", "sell"] as TradeSide[]).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setSide(item)}
            className={`rounded px-3 py-2 text-sm font-semibold transition ${side === item ? (item === "buy" ? "bg-emerald-400 text-[#07100c]" : "bg-rose-400 text-[#16070a]") : "text-slate-400 hover:text-white"}`}
          >
            {item === "buy" ? "Buy" : "Sell"}
          </button>
        ))}
      </div>
      <label className="mt-4 block text-sm text-slate-400" htmlFor="quantity">Shares</label>
      <input
        id="quantity"
        type="number"
        min="0"
        step="0.0001"
        value={quantity}
        onChange={(event) => setQuantity(event.target.value)}
        className="mt-2 w-full rounded border border-white/10 bg-[#0b1017] px-3 py-3 text-white outline-none transition focus:border-emerald-300"
      />
      <div className="mt-4 space-y-2 text-sm">
        <Line label="Market price" value={money(price)} />
        <Line label="Estimated fill" value={money(fillPrice)} />
        <Line label="Fee" value={money(fee)} />
        <Line label={side === "buy" ? "Estimated cost" : "Estimated proceeds"} value={money(estimatedTotal)} />
        <Line label="Owned" value={`${number(holding?.quantity ?? 0)} shares`} />
      </div>
      <motion.button
        whileTap={{ scale: 0.98 }}
        type="button"
        onClick={submit}
        disabled={submitting}
        className={`mt-5 flex w-full items-center justify-center gap-2 rounded px-4 py-3 font-semibold text-slate-950 transition disabled:cursor-not-allowed disabled:opacity-70 ${side === "buy" ? "bg-emerald-400 hover:bg-emerald-300" : "bg-rose-400 hover:bg-rose-300"}`}
      >
        {side === "buy" ? <ShoppingCart size={18} /> : <TrendingDown size={18} />}
        {submitting ? "Refreshing quote..." : side === "buy" ? "Buy with virtual cash" : "Sell virtual position"}
      </motion.button>
      {message ? <p className="mt-3 rounded border border-white/10 bg-white/5 p-3 text-sm text-slate-300">{message}</p> : null}
      <p className="mt-4 text-xs text-slate-500">Paper order only. This ticket never routes orders to a broker and cannot place real trades.</p>
    </Card>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-slate-200">{value}</span>
    </div>
  );
}
