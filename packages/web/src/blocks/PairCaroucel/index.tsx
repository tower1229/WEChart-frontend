import { DiscordFilled, TelegramFilled, TwitterFilled } from '@wedex/icons'
import { defineComponent, ref, onMounted, watch, getCurrentInstance } from 'vue'
import { useRouter } from 'vue-router'
import { Vue3Marquee } from 'vue3-marquee'
import DynamicNumber from '@/components/DynamicNumber'
import { TradingDataItem } from '@/components/TradingDataList'
import { usePair } from '@/hooks'
import { services } from '@/services'
import type { ApiDocuments } from '@/services/a2s.namespace'
import { useSocketStore, useGlobalConfigStore } from '@/stores'
import { formatBigNumber, formatCurrencyWithUnitAndClearZero } from '@/utils/number'
import { updatePairListWithSocketData } from '@/utils/trading'
import 'vue3-marquee/dist/style.css'

const socialIconClass = 'w-full h-full inline-block text-[#37A3E8] hover:text-[#658DED]'
export const socialList = ref([
  {
    title: 'telegram',
    icon: <TelegramFilled class={socialIconClass} />,
    link: 'https://t.me/WEconomyNetwork'
  },
  {
    title: 'twitter',
    icon: <TwitterFilled class={socialIconClass} />,
    link: 'https://twitter.com/WEconomyNetwork'
  },
  {
    title: 'discord',
    icon: <DiscordFilled class={socialIconClass} />,
    link: 'https://discord.com/invite/zyM3G4pUCc'
  }
])

export default defineComponent({
  name: 'PairCaroucel',
  setup() {
    const globalConfigStore = useGlobalConfigStore()
    const SocketStore = useSocketStore()
    const Pair = usePair()
    const instance = getCurrentInstance()
    const router = useRouter()

    const pairDataList = ref<TradingDataItem[]>([])
    const loading = ref(false)
    const fetchPairData = async function () {
      loading.value = true
      const { error, data } = await services['Pair@get-pair-list']({
        ad: true,
        size: 100
      })
      loading.value = false
      if (!error) {
        pairDataList.value = Array.isArray(data.list)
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
                  pairReportIM: item.pairReportIM,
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
              '24h',
              true
            )
          : []
      }
    }

    const handleRowClick = Pair.routeToDetail

    watch(
      () => pairDataList.value,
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
                pairDataList.value = updatePairListWithSocketData(
                  pairDataList.value,
                  msg.data.value,
                  globalConfigStore.DataListParams?.timeInterval
                )
              },
              'watchlist'
            )
            SocketStore.subscribe(
              'pair-price',
              newPairs.map(item => item.pairId),
              msg => {
                pairDataList.value = updatePairListWithSocketData(
                  pairDataList.value,
                  msg.data.value,
                  globalConfigStore.DataListParams?.timeInterval
                )
                instance?.proxy?.$forceUpdate()
              },
              'watchlist'
            )
          }
          const oldPairs = (prevList || []).filter(
            oldItem => newList.map(e => e.pairId).indexOf(oldItem.pairId) === -1
          )
          if (oldPairs.length) {
            SocketStore.unsubscribe(
              'trade-pair',
              oldPairs.map(item => item.pairId),
              'watchlist'
            )
            SocketStore.unsubscribe(
              'pair-price',
              oldPairs.map(item => item.pairId),
              'watchlist'
            )
          }

          // console.warn('watchlist: ', newPairs, oldPairs)
        })
      },
      {
        immediate: true
      }
    )

    const handleHome = () => {
      globalConfigStore.currentExpand = 'left'
      router.push(`${globalConfigStore.mobileRoutePrefix}/`)
    }

    onMounted(() => {
      fetchPairData()
    })

    return {
      pairDataList,
      handleRowClick,
      globalConfigStore,
      socialList,
      handleHome
    }
  },
  render() {
    return (
      <div class="border-color-border flex border-b-1 h-11 text-xs items-center <lg:h-10">
        {this.globalConfigStore.isLargeScreen && (
          <div
            class="border-color-border cursor-pointer flex h-full border-r-1 w-82 items-center box-content"
            onClick={this.handleHome}
          >
            <img src="/logo/logo.png" class="h-6 mx-2.5 w-6" alt="logo" />
            <div class="font-bold flex-1 text-lg text-color1 ">WEChart</div>
            <div class="flex px-4 gap-4 items-center">
              {this.socialList.map(item => (
                <span
                  class="cursor-pointer h-4 leading-0 w-4 hover:text-primary"
                  title={item.title}
                  onClick={() => item.link && window.open(item.link)}
                >
                  {item.icon}
                </span>
              ))}
            </div>
          </div>
        )}
        {this.pairDataList.length ? (
          <Vue3Marquee
            pauseOnHover
            duration={Math.max(40, this.pairDataList.length * 9)}
            class="flex flex-1 leading-6 items-center <lg:leading-10"
          >
            {this.pairDataList.map((item, index) => (
              <div
                class="cursor-pointer flex px-2 relative items-center hover:opacity-80"
                title={item.dex?.name}
                onClick={() => this.handleRowClick(item)}
              >
                <span class="transform scale-90 <lg:scale-100">
                  {item.tokenPair[0].symbol}
                  {item.tokenPair[1].symbol}
                </span>

                <DynamicNumber
                  class="mx-1 transform scale-90 <lg:scale-100"
                  value={formatBigNumber((item['24h'] || 0) * 100)}
                  symbol={item['24h'] || 0}
                />
                <span class="transform text-color3 scale-90 <lg:scale-100">
                  {formatCurrencyWithUnitAndClearZero(item.price, 4)}
                </span>

                {index !== 0 && (
                  <span class="border-color-border border-l-1 h-3 -mt-1.5 top-[50%] left-0 absolute"></span>
                )}
              </div>
            ))}
          </Vue3Marquee>
        ) : null}
      </div>
    )
  }
})
