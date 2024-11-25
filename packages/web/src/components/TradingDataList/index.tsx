import { UTable } from '@wedex/components'
import { defineComponent, computed, PropType, ref, onMounted, nextTick, watch } from 'vue'
import ControlSlot from './ControlSlot'
import type { ControlSlotValueType } from './ControlSlot'
import AddToWatchList from '@/components/AddToWatchList'
import DynamicNumber from '@/components/DynamicNumber'
import Loading from '@/components/Loading'
import { default as Overlap, nodeItem } from '@/components/Overlap'
import { usePair } from '@/hooks'
import type { ApiDocuments } from '@/services/a2s.namespace'
import { useGlobalConfigStore } from '@/stores'
import { formatBigNumber, formatCurrencyWithUnitAndClearZero } from '@/utils/number'
import { customTimeAgo } from '@/utils/timeago'
import { timeRangeToSocketMap } from '@/utils/trading'

export type TradingDataItem = {
  pairAddress?: string
  pairReportIM?: any
  network?: ApiDocuments.model_Chain
  dex?: ApiDocuments.model_DEX
  pairId: string
  index: number
  tokenW0Logo?: string
  isReverse?: boolean
  tokenPair: Record<string, any>[]
  price?: number | string
  views?: number
  '5m'?: number
  '1h'?: number
  '4h'?: number
  '6h'?: number
  '24h'?: number
  Txns?: number
  Buys?: number
  Sells?: number
  Vol?: number
  Liquidity?: number
  FDV?: number
  MKTCap?: number
  createdAt?: number
  TrendsUp?: boolean
  isSearch?: boolean
}

const getFullSortByString = (sortLabel: string, timeInterval: string) => {
  return `pairReportIM.${timeRangeToSocketMap(timeInterval)}.${sortLabel}`
}

export const getSortControlValueBySortType = (sortType?: number) => {
  const currentValue = [-1, 1, undefined].indexOf(sortType)
  return ['down', 'up', null][currentValue === -1 ? 2 : currentValue] as ControlSlotValueType
}

