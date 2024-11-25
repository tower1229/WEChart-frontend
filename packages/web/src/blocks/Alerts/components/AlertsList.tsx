import { useTimeAgo } from '@vueuse/core'
import { DeleteOutlined, SettingOutlined } from '@wedex/icons'
import { defineComponent, PropType, watch, computed, ref } from 'vue'
import type { alertsListItem } from '../index'
import AlertSetForm from './AlertSetForm'
import { AlertTypes, AlertValidMap, notice } from '@/blocks/Alerts/util'
import Loading from '@/components/Loading'
import { default as Overlap, nodeItem } from '@/components/Overlap'
import { TradingDataItem } from '@/components/TradingDataList'
import { usePair } from '@/hooks'
import { services } from '@/services'
import type { ApiDocuments } from '@/services/a2s.namespace'
import { useSocketStore } from '@/stores'
import { ossPath } from '@/utils/static'

const getLableFromType = (type: number) => {
  return AlertTypes.find(item => item.value === type)?.label || ''
}

const getTargetFromValue = (value?: number, type?: number) => {
  type = type || 0
  return value ? `${type < 2 ? '$' : ''}${value}${type > 1 ? '%' : ''}` : '--'
}

const getTriggerFromTime = (status: 0 | 1, updateTime?: number) => {
  const timeago = useTimeAgo(updateTime as number)
  return status === 0 && updateTime ? `· ${timeago.value}` : ''
}

