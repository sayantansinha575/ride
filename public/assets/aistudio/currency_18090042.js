// currency.js
// Place at: C:\vegam\vegam\website\src\utils\currency.js
// Multi-currency conversion utility — INR base, display in selected currency

// Static exchange rates (update periodically, or fetch from API)
// Base: INR = 1
export const CURRENCIES = {
  INR: { symbol: '₹', name: 'Indian Rupee',    rate: 1,      flag: '🇮🇳' },
  USD: { symbol: '$', name: 'US Dollar',       rate: 0.012,  flag: '🇺🇸' },
  AED: { symbol: 'AED', name: 'UAE Dirham',    rate: 0.044,  flag: '🇦🇪' },
  GBP: { symbol: '£', name: 'British Pound',   rate: 0.0095, flag: '🇬🇧' },
  EUR: { symbol: '€', name: 'Euro',            rate: 0.011,  flag: '🇪🇺' },
  SAR: { symbol: 'SAR', name: 'Saudi Riyal',   rate: 0.045,  flag: '🇸🇦' },
};

export const DEFAULT_CURRENCY = 'INR';

// Get user's selected currency from localStorage
export const getCurrency = () => localStorage.getItem('vegam_currency') || DEFAULT_CURRENCY;

// Set currency
export const setCurrency = (code) => {
  if (CURRENCIES[code]) localStorage.setItem('vegam_currency', code);
};

// Convert INR amount to selected currency and format
export const formatPrice = (inrAmount, currencyCode = null) => {
  const code = currencyCode || getCurrency();
  const currency = CURRENCIES[code] || CURRENCIES.INR;
  const converted = inrAmount * currency.rate;

  if (code === 'INR') {
    return `₹${Math.round(converted).toLocaleString('en-IN')}`;
  }

  // For decimal currencies, show 2 decimals if amount is small
  const formatted = converted < 10 ? converted.toFixed(2) : Math.round(converted).toLocaleString('en-US');
  return `${currency.symbol}${formatted}`;
};

// Get just the converted number (for calculations)
export const convertAmount = (inrAmount, currencyCode = null) => {
  const code = currencyCode || getCurrency();
  const currency = CURRENCIES[code] || CURRENCIES.INR;
  return inrAmount * currency.rate;
};

// Auto-detect currency from country (called on app load)
export const detectCurrencyFromCountry = (countryCode) => {
  const map = {
    IN: 'INR', US: 'USD', GB: 'GBP', AE: 'AED', SA: 'SAR',
    DE: 'EUR', FR: 'EUR', IT: 'EUR', ES: 'EUR', NL: 'EUR',
  };
  return map[countryCode] || 'INR';
};
