import { useEventBus } from '@vueuse/core'
import { UPopover, message, useUpload } from '@wedex/components'
import { Share2Outlined, TwitterOutlined, CopyOutlined } from '@wedex/icons'
import { defineComponent, ref, PropType } from 'vue'
import { useShare } from '@/hooks'
import { useGlobalConfigStore } from '@/stores'
import { formatCurrencyWithUnit, formatBigNumber } from '@/utils/number'
import { getTimeDataFromSocketValue } from '@/utils/trading'

export default defineComponent({
  name: 'PairShare',
  props: {
    pairDetailData: {
      type: Object as PropType<any>,
      required: true
    },
    iconClass: {
      type: String,
      default: `h-6 w-6`
    }
  },
  setup(props) {
    const globalConfigStore = useGlobalConfigStore()
    const tipRef = ref()
    const { copyText, shareToTwitter } = useShare()
    const bus = useEventBus<string>('tradingView')
    const { onUpload } = useUpload()
    const closeSelfModal = () => {
      tipRef.value && tipRef.value.setShow?.(false)
    }

    const handleShare = async () => {
      bus.emit('requestPic')
    }

    bus.on((evt: string, payload: any) => {
      switch (evt) {
        case 'responsePic':
          if (payload) {
            onUpload(payload, () => null).then(url => {
              if (url) {
                shareToTwitter({
                  image: url,
                  route: `${window.location.href}?ts=${new Date().getTime()}`,
                  title: `Follow @WEconomyNetwork to track #${
                    props.pairDetailData.tokenW0Info.symbol
                  } from WEChart.io

💹Price: ${formatCurrencyWithUnit(props.pairDetailData.pairReportIM.priceW0USD)}
🔹1h change: ${formatBigNumber(
                    (getTimeDataFromSocketValue(props.pairDetailData.pairReportIM, '1h')
                      ?.priceChange || 0) * 100
                  )}%
🔹24h change: ${formatBigNumber(
                    (getTimeDataFromSocketValue(props.pairDetailData.pairReportIM, '24h')
                      ?.priceChange || 0) * 100
                  )}%
🔹24h High: ${formatCurrencyWithUnit(
                    getTimeDataFromSocketValue(props.pairDetailData.pairReportIM, '24h')?.priceHigh
                  )}
🔹24h Low: ${formatCurrencyWithUnit(
                    getTimeDataFromSocketValue(props.pairDetailData.pairReportIM, '24h')?.priceLow
                  )}

#WEChart #WEconomy #${props.pairDetailData.tokenW0Info.symbol} #${
                    props.pairDetailData.tokenW1Info.symbol
                  }
`,
                  description: `description`
                  // tags: `WEChart,WEconomy,${props.pairDetailData.tokenW0Info.symbol},${props.pairDetailData.tokenW1Info.symbol}`
                })
              }
            })
          }
          closeSelfModal()
          break
        default:
          break
      }
    })

    const handleCopy = () => {
      if (
        copyText({
          text: window.location.href
        })
      ) {
        message.success('Successfully copy.')
      }
      closeSelfModal()
    }

    return {
      globalConfigStore,
      tipRef,
      handleCopy,
      handleShare
    }
  },
  render() {
    return (
      <UPopover
        ref={ref => (this.tipRef = ref)}
        trigger="click"
        placement="bottom"
        raw={true}
        arrowStyle={{ background: '--u-bg-2' }}
        contentStyle={{
          transform: this.globalConfigStore.isLargeScreen ? 'translateX(-32px)' : '',
          boxShadow: '0 3px 6px -4px #0000001f, 0 6px 16px 0 #00000014, 0 9px 28px 8px #0000000d'
        }}
        v-slots={{
          trigger: () => {
            return (
              <div
                class={`leading-0 cursor-pointer ignoreClick transition ${this.$attrs.class || ''}`}
              >
                <Share2Outlined class={`pointer-events-none ${this.iconClass}`} />
              </div>
            )
          },
          default: () => (
            <div class="border border-color-border rounded bg-bg2 text-xs p-2 text-color1 w-34 <lg:text-base <lg:w-40">
              <ul>
                <li
                  class={`h-8 flex items-center cursor-pointer hover:text-primary `}
                  onClick={this.handleShare}
                >
                  <TwitterOutlined class="h-4 mr-1 w-4 <lg:mr-2" />
                  <div class="flex-1 truncate">Share to Twitter</div>
                </li>
                <li
                  class={`h-8 flex items-center cursor-pointer hover:text-primary `}
                  onClick={this.handleCopy}
                >
                  <CopyOutlined class="h-4 mr-1 w-4 <lg:mr-2" />
                  <div class="flex-1 truncate">Copy the link</div>
                </li>
              </ul>
            </div>
          )
        }}
      />
    )
  }
})
