import { defineComponent, computed, watch } from 'vue'
import DynamicNumber from '@/components/DynamicNumber'
import { default as Overlap, nodeItem } from '@/components/Overlap'
import { usePair } from '@/hooks'
import { useGlobalConfigStore } from '@/stores'
import { formatCurrencyWithClearZero, formatBigNumber } from '@/utils/number'
import { getTimeDataFromSocketValue } from '@/utils/trading'

export default defineComponent({
  name: 'ChartHeader',
  props: {
    pairId: {
      type: String,
      required: true
    }
  },
  emits: ['init'],
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const Pair = usePair({ pairId: props.pairId })

    const socketValue = computed(() => Pair.theDetail.value?.pairReportIM)

    const headerCellData = computed(() => {
      return globalConfigStore.DataListParams && socketValue.value
        ? [
            {
              label: '1h: ',
              value: (
                <DynamicNumber
                  class="ml-1 !text-left"
                  value={formatBigNumber(
                    (getTimeDataFromSocketValue(socketValue.value, '1h')?.priceChange || 0) * 100
                  )}
                  suffix="%"
                  symbol={getTimeDataFromSocketValue(socketValue.value, '1h')?.priceChange || 0}
                />
              ),
              class: 'min-w-22'
            },
            {
              label: '24h: ',
              value: (
                <DynamicNumber
                  class="ml-1 !text-left"
                  value={formatBigNumber(
                    (getTimeDataFromSocketValue(socketValue.value, '24h')?.priceChange || 0) * 100
                  )}
                  suffix="%"
                  symbol={getTimeDataFromSocketValue(socketValue.value, '24h')?.priceChange || 0}
                />
              ),
              class: 'min-w-22'
            }
          ]
        : []
    })

    watch(
      () => socketValue.value,
      () => {
        if (socketValue.value?.priceW0USD) {
          ctx.emit('init', socketValue.value.priceW0USD)
        }
      },
      {
        immediate: true
      }
    )

    return {
      Pair,
      socketValue,
      headerCellData
    }
  },
  render() {
    const theDetail = this.Pair.theDetail?.value

    return (
      <div class="border-color-border flex border-b-1 h-16 px-2.5 items-center">
        <div class="flex-1 mr-2">
          <div class="flex font-700 h-6 text-sm text-color2 leading-6 items-center">
            {theDetail ? (
              <Overlap
                class="mr-2"
                nodes={[
                  theDetail.tokenW0Logo ? { logo: theDetail.tokenW0Logo } : theDetail.network,
                  theDetail.dex
                ].map(e => {
                  return {
                    ...(e || {}),
                    icon: e?.logo
                  } as nodeItem
                })}
              />
            ) : null}
            {theDetail?.tokenW0Info.symbol}
            <span class="ml-1 text-color3"> /{theDetail?.tokenW1Info.symbol}</span>
          </div>
          <div class="h-5 text-xs text-color3 leading-5 whitespace-nowrap">
            {theDetail?.tokenW0Info.name}
          </div>
        </div>

        <div class="text-xs">
          <div class="font-700 h-6 text-sm text-color2 leading-6 whitespace-nowrap">
            {this.socketValue ? (
              <DynamicNumber
                class="font-bold"
                value={formatCurrencyWithClearZero(this.socketValue.priceW0USD || 0)}
                prefix="$"
                relativeSymbol={true}
              />
            ) : null}
          </div>
          <div class="flex items-center">
            {this.headerCellData.map((item: any) => (
              <div class={`ml-4 flex items-center`}>
                <div class="h-6 text-color3 leading-7 whitespace-nowrap">{item.label}</div>
                <div class="h-6 leading-7 whitespace-nowrap">{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }
})
