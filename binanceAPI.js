const axios = require('axios');
// List of endpoints to try for futures data (fapi endpoints + mirrors)
const FUTURES_DOMAINS = [
  'https://fapi.binance.com',                // primary
  'https://fapi3.binance.com',               // mirror
  'https://data-api.binance.vision'          // public mirror (has many endpoints)
];

// Spot endpoints (for fallback price)
const SPOT_DOMAINS = [
  'https://api.binance.com',
  'https://api1.binance.com',
  'https://api2.binance.com'
];

async function tryGet(url) {
  try {
    const res = await axios.get(url, { timeout: 5000 });
    return res.data;
  } catch (err) {
    return null;
  }
}

async function getFuturesOpenInterest(baseUrl, symbol) {
  const url = `${baseUrl}/fapi/v1/openInterest?symbol=${symbol}`;
  return await tryGet(url);
}

async function getFuturesFunding(baseUrl, symbol) {
  const url = `${baseUrl}/fapi/v1/fundingRate?symbol=${symbol}&limit=1`;
  return await tryGet(url);
}

async function getFuturesLiquidations(baseUrl, symbol) {
  // some mirrors may not implement forceOrders; tolerate null
  const url = `${baseUrl}/fapi/v1/forceOrders?symbol=${symbol}`;
  return await tryGet(url);
}

async function getLongShortRatioFromDomain(baseUrl, symbol) {
  const url = `${baseUrl}/futures/data/topLongShortAccountRatio?symbol=${symbol}&period=5m&limit=5`;
  return await tryGet(url);
}

async function getFuturesDataWithFallback(symbol) {
  for (const domain of FUTURES_DOMAINS) {
    try {
      const oi = await getFuturesOpenInterest(domain, symbol);
      const funding = await getFuturesFunding(domain, symbol);
      const liquidations = await getFuturesLiquidations(domain, symbol);
      const ls = await getLongShortRatioFromDomain(domain, symbol);

      // if at least open interest or funding returned, we consider this domain valid
      if (oi || funding || ls) {
        return {
          domain,
          openInterest: oi || null,
          funding: funding || null,
          liquidations: liquidations || null,
          longShortRatio: (ls && ls.length) ? ls[ls.length-1].longShortRatio : null
        };
      }
    } catch (err) {
      // try next domain
    }
  }
  // all domains failed
  return null;
}

async function getSpotPrice(symbol) {
  // symbol example: BTC (for BTCUSDT -> BTC)
  for (const domain of SPOT_DOMAINS) {
    try {
      const res = await tryGet(`${domain}/api/v3/ticker/price?symbol=${symbol}USDT`);
      if (res && res.price) return { domain, price: res.price };
    } catch (err) {}
  }
  return null;
}

module.exports = { getFuturesDataWithFallback, getSpotPrice };
