import { useElementSize, useEventBus } from '@vueuse/core'
import { FullscreenOutlined } from '@wedex/icons'
import { defineComponent, ref, onMounted, onBeforeUnmount, watch, computed, PropType } from 'vue'
import { DataFeed } from '../datafeed'
import { services } from '@/services'
import { useGlobalConfigStore, useSocketStore } from '@/stores'
import { effectiveFixed, subNumberMap } from '@/utils/number'
import { reportMsg } from '@/utils/sentry'
import { Resolution } from '@/utils/trading'

const tokenDecimalMap: Record<
  string,
  {
    value: string
    fullDecimalLength: number
  }
> = {}

export default defineComponent({
  name: 'TradingView',
  props: {
    displayName: {
      type: String,
      required: true
    },
    currentPairId: {
      type: String
    },
    intervalSet: {
      type: String
    },
    presetMode: {
      type: String
    },
    priceScale: {
      type: Number,
      default: 8
    },
    chartType: {
      type: Number as PropType<0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 12>,
      default: 1
    }
  },
  emits: ['intervalChange'],
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const SocketStore = useSocketStore()
    const bus = useEventBus<string>('tradingView')

    const interval = ref<keyof typeof Resolution>(props.intervalSet || '1D')
    const container = ref()
    const widget = ref<TradingView.IChartingLibraryWidget>()
    const datafeed = ref<DataFeed>()
    const { width, height } = useElementSize(container)

    const initDatafeed = () => {
      const supported_resolutions = Object.keys(Resolution) as never
      datafeed.value = new DataFeed({
        SymbolInfo: {
          name: props.displayName,
          full_name: props.displayName,
          description: '',
          type: 'stock',
          session: '24x7',
          exchange: 'wechart.io',
          listed_exchange: '',
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone as any,
          format: 'price',
          pricescale: Math.pow(10, Math.min(props.priceScale, 8)), //currentInfo['price-precision']
          minmov: 1,
          // volume_precision: 2,
          has_intraday: true,
          supported_resolutions: supported_resolutions,
          has_weekly_and_monthly: false,
          has_daily: true
        },
        DatafeedConfiguration: {
          supported_resolutions: supported_resolutions
        },
        getBars: getBars
      })
    }

    const widgetCreateStudy = ref<Record<string, any>>({})

    const getBars = async (
      symbolInfo: TradingView.LibrarySymbolInfo,
      resolution: TradingView.ResolutionString,
      periodParams: TradingView.PeriodParams,
      onResult: TradingView.HistoryCallback,
      onError: TradingView.ErrorCallback
    ) => {
      let bars: TradingView.Bar[] = []
      if (!periodParams.firstDataRequest || !props.currentPairId) {
        onResult(bars, { noData: true })
        return
      }
      if (resolution !== interval.value) {
        // unsubscribeKLine();
        interval.value = resolution as keyof typeof Resolution
        ctx.emit('intervalChange', interval.value)
      }
      const { error, data } = await services['Pair@get-kline-list']({
        pairId: props.currentPairId,
        type: Resolution[interval.value].klineType || Resolution[interval.value].name,
        size: Math.min(2000, Math.floor(width.value))
      })

      if (error || !Array.isArray(data.list)) {
        onResult(bars, { noData: true })
        return
      }

      bars = data.list.map(item => {
        return {
          time: item.timestamp * 1000,
          open: item.open,
          high: item.high,
          low: item.low,
          close: item.close,
          volume: item.volume
        }
      })
      bars.sort((l, r) => (l.time > r.time ? 1 : -1))
      if (periodParams.firstDataRequest) {
        // subscribeKLine();
        // init socket
        props.currentPairId &&
          setTimeout(() => {
            uninstallSocket()
            SocketStore.init().then(socket => {
              let tradeKey = Resolution[interval.value].name.toLowerCase()
              tradeKey === '24h' && (tradeKey = '1d')
              console.log('tradeKey=', tradeKey)

              if ((props.currentPairId as string)?.length < 20) {
                reportMsg(
                  `'TradingView':error PairId for subscribe: currentPairId=${props.currentPairId} / displayName=${props.displayName} / intervalSet=${props.intervalSet}`
                )
              }
              SocketStore.subscribe(`trade-tick-${tradeKey}`, [props.currentPairId], msg => {
                const item = msg.data.value
                if (item.pairId === props.currentPairId && item.period.toLowerCase() === tradeKey) {
                  console.log('tradingview get trade-tick', item)
                  datafeed.value?.updateBar({
                    time: item.timestamp * 1000,
                    open: item.open,
                    high: item.high,
                    low: item.low,
                    close: item.close,
                    volume: item.volume
                  })
                }
              })
            })
          }, 0)
      }
      onResult(bars)
    }

    const isFullscreen = ref(false)
    const toggleFullscreen = () => {
      if (container.value) {
        container.value.classList.toggle('fullscreenTradingView')
        setTimeout(() => {
          isFullscreen.value = container.value.classList.contains('fullscreenTradingView')
        }, 0)
      }
    }
    const showCloseFullScreenBtn = computed(
      () => isFullscreen.value && props.presetMode === 'mobile'
    )

    const initTradingView = () => {
      // remove local theme
      localStorage.removeItem('tradingview.current_theme.name')
      const supported_resolutions = Object.keys(Resolution) as never
      widget.value = new window.TradingView.widget({
        symbol: props.displayName,
        interval: interval.value as never,
        container: container.value!,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone as any,
        autosize: true,
        datafeed: datafeed.value!,
        overrides: {
          'paneProperties.backgroundType': 'solid',
          'paneProperties.background': globalConfigStore.theme === 'dark' ? '#13161b' : '#fff'
        },
        custom_formatters: {
          priceFormatterFactory: (symbolInfo: any, minTick: any) => {
            if (symbolInfo?.format === 'price' && symbolInfo.pricescale) {
              console.log(333333333333, symbolInfo, minTick)
              return {
                format: (price: number, signPositive?: boolean) => {
                  const minValue = 0
                  const relativeDecimal = 4

                  let result
                  if (tokenDecimalMap[symbolInfo.full_name]) {
                    // use dynamic decimal
                    const toFixedDecimal =
                      tokenDecimalMap[symbolInfo.full_name].value.split('.')[1]?.length || 0
                    if (
                      price <=
                      1 / 10 ** tokenDecimalMap[symbolInfo.full_name].fullDecimalLength
                    ) {
                      result = minValue.toFixed(toFixedDecimal)
                    } else {
                      result = effectiveFixed(price, relativeDecimal, true)
                      // fix zero
                      const resultFloatPart = result.split('.')[1]
                      if (
                        !resultFloatPart ||
                        (resultFloatPart.length < toFixedDecimal &&
                          subNumberMap.filter(
                            subNumber => resultFloatPart.indexOf(subNumber) !== -1
                          ).length === 0)
                      ) {
                        result = Number(result).toFixed(toFixedDecimal)
                      }
                    }

                    // console.log(666666, price, result)
                    return result
                  } else {
                    // need to fix
                    if (price <= 0) {
                      return minValue.toFixed(String(symbolInfo.pricescale).length - 1)
                    }

                    result = effectiveFixed(price, relativeDecimal, true)
                    tokenDecimalMap[symbolInfo.full_name] = {
                      value: result,
                      fullDecimalLength:
                        effectiveFixed(price, relativeDecimal).split('.')[1]?.length || 0
                    }
                    // console.log(44444444444, signPositive, price, result)
                    return result
                  }
                }
              }
            }
            return null // this is to use default formatter;
          }
        },
        preset: props.presetMode || undefined,
        favorites: {
          intervals: supported_resolutions,
          chartTypes: ['Area', 'Line']
        },
        library_path: '/charting_library/',
        theme: globalConfigStore.theme,
        loading_screen: {
          backgroundColor: globalConfigStore.theme === 'dark' ? '#181a1f' : '#fff',
          foregroundColor: 'transparent' //'#FF9D00'
        },

        // enabled_features
        disabled_features: [
          'header_symbol_search',
          'symbol_search_hot_key',
          'header_compare',
          'header_interval_dialog_button',
          'header_fullscreen_button'
        ],
        custom_css_url: '/charting_library/custom_css.css'
      })

      if (props.presetMode !== 'mobile') {
        // add custom button
        widget.value?.headerReady().then(() => {
          const button = widget.value?.createButton()
          if (button) {
            button.setAttribute('title', 'Toggle Fullscreen')
            button.addEventListener('click', () => {
              toggleFullscreen()
              button.classList.toggle('tvCustomBtnActive')
            })

            button.innerHTML = `<span class="icon-9pA37sIi">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 28" width="28" height="28"><g fill="currentColor"><path d="M21 7v4h1V6h-5v1z"></path><path d="M16.854 11.854l5-5-.708-.708-5 5zM7 7v4H6V6h5v1z"></path><path d="M11.146 11.854l-5-5 .708-.708 5 5zM21 21v-4h1v5h-5v-1z"></path><path d="M16.854 16.146l5 5-.708.708-5-5z"></path><g><path d="M7 21v-4H6v5h5v-1z"></path><path d="M11.146 16.146l-5 5 .708.708 5-5z"></path></g></g></svg>
            </span>`
          }
        })
      }

      watch(
        () => props.intervalSet,
        () => {
          if (props.intervalSet && Resolution[props.intervalSet])
            widget.value?.setSymbol(props.displayName, props.intervalSet as any, () => {
              console.log('widget reset interval to: ', props.intervalSet)
            })
        }
      )

      // watermark
      const watermark = document.createElement('div')
      watermark.classList.add(
        'pointer-events-none',
        'flex',
        'font-bold',
        'h-full',
        'text-center',
        'w-full',
        'opacity-10',
        'top-0',
        'left-0',
        'text-color3',
        'z-100',
        'absolute',
        'items-center'
      )
      watermark.style.fontSize = `${Math.floor(height.value / 10)}px`
      watermark.innerHTML = '<div class="flex-1">WEChart.io</div>'
      container.value.appendChild(watermark)

      // setType
      widget.value?.onChartReady(() => {
        if (props.chartType !== undefined) {
          widget.value?.chart().setChartType(props.chartType as any)
        }
      })
    }

    const uninstallBus = bus.on((evt: string) => {
      switch (evt) {
        case 'requestPic':
          if (widget.value) {
            // const iframe = container.value.querySelector('iframe')
            // const chartCanvas = iframe?.contentWindow.document.querySelector(
            //   '.chart-gui-wrapper canvas'
            // )
            // if (iframe && chartCanvas) {
            //   // return bus.emit('responsePic', chartCanvas.toDataURL())
            //   return chartCanvas.toBlob((blob: any) => {
            //     const imageFile = new File([blob], `generate-${new Date().getTime()}.jpg`)
            //     bus.emit('responsePic', imageFile)
            //   }, 'image/jpeg')
            // }
            widget.value.takeClientScreenshot().then(chartCanvas => {
              if (chartCanvas) {
                const ctx = chartCanvas.getContext('2d') as CanvasRenderingContext2D
                ctx.textAlign = 'center'
                ctx.fillStyle = 'rgba(255,255,255,0.1)'
                ctx.font = `bold ${Math.floor(chartCanvas.height / 10)}px Outfit,sans-serif`
                ctx.fillText(
                  'WEChart.io',
                  chartCanvas.width / 2,
                  Math.floor(chartCanvas.height / 2 - 20)
                )

                return chartCanvas.toBlob((blob: any) => {
                  const imageFile = new File([blob], `generate-${new Date().getTime()}.jpg`)
                  bus.emit('responsePic', imageFile)
                }, 'image/jpeg')
              }
            })
          }
          bus.emit('responsePic', false)

          break
        default:
      }
    })

    const uninstallSocket = () => {
      SocketStore.init().then(socket => {
        SocketStore.unsubscribe('trade-tick-1m')
        SocketStore.unsubscribe('trade-tick-5m')
        SocketStore.unsubscribe('trade-tick-15m')
        SocketStore.unsubscribe('trade-tick-30m')
        SocketStore.unsubscribe('trade-tick-1h')
        SocketStore.unsubscribe('trade-tick-4h')
        SocketStore.unsubscribe('trade-tick-6h')
        SocketStore.unsubscribe('trade-tick-1d')
      })
    }

    onMounted(() => {
      setTimeout(() => {
        initDatafeed()
        initTradingView()
      }, 100)
    })

    onBeforeUnmount(() => {
      // uninstall socket listener
      uninstallSocket()
      // uninstall bus
      uninstallBus()
    })

    ctx.expose({
      toggleFullscreen
    })

    return {
      container,
      interval,
      widgetCreateStudy,
      showCloseFullScreenBtn,
      toggleFullscreen
    }
  },
  render() {
    return (
      <div
        ref={ref => (this.container = ref)}
        class={'bg-color-body relative ' + (this.$attrs.class || '')}
      >
        {this.showCloseFullScreenBtn ? (
          <span
            class="bg-primary-bg cursor-pointer top-2 right-20 z-100 fixed"
            title="Toggle Fullscreen"
            onClick={this.toggleFullscreen}
          >
            <FullscreenOutlined class="h-6 w-6" />
          </span>
        ) : null}
      </div>
    )
  }
})
