import type { ApiDocuments } from '@/services/a2s.namespace'

type dexSwapData = {
  inputAddress?: string
  outputAddress?: string
  chainId?: number
  inputSymbol?: string
  outputSymbol?: string
  chainName?: string
}

const inputAddress = 'inputAddress'
const outputAddress = 'outputAddress'
const inputSymbol = 'inputSymbol'
const outputSymbol = 'outputSymbol'
const chainId = 'chainId'
const chainName = 'chainName'
// @ts-ignore
const template = (strings, ...keys) => {
  return function (swapData: dexSwapData) {
    const result = [strings[0]]
    keys.forEach(function (key: any, i) {
      // @ts-ignore
      const value = swapData[key] || '--'
      result.push(value, strings[i + 1])
    })
    return result.join('')
  }
}

const dexs: Record<string, any> = {
  WEDex: {
    swapFunction: template`?from=${inputAddress}&to=${outputAddress}&chain=${chainName}`
  },
  UniswapV2: {
    swapFunction: template`#/swap?inputCurrency=${inputAddress}&outputCurrency=${outputAddress}&exactField=input`
  },
  SpiritSwap: {
    swapFunction: template`/${inputSymbol}/${outputSymbol}`
  },
  Pangolin: {
    swapFunction: template`?inputCurrency=${inputAddress}&outputCurrency=${outputAddress}&chainId=${chainId}`
  },
  SushiSwapV2: {
    swapFunction: template`?inputCurrency=${inputAddress}&outputCurrency=${outputAddress}&chainId=${chainId}`
  },
  Pegasys: {
    swapFunction: template`?inputCurrency=${inputAddress}&outputCurrency=${outputAddress}&chainId=${chainId}`
  },
  Fraxswap: {
    swapFunction: template`?from=${inputAddress}&to=${outputAddress}`
  },
  defaultDex: {
    swapFunction: template`?inputCurrency=${inputAddress}&outputCurrency=${outputAddress}&chainId=${chainId}`
  }
}

export const dexSwapLink = (dex: ApiDocuments.model_DEX, swapData: dexSwapData) => {
  const dexName = dex.name?.replaceAll(' ', '')
  if (dexName && dexs[dexName]) {
    return dex.appUrl + dexs[dexName].swapFunction(swapData)
  } else {
    return dex.appUrl + dexs['defaultDex'].swapFunction(swapData)
  }
}

const supportedChainIds = import.meta.env.VITE_WEDEX_SUPPORTED_CHAIN_ID?.split(',')
export const isWEDexSupport = (chainId: number) => {
  return supportedChainIds.includes(String(chainId))
}

export const getWEDexChainName = (chainId: number) => {
  return ''
}
