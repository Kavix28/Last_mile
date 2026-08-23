import React from 'react';
import { QuoteResponse } from '../api/pricingClient';
import { Calculator, Tag, Scale, ArrowRight, ShieldCheck, IndianRupee } from 'lucide-react';
import { Currency } from './Currency';
import { formatINR } from '../utils/currency';

interface LiveQuoteWidgetProps {
  quote: QuoteResponse | null;
  isLoading: boolean;
}

export const LiveQuoteWidget: React.FC<LiveQuoteWidgetProps> = ({ quote, isLoading }) => {
  if (isLoading) {
    return (
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 animate-pulse text-center">
        <Calculator className="w-8 h-8 text-sky-400 mx-auto mb-2 animate-bounce" />
        <p className="text-xs text-slate-400 font-medium">Calculating live quote & volumetric weight...</p>
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 text-center">
        <Calculator className="w-8 h-8 text-slate-600 mx-auto mb-2" />
        <p className="text-xs text-slate-400">Enter package dimensions and pincodes to calculate instant rate quote.</p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-b from-slate-900 to-slate-950 p-6 rounded-2xl border border-sky-800/40 shadow-xl relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
        <Calculator className="w-32 h-32 text-sky-400" />
      </div>

      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-sky-950 text-sky-400 rounded-lg border border-sky-800">
            <Tag className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-200">Verified Quote Preview</h4>
            <p className="text-[10px] text-slate-400 font-mono">Ref: {quote.quoteId}</p>
          </div>
        </div>
        <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
          Guaranteed
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4 text-xs">
        <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800">
          <span className="text-slate-400 text-[11px]">Pickup / Drop Zone</span>
          <div className="font-semibold text-slate-200 flex items-center gap-1.5 mt-0.5">
            <span>{quote.pickupZone}</span>
            <ArrowRight className="w-3 h-3 text-slate-500" />
            <span>{quote.dropZone}</span>
          </div>
          <span className="text-[10px] text-sky-400 font-mono mt-0.5 block">{quote.movementType}</span>
        </div>

        <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800">
          <span className="text-slate-400 text-[11px] flex items-center gap-1">
            <Scale className="w-3 h-3 text-amber-400" /> Chargeable Weight
          </span>
          <div className="font-bold text-slate-100 text-sm mt-0.5">
            {quote.chargeableWeight} kg
          </div>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            Vol: {quote.volumetricWeight} kg | Act: {quote.actualWeight} kg
          </span>
        </div>
      </div>

      <div className="space-y-2 text-xs border-t border-slate-800/80 pt-3">
        <div className="flex justify-between text-slate-400">
          <span>Base Rate ({quote.rateCard})</span>
          <span className="font-mono text-slate-200"><Currency amount={quote.baseCharge} /></span>
        </div>

        {quote.codSurcharge > 0 && (
          <div className="flex justify-between text-slate-400">
            <span>COD Collection Surcharge</span>
            <span className="font-mono text-amber-400">+<Currency amount={quote.codSurcharge} /></span>
          </div>
        )}

        <div className="flex justify-between items-center text-sm font-extrabold text-slate-100 pt-2 border-t border-slate-800">
          <span>Total Charge</span>
          <span className="text-lg text-emerald-400 font-mono">
            <Currency amount={quote.totalCharge} />
          </span>
        </div>
      </div>
    </div>
  );
};
