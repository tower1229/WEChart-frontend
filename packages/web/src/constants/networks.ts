/**
 * https://chainlist.org/
 */

export type ChainNetworkType = {
  chainId: number
  name: string
  shortName?: string
  wagmiChainName?: string
  currencySymbol: string
  rpcUrl: string
  explorerUrl: string
  chain_contracts?: Array<{
    project: number
    address: string
    abi: string
  }>
  coingeckoId?: string
  coingeckoPlatformId?: string
}

/**
 * All networks we want to support
 * (Ethereum、BNB Smart Chain、Avalanche、Fantom Opera) use
 */
export const allNetworks: ChainNetworkType[] = [
  // mainnet
  {
    chainId: 1,
    name: 'Ethereum',
    shortName: 'Ethereum',
    wagmiChainName: 'mainnet',
    currencySymbol: 'ETH',
    rpcUrl: 'https://mainnet.infura.io/v3/',
    explorerUrl: 'https://etherscan.io',
    coingeckoId: 'ethereum',
    coingeckoPlatformId: 'ethereum'
  },
  {
    chainId: 10,
    name: 'Optimism',
    shortName: 'Optimism',
    wagmiChainName: 'optimism',
    currencySymbol: 'ETH',
    rpcUrl: 'https://mainnet.optimism.io',
    explorerUrl: 'https://optimistic.etherscan.io',
    coingeckoId: 'optimism',
    coingeckoPlatformId: 'optimistic-ethereum'
  },
  {
    chainId: 56,
    name: 'Binance Smart Chain',
    shortName: 'BSC',
    wagmiChainName: 'bsc',
    currencySymbol: 'BNB',
    rpcUrl: 'https://bsc.blockpi.network/v1/rpc/public',
    explorerUrl: 'https://bscscan.com',
    coingeckoId: 'binancecoin',
    coingeckoPlatformId: 'binance-smart-chain'
  },
  {
    chainId: 57,
    name: 'Syscoin',
    shortName: 'Syscoin',
    currencySymbol: 'SYS',
    rpcUrl: 'https://rpc.syscoin.org',
    explorerUrl: 'https://explorer.syscoin.org',
    coingeckoId: 'syscoin',
    coingeckoPlatformId: 'syscoin'
  },
  {
    chainId: 100,
    name: 'Gnosis Chain',
    shortName: 'Gnosis',
    wagmiChainName: 'gnosis',
    currencySymbol: 'xDAI',
    rpcUrl: 'https://rpc.gnosischain.com',
    explorerUrl: 'https://gnosisscan.io',
    coingeckoId: 'gnosis',
    coingeckoPlatformId: 'gnosis'
  },

  {
    chainId: 137,
    name: 'Polygon',
    shortName: 'Polygon',
    wagmiChainName: 'polygon',
    currencySymbol: 'MATIC',
    rpcUrl: 'https://polygon-rpc.com',
    explorerUrl: 'https://polygonscan.com',
    coingeckoId: 'matic-network',
    coingeckoPlatformId: 'polygon-pos'
  },
  {
    chainId: 250,
    name: 'Fantom',
    shortName: 'Fantom',
    wagmiChainName: 'fantom',
    currencySymbol: 'FTM',
    rpcUrl: 'https://rpc.ftm.tools',
    explorerUrl: 'https://ftmscan.com',
    coingeckoId: 'fantom',
    coingeckoPlatformId: 'fantom'
  },
  {
    chainId: 288,
    name: 'BOBA NETWORK',
    shortName: 'BOBA',
    wagmiChainName: 'boba',
    currencySymbol: 'ETH',
    rpcUrl: 'https://mainnet.boba.network',
    explorerUrl: 'https://bobascan.com',
    coingeckoId: 'boba-network',
    coingeckoPlatformId: 'boba'
  },
  {
    chainId: 42161,
    name: 'Arbitrum One',
    shortName: 'Arbitrum',
    wagmiChainName: 'arbitrum',
    currencySymbol: 'ETH',
    rpcUrl: 'https://arb1.arbitrum.io/rpc',
    explorerUrl: 'https://arbiscan.io/',
    coingeckoId: 'arbitrum',
    coingeckoPlatformId: 'arbitrum-one'
  },
  {
    chainId: 43114,
    name: 'Avalanche',
    shortName: 'Avalanche',
    wagmiChainName: 'avalanche',
    currencySymbol: 'AVAX',
    rpcUrl: 'https://api.avax.network/ext/bc/C/rpc',
    explorerUrl: 'https://snowtrace.io',
    coingeckoId: 'avalanche-2',
    coingeckoPlatformId: 'avalanche'
  },
  // testnet
  {
    chainId: 5,
    name: 'Goerli',
    shortName: 'Goerli',
    currencySymbol: 'ETH',
    rpcUrl: 'https://goerli.infura.io/v3/',
    explorerUrl: 'https://goerli.etherscan.io'
  },
  {
    chainId: 97,
    name: 'BNB Chain Testnet',
    shortName: 'BNB Testnet',
    currencySymbol: 'tBNB',
    rpcUrl: 'https://data-seed-prebsc-1-s1.binance.org:8545',
    explorerUrl: 'https://testnet.bscscan.com'
  },
  {
    chainId: 4002,
    name: 'Fantom Testnet',
    shortName: 'Fantom Testnet',
    currencySymbol: 'FTM',
    rpcUrl: 'https://rpc.testnet.fantom.network',
    explorerUrl: 'https://testnet.ftmscan.com'
  },
  {
    chainId: 43113,
    name: 'Avalanche Fuji Testnet',
    shortName: 'Avalanche Testnet',
    currencySymbol: 'AVAX',
    rpcUrl: 'https://api.avax-test.network/ext/bc/C/rpc',
    explorerUrl: 'https://cchain.explorer.avax-test.network'
  },
  {
    chainId: 80001,
    name: 'Mumbai',
    shortName: 'Mumbai',
    currencySymbol: 'MATIC',
    rpcUrl: 'https://matic-mumbai.chainstacklabs.com',
    explorerUrl: 'https://mumbai.polygonscan.com'
  },
  {
    chainId: 2814,
    name: 'Rollux OPv1 Private',
    shortName: 'Rollux Private',
    currencySymbol: 'RSYS',
    rpcUrl: 'https://testnet.rollux.com:2814',
    explorerUrl: 'https://explorer.testnet.rollux.com'
  }
]
interface NETWORKS_COLOR_MAP_TYPE {
  [key: string]: string
}

export const NETWORKS_COLOR_MAP: NETWORKS_COLOR_MAP_TYPE = {
  Polygon: '#8247E5',
  Avalanche: '#E84142',
  AvalancheTestnet: '#E84142',
  Fantom: '#4DACDD',
  BSCTestnet: '#EBBA4E',
  Ethereum: '#627EEA'
} as const

export const NETWORKS_SUBCOLOR_MAP: NETWORKS_COLOR_MAP_TYPE = {
  Polygon: '#8247E50F',
  Avalanche: '#E841420F',
  AvalancheTestnet: '#E841420F',
  Fantom: '#4DACDD0F',
  BSCTestnet: '#F3BA2F0F',
  Ethereum: '#607AE30F'
} as const

export const supportedChainIds = import.meta.env.VITE_SUPPORTED_CHAIN_ID?.split(',').map(id =>
  Number(id)
) ?? [43114]

/**
 * Current supported networks
 */
export const supportedNetworks: ChainNetworkType[] = allNetworks.filter(network =>
  supportedChainIds.includes(network.chainId)
)

export const infuraKey = '65b449dc78314fe583ece8797faccc0a'

export const getNetByChainId = (chainId: number) => {
  return allNetworks.find(item => item.chainId === chainId)
}
