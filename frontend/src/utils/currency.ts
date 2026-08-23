/**
 * Centralized Indian Rupee (INR - ₹) Formatting Utility
 * Formats numbers according to Indian numbering system (e.g. ₹1,25,000)
 */

export const formatINR = (amount?: number | null, showSymbol: boolean = true): string => {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return showSymbol ? '₹0' : '0';
  }
  
  const hasDecimals = amount % 1 !== 0;
  
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: hasDecimals ? 2 : 0,
    minimumFractionDigits: 0,
  }).format(amount);

  return showSymbol ? `₹${formatted}` : formatted;
};

export const formatINRCompact = (amount?: number | null): string => {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return '₹0';
  }
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} Lakh`;
  }
  return formatINR(amount);
};
