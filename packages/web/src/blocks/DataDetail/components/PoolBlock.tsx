import { useTimeAgo } from '@vueuse/core'
import { UAddress } from '@wedex/components'
import { ShareOutlined } from '@wedex/icons'
import { defineComponent, computed } from 'vue'
import { dexSwapLink } from '@/constants'
import { usePair, useNetwork } from '@/hooks'
import { useGlobalConfigStore } from '@/stores'
import { formatBigNumber, formatUnits } from '@/utils/number'

export default defineComponent({
  name: 'PoolBlock',
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const Pair = usePair()
    const NetworkHook = useNetwork()

    const dataList = computed<any[]>(() => {
      const socketValue = Pair.detail?.value?.pairReportIM
      const pooledToken0 = socketValue
        ? formatUnits(
            Pair.isReverse.value ? socketValue.reserve1 : socketValue.reserve0,
            Pair.detail.value.tokenW0Info.decimals
          )
        : 0
      const pooledToken1 = socketValue
        ? formatUnits(
            Pair.isReverse.value ? socketValue.reserve0 : socketValue.reserve1,
            Pair.detail.value.tokenW1Info.decimals
          )
        : 0

      const token0ValueUSD = Number(pooledToken0) * (socketValue?.priceW0USD || 0)
      const token1ValueUSD = Number(pooledToken1) * (socketValue?.priceW1USD || 0)

      return Pair.detail.value && globalConfigStore.DataListParams?.timeInterval && socketValue
        ? [
            {
              label: 'Network',
              content: Pair.detail.value?.network?.name || '--'
            },
            {
              label: 'Pool source',
              content: (
                <>
                  Trade on
                  <span
                    class="cursor-pointer px-1 text-[#6797FF] underline"
                    onClick={() => {
                      if (Pair.detail?.value) {
                        window.open(
                          dexSwapLink(Pair.detail.value.dex, {
                            inputAddress: Pair.detail.value.tokenW0,
                            outputAddress: Pair.detail.value.tokenW1,
                            chainId: Pair.detail.value.chainId,
                            inputSymbol: Pair.detail.value.tokenW0Info.symbol,
                            outputSymbol: Pair.detail.value.tokenW1Info.symbol
                          })
                        )
                      }
                    }}
                  >
                    {Pair.detail?.value?.dex?.name}
                  </span>
                  <ShareOutlined
                    class={
                      'text-color3 ' + (globalConfigStore.isLargeScreen ? 'h-4 w-4' : 'h-5 w-5')
                    }
                  />
                </>
              )
            },
            {
              label: <span>{Pair.detail?.value?.tokenW0Info.symbol} in Pool</span>,
              content: <>${formatBigNumber(token0ValueUSD)}</>
            },
            {
              label: <span>{Pair.detail?.value?.tokenW1Info.symbol} in Pool</span>,
              content: <>${formatBigNumber(token1ValueUSD)}</>
            },
            {
              label: 'Pair contract',
              content: (
                <UAddress
                  address={Pair.detail.value.pairAddress}
                  class="w-full text-color4"
                  blockchainExplorerUrl={
                    NetworkHook.getNetByChainId(Pair.detail.value.chainId).value?.explorer?.replace(
                      /\/$/,
                      ''
                    ) + '/address/'
                  }
                />
              )
            },
            {
              label: Pair.detail?.value?.tokenW0Info.symbol,
              content: (
                <UAddress
                  address={Pair.detail.value.tokenW0Info?.contractAddress}
                  class="w-full text-color4"
                  blockchainExplorerUrl={
                    NetworkHook.getNetByChainId(
                      Pair.detail.value.tokenW0Info?.chainId
                    ).value?.explorer?.replace(/\/$/, '') + '/token/'
                  }
                />
              )
            },
            {
              label: Pair.detail?.value?.tokenW1Info.symbol,
              content: (
                <UAddress
                  address={Pair.detail.value.tokenW1Info?.contractAddress}
                  class="w-full text-color4"
                  blockchainExplorerUrl={
                    NetworkHook.getNetByChainId(
                      Pair.detail.value.tokenW1Info?.chainId
                    ).value?.explorer?.replace(/\/$/, '') + '/token/'
                  }
                />
              )
            },
            {
              label: 'Created',
              content: (
                <span class="capitalize">
                  {useTimeAgo(Pair.detail.value.createdAt * 1000).value}
                </span>
              )
            }
          ]
        : []
    })

    return {
      Pair,
      dataList
    }
  },
  render() {
    return (
      <div class="bg-color-body rounded mx-2 text-xs py-2 px-3 leading-6 <lg:text-base <lg:leading-8">
        <div class="font-bold text-sm text-color1 <lg:text-base">Pool info</div>
        {this.dataList.map(item => (
          <div class="flex items-center">
            <div class={`flex-1 mr-1 text-color3 ${item.labelClass}`}>{item.label}</div>
            <div class=" text-color4 truncate">{item.content}</div>
          </div>
        ))}
      </div>
    )
  }
})
