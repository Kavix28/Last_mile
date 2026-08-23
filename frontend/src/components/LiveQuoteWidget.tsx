import React from 'react';
import { QuoteResponse } from '../api/pricingClient';
import { Calculator, Tag, Scale, ArrowRight } from 'lucide-react';
import { Currency } from './Currency';

interface LiveQuoteWidgetProps {
  quote: QuoteResponse | null;
  isLoading: boolean;
}

export const LiveQuoteWidget: React.FC<LiveQuoteWidgetProps> = ({ quote, isLoading }) => {
  if (isLoading) {
    return (
      <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 text-center">
        <Calculator className="w-6 h-6 text-sky-400 mx-auto mb-2" />
        <p className="text-xs text-slate-400 font-medium">Calculating rate quote & volumetric weight...</p>
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 text-center">
        <Calculator className="w-6 h-6 text-slate-600 mx-auto mb-2" />
        <p className="text-xs text-slate-400">Enter package dimensions and pincodes to calculate instant rate quote.</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-sky-950/80 text-sky-400 rounded-md border border-sky-800/80">
            <Tag className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Rate Quote Breakdown</h4>
            <p className="text-[10px] text-slate-400 font-mono">Ref: {quote.quoteId}</p>
          </div>
        </div>
        <span className="px-2 py-0.5 text-[10px] font-mono font-medium rounded bg-emerald-950/80 text-emerald-400 border border-emerald-800/80">
          Guaranteed
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
          <span className="text-slate-400 text-[10px] uppercase font-mono">Routing Zone</span>
          <div className="font-semibold text-slate-200 flex items-center gap-1 mt-0.5 text-xs">
            <span>{quote.pickupZone}</span>
            <ArrowRight className="w-3 h-3 text-slate-500" />
            <span>{quote.dropZone}</span>
          </div>
          <span className="text-[10px] text-sky-400 font-mono block mt-0.5">{quote.movementType}</span>
        </div>

        <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
          <span className="text-slate-400 text-[10px] uppercase font-mono flex items-center gap-1">
            <Scale className="w-3 h-3 text-amber-400" /> Billable Weight
          </span>
          <div className="font-bold text-slate-100 text-xs mt-0.5">
            {quote.chargeableWeight} kg
          </div>
          <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">
            Vol: {quote.volumetricWeight}kg | Act: {quote.actualWeight}kg
          </span>
        </div>
      </div>

      <div className="space-y-1.5 text-xs border-t border-slate-800 pt-3">
        <div className="flex justify-between text-slate-400">
          <span>Base Charge ({quote.rateCard})</span>
          <span className="font-mono text-slate-200"><Currency amount={quote.baseCharge} /></span>
        </div>

        {quote.codSurcharge > 0 && (
          <div className="flex justify-between text-slate-400">
            <span>COD Collection Fee</span>
            <span className="font-mono text-amber-400">+<Currency amount={quote.codSurcharge} /></span>
          </div>
        )}

        <div className="flex justify-between items-center text-xs font-bold text-slate-100 pt-2 border-t border-slate-800">
          <span>Total Fare</span>
          <span className="text-base text-emerald-400 font-mono">
            <Currency amount={quote.totalCharge} />
          </span>
        </div>
      </div>
    </div>
  );
};

