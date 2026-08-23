import React from 'react';
import { formatINR } from '../utils/currency';

interface CurrencyProps {
  amount?: number | null;
  className?: string;
  showSymbol?: boolean;
}

export const Currency: React.FC<CurrencyProps> = ({ amount, className = '', showSymbol = true }) => {
  return <span className={className}>{formatINR(amount, showSymbol)}</span>;
};
