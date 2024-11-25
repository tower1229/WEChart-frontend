import { ArrowLeftOutlined } from '@wedex/icons'
import { defineComponent, computed } from 'vue'
import { useRouter } from 'vue-router'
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
  setup() {
    const router = useRouter()
    const globalConfigStore = useGlobalConfigStore()
    const Pair = usePair()

    const headerCellData = computed(() => {
      const socketValue = Pair.detail?.value?.pairReportIM

      return globalConfigStore.DataListParams && socketValue
        ? [
            {
              label: 'Price USD',
              value: (
                <DynamicNumber
                  class="font-bold !text-left  !text-color2"
                  value={formatCurrencyWithClearZero(socketValue.priceW0USD || 0, 6)}
                  prefix="$"
                  relativeSymbol={true}
                />
              ),
              class: '!text-left'
            },
            {
              label: `Price ${Pair.detail?.value?.tokenW1Info.symbol}`,
              value: (
                <DynamicNumber
                  class="!text-color2"
                  value={formatCurrencyWithClearZero(
                    formatUnits(socketValue.priceW0 || 0, Pair.detail.value.tokenW1Info.decimals),
                    6
                  )}
                  relativeSymbol={true}
                />
              )
            },
            {
              label: '24h High',
              value: (
                <span class="text-color2">
                  {formatCurrencyWithUnitAndClearZero(
                    getTimeDataFromSocketValue(socketValue, '24h')?.priceHigh,
                    6
                  )}
                </span>
              )
            },
            {
              label: '24h Low',
              value: (
                <span class="text-color2">
                  {formatCurrencyWithUnitAndClearZero(
                    getTimeDataFromSocketValue(socketValue, '24h')?.priceLow,
                    6
                  )}
                </span>
              )
            },
            {
              label: '5m',
              value: (
                <DynamicNumber
                  value={formatBigNumber(
                    (getTimeDataFromSocketValue(socketValue, '5m')?.priceChange || 0) * 100
                  )}
                  suffix="%"
                  symbol={getTimeDataFromSocketValue(socketValue, '5m')?.priceChange || 0}
                  class="!text-left"
                />
              ),
              class: '!text-left'
            },
            {
              label: '1h',
              value: (
                <DynamicNumber
                  value={formatBigNumber(
                    (getTimeDataFromSocketValue(socketValue, '1h')?.priceChange || 0) * 100
                  )}
                  suffix="%"
                  symbol={getTimeDataFromSocketValue(socketValue, '1h')?.priceChange || 0}
                />
              )
            },
            {
              label: '6h',
              value: (
                <DynamicNumber
                  value={formatBigNumber(
                    (getTimeDataFromSocketValue(socketValue, '6h')?.priceChange || 0) * 100
                  )}
                  suffix="%"
                  symbol={getTimeDataFromSocketValue(socketValue, '6h')?.priceChange || 0}
                />
              )
            },
            {
              label: '24h',
              value: (
                <DynamicNumber
                  value={formatBigNumber(
                    (getTimeDataFromSocketValue(socketValue, '24h')?.priceChange || 0) * 100
                  )}
                  suffix="%"
                  symbol={getTimeDataFromSocketValue(socketValue, '24h')?.priceChange || 0}
                />
              )
            }
          ]
        : []
    })

    const closeDetail = () => {
      if (history.state?.back) {
        router.go(-1)
      } else {
        router.replace('/m')
      }
    }

    return {
      Pair,
      headerCellData,
      closeDetail
    }
  },
  render() {
    return (
      <div class="bg-color-body border-color-border flex border-b-1 h-16 px-2.5 top-0 z-10 items-center sticky">
        <ArrowLeftOutlined class="h-4 text-color3 w-4" onClick={this.closeDetail} />
        {this.Pair.detail.value ? (
          <Overlap
            noOverlap
            class="rounded-full h-8 ml-3 w-8 overflow-hidden"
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
        {this.Pair?.detail?.value ? (
          <div class="flex-1 mr-2 pl-2">
            <div class="font-700 h-6 text-lg text-color1 leading-6 whitespace-nowrap">
              {this.Pair?.detail?.value?.tokenW0Info.symbol}
              <span class="text-color2"> /{this.Pair?.detail?.value?.tokenW1Info.symbol}</span>
            </div>
            <div class="h-5 text-sm text-color3 leading-5 whitespace-nowrap">
              {this.Pair.detail?.value?.network?.name} / {this.Pair.detail?.value?.dex?.name}
            </div>
          </div>
        ) : (
          <DetailHeaderSkeleton />
        )}

        <AddToWatchList
          pairId={this.Pair.currentPairId?.value}
          iconClass="h-8 w-8 text-primary mx-1"
        />
      </div>
    )
  }
})
