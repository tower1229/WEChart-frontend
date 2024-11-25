import { ref } from 'vue'

type supportedChain = {
  id: number
  name: string
  alias: string
}

const supportedChains = ref<supportedChain[]>([])

export function useHoneypotIs() {
  if (!supportedChains.value.length) {
    supportedChains.value = [
      {
        id: 1,
        name: 'Ethereum',
        alias: 'ethereum'
      },
      {
        id: 56,
        name: 'Binance Smart Chain',
        alias: ''
      }
    ]
  }

  const check = (chainId: number, address: string) => {
    const targetIndex = supportedChains.value.map(e => e.id).indexOf(chainId)
    if (targetIndex !== -1) {
      const network = supportedChains.value[targetIndex].alias
      window.open(`https://honeypot.is/${network}?address=${address}`)
    }
  }

  const isSupport = (chainId: number) => {
    return supportedChains.value.map(e => e.id).includes(chainId)
  }

  return {
    isSupport,
    check
  }
}
