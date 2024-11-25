import { defineComponent, ref, computed } from 'vue'
import { usePair } from '@/hooks'
import { useGlobalConfigStore } from '@/stores'
import { formatCurrency, formatBigNumber } from '@/utils/number'
import { getTimeDataFromSocketValue } from '@/utils/trading'

export default defineComponent({
  name: 'TradeBlock',
  setup(props, ctx) {
    const Pair = usePair()
    const globalConfigStore = useGlobalConfigStore()
    const tradeTimeTypes = ref(['5m', '1h', '4h', '24h'])
    const tradeTimeCurrent = ref('24h')

    const handleClick = (time: string) => {
      tradeTimeCurrent.value = time
    }

    const socketValue = computed(() => Pair.detail?.value?.pairReportIM)

    const dataList = computed<any[]>(() => {
      return [
        {
          Stats: 'Txns',
          Total: formatCurrency(
            getTimeDataFromSocketValue(socketValue.value, tradeTimeCurrent.value)?.txns?.total
          ),
          Buys: formatCurrency(
            getTimeDataFromSocketValue(socketValue.value, tradeTimeCurrent.value)?.txns?.buys
          ),
          Sells: formatCurrency(
            getTimeDataFromSocketValue(socketValue.value, tradeTimeCurrent.value)?.txns?.sells
          ),
          BuysLabel: 'Buys',
          SellsLabel: 'Sells'
        },
        {
          Stats: 'Makers',
          Total: formatCurrency(
            getTimeDataFromSocketValue(socketValue.value, tradeTimeCurrent.value)?.makers?.total
          ),
          Buys: formatCurrency(
            getTimeDataFromSocketValue(socketValue.value, tradeTimeCurrent.value)?.makers?.buys
          ),
          Sells: formatCurrency(
            getTimeDataFromSocketValue(socketValue.value, tradeTimeCurrent.value)?.makers?.sells
          ),
          BuysLabel: 'Buyers',
          SellsLabel: 'Sellers'
        },
        {
          Stats: 'Volume',
          Total: `$${formatBigNumber(
            getTimeDataFromSocketValue(socketValue.value, tradeTimeCurrent.value)?.volume?.total ||
              0
          )}`,
          Buys: `$${formatBigNumber(
            getTimeDataFromSocketValue(socketValue.value, tradeTimeCurrent.value)?.volume?.buys || 0
          )}`,
          Sells: `$${formatBigNumber(
            getTimeDataFromSocketValue(socketValue.value, tradeTimeCurrent.value)?.volume?.sells ||
              0
          )}`,
          BuysLabel: 'Buy vol',
          SellsLabel: 'Sell vol'
        }
      ]
    })

    return {
      dataList,
      tradeTimeTypes,
      tradeTimeCurrent,
      handleClick,
      socketValue,
      globalConfigStore
    }
  },
  render() {
    const activeBgClass = this.globalConfigStore.theme === 'dark' ? 'bg-bg3' : 'bg-primary-bg'

    return (
      <div class="bg-color-body rounded mx-2 p-2">
        <ul class="flex text-xs text-center items-center select-none <lg:text-base">
          {this.tradeTimeTypes.map(time => (
            <li
              class={`cursor-pointer flex-1 text-color3 text-center rounded-sm p-2 hover:bg-bg3 uppercase first:text-left last:text-right ${
                this.tradeTimeCurrent === time ? '!text-primary ' + activeBgClass : ''
              }`}
              onClick={() => this.handleClick(time)}
            >
              {time}
              <div
                class={
                  (getTimeDataFromSocketValue(this.socketValue, time)?.priceChange || 0) > 0
                    ? 'text-color-up'
                    : (getTimeDataFromSocketValue(this.socketValue, time)?.priceChange || 0) < 0
                    ? 'text-color-down'
                    : 'text-color1'
                }
              >
                {formatBigNumber(
                  (getTimeDataFromSocketValue(this.socketValue, time)?.priceChange || 0) * 100
                )}
                %
              </div>
            </li>
          ))}
        </ul>

        <ul class="text-xs text-center text-color3 leading-5 <lg:text-base <lg:leading-6">
          {this.dataList.map(row => (
            <li class="border-color-border flex border-b-1 p-2 items-center last:border-0">
              <div class="text-left w-24">
                <span class="font-700">{row.Stats}</span>
                <div class="text-color4">{row.Total}</div>
              </div>
              <div class="flex-1">
                {row.BuysLabel}
                <div class="text-color-up">{row.Buys}</div>
              </div>
              <div class="flex-1 text-right">
                {row.SellsLabel}
                <div class="text-color-down">{row.Sells}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    )
  }
})
