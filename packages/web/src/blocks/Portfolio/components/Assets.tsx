import { UTable } from '@wedex/components'
import { RefreshOutlined } from '@wedex/icons'
import Big from 'big.js'
import { defineComponent, ref, watch, computed } from 'vue'
import { updateListWithSocketData } from '../util'
import DynamicNumber from '@/components/DynamicNumber'
import Loading from '@/components/Loading'
import { NetworkSelector } from '@/components/MultiSelector'
import { useNetwork, usePair } from '@/hooks'
import { services } from '@/services'
import type { ApiDocuments } from '@/services/a2s.namespace'
import {
  useSocketStore,
  usePortfolioStore,
  useWalletStore,
  useUserStore,
  useGlobalConfigStore
} from '@/stores'
import { formatCurrency, formatCurrencyWithUnitAndClearZero, formatBigNumber } from '@/utils/number'
import { ossPath } from '@/utils/static'

export type AssetsDataItem = ApiDocuments.proto_TokenBalance

const getPriceUSDFromReport = (priceNumber: any) => {
  return !isNaN(Number(priceNumber)) ? Number(priceNumber) : 1
}

export default defineComponent({
  name: 'Assets',
  props: {
    address: {
      type: String,
      required: true
    }
  },
  emits: ['updateTotalBalanceUSD'],
  setup(props, ctx) {
    const NetworkHook = useNetwork()
    const walletStore = useWalletStore()
    const userStore = useUserStore()
    const SocketStore = useSocketStore()
    const PortfolioStore = usePortfolioStore()
    const globalConfigStore = useGlobalConfigStore()
    const selectChain = ref<number[]>([])
    const isSync = ref<0 | 1>(0)
    const loading = ref(false)
    const Pair = usePair()

    const selectChainParam = computed(() => {
      if (selectChain.value.length) {
        return selectChain.value
      } else {
        const networks = NetworkHook.list.value
        if (Array.isArray(networks) && networks.length) {
          return networks.map(e => e.chainId as number)
        } else {
          return selectChain.value
        }
      }
    })

    const currentAddressStore = computed<ApiDocuments.proto_PortfolioResponse[]>(
      () => PortfolioStore.get(props.address) || []
    )
    const portfolioTable = computed(() =>
      currentAddressStore.value.filter(
        chainStore => selectChainParam.value.indexOf(chainStore.chainId) !== -1
      )
    )

    const cellCLass = globalConfigStore.isLargeScreen ? ' mt-1.5' : ' mt-2.5'

    const columns = ref<any[]>([
      {
        title: 'Token',
        key: 'Token',
        width: globalConfigStore.isLargeScreen ? 120 : undefined,
        render: (data: AssetsDataItem) => {
          return (
            <div class="flex items-center">
              <span class="rounded-full bg-bg3 h-4 mr-2 w-4 overflow-hidden">
                {data.logo && <img src={ossPath(data.logo)} class="h-full w-full" />}
              </span>
              <div class="flex-1 leading-3">
                <strong class="text-color1">{data.symbol}</strong>
                <div class={cellCLass + ' text-color3'}>{data.name}</div>
              </div>
            </div>
          )
        }
      },
      {
        title: 'Price',
        key: 'Price',
        align: 'right',
        width: 82,
        render: (data: AssetsDataItem) => {
          return (
            <div class="leading-3">
              <div class="text-color1">
                {formatCurrencyWithUnitAndClearZero(
                  getPriceUSDFromReport(data.pair?.pairReportIM?.priceW0USD),
                  6
                )}
              </div>
              <DynamicNumber
                class={cellCLass + ' font-semibold'}
                value={formatBigNumber((data.pair?.pairReportIM?.last24h?.priceChange || 0) * 100)}
                symbol={data.pair?.pairReportIM?.last24h?.priceChange || 0}
                suffix="%"
              />
            </div>
          )
        }
      },
      {
        title: 'Balance',
        key: 'Balance',
        align: 'right',
        render: (data: AssetsDataItem) => {
          return (
            <div class="leading-3">
              <div class="text-color1 ">
                {formatCurrencyWithUnitAndClearZero(data.balanceUSD || 0, 6)}
              </div>
              <div class={cellCLass + ' text-color-up'}>
                {formatCurrency(data.balance || 0, 6)}
                {/* {data.symbol} */}
              </div>
            </div>
          )
        }
      }
    ])

    const dataList = ref<AssetsDataItem[]>([])

    const last24hChangeUSD = ref(0)

    watch(
      () => portfolioTable.value,
      () => {
        // get dataList
        dataList.value =
          portfolioTable.value
            .filter((e: AssetsDataItem) => !!e.tokenBalances)
            .map((e: AssetsDataItem) => e.tokenBalances as AssetsDataItem)
            .flat() || []
        // set base last24hChangeUSD
        setTimeout(() => {
          last24hChangeUSD.value = portfolioTable.value
            .map((e: ApiDocuments.proto_PortfolioResponse) => e.totalBalanceUSDChange || 0)
            .reduce((pre, next) => {
              const preVal = new Big(pre || 0)
              const curVal = new Big(next || 0)
              return Number(preVal.plus(curVal).toString())
            }, 0)
        }, 0)
      },
      {
        immediate: true
      }
    )

    const fetchData = async (reload?: boolean) => {
      if (!userStore.logged || !walletStore.connected) {
        console.warn('portfolio fetchData reject: unlogin')
        return
      }
      if (currentAddressStore.value.length && isSync.value === 0 && !reload) {
        console.warn('portfolio has inited')
        return
      }

      const allPromise = Promise.all(
        selectChainParam.value.map(
          chainId =>
            new Promise(resolve =>
              services['Portfolio@portfolio-get-address-balances']({
                walletAddress: props.address,
                chainId,
                sync: isSync.value
              })
                .then(res => {
                  if (res.data) {
                    resolve(res)
                  } else {
                    resolve({
                      data: { totalBalanceUSD: '0', totalBalanceUSDChange: '0', tokenBalances: [] }
                    })
                  }
                })
                .catch(() => {
                  resolve({
                    data: { totalBalanceUSD: '0', totalBalanceUSDChange: '0', tokenBalances: [] }
                  })
                })
            )
        )
      )

      loading.value = true
      allPromise.then(resArray => {
        //
        isSync.value = 0
        loading.value = false
        const validData = resArray.filter((res: any) => !res.error && res.data)
        if (validData.length === resArray.length) {
          PortfolioStore.set(
            props.address,
            resArray.map((res: any, index) => {
              return {
                ...(res.data as ApiDocuments.proto_PortfolioResponse),
                chainId: selectChainParam.value[index]
              }
            })
          )
        } else {
          console.warn('portfolio api error', resArray)
        }
      })
    }

    // init
    watch(
      [() => NetworkHook.list.value, () => props.address, () => userStore.logged],
      ([Networklist, , logged]) => {
        if (Array.isArray(Networklist) && Networklist.length && logged) {
          fetchData()
        }
      },
      {
        immediate: true,
        deep: true
      }
    )

    watch(
      () => selectChain.value,
      () => {
        fetchData()
      }
    )

    const handleRefresh = () => {
      isSync.value = 1
      fetchData()
    }

    // socket subscribe
    watch(
      () => dataList.value,
      (newList, prevList) => {
        SocketStore.init().then(() => {
          const newPairs = newList.filter(
            newItem =>
              newItem.pair?.id &&
              (prevList || []).map(e => e.pair?.id).indexOf(newItem.pair?.id) === -1
          )
          if (newPairs.length) {
            SocketStore.subscribe(
              'trade-pair',
              newPairs.filter(e => !!e.pair).map(item => item.pair?.id),
              msg => {
                console.log('portfolio get trade-pair', msg)
                dataList.value = updateListWithSocketData(dataList.value, msg.data.value)
              },
              'portfolio'
            )
          }
          const oldPairs = (prevList || []).filter(
            oldItem =>
              oldItem.pair?.id && newList.map(e => e.pair?.id).indexOf(oldItem.pair.id) === -1
          )
          if (oldPairs.length) {
            SocketStore.unsubscribe(
              'trade-pair',
              oldPairs.filter(e => !!e.pair).map(item => item.pair?.id),
              'portfolio'
            )
          }

          console.warn('portfolio: ', newPairs, oldPairs)
        })
      },
      {
        immediate: true
      }
    )

    const totalBalanceUSD = computed(() =>
      dataList.value
        .map(e => {
          const balanceVal = new Big(e.balance || 0)
          const priceVal = new Big(getPriceUSDFromReport(e.pair?.pairReportIM?.priceW0USD))
          return Number(balanceVal.times(priceVal).toString())
        })
        .reduce((pre, next) => {
          const preVal = new Big(pre || 0)
          const curVal = new Big(next || 0)
          return Number(preVal.plus(curVal).toString())
        }, 0)
    )

    watch(
      () => totalBalanceUSD.value,
      (newVal, preVal) => {
        const baseVal = new Big(last24hChangeUSD.value)
        const newValBig = new Big(newVal || 0)
        const preValBig = new Big(preVal || 0)
        last24hChangeUSD.value = Number(baseVal.plus(newValBig.minus(preValBig)).toString())

        // emit event
        ctx.emit('updateTotalBalanceUSD', newVal)
      },
      {
        immediate: true
      }
    )

    const dataListByBalanceSort = computed(() =>
      dataList.value.sort((l, r) =>
        Number(l.balanceUSD || 0) > Number(r.balanceUSD || 0) ? -1 : 1
      )
    )

    const handleRowClick = Pair.routeToDetail

    return {
      NetworkHook,
      selectChain,
      loading,
      columns,
      currentAddressStore,
      portfolioTable,
      dataListByBalanceSort,
      handleRefresh,
      totalBalanceUSD,
      last24hChangeUSD,
      handleRowClick
    }
  },
  render() {
    return (
      <>
        <div class="text-xs py-2.5 px-3">
          <div class="flex items-center">
            <div class="flex-1">
              {/* Networks selector */}
              <NetworkSelector
                class="mr-4"
                placehodler="Net Worth"
                value={this.selectChain}
                onChange={value => (this.selectChain = value.map((e: any) => Number(e)))}
              />
            </div>
            <div
              class="cursor-pointer flex items-center hover:text-primary"
              onClick={() => this.handleRefresh()}
            >
              Synced{' '}
              <RefreshOutlined
                class={`ml-1 text-color3 w-3 transition ${this.loading ? 'animate-spin' : ''}`}
              />
            </div>
          </div>
          <div class=" text-color1">
            <strong class="text-xl">${formatCurrency(this.totalBalanceUSD)}</strong>
            <DynamicNumber
              class="mx-1 inline"
              prefix={`${this.last24hChangeUSD > 0 ? '+' : this.last24hChangeUSD < 0 ? '-' : ''}$`}
              value={formatCurrency(Math.abs(this.last24hChangeUSD))}
              symbol={this.last24hChangeUSD}
            />
            24h
          </div>
        </div>
        {/* list */}
        <UTable
          columns={this.columns}
          data={this.dataListByBalanceSort}
          loading={this.loading}
          v-slots={{
            loading() {
              return <Loading />
            }
          }}
          size="small"
          bordered={false}
          row-class-name={(row: any) => row.pair?.id && 'cursor-pointer'}
          rowProps={(row: any) => {
            return {
              onClick: () => {
                // target format: {network:{chainName:''}, pairAddress:''}
                this.handleRowClick({
                  network: {
                    chainName: row.pair.chainName
                  },
                  pairAddress: row.pair.pairAddress
                })
              }
            }
          }}
        />
      </>
    )
  }
})
