import { useTitle } from '@vueuse/core'
import { defineComponent, ref, watch, InjectionKey, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import MobileIndexSkeleton from './m/MobileIndexSkeleton'
import DataDetail from '@/blocks/DataDetail'
import DataView from '@/blocks/DataView'
import { mainNavs, setChannelFilter } from '@/blocks/DataView/MainHeader'
import ExtentionBar from '@/blocks/ExtentionBar'
import { usePair, useNetwork, useDex } from '@/hooks'
import { useGlobalConfigStore } from '@/stores'
import { formatCurrencyWithUnit } from '@/utils/number'
import { urlParams } from '@/utils/static'

export type DataListParamsType = {
  page?: number
  size?: number
  chains?: string[]
  dexs?: string[]
  categories?: string[]
  keyword?: string
  liquidityMax?: number
  liquidityMin?: number
  pairAgeMax?: number
  pairAgeMin?: number
  timeInterval?: string
  priceChangeAbsMax?: number
  priceChangeAbsMin?: number
  priceChangeMax?: number
  priceChangeMin?: number
  txnsMax?: number
  txnsMin?: number
  txnsBuysMax?: number
  txnsBuysMin?: number
  txnsSellsMax?: number
  txnsSellsMin?: number
  volumeMax?: number
  volumeMin?: number
  viewsMax?: number
  viewsMin?: number
  volumeChangeMax?: number
  volumeChangeMin?: number
  ranks?: {
    rankBy?: string
    rankType?: number
  }[]
  or?: {
    priceChangeAbsMax?: number
    priceChangeAbsMin?: number
    priceChangeMax?: number
    priceChangeMin?: number
    timeInterval?: string
    txnsBuysMax?: number
    txnsBuysMin?: number
    txnsMax?: number
    txnsMin?: number
    txnsSellsMax?: number
    txnsSellsMin?: number
    volumeChangeMax?: number
    volumeChangeMin?: number
    volumeMax?: number
    volumeMin?: number
  }[]
  isRanking?: boolean
  // custom
  channelType?: number // main nav type
  rankBy?: string // main rank label
  rankType?: number // main rank type
  sortBy?: string // sub rank label
  sortType?: number // sub rank type
  trendType?: number // trand -> trendType
  disablePaginate?: boolean // show paginate
}
export const DataListParamsKey = Symbol() as InjectionKey<DataListParamsType>
export type DataListParamsKeys =
  | 'page'
  | 'size'
  | 'chains'
  | 'dexs'
  | 'categories'
  | 'keyword'
  | 'liquidityMax'
  | 'liquidityMin'
  | 'pairAgeMax'
  | 'pairAgeMin'
  | 'timeInterval'
  | 'priceChangeAbsMax'
  | 'priceChangeAbsMin'
  | 'priceChangeMax'
  | 'priceChangeMin'
  | 'txnsMax'
  | 'txnsMin'
  | 'txnsBuysMax'
  | 'txnsBuysMin'
  | 'txnsSellsMax'
  | 'txnsSellsMin'
  | 'volumeMax'
  | 'volumeMin'
  | 'ranks'
  | 'or'
  | 'rankBy'
  | 'rankType'
  | 'sortBy'
  | 'sortType'
  | 'channelType'
  | 'trendType'
  | 'disablePaginate'

const LandingPage = defineComponent({
  name: 'LandingPage',
  setup() {
    const globalConfigStore = useGlobalConfigStore()
    const route = useRoute()
    const router = useRouter()
    const Pair = usePair()
    const networkHook = useNetwork()
    const dexHook = useDex()
    const leftClass = ref(`panelExpand`)
    const centerClass = ref('w-0')
    const rightClass = ref(`rightPanelStatic`)

    watch(
      () => route.params,
      () => {
        console.log('pc index', route.params)
        if (globalConfigStore.isLargeScreen) {
          if (globalConfigStore.saveListState) {
            console.warn('back from detail, save list state')
            globalConfigStore.saveListState = false
            return
          }
          if (route.params.network && route.params.contract) {
            // pair detail
            if (globalConfigStore.isLargeScreen) {
              globalConfigStore.currentExpand = 'center'
            }
            Pair.setCurrent({
              pairMarking: `${route.params.network},${route.params.contract}`
            })
          } else if (route.params.network && route.params.dexParameter) {
            // update chain
            if (globalConfigStore.DataListParams.chains?.join(',') !== route.params.network) {
              globalConfigStore.DataListParams.chains =
                route.params.network === 'all' ? [] : (route.params.network as string).split(',')
              globalConfigStore.DataListParams.page = 1
            }
            // filter dex
            if (globalConfigStore.DataListParams.dexs?.join(',') !== route.params.dexParameter) {
              globalConfigStore.DataListParams.dexs = (route.params.dexParameter as string).split(
                ','
              )
              globalConfigStore.DataListParams.page = 1
            }
          } else if (route.params.network) {
            const MainNavItem =
              route.params.network && !Array.isArray(route.params.network)
                ? mainNavs.value.find(
                    item => item.name.replaceAll(' ', '').toLowerCase() === route.params.network
                  )
                : undefined

            if (MainNavItem && globalConfigStore.DataListParams.timeInterval) {
              // main nav
              console.log('trigger main nav', MainNavItem.value)
              const updateParams = {
                or: undefined,
                sortType: undefined,
                sortBy: undefined,
                channelType: MainNavItem.value,
                page: 1,
                size: undefined,
                disablePaginate: false,
                ...setChannelFilter(
                  MainNavItem.value,
                  globalConfigStore.DataListParams.timeInterval
                )
              }
              if (!globalConfigStore.routeInitMark) {
                updateParams.chains = []
                updateParams.dexs = []
                updateParams.categories = []
              }

              Object.assign(globalConfigStore.DataListParams, updateParams)
              if (globalConfigStore.DataListParams.channelType !== 6) {
                delete urlParams.chains
                delete urlParams.dexs
              }
            } else {
              globalConfigStore.DataListParams.dexs = []
              // update chain
              if (globalConfigStore.DataListParams.chains?.join(',') !== route.params.network) {
                Object.assign(globalConfigStore.DataListParams, {
                  chains:
                    route.params.network === 'all'
                      ? []
                      : (route.params.network as string).split(','),
                  page: 1,
                  channelType: 0
                })
              }
            }
          } else {
            // home page
            const updateParams = {
              chains: [],
              dexs: [],
              or: undefined,
              sortType: undefined,
              sortBy: undefined,
              channelType: 4,
              page: 1,
              size: undefined,
              disablePaginate: false,
              ...setChannelFilter(4, globalConfigStore.DataListParams.timeInterval as string)
            }
            Object.assign(globalConfigStore.DataListParams, updateParams)
          }
        } else {
          // redirect to mobile
          if (route.params.network && route.params.contract) {
            // pair detail
            router.replace(
              `${globalConfigStore.mobileRoutePrefix}/${route.params.network}/pair/${route.params.contract}${window.location.search}`
            )
          } else if (route.params.network && route.params.dexParameter) {
            // filter dex
            router.replace(
              `${globalConfigStore.mobileRoutePrefix}/${route.params.network}/dex/${route.params.dexParameter}${window.location.search}`
            )
          } else if (route.params.network) {
            router.replace(
              `${globalConfigStore.mobileRoutePrefix}/${route.params.network}${window.location.search}`
            )
          } else {
            // home page
            router.replace(`${globalConfigStore.mobileRoutePrefix}${window.location.search}`)
          }
        }
      },
      {
        immediate: true
      }
    )

    // route extention params
    globalConfigStore.$subscribe((mutation, state) => {
      if (mutation.storeId === 'globalConfig') {
        if (!state.DataListParams.size) {
          state.DataListParams.size = globalConfigStore.defaultPageSize
        }
        // sync to url
        if (state.DataListParams.categories?.length) {
          urlParams.c = state.DataListParams.categories?.join(',')
        } else {
          delete urlParams.c
        }

        if (globalConfigStore.DataListParams.channelType === 6) {
          if (globalConfigStore.DataListParams.chains?.length) {
            urlParams.chains = globalConfigStore.DataListParams.chains.join(',')
          } else {
            delete urlParams.chains
          }
          if (globalConfigStore.DataListParams.dexs?.length) {
            urlParams.dexs = globalConfigStore.DataListParams.dexs.join(',')
          } else {
            delete urlParams.dexs
          }
        }
      }
    })

    watch(
      () => globalConfigStore.currentExpand,
      (current, old) => {
        switch (current) {
          case 'left':
            leftClass.value = 'panelExpand'
            setTimeout(() => {
              centerClass.value = 'w-0'
              Pair.currentPairMarking.value = undefined
            }, 0)
            rightClass.value = 'rightPanelStatic'

            break
          case 'center':
            leftClass.value = 'leftPanelStatic'
            setTimeout(() => {
              centerClass.value = 'flex-1'
            }, 0)
            rightClass.value = 'rightPanelStatic'
            break
          case 'right':
            leftClass.value = 'leftPanelStatic'
            setTimeout(() => {
              centerClass.value = 'w-0'
              Pair.currentPairMarking.value = undefined
            }, 0)
            rightClass.value = 'panelExpand'
            if (old === 'center') {
              if (history.state?.back) {
                globalConfigStore.saveListState = true
                router.go(-1)
              } else {
                router.replace(`/${window.location.search}`)
              }
            }
            break
          default:
        }
      },
      {
        immediate: true
      }
    )

    // set document title
    const documentTitle = computed(() => {
      const networks = networkHook.getNetByNames(
        ((route.params.network || '') as string).split(',')
      )
      const dexs = ((route.params.dexParameter || '') as string)
        .split(',')
        .map(dexId => dexHook.getDexById(dexId).value)
        .filter(e => !!e) as any[]
      const pariDetail = Pair.detail.value
      if (pariDetail) {
        return `${pariDetail.tokenW0Info.symbol} ${formatCurrencyWithUnit(
          pariDetail.pairReportIM.priceW0USD
        )} -WEChart.io`
      } else if (dexs.length) {
        return networks.length
          ? `${dexs.map(e => e.name).join('&')} on ${networks
              .map(e => e.description)
              .join('&')} -WEChart.io`
          : `${dexs.map(e => e.name).join('&')} -WEChart.io`
      } else if (networks.length) {
        return `${networks.map(e => e.description).join('&')} -WEChart.io`
      } else {
        return 'WEChart'
      }
    })

    useTitle(documentTitle)

    globalConfigStore.routeInitMark = false

    return {
      Pair,
      leftClass,
      centerClass,
      rightClass,
      globalConfigStore
    }
  },
  render() {
    const pannelClass = 'transition-all overflow-hidden relative'

    return this.globalConfigStore.isLargeScreen ? (
      <div class="relative" style={{ paddingRight: '344px' }}>
        <div class="flex h-full">
          <DataView class={`${pannelClass} ${this.leftClass}`} />
          <DataDetail class={`${pannelClass} ${this.centerClass}`} />
        </div>
        <ExtentionBar
          class={`!absolute right-0 top-0 bottom-0 ${pannelClass} ${this.rightClass}`}
        />
      </div>
    ) : (
      <MobileIndexSkeleton />
    )
  }
})

export default LandingPage