export default defineComponent({
  name: 'AlertsList',
  emits: ['edit', 'delete'],
  props: {
    list: {
      type: Array as PropType<alertsListItem[]>
    }
  },
  setup(props, ctx) {
    const SocketStore = useSocketStore()
    const Pair = usePair()

    const watchItems = computed<alertsListItem[]>(() => {
      return props.list ? props.list.filter(e => !!e.pairId) : []
    })
    const loading = ref(false)
    const pairDataList = ref<(TradingDataItem & alertsListItem)[]>([])

    const fetchPairData = async function () {
      if (!watchItems.value.length) {
        pairDataList.value = []
      } else {
        loading.value = true
        const { error, data } = await services['Pair@get-pair-list']({
          pairIds: watchItems.value?.map(e => e.pairId),
          size: 999
        })
        loading.value = false
        if (!error) {
          pairDataList.value = (data.list || [])
            .map((item: ApiDocuments.proto_PairBasicResponse) => {
              const dexSort: any[] = [item.token0, item.token1]

              const pairs = [item.tokenW0 || '', item.tokenW1 || ''].map(
                (contractAddress: string) => {
                  const targetIndex = dexSort.findIndex(
                    item => item.contractAddress === contractAddress
                  )
                  return targetIndex !== -1 ? dexSort[targetIndex] : {}
                }
              )

              const alertItem = watchItems.value?.find(
                (alertData: any) => alertData.pairId === item.id
              )

              return {
                ...item,
                ...alertItem,
                pairId: item.id,
                id: alertItem?.id,
                isReverse: pairs[0].contractAddress !== dexSort[0].contractAddress,
                tokenPair: pairs
              }
            })
            .sort((a: alertsListItem, b: alertsListItem) => {
              return a.status === 0 && b.status === 1 ? 1 : -1
            })
        }
      }
    }

    watch(
      () => watchItems.value,
      () => {
        setTimeout(fetchPairData, 10)
      },
      {
        immediate: true
      }
    )

    const validAlertRule = (newPrice: number, pairDetailData: any) => {
      if (!pairDetailData.status) {
        return
      }
      const validResult = AlertValidMap[pairDetailData.alertType](
        newPrice,
        pairDetailData.alertValue as number,
        pairDetailData.initPrice
      )
      console.log('validResult', validResult)
      if (validResult) {
        ctx.emit('edit', {
          ...pairDetailData,
          status: 0
        })
        notice({
          title: `${pairDetailData.tokenPair[0]?.symbol || '--'}/${
            pairDetailData.tokenPair[1]?.symbol || '--'
          }`,
          body: `Price ${getLableFromType(
            pairDetailData.alertType
          ).toLocaleLowerCase()} ${getTargetFromValue(
            pairDetailData.alertValue,
            pairDetailData.alertType
          )}`,
          icon: ossPath(pairDetailData.tokenW0Logo || pairDetailData.network?.logo)
        })
      }
    }

    watch(
      () => pairDataList.value,
      (newList, prevList) => {
        // first valid
        newList.forEach(item => {
          validAlertRule(item.pairReportIM.priceW0USD, item)
        })
        // socket subscribe
        SocketStore.init().then(socket => {
          const newPairs = newList.filter(
            newItem => (prevList || []).map(e => e.pairId).indexOf(newItem.pairId) === -1
          )
          if (newPairs.length) {
            SocketStore.subscribe(
              'pair-price',
              newPairs.map(item => item.pairId),
              msg => {
                const socketData = msg.data.value
                const pairDetailData = pairDataList.value.find(
                  item => item.pairId === socketData.pairId
                )

                //  trigger alert
                if (pairDetailData && AlertValidMap[pairDetailData.alertType]) {
                  console.warn('alertlist get pair-price', socketData)
                  const priceW0USD = pairDetailData.isReverse
                    ? socketData.token1PriceUSD
                    : socketData.token0PriceUSD
                  validAlertRule(priceW0USD, pairDetailData)
                }
              },
              'alertlist'
            )
          }
          const oldPairs = (prevList || []).filter(
            oldItem => newList.map(e => e.pairId).indexOf(oldItem.pairId) === -1
          )
          if (oldPairs.length) {
            SocketStore.unsubscribe(
              'pair-price',
              oldPairs.map(item => item.pairId),
              'alertlist'
            )
          }
        })
      },
      {
        immediate: true
      }
    )

    const handleRowClick = Pair.routeToDetail

    const handleEdit = (item: any) => {
      ctx.emit('edit', {
        ...item,
        status: 1
      })
      currentEditPairId.value = undefined
    }

    const currentEditPairId = ref()

    return {
      watchItems,
      pairDataList,
      handleRowClick,
      loading,
      currentEditPairId,
      handleEdit
    }
  },
  render() {
    return (
      <ul class="h-full text-xs overflow-y-auto relative">
        {/* loading */}
        {this.loading && <Loading />}
        {this.pairDataList.map(item => (
          <li class="border-color-border  border-b-1 p-3 hover:bg-bg1">
            <div class="cursor-pointer flex items-center">
              <div class="flex-1 mr-2 overflow-hidden" onClick={() => this.handleRowClick(item)}>
                <div class="flex items-center">
                  <Overlap
                    class="mr-1"
                    nodes={[
                      item.tokenW0Logo ? { logo: item.tokenW0Logo } : item.network,
                      item.dex
                    ].map(e => {
                      return {
                        ...(e || {}),
                        icon: e?.logo
                      } as nodeItem
                    })}
                  />
                  <div
                    class="truncate"
                    title={`${item.tokenPair[0]?.symbol || '--'}/${
                      item.tokenPair[1]?.symbol || '--'
                    }`}
                    onClick={() => this.handleRowClick(item)}
                  >
                    <strong class="text-color2">{item.tokenPair[0]?.symbol || '--'}</strong>
                    <span class="text-color3">/ {item.tokenPair[1]?.symbol || '--'}</span>
                  </div>

                  <span
                    class={`${
                      item.status ? 'bg-color-up' : 'bg-color-down'
                    } rounded-full h-1 ml-2 w-1 overflow-hidden`}
                  ></span>
                  <span class={`${item.status ? 'text-color-up' : 'text-color-down'} ml-1`}>
                    {item.status ? 'Active' : 'Disable'}
                  </span>
                </div>
                <div class="mt-1 text-color3">
                  {getLableFromType(item.alertType)}
                  <span class="mx-1">{getTargetFromValue(item.alertValue, item.alertType)}</span>
                  {getTriggerFromTime(item.status, item.updateTime)}
                </div>
              </div>
              <SettingOutlined
                class="cursor-pointer h-4 ml-1 text-color3 w-4 hover:text-primary"
                onClick={() => (this.currentEditPairId = item.pairId)}
              />
              <DeleteOutlined
                class="cursor-pointer h-4 ml-1 text-color3 w-4 hover:text-error"
                onClick={() => this.$emit('delete', item)}
              />
            </div>
            {this.currentEditPairId === item.pairId && (
              <AlertSetForm
                inline
                values={item}
                onConfirm={this.handleEdit}
                onCancel={() => {
                  this.currentEditPairId = undefined
                }}
              />
            )}
          </li>
        ))}
      </ul>
    )
  }
})
