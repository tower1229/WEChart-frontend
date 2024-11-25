import { ArrLeftFilled, ArrRightFilled } from '@wedex/icons'
import { defineComponent, computed, ref } from 'vue'
import { useSearch } from '../hooks/useSearch'
import { default as TradingDataList } from '@/components/TradingDataList'
import { usePair } from '@/hooks'
import type { ApiDocuments } from '@/services/a2s.namespace'
import { useGlobalConfigStore } from '@/stores'
import { updatePairListWithSocketData } from '@/utils/trading'

export default defineComponent({
  name: 'HotSearch',
  props: {
    onChange: {
      type: Function
    }
  },
  setup(props) {
    const Pair = usePair()
    const globalConfigStore = useGlobalConfigStore()
    const searchHook = useSearch()

    const handleRowClick = (row: any) => {
      if (typeof props.onChange === 'function') {
        props.onChange(row)
      } else {
        Pair.routeToDetail(row, true)
      }
    }

    const tradingList = computed(() =>
      Array.isArray(searchHook.hotPair.value)
        ? updatePairListWithSocketData(
            searchHook.hotPair.value.map(
              (item: ApiDocuments.proto_PairBasicResponse, index: number) => {
                const dexSort: any[] = [item.token0, item.token1].filter(e => !!e)
                const pairs = [item.tokenW0 || '', item.tokenW1 || ''].map(
                  (contractAddress: string) => {
                    const targetIndex = dexSort.findIndex(
                      item => item.contractAddress === contractAddress
                    )
                    return targetIndex !== -1 ? dexSort[targetIndex] : {}
                  }
                )
                return {
                  pairAddress: item.pairAddress,
                  pairReportIM: item.pairReportIM,
                  price: item.pairReportIM?.priceW0USD,
                  dex: item.dex,
                  network: item.network,
                  pairId: item.id || '',
                  index,
                  isReverse: pairs[0].contractAddress !== dexSort[0].contractAddress,
                  tokenPair: pairs,
                  Liquidity: item.pairReportIM?.liquidity,
                  FDV: item.pairReportIM?.fdv,
                  MKTCap: item.pairReportIM?.mktCap,
                  createdAt: item.createdAt ? item.createdAt * 1000 : 0
                }
              }
            ),
            undefined,
            '24h',
            true
          )
        : []
    )

    const tableRef = ref()
    const handleTableArr = (direct: 'left' | 'right') => {
      switch (direct) {
        case 'left':
          tableRef.value.scrollLeft(-300)
          break
        case 'right':
          tableRef.value.scrollLeft(300)
          break
      }
    }

    return {
      tradingList,
      searchHook,
      handleRowClick,
      globalConfigStore,
      tableRef,
      handleTableArr
    }
  },
  render() {
    const arrClass =
      'bg-color-body cursor-pointer flex text-center top-0 h-[35px] <lg:hide w-4 items-center absolute z-9 text-color3 opacity-0 hover:bg-primary-bg hover:text-primary hover:opacity-100'

    return (
      <>
        <div class="border-color-border border-b-1 h-10 text-xs px-4 leading-10 select-none">
          Top Searches
        </div>

        <div class="relative">
          {/* arr */}
          <>
            <div class={`${arrClass} left-0`} onClick={() => this.handleTableArr('left')}>
              <ArrLeftFilled class="flex-1 h-2" />
            </div>
            <div class={`${arrClass} right-0`} onClick={() => this.handleTableArr('right')}>
              <ArrRightFilled class="flex-1 h-2" />
            </div>
          </>
          <TradingDataList
            ref={ref => (this.tableRef = ref)}
            loading={this.searchHook.loading.value}
            mode="hotsearch"
            tableProps={{
              flexHeight: false
            }}
            isStretch={
              this.globalConfigStore.isLargeScreen
                ? this.globalConfigStore.currentExpand === 'right'
                : true
            }
            dataList={this.tradingList}
            onRowClick={row => {
              this.handleRowClick(row)
            }}
          />
        </div>
      </>
    )
  }
})
