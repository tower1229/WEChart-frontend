import { UPagination, UTable } from '@wedex/components'
import { StartupLogoFilled } from '@wedex/icons'
import { defineComponent, ref, watch, computed } from 'vue'
import CountDown from './components/CountDown'
import LaunchpoolType from './components/LaunchpoolType'
import Loading from '@/components/Loading'
import { getNetByChainId } from '@/constants'
import { services } from '@/services'
import { useGlobalConfigStore } from '@/stores'
import { CrowdfundingItem } from '@/types'
import { formatToFloor } from '@/utils/numberFormat'

export default defineComponent({
  name: 'Launchpool',
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const loading = ref(false)
    const queryParam = ref({
      status: 2,
      page: 1,
      size: 50
    })
    const totalCount = ref(0)
    const listData = ref<CrowdfundingItem[]>([])

    const fetchData = async function () {
      loading.value = true
      const { error, data } = await services['Crowdfunding@get-crowdfunding'](queryParam.value)
      if (!error) {
        totalCount.value = data.total
        listData.value = data?.list || []
      }

      loading.value = false
    }

    const handleLaunchType = (value?: number) => {
      if (value) {
        queryParam.value.page = 1
        queryParam.value.status = value
      } else {
        window.open(`${import.meta.env.VITE_LAUNCH_URL}/launchpad/list`)
      }
    }

    fetchData()

    watch(
      () => queryParam.value,
      () => {
        fetchData()
      },
      {
        deep: true
      }
    )

    const columns = computed(() => {
      const col2 = [
        {
          title: 'Network',
          key: 'Network',
          render: (data: CrowdfundingItem, index: number) => {
            return <div class="truncate">{getNetByChainId(data.chain_id)?.shortName || '-.-'}</div>
          },
          width: 150,
          align: 'center'
        }
      ]
      const col3 =
        queryParam.value.status === 2
          ? [
              {
                title: 'Progress',
                key: 'Progress',
                render: (data: CrowdfundingItem, index: number) => {
                  return (
                    <div class="text-color-up">{`${formatToFloor(
                      (Number(formatToFloor(Number(data.raise_balance), 8)) /
                        Number(formatToFloor(Number(data.raise_goal), 8))) *
                        100,
                      4
                    )}%`}</div>
                  )
                },
                width: 100,
                align: 'center'
              }
            ]
          : [
              {
                title: queryParam.value.status === 2 ? 'Countdown' : 'Starts In',
                key: 'Countdown',
                render: (data: CrowdfundingItem, index: number) => {
                  return <CountDown dataInfo={data} />
                },
                width: 120,
                align: 'center'
              }
            ]

      return [
        {
          title: <span class="pl-2.5">Project</span>,
          key: 'Project',
          render: (data: CrowdfundingItem, index: number) => {
            return (
              <div class="flex pl-2 items-center">
                {data.startup?.logo ? (
                  <img
                    src={data.startup.logo}
                    class="bg-white rounded-full object-cover h-4 mr-2 w-4"
                  />
                ) : (
                  <div class="bg-white rounded-full h-4 mr-2 leading-0 w-4">
                    <StartupLogoFilled class="h-3 mt-0.5 ml-0.5 w-3" />
                  </div>
                )}
                <strong class="flex-1 text-color1 truncate">{data.startup?.name}</strong>
              </div>
            )
          }
        },
        ...(globalConfigStore.currentExpand === 'left' ? col2 : col3),
        ...(globalConfigStore.currentExpand === 'left' ? col3 : col2),
        {
          title: 'Raised Goal',
          key: 'Raised Goal',
          render: (data: CrowdfundingItem, index: number) => {
            return (
              <div>
                <span class="text-color1">{data.raise_goal}</span>
                {` ${data.buy_token_symbol}`}
              </div>
            )
          },
          width: 100,
          align: 'center'
        },
        {
          title: 'ILO Rate',
          key: 'Rate',
          render: (data: CrowdfundingItem, index: number) => {
            return (
              <div>
                <span class="text-color1">1</span>
                {` ${data.buy_token_symbol} = `}
                <span class="text-color1">{`${data.buy_price}`}</span>
                {` ${data.sell_token_symbol}`}
              </div>
            )
          },
          align: 'center'
        },
        {
          title: 'Investors',
          key: 'Investors',
          render: (data: CrowdfundingItem, index: number) => {
            return data.investors
          },
          width: 100,
          align: 'center'
        },
        {
          title: 'Max Buy',
          key: 'Max Buy',
          render: (data: CrowdfundingItem, index: number) => {
            return (
              <div>
                <span class="text-color1">{data.max_buy_amount}</span>
                {` ${data.buy_token_symbol}`}
              </div>
            )
          },
          width: 100,
          align: 'center'
        },
        {
          title: 'Min Buy',
          key: 'Min Buy',
          render: (data: CrowdfundingItem, index: number) => {
            return !+data.min_buy_amount ? '-.-' : `${data.min_buy_amount} ${data.buy_token_symbol}`
          },
          width: 100,
          align: 'center'
        },
        ...(queryParam.value.status === 2
          ? [
              {
                title: queryParam.value.status === 2 ? 'Countdown' : 'Starts In',
                key: 'Countdown',
                render: (data: CrowdfundingItem, index: number) => {
                  return <CountDown dataInfo={data} />
                },
                width: 120,
                align: 'center'
              }
            ]
          : []),
        {
          title: 'Swap Ratio',
          key: 'Swap Ratio',
          render: (data: CrowdfundingItem, index: number) => {
            return `${data.swap_percent}%`
          },
          width: 100,
          align: 'center'
        },
        {
          title: 'Sell Tax',
          key: 'Sell Tax',
          render: (data: CrowdfundingItem, index: number) => {
            return <div class="text-color-down">{`${data.sell_tax}%`}</div>
          },
          width: 100,
          align: 'center'
        },
        {
          title: 'Max Sell',
          key: 'Max Sell',
          render: (data: CrowdfundingItem, index: number) => {
            return <div class="text-color-down">{`${data.max_sell_percent}%`}</div>
          },
          width: 100,
          align: 'center'
        },
        {
          title: 'Router',
          key: 'Router',
          render: (data: CrowdfundingItem, index: number) => {
            return '-.-'
          },
          width: 100,
          align: 'center'
        },
        {
          title: 'View',
          key: 'View',
          render: (data: CrowdfundingItem, index: number) => {
            return <span class="cursor-pointer text-primary hover:underline">View</span>
          },
          width: 80,
          align: 'center'
        }
      ]
    })

    const openDetail = (id?: number) => {
      id && window.open(`${import.meta.env.VITE_LAUNCH_URL}/launchpad/${id}`)
    }

    // clear list cache
    globalConfigStore.DataListCache = []

    return {
      globalConfigStore,
      queryParam,
      totalCount,
      loading,
      listData,
      handleLaunchType,
      columns,
      openDetail
    }
  },
  render() {
    return (
      <div
        class={'relative' + (this.globalConfigStore.isLargeScreen ? ' flex flex-col h-full' : '')}
      >
        <LaunchpoolType current={this.queryParam.status} onChange={this.handleLaunchType} />

        <div class="flex-1">
          <UTable
            class={this.globalConfigStore.isLargeScreen ? 'h-full' : ''}
            flexHeight={this.globalConfigStore.isLargeScreen}
            bordered={false}
            size="small"
            row-class-name="cursor-pointer"
            data={this.listData}
            scroll-x={
              this.globalConfigStore.isLargeScreen
                ? this.queryParam.status === 2
                  ? 1590
                  : 1500
                : 1650
            }
            loading={this.loading}
            v-slots={{
              loading() {
                return <Loading />
              }
            }}
            columns={this.columns as any}
            rowProps={(row: any) => {
              return {
                onClick: (e: any) => {
                  this.openDetail(row.id)
                }
              }
            }}
          />
        </div>

        {this.totalCount > this.queryParam.size && (
          <UPagination
            v-model:page={this.queryParam.page}
            pageSizes={[this.queryParam.size]}
            itemCount={this.totalCount}
            pageSlot={7}
            style={{ margin: '10px auto', justifyContent: 'center' }}
          />
        )}
      </div>
    )
  }
})
