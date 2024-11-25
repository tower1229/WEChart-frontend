import { useDateFormat } from '@vueuse/core'
import { UTable } from '@wedex/components'
import { FilterOutlined } from '@wedex/icons'
import { defineComponent, ref, h, Component, computed, watch, onBeforeUnmount } from 'vue'
import DateRangeFilterPopover from './DateRangeFilterPopover'
import NumberRangeFilterPopover from './NumberRangeFilterPopover'
import TransactionsBlockSkeleton from './TransactionsBlockSkeleton'
import TrendTypeFilterPopover from './TrendTypeFilterPopover'
import { usePair, useNetwork } from '@/hooks'
import { services } from '@/services'
import type { ApiDocuments } from '@/services/a2s.namespace'
import { useSocketStore, useGlobalConfigStore } from '@/stores'
import {
  formatCurrencyWithClearZero,
  formatCurrencyWithUnitAndClearZero,
  formatUnits
} from '@/utils/number'

type TransactionsDataType = {
  date: number
  type: string
  usd: number
  price: number
  token0: number
  token1: number
  maker: string
  txn: string
}

const FilterComponentMap: {
  [key: string]: Component
} = {
  date: DateRangeFilterPopover,
  type: TrendTypeFilterPopover,
  usd: NumberRangeFilterPopover,
  price: NumberRangeFilterPopover,
  token0: NumberRangeFilterPopover,
  token1: NumberRangeFilterPopover
}

