import { defineComponent, computed } from 'vue'
import DynamicNumber from '@/components/DynamicNumber'
import { usePair } from '@/hooks'
import { useGlobalConfigStore } from '@/stores'
import {
  formatBigNumber,
  formatCurrencyWithClearZero,
  formatUnits,
  formatCurrencyWithUnitAndClearZero
} from '@/utils/number'
import { getTimeDataFromSocketValue } from '@/utils/trading'

export default defineComponent({
  name: 'PoolBar',
  setup(props, ctx) {
    const Pair = usePair()
    const socketValue = computed(() => Pair.detail?.value?.pairReportIM)
    const globalConfigStore = useGlobalConfigStore()

    const dataList = computed<any[]>(() => {
      return socketValue.value
        ? [
            {
              label: `Price USD`,
              content: (
                <DynamicNumber
                  class="!text-center !text-color4"
                  value={formatCurrencyWithClearZero(socketValue.value?.priceW0USD || 0)}
                  prefix="$"
                  relativeSymbol={true}
                />
              )
            },
            {
              label: `Liquidity`,
              content: <span>${formatBigNumber(socketValue.value.liquidity)}</span>
            },
            {
              label: `MKT CAP`,
              content: <span>${formatBigNumber(socketValue.value.mktCap)}</span>
            },
            {
              label: `Price ${Pair.detail.value.tokenW1Info.symbol}`,
              content: formatCurrencyWithClearZero(
                formatUnits(socketValue.value.priceW0 || 0, Pair.detail.value.tokenW1Info.decimals)
              )
            },
            {
              label: `24h High`,
              content: formatCurrencyWithUnitAndClearZero(
                getTimeDataFromSocketValue(socketValue.value, '24h')?.priceHigh,
                4
              )
            },
            {
              label: `24 Low`,
              content: formatCurrencyWithUnitAndClearZero(
                getTimeDataFromSocketValue(socketValue.value, '24h')?.priceLow,
                4
              )
            }
          ]
        : []
    })

    return {
      dataList,
      globalConfigStore
    }
  },
  render() {
    return (
      <div class="text-xs grid p-2 text-color3 leading-6 gap-1 grid-cols-3 <lg:text-base <lg:leading-7 <lg:gap-2">
        {this.dataList.map(item => (
          <div
            class={
              'rounded text-center p-1 ' +
              (this.globalConfigStore.theme === 'dark' ? 'bg-bg3' : 'bg-color-body')
            }
          >
            <div class={`mr-1 ${item.labelClass}`}>{item.label}</div>
            <div
              class={
                (this.globalConfigStore.theme === 'dark'
                  ? 'flex-1 !text-color4 truncate '
                  : 'flex-1 !text-color1 font-bold truncate ') + item.labelClass
              }
            >
              {item.content}
            </div>
          </div>
        ))}
      </div>
    )
  }
})
