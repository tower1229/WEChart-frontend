import { watch, ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { services } from '@/services'
import { useSocketStore, useGlobalConfigStore } from '@/stores'
const SocketStore = useSocketStore()

const getDetail = async (pairId: string, isSearch?: boolean) => {
  if (pairId) {
    const { error, data } = await services['Pair@get-pair-info']({
      pairId,
      isSearch: isSearch ? '1' : '0'
    })
    if (!error) {
      return data
    }
  }

  return Promise.reject()
}

const getDetailByAddress = async (pairMarking: string, isSearch?: boolean) => {
  if (pairMarking && pairMarking.split(',').length === 2) {
    const { error, data } = await services['Pair@get-pair-info-by-address']({
      chainName: pairMarking.split(',')[0],
      pairAddress: pairMarking.split(',')[1],
      isSearch: isSearch ? '1' : '0'
    })
    if (!error) {
      return data
    }
  }

  return Promise.reject()
}

const pairIdCache = ref()

const detail = ref()
const isReverse = computed(() =>
  detail.value ? detail.value.tokenW0 !== detail.value.token0.contractAddress : false
)
const currentPairId = computed(() => detail.value?.id)
const currentPairMarking = ref<string | undefined>()

const pairInfoCache: Record<string, any> = {}

watch(
  () => detail.value,
  (newValue, oldValue) => {
    if (newValue && newValue.id !== oldValue?.id) {
      SocketStore.init().then(socket => {
        // socket
        SocketStore.subscribe(
          'trade-pair',
          [newValue.id],
          msg => {
            const socketData = msg.data.value
            if (detail.value && socketData.pairId === detail.value.id) {
              // console.log('detail get trade-pair', socketData)
              detail.value.pairReportIM = {
                ...socketData,
                priceW0: detail.value.pairReportIM.priceW0,
                priceW0USD: detail.value.pairReportIM.priceW0USD,
                priceW1: detail.value.pairReportIM.priceW1,
                priceW1USD: detail.value.pairReportIM.priceW1USD
              }
            }
          },
          'pair-detail'
        )

        SocketStore.subscribe(
          'pair-price',
          [newValue.id],
          msg => {
            const socketData = msg.data.value
            if (detail.value && socketData.pairId === detail.value.id) {
              console.warn('detail update pair-price', socketData)
              let priceW0 = socketData.token0Price
              let priceW0USD = socketData.token0PriceUSD
              let priceW1 = socketData.token1Price
              let priceW1USD = socketData.token1PriceUSD

              if (isReverse.value) {
                priceW0 = socketData.token1Price
                priceW0USD = socketData.token1PriceUSD
                priceW1 = socketData.token0Price
                priceW1USD = socketData.token0PriceUSD
              }
              detail.value.pairReportIM = {
                ...detail.value.pairReportIM,
                priceW0,
                priceW0USD,
                priceW1,
                priceW1USD
              }
            }
          },
          'pair-detail'
        )
      })
      if (oldValue) {
        SocketStore.unsubscribe('trade-pair', [oldValue.id], 'pair-detail')
        SocketStore.unsubscribe('pair-price', [oldValue.id], 'pair-detail')
      }
    }
  }
)

export function usePair(pairParam?: { pairMarking?: string; pairId?: string }) {
  const globalConfigStore = useGlobalConfigStore()
  const router = useRouter()
  const route = useRoute()

  const theDetail = ref()
  if (pairParam?.pairMarking) {
    // `network,pairAddress`
    if (pairInfoCache[pairParam.pairMarking]) {
      theDetail.value = pairInfoCache[pairParam.pairMarking]
    } else {
      getDetailByAddress(pairParam.pairMarking).then(data => {
        theDetail.value = data
        pairInfoCache[pairParam.pairMarking as string] = data
      })
    }
  } else if (pairParam?.pairId) {
    if (pairInfoCache[pairParam.pairId]) {
      theDetail.value = pairInfoCache[pairParam.pairId]
    } else {
      getDetail(pairParam.pairId).then(data => {
        theDetail.value = data
        pairInfoCache[pairParam.pairId as string] = data
      })
    }
  } else {
    watch(
      () => currentPairMarking?.value,
      currentPairMarking => {
        if (currentPairMarking) {
          if (pairIdCache.value !== currentPairMarking) {
            pairIdCache.value = currentPairMarking
            getDetailByAddress(currentPairMarking, globalConfigStore.currentFromSearch).then(
              data => {
                detail.value = data
              }
            )
          }
        } else {
          pairIdCache.value = undefined
          detail.value = undefined
        }
      },
      {
        immediate: true
      }
    )
  }

  const routeToDetail = (row: any, isSearch?: boolean) => {
    console.log('routeToDetail', row, globalConfigStore.currentExpand, isSearch)
    globalConfigStore.currentFromSearch = !!isSearch

    if (row.network.chainName && row.pairAddress) {
      const routeAddress = `${globalConfigStore.mobileRoutePrefix}/${row.network.chainName}/pair/${row.pairAddress}`
      if (route.params.contract) {
        router.replace(routeAddress)
      } else {
        router.push(routeAddress)
      }
    } else {
      console.warn('data not ready')
    }
  }

  return {
    currentPairId,
    currentPairMarking,
    detail,
    isReverse,
    routeToDetail,
    setCurrent: (currentPair: { pairMarking: string }) => {
      currentPairMarking.value !== currentPair.pairMarking && (detail.value = undefined)
      currentPairMarking.value = currentPair.pairMarking
    },
    theDetail
  }
}
