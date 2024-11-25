import { useMouse, useWindowSize, useStorage } from '@vueuse/core'
import {
  SwapOutlined,
  ShareOutlined,
  ArrowDownDoubleOutlined,
  ArrowRightOutlined
} from '@wedex/icons'
import { defineComponent, ref, watch, computed } from 'vue'
import DetailHeader from '@/blocks/DataDetail/DetailHeader'
import PageToggle from '@/blocks/DataDetail/components/PageToggle'
import PairActionBlock from '@/blocks/DataDetail/components/PairActionBlock'
import PoolBar from '@/blocks/DataDetail/components/PoolBar'
import PoolBlock from '@/blocks/DataDetail/components/PoolBlock'
import SecurityCheck from '@/blocks/DataDetail/components/SecurityCheck'
import TokenInfoBlock from '@/blocks/DataDetail/components/TokenInfoBlock'
import TradeBlock from '@/blocks/DataDetail/components/TradeBlock'
import TradingView from '@/blocks/DataDetail/components/TradingView'
import TransactionsBlock from '@/blocks/DataDetail/components/TransactionsBlock'
import Loading from '@/components/Loading'
import Overlap from '@/components/Overlap'
import { dexSwapLink } from '@/constants'
import { usePair } from '@/hooks'
import DetailPageSkeleton from '@/pages/m/components/DetailPageSkeleton'
import { useGlobalConfigStore } from '@/stores'
import { Resolution } from '@/utils/trading'

