// Rates are expressed as: 1 unit of currency X = N USD (USD as the base)
// To convert A → B: amount * rates[A] / rates[B]
const RATES_VS_USD = {
  USD: 1.0,
  EUR: 1.08,
  GBP: 1.27,
  ZAR: 0.054,
};

const SUPPORTED_CURRENCIES = Object.keys(RATES_VS_USD);

function getRates() {
  // Return a cross-rate table for all pairs
  const table = {};
  for (const from of SUPPORTED_CURRENCIES) {
    table[from] = {};
    for (const to of SUPPORTED_CURRENCIES) {
      table[from][to] = round(RATES_VS_USD[from] / RATES_VS_USD[to]);
    }
  }
  return { base: 'USD', rates: table, updatedAt: new Date().toISOString() };
}

function convert({ amount, from, to }) {
  if (typeof amount !== 'number' || amount <= 0) {
    return { error: 'amount must be a positive number' };
  }
  if (!SUPPORTED_CURRENCIES.includes(from)) {
    return { error: `from must be one of: ${SUPPORTED_CURRENCIES.join(', ')}` };
  }
  if (!SUPPORTED_CURRENCIES.includes(to)) {
    return { error: `to must be one of: ${SUPPORTED_CURRENCIES.join(', ')}` };
  }

  const rate = RATES_VS_USD[from] / RATES_VS_USD[to];
  const converted = round(amount * rate);

  return {
    from,
    to,
    amount,
    converted,
    rate: round(rate),
    inverseRate: round(1 / rate),
  };
}

function round(n) {
  return Math.round(n * 1e6) / 1e6;
}

module.exports = { convert, getRates, SUPPORTED_CURRENCIES };
