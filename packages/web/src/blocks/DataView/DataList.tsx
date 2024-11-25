import { UPagination, loadingBar } from '@wedex/components'
import { ArrLeftFilled, ArrRightFilled } from '@wedex/icons'
import { defineComponent, ref, onBeforeUnmount, watch } from 'vue'
import {
  default as TradingDataList,
  TradingDataItem,
  getSortControlValueBySortType
} from '@/components/TradingDataList'
import { usePair } from '@/hooks'
import { services } from '@/services'
import type { ApiDocuments } from '@/services/a2s.namespace'
import { useSocketStore, useGlobalConfigStore } from '@/stores'
import { updatePairListWithSocketData } from '@/utils/trading'

export default defineComponent({
  name: 'DataList',
  setup() {
    const globalConfigStore = useGlobalConfigStore()
    const Pair = usePair()
    const SocketStore = useSocketStore()

    const loopSwitchSortValue = (finnalSortBy: string) => {
      if (globalConfigStore.DataListParams) {
        const valueArray = ['down', 'up', null]
        const currentValue = valueArray.indexOf(
          getSortControlValueBySortType(
            globalConfigStore.DataListParams.sortBy === finnalSortBy
              ? globalConfigStore.DataListParams.sortType
              : undefined
          )
        )
        if (currentValue !== -1) {
          const nextIndex =
            currentValue + 1 >= valueArray.length
              ? currentValue + 1 - valueArray.length
              : currentValue + 1
          globalConfigStore.DataListParams.sortBy = nextIndex === 2 ? undefined : finnalSortBy
          globalConfigStore.DataListParams.sortType = [-1, 1, undefined][nextIndex]
        }
      }
    }

    const dataList = ref<TradingDataItem[]>([])
    const loading = ref(false)
    const totalCount = ref(0)

    let controller: any = null
    const fetchData = async function () {
      if (loading.value) {
        if (controller) {
          controller.abort()
        }
      }
      controller = new AbortController()
      loading.value = true
      // pair list params
      const finnalParams = {
        ...globalConfigStore.DataListParams,
        size: globalConfigStore.DataListParams?.size || globalConfigStore.defaultPageSize,
        ranks: [
          ...(globalConfigStore.DataListParams?.sortBy && globalConfigStore.DataListParams.sortType
            ? [
                {
                  rankBy: globalConfigStore.DataListParams.sortBy,
                  rankType: globalConfigStore.DataListParams.sortType
                }
              ]
            : []),
          {
            rankBy: globalConfigStore.DataListParams?.rankBy,
            rankType: globalConfigStore.DataListParams?.rankType
          }
        ],
        isRanking:
          globalConfigStore.DataListParams.channelType === 6 &&
          !globalConfigStore.DataListParams.chains?.length &&
          !globalConfigStore.DataListParams.dexs?.length
      }
      const { error, data } = await services['Pair@get-pair-list']({
        ...finnalParams,
        signal: controller.signal
      })

      controller = null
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

        totalCount.value = data.total
        // cache
        if (globalConfigStore.DataListParams.channelType !== 7) {
          globalConfigStore.DataListCache = dataList.value
        }
        // loading
        loading.value = false
      }
    }

    watch(
      () => dataList.value,
      (newList, prevList) => {
        // socket subscribe
        SocketStore.init().then(() => {
          const newPairs = newList.filter(
            newItem => (prevList || []).map(e => e.pairId).indexOf(newItem.pairId) === -1
          )
          if (newPairs.length) {
            SocketStore.subscribe(
              'trade-pair',
              newPairs.map(item => item.pairId),
              msg => {
                // console.log('list get trade-pair', msg.data.value)
                dataList.value = updatePairListWithSocketData(
                  dataList.value,
                  msg.data.value,
                  globalConfigStore.DataListParams?.timeInterval
                )
              }
            )
            SocketStore.subscribe(
              'pair-price',
              newPairs.map(item => item.pairId),
              msg => {
                // console.log('list get pair-price', msg.data.value)
                dataList.value = updatePairListWithSocketData(
                  dataList.value,
                  msg.data.value,
                  globalConfigStore.DataListParams?.timeInterval
                )
              }
            )
          }
          const oldPairs = (prevList || []).filter(
            oldItem => newList.map(e => e.pairId).indexOf(oldItem.pairId) === -1
          )
          if (oldPairs.length) {
            SocketStore.unsubscribe(
              'trade-pair',
              oldPairs.map(item => item.pairId)
            )
            SocketStore.unsubscribe(
              'pair-price',
              oldPairs.map(item => item.pairId)
            )
          }
        })
      }
    )

    // init && Pagination

    watch(
      () => globalConfigStore.DataListParams,
      () => {
        if (
          globalConfigStore.DataListParams &&
          globalConfigStore.DataListParams.channelType !== 7 &&
          globalConfigStore.DataListParams.channelType !== 9
        ) {
          if (
            !dataList.value.length &&
            globalConfigStore.DataListCache.length &&
            Pair.currentPairMarking.value
          ) {
            console.warn('read listdata from cache')
            if (globalConfigStore.currentExpand !== 'center') {
              Pair.currentPairMarking.value = undefined
            }

            dataList.value = [...globalConfigStore.DataListCache]
          } else {
            fetchData()
          }
        }
      },
      {
        deep: true,
        immediate: true
      }
    )

    onBeforeUnmount(() => {
      SocketStore.unsubscribe('trade-pair', [])
    })

    const handleRowClick = Pair.routeToDetail

    // loading bar
    watch(
      () => loading.value,
      value => {
        if (value) {
          loadingBar.start()
        } else {
          loadingBar.finish()
        }
      },
      {
        immediate: true
      }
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
      globalConfigStore,
      loading,
      totalCount,
      dataList,
      loopSwitchSortValue,
      handleRowClick,
      tableRef,
      handleTableArr
    }
  },
  render() {
    const arrClass =
      'bg-color-body cursor-pointer flex text-center top-0 h-[35px] <lg:hide w-4 items-center absolute z-9 text-color3 opacity-0 hover:bg-primary-bg hover:text-primary hover:opacity-100'

    return (
      <div class={`${this.globalConfigStore.isLargeScreen ? 'flex flex-col' : ''} relative`}>
        {/* arrs */}
        {
          <>
            <div class={`${arrClass} left-0`} onClick={() => this.handleTableArr('left')}>
              <ArrLeftFilled class="flex-1 h-2" />
            </div>
            <div class={`${arrClass} right-0`} onClick={() => this.handleTableArr('right')}>
              <ArrRightFilled class="flex-1 h-2" />
            </div>
          </>
        }
        <TradingDataList
          ref={ref => (this.tableRef = ref)}
          class="flex-1"
          loading={this.loading}
          isStretch={
            this.globalConfigStore.isLargeScreen
              ? this.globalConfigStore.currentExpand === 'left'
              : true
          }
          dataList={this.dataList}
          tableProps={
            this.globalConfigStore.isLargeScreen
              ? {}
              : {
                  flexHeight: false
                }
          }
          onSortSwitch={this.loopSwitchSortValue}
          onRowClick={row => {
            this.handleRowClick(row)
          }}
        />
        {this.globalConfigStore.DataListParams &&
          !this.globalConfigStore.DataListParams.disablePaginate &&
          this.totalCount >
            (this.globalConfigStore.DataListParams.size ||
              this.globalConfigStore.defaultPageSize) && (
            <UPagination
              v-model:page={this.globalConfigStore.DataListParams.page}
              pageSizes={[
                this.globalConfigStore.DataListParams.size || this.globalConfigStore.defaultPageSize
              ]}
              itemCount={this.totalCount}
              pageSlot={7}
              style={{ margin: '10px auto', justifyContent: 'center' }}
            />
          )}
      </div>
    )
  }
})
