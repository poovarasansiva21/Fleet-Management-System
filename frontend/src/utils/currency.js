// Exchange rate: 1 USD = 83 INR (typical rate, can be updated)
const EXCHANGE_RATE = 83;

export const convertToINR = (usd) => {
  return (usd * EXCHANGE_RATE).toFixed(2);
};

export const formatCurrency = (amount, currency = 'INR') => {
  if (currency === 'INR') {
    return `₹${Number(amount).toFixed(2)}`;
  }
  return `$${Number(amount).toFixed(2)}`;
};

export const formatBothCurrencies = (usd) => {
  const inr = convertToINR(usd);
  return `₹${inr}`;
};
