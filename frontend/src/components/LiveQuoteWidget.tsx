import React from 'react';
import { QuoteResponse } from '../api/pricingClient';
import { Currency } from './Currency';
import { Calculator, Tag, ShieldCheck } from 'lucide-react';

interface LiveQuoteWidgetProps {
  quote: QuoteResponse | null;
  isLoading: boolean;
}

export const LiveQuoteWidget: React.FC<LiveQuoteWidgetProps> = ({ quote, isLoading }) => {
  if (isLoading) {
    return (
      <div className="p-5 bg-white border border-slate-200 rounded-lg shadow-xs flex items-center justify-center text-xs text-slate-500 font-mono">
        <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse mr-2"></span>
        Calculating live delivery tariff...
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="p-5 bg-slate-50 border border-slate-200 rounded-lg text-center space-y-1">
        <Calculator className="w-5 h-5 text-slate-400 mx-auto mb-1" />
        <h4 className="text-xs font-semibold text-slate-700">Real-Time Tariff Calculator</h4>
        <p className="text-[11px] text-slate-500">Enter origin/destination pincodes and weight to compute delivery cost.</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-3">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-blue-600" />
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">Delivery Quote Breakdown</h4>
        </div>
        <span className="px-2 py-0.5 text-[10px] font-mono font-semibold rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
          ESTIMATE
        </span>
      </div>

      <div className="space-y-2 text-xs">
        <div className="flex justify-between text-slate-600">
          <span>Base Charge</span>
          <Currency amount={quote.baseCharge} className="font-mono text-slate-900 font-medium" />
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Chargeable Weight ({quote.chargeableWeight} kg)</span>
          <span className="font-mono text-slate-700 text-[11px]">Vol: {quote.volumetricWeight}kg | Act: {quote.actualWeight}kg</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Route Movement</span>
          <span className="font-mono text-slate-800 font-semibold">{quote.pickupZone} → {quote.dropZone} ({quote.movementType})</span>
        </div>
        {quote.codSurcharge > 0 && (
          <div className="flex justify-between text-slate-600">
            <span>Cash-on-Delivery Surcharge</span>
            <Currency amount={quote.codSurcharge} className="font-mono text-slate-900 font-medium" />
          </div>
        )}

        <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline font-semibold">
          <span className="text-slate-900 text-xs">Total Estimated Cost</span>
          <Currency amount={quote.totalCharge} className="text-base text-blue-700 font-mono font-bold" />
        </div>
      </div>

      <div className="p-2 bg-slate-50 rounded border border-slate-200 text-[10px] text-slate-500 font-mono flex items-center justify-between">
        <span>Applied Rate Card: <strong>{quote.rateCard}</strong></span>
        <span className="flex items-center gap-1 text-emerald-700 font-semibold">
          <ShieldCheck className="w-3 h-3" />
          Verified Rate
        </span>
      </div>
    </div>
  );
};