export default defineComponent({
  name: 'TradingDataList',
  emits: ['sortSwitch', 'rowClick'],
  props: {
    dataList: {
      type: Array as PropType<TradingDataItem[]>
    },
    mode: {
      type: String as PropType<'datalist' | 'watchlist' | 'hotsearch'>,
      default: 'datalist'
    },
    isStretch: {
      type: Boolean,
      default: true
    },
    tableProps: {
      type: Object,
      default() {
        return {}
      }
    },
    loading: {
      type: Boolean
    }
  },
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const Pair = usePair()
    const pageLoaded = ref(false)

    const customRenderSortTitle = (
      sortTitle: string,
      finnalSortBy: string | null,
      typeReverse?: boolean,
      options?: Record<string, any>
    ) => {
      const disableFilter = props.mode === 'hotsearch'

      const handleTriggerUp = () => {
        if (globalConfigStore.DataListParams) {
          globalConfigStore.DataListParams.sortBy = finnalSortBy || undefined
          globalConfigStore.DataListParams.sortType = 1
        }
      }

      const handleTriggerDown = () => {
        if (globalConfigStore.DataListParams) {
          globalConfigStore.DataListParams.sortBy = finnalSortBy || undefined
          globalConfigStore.DataListParams.sortType = -1
        }
      }
      return (
        <div class={`flex justify-end items-center ${options?.class || ''}`}>
          <div
            class="cursor-pointer select-none"
            onClick={() => !disableFilter && ctx.emit('sortSwitch', finnalSortBy)}
          >
            {sortTitle}
          </div>
          {globalConfigStore.DataListParams && !disableFilter && (
            <ControlSlot
              value={
                finnalSortBy === globalConfigStore.DataListParams.sortBy
                  ? getSortControlValueBySortType(globalConfigStore.DataListParams.sortType)
                  : null
              }
              onTriggerUp={() => {
                typeReverse ? handleTriggerDown() : handleTriggerUp()
              }}
              onTriggerDown={() => {
                typeReverse ? handleTriggerUp() : handleTriggerDown()
              }}
              onTriggerClear={() => {
                globalConfigStore.DataListParams.sortBy = undefined
                globalConfigStore.DataListParams.sortType = undefined
              }}
            />
          )}
        </div>
      )
    }

    const priceChangeRender = {
      '5m': (data: TradingDataItem, index: number) => {
        return (
          <DynamicNumber
            value={formatBigNumber((data['5m'] || 0) * 100)}
            symbol={data['5m'] || 0}
            suffix="%"
          />
        )
      },
      '1h': (data: TradingDataItem, index: number) => {
        return (
          <DynamicNumber
            value={formatBigNumber((data['1h'] || 0) * 100)}
            symbol={data['1h'] || 0}
            suffix="%"
          />
        )
      },
      '4h': (data: TradingDataItem, index: number) => {
        return (
          <DynamicNumber
            value={formatBigNumber((data['4h'] || 0) * 100)}
            symbol={data['4h'] || 0}
            suffix="%"
          />
        )
      },
      '6h': (data: TradingDataItem, index: number) => {
        return (
          <DynamicNumber
            value={formatBigNumber((data['6h'] || 0) * 100)}
            symbol={data['6h'] || 0}
            suffix="%"
          />
        )
      },
      '24h': (data: TradingDataItem, index: number) => {
        return (
          <DynamicNumber
            value={formatBigNumber((data['24h'] || 0) * 100)}
            symbol={data['24h'] || 0}
            suffix="%"
          />
        )
      }
    }

    const priceChangeColWidth = computed(() =>
      props.isStretch
        ? globalConfigStore.isLargeScreen
          ? undefined
          : 90
        : globalConfigStore.isLargeScreen
        ? 88
        : 100
    )

    const priceChangeCol = computed<
      Record<
        string,
        {
          title: JSX.Element
          key: string
          align: string
          width?: number
          render: (data: TradingDataItem, index: number) => JSX.Element
        }
      >
    >(() => {
      return {
        '5m': {
          title: customRenderSortTitle('5m', getFullSortByString('priceChange', '5m')),
          key: '5m',
          align: 'right',
          render: priceChangeRender['5m']
        },
        '1h': {
          title: customRenderSortTitle('1h', getFullSortByString('priceChange', '1h')),
          key: '1h',
          align: 'right',
          render: priceChangeRender['1h']
        },
        '4h': {
          title: customRenderSortTitle('4h', getFullSortByString('priceChange', '4h')),
          key: '4h',
          align: 'right',
          render: priceChangeRender['4h']
        },
        '6h': {
          title: customRenderSortTitle('6h', getFullSortByString('priceChange', '6h')),
          key: '6h',
          align: 'right',
          render: priceChangeRender['6h']
        },
        '24h': {
          title: customRenderSortTitle('24h', getFullSortByString('priceChange', '24h')),
          key: '24h',
          align: 'right',
          width: priceChangeColWidth.value,
          render: priceChangeRender['24h']
        }
      }
    })

    const columns = computed<any[]>(() => {
      const indexColumns: any[] = []
      const extendColumns: any[] = []
      const TokenColProp: { align: string; width: number } = {
        align: 'left',
        width: props.isStretch
          ? globalConfigStore.isLargeScreen
            ? 160
            : 175
          : globalConfigStore.isLargeScreen
          ? 72
          : 110
      }

      const timeIntervalWithStrech =
        props.isStretch && globalConfigStore.isLargeScreen
          ? [
              priceChangeCol.value['5m'],
              priceChangeCol.value['1h'],
              priceChangeCol.value['4h'],
              priceChangeCol.value['6h'],
              priceChangeCol.value['24h']
            ]
          : [
              priceChangeCol.value['24h'],
              priceChangeCol.value['5m'],
              priceChangeCol.value['1h'],
              priceChangeCol.value['4h'],
              priceChangeCol.value['6h']
            ]

      switch (props.mode) {
        case 'watchlist':
          indexColumns.push({
            title: '#',
            key: 'index',
            align: 'right',
            width: 30,
            fixed: 'left',
            render: (data: TradingDataItem, index: number) => {
              return <div class="text-right text-color3 whitespace-nowrap">{index + 1}</div>
            }
          })
          break
        case 'hotsearch':
          TokenColProp.width = props.isStretch
            ? globalConfigStore.isLargeScreen
              ? 160
              : 175
            : globalConfigStore.isLargeScreen
            ? 120
            : window.innerWidth - 260

          break
        default:
          // datalist
          // datalist show the Index Col
          indexColumns.push({
            title: <span class="pl-1">#</span>,
            key: 'index',
            align: 'left',
            width: props.isStretch ? 38 : 28,
            fixed: 'left',
            render: (data: TradingDataItem, index: number) => {
              return (
                <div class="flex text-color3 items-center justify-end">
                  {pageLoaded.value ? (
                    <AddToWatchList pairId={data.pairId} iconClass="h-4 w-4 -mt-[2px]" />
                  ) : null}
                  {props.isStretch ? (
                    <div class="text-right w-4 whitespace-nowrap">{`${index + 1}`}</div>
                  ) : null}
                </div>
              )
            }
          })

          // dynamic Col with mainNav
          if (globalConfigStore.DataListParams) {
            switch (Number(globalConfigStore.DataListParams?.channelType)) {
              case 1:
                // Most Viewed
                extendColumns.push({
                  title: customRenderSortTitle(
                    'Views',
                    getFullSortByString(
                      'views',
                      globalConfigStore.DataListParams.timeInterval as string
                    )
                  ),
                  key: 'views',
                  align: 'right',
                  render: (data: TradingDataItem, index: number) => {
                    return (
                      <span class="text-color2">
                        {data.views ? formatBigNumber(data.views) : 0}
                      </span>
                    )
                  }
                })
                break
              case 2:
                // All Pairs
                break
              case 3:
                // New pairs
                extendColumns.push({
                  title: customRenderSortTitle('Age', 'createdAt', true),
                  key: 'createdAt',
                  align: 'right',
                  render: (data: TradingDataItem, index: number) => {
                    return (
                      <span class="text-color2">
                        {data.createdAt ? customTimeAgo(data.createdAt) : '--'}
                      </span>
                    )
                  }
                })
                break
              case 4:
                // Trends
                extendColumns.push({
                  title: 'Type',
                  key: 'type',
                  align: 'center',
                  width: 60,
                  render: (data: TradingDataItem, index: number) => {
                    return (
                      <span
                        class={`text-color2 ${data.TrendsUp ? 'text-color-up' : 'text-color-down'}`}
                      >
                        {data.TrendsUp ? 'Up' : 'Down'}
                      </span>
                    )
                  }
                })
                break
              case 5:
                // Gainers & Losers
                break
              case 6:
                // Ranking
                break
              default:
            }
          }
          break
      }

      return globalConfigStore.DataListParams
        ? [
            ...(globalConfigStore.isLargeScreen ? indexColumns : []),
            {
              title: (
                <span
                  class={
                    globalConfigStore.isLargeScreen && props.mode !== 'hotsearch' ? '' : 'ml-2'
                  }
                >
                  Token
                </span>
              ),
              key: 'token',
              fixed: 'left',
              align: TokenColProp.align,
              width: TokenColProp.width,
              render: (data: TradingDataItem, index: number) => {
                return (
                  <div
                    class="flex flex-nowrap items-center"
                    style={{
                      width: TokenColProp.width - 20 + 'px'
                    }}
                  >
                    {props.isStretch ? (
                      <Overlap
                        noOverlap
                        class="mr-2"
                        nodes={[
                          data.tokenW0Logo ? { logo: data.tokenW0Logo } : data.network,
                          data.dex
                        ].map(e => {
                          return {
                            ...(e || {}),
                            icon: e?.logo
                          } as nodeItem
                        })}
                      />
                    ) : null}
                    <div class="font-bold flex-1 text-color2 truncate" title={data.dex?.name}>
                      <span class="text-color1">{data.tokenPair[0]?.symbol || '--'}</span>
                      {(props.isStretch || props.mode === 'hotsearch') &&
                        ' /' + (data.tokenPair[1]?.symbol || '--')}
                    </div>
                  </div>
                )
              }
            },
            {
              title: customRenderSortTitle('Price', 'pairReportIM.priceW0USD'),
              key: 'price',
              align: 'right',
              width: globalConfigStore.isLargeScreen ? 90 : 106,
              render: (data: TradingDataItem, index: number) => {
                return (
                  <span class="whitespace-nowrap">
                    {Number(data.price || 0) > 999999
                      ? formatBigNumber(data.price || 0)
                      : formatCurrencyWithUnitAndClearZero(Number(data.price || 0), 8)}
                  </span>
                )
              }
            },
            ...timeIntervalWithStrech,
            ...extendColumns,
            // {
            //   title: customRenderSortTitle(
            //     'Txns',
            //     getFullSortByString(
            //       'txns.total',
            //       globalConfigStore.DataListParams.timeInterval as string
            //     )
            //   ),
            //   key: 'txns.total',
            //   align: 'right',
            //   render: (data: TradingDataItem, index: number) => {
            //     return <span class="text-color2">{data.Txns ? formatCurrency(data.Txns) : 0}</span>
            //   }
            // },
            // {
            //   title: customRenderSortTitle(
            //     'Buys',
            //     getFullSortByString(
            //       'txns.buys',
            //       globalConfigStore.DataListParams.timeInterval as string
            //     )
            //   ),
            //   key: 'txns.buys',
            //   align: 'right',
            //   render: (data: TradingDataItem, index: number) => {
            //     return <span class="text-color2">{data.Buys ? formatCurrency(data.Buys) : 0}</span>
            //   }
            // },
            // {
            //   title: customRenderSortTitle(
            //     'Sells',
            //     getFullSortByString(
            //       'txns.sells',
            //       globalConfigStore.DataListParams.timeInterval as string
            //     )
            //   ),
            //   key: 'txns.sells',
            //   align: 'right',
            //   render: (data: TradingDataItem, index: number) => {
            //     return (
            //       <span class="text-color2">{data.Sells ? formatCurrency(data.Sells) : 0}</span>
            //     )
            //   }
            // },
            {
              title: customRenderSortTitle(
                'Vol',
                getFullSortByString(
                  'volume.total',
                  globalConfigStore.DataListParams.timeInterval as string
                )
              ),
              key: 'volume.total',
              align: 'right',
              render: (data: TradingDataItem, index: number) => {
                return (
                  <span class="text-color2">{data.Vol ? `$${formatBigNumber(data.Vol)}` : 0}</span>
                )
              }
            },
            {
              title: customRenderSortTitle('Liquidity', 'pairReportIM.liquidity'),
              key: 'liquidity',
              align: 'right',
              render: (data: TradingDataItem, index: number) => {
                return (
                  <span class="text-color2">
                    {data.Liquidity ? `$${formatBigNumber(data.Liquidity)}` : 0}
                  </span>
                )
              }
            },
            {
              title: customRenderSortTitle('FDV', 'pairReportIM.fdv'),
              key: 'fdv',
              align: 'right',
              render: (data: TradingDataItem, index: number) => {
                return (
                  <span class="text-color2">{data.FDV ? `$${formatBigNumber(data.FDV)}` : 0}</span>
                )
              }
            },
            {
              title: customRenderSortTitle('MKT Cap', 'pairReportIM.mktCap', undefined, {
                class: 'pr-4'
              }),
              key: 'mktCap',
              align: 'right',
              width: 120,
              render: (data: TradingDataItem, index: number) => {
                return (
                  <span class="pr-4 text-color2">
                    {data.MKTCap ? `$${formatBigNumber(data.MKTCap)}` : 0}
                  </span>
                )
              }
            }
          ]
        : []
    })

    const tableInstance = ref()
    const tableDomId = `myTable_${Math.ceil(Math.random() * 1e5)}`
    const scrollLeft = (left?: number) => {
      const tableDom = document.getElementById(tableDomId)
      const tableScrollDom = tableDom?.querySelector('.n-scrollbar-container')
      if (tableInstance.value && tableScrollDom) {
        const scrollLeft = tableScrollDom.scrollLeft + (left || 0)
        tableInstance.value.scrollTo({
          left: scrollLeft,
          top: tableScrollDom?.scrollTop || 0,
          behavior: 'smooth'
        })
      }
    }

    // scroll top
    watch(
      () => globalConfigStore.DataListParams,
      () => {
        tableInstance.value.scrollTo({
          left: 0,
          top: 0
        })
      },
      {
        deep: true
      }
    )

    ctx.expose({
      scrollLeft
    })

    onMounted(() => {
      nextTick(() => {
        pageLoaded.value = true
      })
    })

    return {
      columns,
      globalConfigStore,
      tableInstance,
      tableDomId,
      Pair
    }
  },
  render() {
    return (
      <UTable
        id={this.tableDomId}
        ref={ref => (this.tableInstance = ref)}
        loading={this.loading}
        columns={this.columns}
        scroll-x={this.columns.length > 15 ? 1220 : 1130}
        data={this.dataList}
        v-slots={{
          loading() {
            return <Loading />
          }
        }}
        {...Object.assign(
          {
            flexHeight: true
          },
          this.tableProps
        )}
        style={{
          '--n-box-shadow-after': `inset 12px 0 8px -12px ${
            this.globalConfigStore.theme === 'dark' ? '#000' : 'rgba(0, 0, 0, 0.3)'
          }`
        }}
        size="small"
        bordered={false}
        row-class-name={(row: any) =>
          'cursor-pointer' +
          (row.pairId === this.Pair.currentPairId.value ? ' tableHiLightRow' : '')
        }
        rowProps={(row: any) => {
          return {
            onClick: (e: any) => {
              if (!e.target?.classList.contains('ignoreClick')) {
                this.$emit('rowClick', row)
              }
            }
          }
        }}
      />
    )
  }
})
