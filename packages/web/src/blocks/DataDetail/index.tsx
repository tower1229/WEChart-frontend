import { useMouse, useEventBus, useStorage } from '@vueuse/core'
import { defineComponent, watch, ref, onMounted } from 'vue'
import DetailHeader from './DetailHeader'
import TradingView from './components/TradingView'
import TransactionsBlock from './components/TransactionsBlock'
import Loading from '@/components/Loading'
import { usePair } from '@/hooks'
import { useGlobalConfigStore } from '@/stores'
import { Resolution } from '@/utils/trading'

export default defineComponent({
  name: 'DataDetail',
  setup() {
    const Pair = usePair()
    const globalConfigStore = useGlobalConfigStore()
    const bus = useEventBus<string>('tradingView')

    const widgetLoaded = ref(false)
    const timer = ref()

    const { x, y } = useMouse()
    const tradingViewHeight = ref(360)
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
          // Security Range: 10~90% window.innerHeight
          if (tradingViewHeight.value > window.innerHeight * 0.9) {
            tradingViewHeight.value = Math.floor(window.innerHeight * 0.9)
          } else if (tradingViewHeight.value < window.innerHeight * 0.2) {
            tradingViewHeight.value = Math.ceil(window.innerHeight * 0.2)
          } else {
            tradingViewHeight.value += y.value - targetMouseCache.value.y
            targetMouseCache.value = {
              x: x.value,
              y: y.value
            }
          }
        }
      }
    }

    watch(
      [() => globalConfigStore.currentExpand, () => Pair.currentPairId?.value],
      () => {
        timer.value && clearTimeout(timer.value)
        widgetLoaded.value = false

        if (globalConfigStore.currentExpand === 'center' && Pair.currentPairId?.value) {
          timer.value = setTimeout(() => {
            widgetLoaded.value = true
          }, 0)
        }
      },
      {
        immediate: true
      }
    )

    onMounted(() => {
      tradingViewHeight.value = Math.floor(window.innerHeight * 0.5)
    })

    const tabValue = ref('Transactions')

    const tradingViewReloadFlag = ref(false)
    watch(
      () => globalConfigStore.theme,
      () => {
        tradingViewReloadFlag.value = true
        setTimeout(() => (tradingViewReloadFlag.value = false), 100)
      }
    )

    bus.on((evt: string) => {
      if (evt === 'reSubscribe') {
        console.log('get socket reSubscribe, tradingView will reload')
        tradingViewReloadFlag.value = true
        setTimeout(() => (tradingViewReloadFlag.value = false), 100)
      }
    })

    const intervalSet = useStorage(
      'intervalSet',
      sessionStorage.getItem('intervalSet') || undefined,
      sessionStorage
    )

    const updateIntervalSet = (interval: keyof typeof Resolution) => {
      intervalSet.value = interval
    }

    return {
      tradingViewHeight,
      targetActive,
      Pair,
      globalConfigStore,
      widgetLoaded,
      targetEventProp,
      tabValue,
      tradingViewReloadFlag,
      intervalSet,
      updateIntervalSet
    }
  },
  render() {
    return (
      <div
        class={`flex flex-col ${
          this.globalConfigStore.currentExpand === 'center' ? 'border-l-1 border-color-border' : ''
        }`}
        {...this.targetEventProp}
      >
        {this.globalConfigStore.currentExpand === 'center' ? (
          <>
            <DetailHeader />
            <div class="relative" style={{ height: this.tradingViewHeight + 'px' }}>
              {this.widgetLoaded && this.Pair.detail.value && !this.tradingViewReloadFlag ? (
                <TradingView
                  style={{ height: '100%' }}
                  displayName={`${[
                    this.Pair.detail?.value?.tokenW0Info,
                    this.Pair.detail?.value?.tokenW1Info
                  ]
                    .map(e => (e?.symbol || '--').toLocaleUpperCase())
                    .join('/')}`}
                  currentPairId={this.Pair.currentPairId.value}
                  priceScale={this.Pair.detail.value.pairReportIM.priceW0USD > 1 ? 4 : 8}
                  intervalSet={this.intervalSet}
                  onIntervalChange={this.updateIntervalSet}
                />
              ) : (
                <Loading />
              )}
            </div>
            <div class="border-color-border border-t-1 flex-1 overflow-hidden relative">
              {/* resize handler */}
              <div
                class={`h-2 w-full top-0 z-50 absolute hover:bg-bg3 resize-handler ${
                  this.targetActive ? '!bg-primary-bg' : ''
                }`}
                style={{ cursor: 'n-resize' }}
              ></div>
              <TransactionsBlock pairId={this.Pair.currentPairId?.value} />
            </div>
          </>
        ) : null}
      </div>
    )
  }
})
