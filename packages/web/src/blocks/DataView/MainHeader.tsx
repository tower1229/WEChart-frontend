import { useMutationObserver } from '@vueuse/core'
import {
  ReduceOutlined,
  HotOutlined,
  PairOutlined,
  NewOutlined,
  TrendOutlined,
  RankOutlined,
  ArrLeftFilled,
  ExpandRightOutlined,
  ArrRightFilled,
  StarFilled,
  ShareOutlined
} from '@wedex/icons'
import { defineComponent, ref, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import HeaderAgeFilter from './components/HeaderAgeFilter'
import HeaderDexFilter from './components/HeaderDexFilter'
import HeaderGainerFilter from './components/HeaderGainerFilter'
import HeaderTagFilter from './components/HeaderTagFilter'
import HeaderTopFilter from './components/HeaderTopFilter'
import TrendTypeSelector from './components/TrendTypeSelector'
import { getTrendTypeUpdate } from '@/blocks/DataView/components/TrendTypeSelector'

import {
  NetworkSelector,
  DexSelector,
  DexShowcase,
  ChainShowcase
} from '@/components/MultiSelector'
import { usePair } from '@/hooks'
import { DataListParamsType } from '@/pages/index'
import { useGlobalConfigStore } from '@/stores'
import { urlParams } from '@/utils/static'
import { timeRangeToSocketMap } from '@/utils/trading'

export const setChannelFilter = (channelType: number, timeInterval: string) => {
  // set channel filter
  let updateParams: DataListParamsType = {
    liquidityMin: undefined,
    liquidityMax: undefined,
    priceChangeMax: undefined,
    pairAgeMax: undefined,
    pairAgeMin: undefined,
    priceChangeAbsMax: undefined,
    priceChangeAbsMin: undefined,
    priceChangeMin: undefined,
    txnsBuysMax: undefined,
    txnsBuysMin: undefined,
    txnsMax: undefined,
    txnsMin: undefined,
    txnsSellsMax: undefined,
    txnsSellsMin: undefined,
    viewsMax: undefined,
    viewsMin: undefined,
    volumeChangeMax: undefined,
    volumeChangeMin: undefined,
    volumeMax: undefined,
    volumeMin: undefined,
    rankBy: '',
    rankType: 0
  }

  switch (channelType) {
    case 1:
      // Most Viewed
      updateParams.rankBy = `pairReportIM.${timeRangeToSocketMap(timeInterval)}.views`
      updateParams.rankType = -1
      updateParams.viewsMin = 1
      break
    case 2:
      // All Pairs
      updateParams.rankBy = `pairReportIM.lastTxAt`
      updateParams.rankType = -1
      break
    case 3:
      // New pairs
      updateParams.rankBy = `createdAt`
      updateParams.rankType = -1
      break
    case 4:
      // Trends
      // newRankBy = `pairReportIM.${timeRangeToSocketMap(timeInterval)}.priceChangeAbs`
      // newRankType = -1
      updateParams = getTrendTypeUpdate(2)
      break
    case 5:
      // Gainers & Losers
      updateParams.rankBy = `pairReportIM.${timeRangeToSocketMap(timeInterval)}.priceChange`
      updateParams.rankType = -1
      break
    case 6:
      // Ranking
      updateParams.rankBy = `pairReportIM.${timeRangeToSocketMap(timeInterval)}.volume.total`
      updateParams.rankType = -1
      updateParams.chains = urlParams.chains ? (urlParams.chains as string).split(',') : []
      updateParams.dexs = urlParams.dexs ? (urlParams.dexs as string).split(',') : []
      break
    default:
  }

  return updateParams
}

const navIconClass = 'h-4 mr-1 w-4 align-middle -mt-[3px]'

const globalConfigStore = useGlobalConfigStore()

export const mainNavs = ref<
  {
    name: string
    value: number
    icon: any
    hide?: boolean
  }[]
>([
  {
    name: 'Watchlist',
    value: 7,
    icon: <StarFilled class={navIconClass} />,
    hide: globalConfigStore.isLargeScreen
  },
  {
    name: 'Trends',
    value: 4,
    icon: <TrendOutlined class={navIconClass} />
  },
  {
    name: 'New Pairs',
    value: 3,
    icon: <NewOutlined class={navIconClass} />
  },
  {
    name: 'All Pairs',
    value: 2,
    icon: <PairOutlined class={navIconClass} />
  },
  {
    name: 'Most Viewed',
    value: 1,
    icon: <HotOutlined class={navIconClass} />
  },
  {
    name: 'Launchpool',
    value: 9,
    icon: <HotOutlined class={navIconClass} />
  },
  {
    name: 'Ranking',
    value: 6,
    icon: <RankOutlined class={navIconClass} />
  }
  // {
  //   name: 'Gainers & Losers',
  //   value: 5,
  //   icon: <VictorOutlined class={navIconClass} />
  // },
  // {
  //   name: 'Launch',
  //   value: 8,
  //   link: 'https://welaunch.work',
  //   icon: <ShareOutlined class={navIconClass} />
  // }
])

export default defineComponent({
  name: 'MainHeader',
  setup() {
    const Pair = usePair()

    const router = useRouter()

    const mainNavRef = ref()
    const subNavRef = ref()

    const handleMainNavArr = (direct: 'left' | 'right') => {
      switch (direct) {
        case 'left':
          mainNavRef.value.scrollLeft -= 200
          break
        case 'right':
          mainNavRef.value.scrollLeft += 200
          break
      }
    }
    const handleSubNavArr = (direct: 'left' | 'right') => {
      switch (direct) {
        case 'left':
          subNavRef.value.scrollLeft -= 400
          break
        case 'right':
          subNavRef.value.scrollLeft += 400
          break
      }
    }

    const showMainNavArr = computed(
      () => !globalConfigStore.isLargeScreen || globalConfigStore.currentExpand !== 'left'
    )

    const showSubNavArr = ref(false)

    useMutationObserver(
      subNavRef,
      () => {
        const el = subNavRef.value
        showSubNavArr.value = el && el.scrollWidth > el.clientWidth
      },
      {
        childList: true,
        subtree: true
      }
    )

    watch(
      () => globalConfigStore.currentExpand,
      (newVal, oldVal) => {
        if (globalConfigStore.DataListParams.channelType === 6) {
          if (newVal === 'left') {
            showSubNavArr.value = false
          } else {
            showSubNavArr.value = true
          }
        }
      }
    )

    const showCloseBtn = ref(false)
    const rebackPairDetailUrl = ref()

    watch(
      () => Pair.currentPairMarking.value,
      (newVal, oldVal) => {
        showCloseBtn.value = !!(
          globalConfigStore.currentExpand === 'left' &&
          oldVal &&
          globalConfigStore.isLargeScreen
        )

        if (newVal) {
          // move the main nav to the left or right
          if (
            globalConfigStore.DataListParams.channelType &&
            mainNavs.value
              .slice(0, 3)
              .map(e => e.value)
              .includes(globalConfigStore.DataListParams.channelType)
          ) {
            nextTick(() => {
              setTimeout(() => handleMainNavArr('left'), 1000)
            })
          } else {
            nextTick(() => {
              setTimeout(() => handleMainNavArr('right'), 1000)
            })
          }
        }
      },
      {
        deep: true
      }
    )

    const rebackDetail = () => {
      router.push(rebackPairDetailUrl.value)
    }

    const handleMainNavClick = (item: any) => {
      if (item.link) {
        window.open(item.link)
      } else {
        router.push(
          `${globalConfigStore.mobileRoutePrefix}/${item.name.replaceAll(' ', '').toLowerCase()}${
            window.location.search
          }`
        )
      }
    }

    const routeWithChainsAndDexs = (chains: string[], dexs: string[]) => {
      if (!dexs.length && !chains.length) {
        router.push(`${globalConfigStore.mobileRoutePrefix}/${window.location.search}`)
      } else {
        router.push(
          `${globalConfigStore.mobileRoutePrefix}/${
            chains?.length ? chains.join(',').toLowerCase() : 'all'
          }${dexs.length ? '/dex/' + dexs.join(',').toLowerCase() : ''}${window.location.search}`
        )
      }
    }

    const handleCloseDetail = () => {
      globalConfigStore.currentExpand = 'left'
      rebackPairDetailUrl.value = router.currentRoute.value.fullPath
      if (history.state?.back) {
        globalConfigStore.saveListState = true
        router.go(-1)
      } else {
        router.replace(`/${window.location.search}`)
      }
    }

    const showCaseLength = computed(() => {
      const width = window.innerWidth
      let result
      if (width < 460) {
        result = 2
      } else if (width < 1280) {
        result = 5
      } else if (width < 1366) {
        result = 7
      } else if (width < 1440) {
        result = 8
      } else if (width < 1920) {
        result = 9
      } else if (width < 2160) {
        result = 14
      } else {
        result = 16
      }
      return result
    })

    const handleCreateLaunchpad = () => {
      window.open(`${import.meta.env.VITE_LAUNCH_URL}/launchpad/list`)
    }

    return {
      globalConfigStore,
      mainNavs,
      mainNavRef,
      subNavRef,
      handleMainNavArr,
      handleSubNavArr,
      showMainNavArr,
      showSubNavArr,
      showCloseBtn,
      rebackDetail,
      handleMainNavClick,
      routeWithChainsAndDexs,
      handleCloseDetail,
      showCaseLength,
      handleCreateLaunchpad
    }
  },
  render() {
    const toggleBtnClass =
      'cursor-pointer h-5 -top-0.5 -right-0.5 text-color2 w-5 z-50 absolute hover:text-primary'

    const mainArrClass =
      'opacity-0 cursor-pointer flex text-center top-0 bottom-0 <lg:hide text-color3 w-4 items-center absolute hover:bg-bg3 hover:text-primary hover:opacity-100'

    return (
      <>
        {/* expand btn */}
        {this.globalConfigStore.currentExpand !== 'left' &&
          this.globalConfigStore.isLargeScreen && (
            <ExpandRightOutlined class={toggleBtnClass} onClick={this.handleCloseDetail} />
          )}
        {/* reduce btn */}
        {this.showCloseBtn && <ReduceOutlined class={toggleBtnClass} onClick={this.rebackDetail} />}
        {/* mainNav */}
        <div
          class={`border-color-border border-b-1 px-2 select-none h-16 relative flex items-center <lg:text-base`}
        >
          <ul
            class="bg-color-body font-semibold h-full pt-4.5 text-color2 z-2 whitespace-nowrap overflow-x-scroll overflow-y-hidden thin-scroll relative"
            style={{ scrollBehavior: 'smooth' }}
            ref={ref => (this.mainNavRef = ref)}
          >
            {this.mainNavs
              .filter(e => !e.hide)
              .map(item => (
                <li
                  class={`rounded-sm cursor-pointer h-7 mr-2 px-2 leading-7 relative inline-block hover:text-primary ${
                    this.globalConfigStore.DataListParams?.channelType === item.value
                      ? 'bg-bg3 text-primary'
                      : ''
                  }`}
                  onClick={() => this.handleMainNavClick(item)}
                >
                  {/* {item.icon} */}
                  {item.name}
                </li>
              ))}
          </ul>
          {this.globalConfigStore.currentExpand === 'left' && this.globalConfigStore.isLargeScreen && (
            <div
              class="rounded-sm cursor-pointer flex bg-bg3 text-primary text-xs px-2 top-4 right-2 leading-7 z-1 items-center absolute hover:bg-primary-bg"
              onClick={this.handleCreateLaunchpad}
            >
              Create Launchpad <ShareOutlined class="h-4 ml-0.5 w-4" />
            </div>
          )}
          {/* arr btns */}
          {this.showMainNavArr && (
            <>
              <div class={mainArrClass + ' left-0'} onClick={() => this.handleMainNavArr('left')}>
                <ArrLeftFilled class="flex-1 h-2" />
              </div>
              <div class={mainArrClass + ' right-0'} onClick={() => this.handleMainNavArr('right')}>
                <ArrRightFilled class="flex-1 h-2" />
              </div>
            </>
          )}
        </div>

        {/* subNav hide when channelType is not watchlist */}
        {this.globalConfigStore.DataListParams.channelType !== 7 &&
        this.globalConfigStore.DataListParams?.channelType !== 9 ? (
          <div
            class={
              'px-2 relative border-b-1 border-color-border text-xs <lg:text-sm' +
              (this.globalConfigStore.DataListParams.channelType === 6 ? '' : ' h-10')
            }
          >
            <div
              class={`thin-scroll flex h-full items-center overflow-x-scroll overflow-y-hidden`}
              style={{ scrollBehavior: 'smooth' }}
              ref={ref => (this.subNavRef = ref)}
            >
              {this.globalConfigStore.DataListParams &&
                this.globalConfigStore.DataListParams.channelType === 0 && (
                  <HeaderDexFilter
                    value={this.globalConfigStore.DataListParams?.dexs}
                    onChange={value => {
                      console.log(9999999, value)
                      this.routeWithChainsAndDexs(
                        this.globalConfigStore.DataListParams.chains || [],
                        value
                      )
                    }}
                  />
                )}
              {this.globalConfigStore.DataListParams &&
                this.globalConfigStore.DataListParams.channelType === 4 && (
                  <TrendTypeSelector class="mr-3" />
                )}
              {this.globalConfigStore.DataListParams &&
                this.globalConfigStore.DataListParams.channelType === 5 && (
                  <HeaderGainerFilter class="mr-3" />
                )}
              {/* Networks selector */}
              {this.globalConfigStore.DataListParams?.channelType !== 0 &&
                this.globalConfigStore.DataListParams?.channelType !== 2 &&
                this.globalConfigStore.DataListParams?.channelType !== 4 &&
                this.globalConfigStore.DataListParams?.channelType !== 6 && (
                  <NetworkSelector
                    class="mr-2"
                    value={this.globalConfigStore.DataListParams?.chains}
                    onChange={value => {
                      if (this.globalConfigStore.DataListParams) {
                        // this.globalConfigStore.DataListParams.chains = value
                        // this.globalConfigStore.DataListParams.page = 1
                        this.routeWithChainsAndDexs(
                          value,
                          this.globalConfigStore.DataListParams.dexs || []
                        )
                      }
                    }}
                  />
                )}
              {/* Dexes selector */}
              {this.globalConfigStore.DataListParams?.channelType !== 0 &&
                this.globalConfigStore.DataListParams?.channelType !== 2 &&
                this.globalConfigStore.DataListParams?.channelType !== 4 &&
                this.globalConfigStore.DataListParams?.channelType !== 6 && (
                  <DexSelector
                    class="mr-2"
                    value={this.globalConfigStore.DataListParams?.dexs}
                    onChange={value => {
                      this.routeWithChainsAndDexs(
                        this.globalConfigStore.DataListParams.chains || [],
                        value
                      )
                    }}
                  />
                )}

              {this.globalConfigStore.DataListParams &&
                this.globalConfigStore.DataListParams.channelType === 1 && (
                  <HeaderTopFilter class="mr-3" />
                )}

              {this.globalConfigStore.DataListParams &&
                this.globalConfigStore.DataListParams.channelType === 3 && (
                  <HeaderAgeFilter class="mr-3" />
                )}

              {this.globalConfigStore.DataListParams?.channelType !== 0 &&
                this.globalConfigStore.DataListParams?.channelType !== 3 &&
                this.globalConfigStore.DataListParams?.channelType !== 4 &&
                this.globalConfigStore.DataListParams?.channelType !== 6 && (
                  <HeaderTagFilter class="mr-3" />
                )}

              {this.globalConfigStore.DataListParams &&
                this.globalConfigStore.DataListParams.channelType === 6 && (
                  <div
                    class={`py-2${
                      this.globalConfigStore.currentExpand === 'left'
                        ? ' flex-1 overflow-hidden'
                        : ''
                    }`}
                  >
                    <ChainShowcase
                      class="mb-2"
                      showLength={this.showCaseLength}
                      value={this.globalConfigStore.DataListParams?.chains}
                      onChange={value => {
                        this.globalConfigStore.DataListParams.chains = value
                      }}
                    />
                    <DexShowcase
                      showLength={this.showCaseLength}
                      value={this.globalConfigStore.DataListParams?.dexs}
                      onChange={value => {
                        this.globalConfigStore.DataListParams.dexs = value
                      }}
                    />
                  </div>
                )}
            </div>
            {/* arr btns */}
            {this.showSubNavArr && (
              <>
                <div class={mainArrClass + ' left-0'} onClick={() => this.handleSubNavArr('left')}>
                  <ArrLeftFilled class="flex-1 h-2" />
                </div>
                <div
                  class={mainArrClass + ' right-0'}
                  onClick={() => this.handleSubNavArr('right')}
                >
                  <ArrRightFilled class="flex-1 h-2" />
                </div>
              </>
            )}
          </div>
        ) : null}
      </>
    )
  }
})
