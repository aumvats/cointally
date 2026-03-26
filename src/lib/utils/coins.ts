export type Coin = {
  id: string;
  symbol: string;
  name: string;
  color: string;
};

export const TOP_20_COINS: readonly Coin[] = [
  { id: 'bitcoin',       symbol: 'BTC',  name: 'Bitcoin',    color: '#F7931A' },
  { id: 'ethereum',      symbol: 'ETH',  name: 'Ethereum',   color: '#627EEA' },
  { id: 'solana',        symbol: 'SOL',  name: 'Solana',     color: '#9945FF' },
  { id: 'usd-coin',      symbol: 'USDC', name: 'USD Coin',   color: '#2775CA' },
  { id: 'tether',        symbol: 'USDT', name: 'Tether',     color: '#26A17B' },
  { id: 'binancecoin',   symbol: 'BNB',  name: 'BNB',        color: '#F3BA2F' },
  { id: 'ripple',        symbol: 'XRP',  name: 'XRP',        color: '#346AA9' },
  { id: 'cardano',       symbol: 'ADA',  name: 'Cardano',    color: '#0033AD' },
  { id: 'dogecoin',      symbol: 'DOGE', name: 'Dogecoin',   color: '#C2A633' },
  { id: 'matic-network', symbol: 'MATIC',name: 'Polygon',    color: '#8247E5' },
  { id: 'chainlink',     symbol: 'LINK', name: 'Chainlink',  color: '#375BD2' },
  { id: 'litecoin',      symbol: 'LTC',  name: 'Litecoin',   color: '#BFBBBB' },
  { id: 'avalanche-2',   symbol: 'AVAX', name: 'Avalanche',  color: '#E84142' },
  { id: 'polkadot',      symbol: 'DOT',  name: 'Polkadot',   color: '#E6007A' },
  { id: 'uniswap',       symbol: 'UNI',  name: 'Uniswap',    color: '#FF007A' },
  { id: 'cosmos',        symbol: 'ATOM', name: 'Cosmos',     color: '#2E3148' },
  { id: 'stellar',       symbol: 'XLM',  name: 'Stellar',    color: '#14B6E7' },
  { id: 'monero',        symbol: 'XMR',  name: 'Monero',     color: '#FF6600' },
  { id: 'tron',          symbol: 'TRX',  name: 'TRON',       color: '#EB0029' },
  { id: 'filecoin',      symbol: 'FIL',  name: 'Filecoin',   color: '#0090FF' },
];

export function getCoinById(id: string): Coin | undefined {
  return TOP_20_COINS.find((c) => c.id === id);
}

