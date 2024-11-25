import { useThrottleFn, useElementSize } from '@vueuse/core'
import { ArrLeftFilled, ArrRightFilled } from '@wedex/icons'
import { defineComponent, ref, watch } from 'vue'
import { useSearch } from '../hooks/useSearch'
import { default as TradingDataList, TradingDataItem } from '@/components/TradingDataList'
import { usePair } from '@/hooks'
import { services } from '@/services'
import type { ApiDocuments } from '@/services/a2s.namespace'
import { useGlobalConfigStore } from '@/stores'
import { updatePairListWithSocketData } from '@/utils/trading'

const arrClass =
  'bg-color-body cursor-pointer flex text-center top-0 h-[35px] <lg:hide w-4 items-center absolute z-9 text-color3 opacity-0 hover:bg-primary-bg hover:text-primary hover:opacity-100'

export default defineComponent({
  name: 'SearchList',
  props: {
    keywords: {
      type: String
    },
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

    const loading = ref(false)
    const dataList = ref<TradingDataItem[]>([])
    const fetchData = async function () {
      loading.value = true
      // pair list params
      const finnalParams = {
        page: 1,
        size: 20,
        keyword: props.keywords
      }
      const { error, data } = await services['Pair@get-pair-list'](finnalParams)
      loading.value = false

      if (!error) {
        dataList.value = Array.isArray(data.list)
          ? updatePairListWithSocketData(
              data.list.map((item: ApiDocuments.proto_PairBasicResponse, index: number) => {
                const dexSort: any[] = [item.token0, item.token1]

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
                  pairReportIM: { pairId: item.id, ...item.pairReportIM },
                  price: item.pairReportIM?.priceW0USD,
                  dex: item.dex,
                  network: item.network,
                  pairId: item.id || '',
                  index,
                  tokenW0Logo: item.tokenW0Logo,
                  isReverse: pairs[0].contractAddress !== dexSort[0].contractAddress,
                  tokenPair: pairs,
                  Liquidity: item.pairReportIM?.liquidity,
                  FDV: item.pairReportIM?.fdv,
                  MKTCap: item.pairReportIM?.mktCap,
                  createdAt: item.createdAt ? item.createdAt * 1000 : 0
                }
              }),
              undefined,
              globalConfigStore.DataListParams?.timeInterval,
              true
            )
          : []
      }
    }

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

    const throttledFn = useThrottleFn(fetchData, 1000, true, false)

    watch(() => props.keywords, throttledFn, {
      immediate: true
    })

    const tableProps = globalConfigStore.isLargeScreen
      ? {}
      : {
          flexHeight: false
        }
    const tableStyle = globalConfigStore.isLargeScreen ? { height: '100%' } : null
    const domRef = ref()

    const { width } = useElementSize(domRef)

    return {
      loading,
      dataList,
      searchHook,
      handleRowClick,
      globalConfigStore,
      tableRef,
      handleTableArr,
      tableProps,
      tableStyle,
      domRef,
      width
    }
  },
  render() {
    const tableStretch = this.globalConfigStore.isLargeScreen
      ? this.globalConfigStore.currentExpand === 'right'
      : true

    return (
      <>
        <div class="h-full relative" ref={ref => (this.domRef = ref)}>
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
            loading={this.loading}
            mode="hotsearch"
            style={this.tableStyle}
            isStretch={tableStretch}
            tableProps={this.tableProps}
            dataList={this.dataList}
            onRowClick={row => {
              this.handleRowClick(row)
            }}
          />
        </div>
      </>
    )
  }
})