export default defineComponent({
  name: 'TransactionsBlock',
  props: {
    pairId: {
      type: String
    }
  },
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const Pair = usePair()
    const SocketStore = useSocketStore()
    const NetworkHook = useNetwork()

    const filterData = ref({
      date: {
        from: 0,
        to: 0
      },
      type: '',
      usd: {
        from: 0,
        to: 0
      },
      price: {
        from: 0,
        to: 0
      },
      token0: {
        from: 0,
        to: 0
      },
      token1: {
        from: 0,
        to: 0
      }
    })

    const customRenderSortTitle = (
      sortTitle: string,
      filterName: string,
      filterProps?: { [key: string]: any } | null,
      align?: 'left' | 'center' | 'right'
    ) => {
      const flexAlignClass = {
        left: 'start',
        center: 'justify-center',
        right: 'justify-end'
      }[align || 'right']

      const content = (hasValue?: boolean) => (
        <div
          class={`cursor-pointer flex h-5 -mx-[2px] ${flexAlignClass} items-center hover:text-color2`}
          title={sortTitle}
        >
          <div class="truncate">{sortTitle}</div>
          <FilterOutlined class={`h-3 ml-[2px] w-3 ${hasValue ? 'text-primary' : ''}`} />
        </div>
      )

      return FilterComponentMap[filterName]
        ? h(FilterComponentMap[filterName], filterProps || null, {
            default: content
          })
        : content()
    }

    const columns = computed<any[]>(() => {
      return Pair.detail.value
        ? [
            {
              title: customRenderSortTitle(
                'Date',
                'date',
                {
                  values: filterData.value.date,
                  onChange: (value: any) => (filterData.value.date = value)
                },
                'left'
              ),
              key: 'date',
              width: globalConfigStore.isLargeScreen ? 128 : 156,
              fixed: globalConfigStore.isLargeScreen ? false : 'left',
              render: (data: TransactionsDataType, index: number) => {
                return (
                  <span>
                    {useDateFormat(data.date, 'MMM DD hh:mm:ss A', { locales: 'en-US' }).value}
                  </span>
                )
              }
            },
            {
              title: customRenderSortTitle(
                'Type',
                'type',
                {
                  value: filterData.value.type,
                  onChange: (value: string) => (filterData.value.type = value)
                },
                'center'
              ),
              key: 'type',
              align: 'center',
              width: 52,
              render: (data: TransactionsDataType, index: number) => {
                return (
                  <span class={data.type ? 'text-color-up' : 'text-color-down'}>
                    {data.type ? 'Buy' : 'Sell'}
                  </span>
                )
              }
            },
            {
              title: customRenderSortTitle('USD', 'usd', {
                inputProps: {
                  prefix: '$'
                },
                values: filterData.value.usd,
                onChange: (value: any) => (filterData.value.usd = value)
              }),
              key: 'usd',
              align: 'right',
              render: (data: TransactionsDataType, index: number) => {
                return (
                  <span class={data.type ? 'text-color-up' : 'text-color-down'}>{data.usd}</span>
                )
              }
            },
            {
              title: customRenderSortTitle('Price', 'price', {
                inputProps: {
                  prefix: '$'
                },
                values: filterData.value.price,
                onChange: (value: any) => (filterData.value.price = value)
              }),
              key: 'price',
              align: 'right',
              render: (data: TransactionsDataType, index: number) => {
                return (
                  <span class={data.type ? 'text-color-up' : 'text-color-down'}>
                    {data['price']}
                  </span>
                )
              }
            },
            {
              title: customRenderSortTitle(Pair.detail?.value?.tokenW0Info.symbol, 'token0', {
                inputProps: {
                  suffix: Pair.detail?.value?.tokenW0Info.symbol
                },
                values: filterData.value.token0,
                onChange: (value: any) => (filterData.value.token0 = value)
              }),
              key: 'token0',
              align: 'right',
              render: (data: TransactionsDataType, index: number) => {
                return (
                  <span class={data.type ? 'text-color-up' : 'text-color-down'}>
                    {data['token0']}
                  </span>
                )
              }
            },
            {
              title: customRenderSortTitle(Pair.detail?.value?.tokenW1Info.symbol, 'token1', {
                inputProps: {
                  suffix: Pair.detail?.value?.tokenW1Info.symbol
                },
                values: filterData.value.token1,
                onChange: (value: any) => (filterData.value.token1 = value)
              }),
              key: 'token1',
              align: 'right',
              render: (data: TransactionsDataType, index: number) => {
                return (
                  <span class={data.type ? 'text-color-up' : 'text-color-down'}>
                    {data['token1']}
                  </span>
                )
              }
            },
            {
              title: <span class="pr-2">Maker</span>,
              key: 'maker',
              align: 'right',
              render: (data: TransactionsDataType, index: number) => {
                return (
                  <>
                    <span
                      class={`cursor-pointer hover:underline ${
                        data.type ? 'text-color-up' : 'text-color-down'
                      }`}
                      title="Maker"
                      onClick={() => {
                        window.open(
                          NetworkHook.getNetByChainId(
                            Pair.detail.value.chainId
                          ).value?.explorer?.replace(/\/$/, '') +
                            '/address/' +
                            data.maker
                        )
                      }}
                    >
                      {data.maker.slice(data.maker.length - 6)}
                    </span>
                    <span class="border-color-border border-l-1 border-r-1 h-2.5 mx-1 -mt-0.5 w-0 inline-block align-middle"></span>
                    <span
                      class={`cursor-pointer hover:underline pr-2 ${
                        data.type ? 'text-color-up' : 'text-color-down'
                      }`}
                      title="Txn"
                      onClick={() => {
                        window.open(
                          NetworkHook.getNetByChainId(
                            Pair.detail.value.chainId
                          ).value?.explorer?.replace(/\/$/, '') +
                            '/tx/' +
                            data.txn
                        )
                      }}
                    >
                      {data.txn.slice(data.txn.length - 6)}
                    </span>
                  </>
                )
              }
            }
          ]
        : []
    })

    const dataList = ref<any[]>([])
    const queryParam = ref<{
      offset: number
      page: number
      size: number
      pairId: string
    }>({
      offset: 0,
      page: 1,
      size: 50,
      pairId: ''
    })
    const totalPage = ref(0)
    const loading = ref(false)
    // return true=Buy || false=Sell
    const transactionBuyOrSell = (item: ApiDocuments.proto_PairTransactionResponse) => {
      const amountW1In = Pair.isReverse.value ? item.amount0In : item.amount1In
      return !!(amountW1In && amountW1In > 0)
    }

    const formatDataItem = (item: ApiDocuments.proto_PairTransactionResponse) => {
      const tokenW0 = Pair.isReverse.value
        ? {
            out: item.amount1Out,
            in: item.amount1In
          }
        : {
            out: item.amount0Out,
            in: item.amount0In
          }

      const tokenW1 = Pair.isReverse.value
        ? {
            out: item.amount0Out,
            in: item.amount0In
          }
        : {
            out: item.amount1Out,
            in: item.amount1In
          }

      return {
        date: item.blockTime ? item.blockTime * 1000 : 0,
        type: transactionBuyOrSell(item),
        usd: formatCurrencyWithUnitAndClearZero(
          transactionBuyOrSell(item) ? item.amountInUSD : item.amountOutUSD,
          8
        ),
        price: formatCurrencyWithUnitAndClearZero(
          Pair.isReverse.value ? item.token1PriceUSD : item.token0PriceUSD
        ),
        token0: formatCurrencyWithClearZero(
          formatUnits(
            (transactionBuyOrSell(item) ? tokenW0.out : tokenW0.in) || 0,
            Pair.detail.value?.tokenW0Info.decimals
          ),
          8
        ),
        token1: formatCurrencyWithClearZero(
          formatUnits(
            (transactionBuyOrSell(item) ? tokenW1.in : tokenW1.out) || 0,
            Pair.detail.value?.tokenW1Info.decimals
          ),
          8
        ),
        maker: item.from,
        txn: item.transactionHash
      }
    }

    const sourceDataList = ref<any[]>([])

    const fetchData = async function () {
      if (loading.value) {
        return
      }
      loading.value = true
      const { error, data } = await services['Pair@get-pair-transaction-list'](queryParam.value)
      loading.value = false
      if (!error) {
        sourceDataList.value = data?.list || []

        totalPage.value = data.total
      }
    }

    watch(
      () => props.pairId,
      () => {
        if (props.pairId) {
          if (queryParam.value.pairId !== props.pairId) {
            sourceDataList.value = []
            dataList.value = []
          }
          queryParam.value.offset = 0
          queryParam.value.page = 1
          queryParam.value.pairId = props.pairId
          fetchData()
        }
      },
      {
        immediate: true
      }
    )

    watch([() => sourceDataList.value, Pair.detail], () => {
      if (sourceDataList.value.length && Pair.detail.value) {
        dataList.value = dataList.value.concat(
          sourceDataList.value.map((item: ApiDocuments.proto_PairTransactionResponse) => {
            return formatDataItem(item)
          }) || []
        )

        // 注册 socket 监听
        SocketStore.init().then(socket => {
          SocketStore.unsubscribe('pair-tx')

          SocketStore.subscribe('pair-tx', [props.pairId], msg => {
            const socketData = msg.data.value
            if (socketData.pairId === props.pairId) {
              console.log('transaction get pair-tx', socketData)
              dataList.value.unshift(formatDataItem(socketData))
              queryParam.value.offset++
            }
          })
        })
      }
    })

    onBeforeUnmount(() => {
      // 卸载 socket 监听
      SocketStore.init().then(socket => {
        SocketStore.unsubscribe('pair-tx')
      })
    })

    const noMoreData = computed(
      () => !(queryParam.value.page * queryParam.value.size < totalPage.value)
    )

    const handleScroll = (evt: any) => {
      if (noMoreData.value) {
        console.warn('noMoreData')
        return
      }
      const selfRact = evt.target.getBoundingClientRect()
      const childRact = evt.target.children[0] && evt.target.children[0].getBoundingClientRect()
      if (childRact && childRact.height - selfRact.height - evt.target.scrollTop < 100) {
        // is bottom
        if (!loading.value) {
          queryParam.value.page++
          fetchData()
        }
      }
    }

    return {
      Pair,
      globalConfigStore,
      columns,
      dataList,
      loading,
      queryParam,
      filterData,
      handleScroll
    }
  },
  render() {
    return (
      <div class={`${this.globalConfigStore.isLargeScreen ? 'h-full' : ''} relative `}>
        {!this.pairId || (this.loading && this.queryParam.page === 1) ? (
          <TransactionsBlockSkeleton />
        ) : (
          <UTable
            class={`${this.globalConfigStore.isLargeScreen ? 'h-full transparentTable' : ''}`}
            // row-props={{
            //   style: 'background-color: var(--n-merged-td-color-hover)'
            // }}
            columns={this.columns}
            data={this.dataList}
            flexHeight={this.globalConfigStore.isLargeScreen}
            size="small"
            loading={this.loading}
            bordered={false}
            scroll-x={800}
            on-scroll={this.globalConfigStore.isLargeScreen ? this.handleScroll : null}
          />
        )}
      </div>
    )
  }
})
