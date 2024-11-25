import { defineComponent, computed } from 'vue'
import DetailHeaderSkeleton from './DetailHeaderSkeleton'
import AddToWatchList from '@/components/AddToWatchList'
import DynamicNumber from '@/components/DynamicNumber'
import { default as Overlap, nodeItem } from '@/components/Overlap'
import { usePair } from '@/hooks'
import { useGlobalConfigStore } from '@/stores'
import {
  formatCurrencyWithClearZero,
  formatCurrencyWithUnitAndClearZero,
  formatBigNumber,
  formatUnits
} from '@/utils/number'
import { getTimeDataFromSocketValue } from '@/utils/trading'

export default defineComponent({
  name: 'DetailHeader',
  props: {
    embed: {
      type: Boolean
    }
  },
  setup() {
    const globalConfigStore = useGlobalConfigStore()
    const Pair = usePair()
    const socketValue = computed(() => Pair.detail?.value?.pairReportIM)

    const headerCellData = computed(() => {
      return globalConfigStore.DataListParams && socketValue.value
        ? [
            {
              label: '5m Change',
              value: (
                <DynamicNumber
                  class="text-color4 !text-left"
                  value={formatBigNumber(
                    (getTimeDataFromSocketValue(socketValue.value, '5m')?.priceChange || 0) * 100
                  )}
                  suffix="%"
                  symbol={getTimeDataFromSocketValue(socketValue.value, '5m')?.priceChange || 0}
                />
              ),
              class: 'min-w-22'
            },
            {
              label: '1h Change',
              value: (
                <DynamicNumber
                  class="text-color4 !text-left"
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
              label: '4h Change',
              value: (
                <DynamicNumber
                  class="text-color4 !text-left"
                  value={formatBigNumber(
                    (getTimeDataFromSocketValue(socketValue.value, '4h')?.priceChange || 0) * 100
                  )}
                  suffix="%"
                  symbol={getTimeDataFromSocketValue(socketValue.value, '4h')?.priceChange || 0}
                />
              ),
              class: 'min-w-22'
            },
            {
              label: '24h Change',
              value: (
                <DynamicNumber
                  class="text-color4 !text-left"
                  value={formatBigNumber(
                    (getTimeDataFromSocketValue(socketValue.value, '24h')?.priceChange || 0) * 100
                  )}
                  suffix="%"
                  symbol={getTimeDataFromSocketValue(socketValue.value, '24h')?.priceChange || 0}
                />
              ),
              class: 'min-w-23'
            },
            {
              label: '24h High',
              value: (
                <span class="text-color4">
                  {formatCurrencyWithUnitAndClearZero(
                    getTimeDataFromSocketValue(socketValue.value, '24h')?.priceHigh,
                    4
                  )}
                </span>
              ),
              class: 'min-w-19'
            },
            {
              label: '24h Low',
              value: (
                <span class="text-color4">
                  {formatCurrencyWithUnitAndClearZero(
                    getTimeDataFromSocketValue(socketValue.value, '24h')?.priceLow,
                    4
                  )}
                </span>
              ),
              class: 'min-w-19'
            }
          ]
        : []
    })

    return {
      Pair,
      headerCellData,
      socketValue
    }
  },
  render() {
    return this.Pair?.detail?.value ? (
      <div class={'flex h-16 px-2.5 items-center border-b-1 border-color-border'}>
        {this.Pair.detail.value ? (
          <Overlap
            noOverlap
            class="rounded-full h-8 w-8 overflow-hidden"
            nodes={[
              this.Pair.detail.value.tokenW0Logo
                ? { logo: this.Pair.detail.value.tokenW0Logo }
                : this.Pair.detail.value.network
            ].map(e => {
              return {
                ...(e || {}),
                icon: e?.logo
              } as nodeItem
            })}
          />
        ) : null}
        <div class="mr-2 min-w-40 pl-2">
          <div class="font-700 h-6 text-base text-color1 leading-6 whitespace-nowrap">
            {this.Pair?.detail?.value?.tokenW0Info.symbol}
            <span class="text-color2"> /{this.Pair?.detail?.value?.tokenW1Info.symbol}</span>
          </div>
          <div class="h-5 text-xs text-color3 leading-5 whitespace-nowrap">
            {this.Pair?.detail?.value?.tokenW0Info.name}
          </div>
        </div>

        {!this.embed ? (
          <>
            <div class="mr-2 pl-2">
              <div class="font-700 h-6 text-base text-color2 leading-6 whitespace-nowrap">
                {this.socketValue ? (
                  <DynamicNumber
                    class="font-bold text-color1 !text-left"
                    value={this.socketValue.priceW0USD || 0}
                    formater={formatCurrencyWithClearZero}
                    prefix="$"
                    relativeSymbol={true}
                  />
                ) : null}
              </div>
              <div class="h-5 text-xs leading-5 whitespace-nowrap">
                {this.socketValue ? (
                  <DynamicNumber
                    class="text-color4 !text-left"
                    value={formatUnits(
                      this.socketValue.priceW0 || 0,
                      this.Pair.detail.value.tokenW1Info.decimals
                    )}
                    formater={formatCurrencyWithClearZero}
                    suffix={' ' + this.Pair.detail?.value?.tokenW1Info.symbol}
                    symbol={0}
                  />
                ) : null}
              </div>
            </div>

            <div class="flex h-full flex-1 mx-2 text-xs overflow-x-scroll items-center hover-scroll">
              {this.headerCellData.map((item: any) => (
                <div class={`px-2 ${item.class ? item.class : ''}`}>
                  <div class="h-6 text-color3 leading-7 whitespace-nowrap">{item.label}</div>
                  <div class="h-6 text-color1 leading-7 whitespace-nowrap">{item.value}</div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div class="flex-1"></div>
        )}
        {this.Pair.currentPairId?.value && (
          <AddToWatchList
            pairId={this.Pair.currentPairId?.value}
            iconClass="h-6 w-6 text-primary"
          />
        )}
      </div>
    ) : (
      <DetailHeaderSkeleton />
    )
  }
})