export default defineComponent({
  name: 'DetailEmbeddedBlock',
  props: {
    pairId: {
      type: String
    },
    isStretch: {
      type: Boolean,
      default: true
    },
    maxHeight: {
      type: Number,
      default: 0
    },
    detailPage: {
      type: Boolean
    }
  },
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const isStretch = ref(!!props.detailPage || props.isStretch)
    const Pair = usePair()

    const { x, y } = useMouse()
    const targetHeight = ref(360)
    const targetMouseCache = ref({
      x: 0,
      y: 0
    })
    const targetActive = ref(false)
    const targetEventProp = {
      onMousedown: (e: any) => {
        if (e.target.classList.contains('resize-handler')) {
          targetMouseCache.value = {
            x: x.value,
            y: y.value
          }
          targetActive.value = true
        }
      },
      onMouseup: (e: any) => {
        targetMouseCache.value = {
          x: 0,
          y: 0
        }
        targetActive.value = false
      },
      onMouseleave: (e: any) => {
        targetMouseCache.value = {
          x: 0,
          y: 0
        }
        targetActive.value = false
      },
      onMousemove: () => {
        if (targetMouseCache.value.y) {
          if (targetHeight.value > props.maxHeight) {
            // max height
            targetHeight.value = props.maxHeight
          } else if (targetHeight.value < window.innerHeight * 0.2) {
            targetHeight.value = Math.ceil(window.innerHeight * 0.2)
          } else {
            targetHeight.value += targetMouseCache.value.y - y.value
            targetMouseCache.value = {
              x: x.value,
              y: y.value
            }
          }
        }
      }
    }

    if (globalConfigStore.isLargeScreen) {
      watch(
        () => props.pairId,
        () => {
          isStretch.value = true
        }
      )
    }

    watch(
      () => props.maxHeight,
      () => {
        targetHeight.value = props.maxHeight
      },
      {
        immediate: true
      }
    )

    watch(
      () => isStretch.value,
      () => {
        if (isStretch.value) {
          window.scrollTo(0, 0)
        }
      }
    )

    ctx.expose({
      hide: () => {
        isStretch.value = false
      }
    })

    const { height } = useWindowSize()
    const domHeight = computed(() => {
      if (isStretch.value) {
        if (globalConfigStore.isLargeScreen) {
          return `${targetHeight.value}px`
        } else {
          return `${height.value - 104}px`
        }
      } else {
        return 'auto'
      }
    })

    const currentPageCont = ref(0)
    const intervalSet = useStorage(
      'intervalSet',
      sessionStorage.getItem('intervalSet') || undefined,
      sessionStorage
    )

    const updateIntervalSet = (interval: keyof typeof Resolution) => {
      intervalSet.value = interval
    }

    return {
      isStretch,
      Pair,
      targetEventProp,
      targetActive,
      globalConfigStore,
      domHeight,
      currentPageCont,
      intervalSet,
      updateIntervalSet
    }
  },
  render() {
    const swapBarClass =
      'border-color-body cursor-pointer flex bg-bg3 border-t-1 text-primary text-xs px-3 items-center <lg:text-base hover:bg-primary-bg hover:text-primary' +
      (this.detailPage ? ' fixed bottom-0 left-0 right-0 z-99' : '') +
      (this.globalConfigStore.isLargeScreen ? ' h-10' : ' h-14')

    return (
      <div
        class={`bg-bg-detail flex flex-col relative overflow-hidden`}
        style={{
          height: this.detailPage ? '100%' : this.domHeight
        }}
        // {...this.targetEventProp}
      >
        {/* drag bar */}
        {/* <div
          class={`h-3 transition-all top-0 right-0 left-0 absolute hover:opacity-60 ${
            this.targetActive ? '!bg-primary-bg' : ''
          }`}
        >
          <span
            class={`rounded-sm bg-color-body h-1 -mt-0.5 -ml-8 top-[50%] left-[50%] w-16 absolute resize-handler`}
            style={{ cursor: 'n-resize' }}
          ></span>
        </div> */}
        {!this.detailPage && (
          <div class="border-color-border flex bg-bg2 border-t-1 border-b-1 h-10 px-3 text-color1 items-center select-none <lg:h-12">
            {this.Pair.detail?.value?.network ? (
              <Overlap
                nodes={[
                  {
                    icon: this.Pair.detail?.value?.network.logo,
                    logoStyle: this.Pair.detail?.value?.network.logoStyle
                  }
                ]}
              />
            ) : null}
            <span class="font-700 text-xs ml-1 <lg:text-base">
              {this.Pair.detail?.value?.network?.name}
            </span>
            <ArrowRightOutlined class="h-3 mx-1 text-color3 w-3" />
            {this.Pair.detail?.value?.dex ? (
              <Overlap
                nodes={[
                  {
                    icon: this.Pair.detail?.value?.dex.logo,
                    logoStyle: this.Pair.detail?.value?.dex.logoStyle
                  }
                ]}
              />
            ) : null}

            <span class="font-700 text-xs ml-1 <lg:text-base">
              {this.Pair.detail?.value?.dex?.name}
            </span>
            <div class="flex-1"></div>
            <ArrowDownDoubleOutlined
              class={`cursor-pointer h-7 text-color1 hover:text-color3 transform transition ${
                this.isStretch ? '' : 'rotate-180'
              }`}
              onClick={() => (this.isStretch = !this.isStretch)}
            />
          </div>
        )}
        <div class="flex-1 overflow-y-auto">
          {this.isStretch ? (
            this.Pair.detail.value ? (
              <>
                {this.globalConfigStore.isLargeScreen && <DetailHeader embed />}
                <PoolBar />
                <TradeBlock />
                <div class="border-color-border border-t-1 h-0 my-2"></div>
                <PairActionBlock />
                {!this.globalConfigStore.isLargeScreen && (
                  <PageToggle
                    value={this.currentPageCont}
                    onChange={index => (this.currentPageCont = index)}
                  />
                )}
                {this.currentPageCont === 0 && (
                  <>
                    <PoolBlock />
                    <div class="border-color-border border-t-1 h-0 my-2"></div>
                    <SecurityCheck />
                    <div class="border-color-border border-t-1 h-0 my-2"></div>
                    <TokenInfoBlock />
                  </>
                )}
                {this.currentPageCont === 1 && (
                  <>
                    {this.Pair.detail?.value ? (
                      <TradingView
                        style={{ height: '100vw' }}
                        displayName={`${[
                          this.Pair.detail?.value?.tokenW0Info,
                          this.Pair.detail?.value?.tokenW1Info
                        ]
                          .map(e => (e?.symbol || '--').toLocaleUpperCase())
                          .join('/')}`}
                        currentPairId={this.Pair.currentPairId.value}
                        intervalSet={this.intervalSet}
                        onIntervalChange={this.updateIntervalSet}
                      />
                    ) : (
                      <Loading />
                    )}

                    <TransactionsBlock pairId={this.Pair.currentPairId?.value} />
                  </>
                )}
              </>
            ) : (
              <DetailPageSkeleton class="h-full" />
            )
          ) : null}
        </div>
        {/* hide wedex for now */}
        {/* !isWEDexSupport(this.Pair.detail.value.chainId) &&  */}
        {this.Pair.detail?.value && (
          <div
            class={swapBarClass}
            onClick={() => {
              if (this.Pair.detail?.value) {
                window.open(
                  dexSwapLink(this.Pair.detail.value.dex, {
                    inputAddress: this.Pair.detail.value.tokenW0,
                    outputAddress: this.Pair.detail.value.tokenW1,
                    chainId: this.Pair.detail.value.chainId,
                    inputSymbol: this.Pair.detail.value.tokenW0Info.symbol,
                    outputSymbol: this.Pair.detail.value.tokenW1Info.symbol
                  })
                )
              }
            }}
          >
            <SwapOutlined class={this.globalConfigStore.isLargeScreen ? 'h-4 w-4' : 'h-5 w-5'} />
            <div class="flex-1 font-700">Trade on {this.Pair.detail?.value?.dex?.name}</div>
            <ShareOutlined class={this.globalConfigStore.isLargeScreen ? 'h-4 w-4' : 'h-5 w-5'} />
          </div>
        )}
        {/* {this.Pair.detail?.value &&
          isWEDexSupport(this.Pair.detail.value.chainId) &&
          getNetByChainId(this.Pair.detail.value.chainId) && (
            <div
              class={swapBarClass}
              onClick={() => {
                if (this.Pair.detail?.value) {
                  window.open(
                    dexSwapLink(
                      { name: 'WEDex', appUrl: 'https://wedex.finance/' },
                      {
                        inputAddress: this.Pair.detail.value.tokenW0,
                        outputAddress: this.Pair.detail.value.tokenW1,
                        chainName: getNetByChainId(
                          this.Pair.detail.value.chainId
                        )!.name.toLowerCase(),
                        inputSymbol: this.Pair.detail.value.tokenW0Info.symbol,
                        outputSymbol: this.Pair.detail.value.tokenW1Info.symbol
                      }
                    )
                  )
                }
              }}
            >
              <SwapOutlined class={this.globalConfigStore.isLargeScreen ? 'h-4 w-4' : 'h-5 w-5'} />
              <div class="flex-1 font-700">Trade on WEDex</div>
              <ShareOutlined class={this.globalConfigStore.isLargeScreen ? 'h-4 w-4' : 'h-5 w-5'} />
            </div>
          )} */}
      </div>
    )
  }
})
