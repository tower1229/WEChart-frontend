import { ref } from 'vue'

type supportedChain = {
  id: number
  name: string
  alias: string
}

const supportedChains = ref<supportedChain[]>([])

export function useTokensniffer() {
  if (!supportedChains.value.length) {
    fetch(`https://tokensniffer.com/api/v2/chains`)
      .then(response => response.json())
      .then(res => {
        supportedChains.value = res.result || []
      })
  }

  const check = (chainId: number, address: string) => {
    const targetIndex = supportedChains.value.map(e => e.id).indexOf(chainId)
    if (targetIndex !== -1) {
      const network = supportedChains.value[targetIndex].alias
      window.open(`https://tokensniffer.com/token/${network}/${address}`)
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
