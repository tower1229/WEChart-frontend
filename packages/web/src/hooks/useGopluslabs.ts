import { ref } from 'vue'

type supportedChain = {
  id: number
  name: string
}

const supportedChains = ref<supportedChain[]>([])

export function useGopluslabs() {
  const check = (chainId: number, address: string) => {
    return fetch(
      `https://api.gopluslabs.io/api/v1/token_security/${chainId}?contract_addresses=${address}`
    )
      .then(response => response.json())
      .then(res => {
        return (res.result || {})[address]
      })
  }

  const isSupport = (chainId: number) => {
    return supportedChains.value.map(e => Number(e.id)).includes(chainId)
  }

  return {
    init: () => {
      return new Promise(resolve => {
        if (!supportedChains.value.length) {
          fetch(`https://api.gopluslabs.io/api/v1/supported_chains?name=token_security`)
            .then(response => response.json())
            .then(res => {
              supportedChains.value = res.result || []
              resolve(supportedChains.value)
            })
        } else {
          resolve(supportedChains.value)
        }
      })
    },
    isSupport,
    check
  }
}
