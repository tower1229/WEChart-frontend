import { defineComponent, ref } from 'vue'
import style from './HeaderTagFilter.module.css'
import { DataListParamsType } from '@/pages/index'
import { useGlobalConfigStore } from '@/stores'

export const getTrendTypeUpdate = (trendType: number) => {
  const updateParams: DataListParamsType = {
    liquidityMax: undefined,
    priceChangeMax: undefined,
    pairAgeMax: undefined,
    pairAgeMin: undefined,
    priceChangeAbsMax: undefined,
    priceChangeAbsMin: undefined,
    priceChangeMin: undefined,
    txnsBuysMax: undefined,
    txnsBuysMin: undefined,
    txnsMax: undefined,
    txnsMin: undefined,
    txnsSellsMax: undefined,
    txnsSellsMin: undefined,
    viewsMax: undefined,
    viewsMin: undefined,
    volumeChangeMax: undefined,
    volumeChangeMin: undefined,
    volumeMax: undefined,
    volumeMin: undefined,
    trendType: trendType,
    rankBy: undefined,
    liquidityMin: 100,
    rankType: -1,
    page: 1
  }

  switch (trendType) {
    case 1:
      // Top Volume
      updateParams.rankBy = `pairReportIM.last24h.volume.total`
      break
    case 2:
      // Top Gainers
      updateParams.rankBy = `pairReportIM.last24h.priceChange`
      updateParams.priceChangeMax = 100000000
      break
    case 3:
      // Top Losers
      updateParams.rankBy = `pairReportIM.last24h.priceChange`
      updateParams.rankType = 1
      break

    default:
  }
  return updateParams
}

export default defineComponent({
  name: 'TrendTypeSelector',
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()

    const optionsData = ref([
      {
        label: 'Top Gainers',
        value: 2
      },
      {
        label: 'Top Losers',
        value: 3
      },
      {
        label: 'Top Volume',
        value: 1
      }
    ])

    const handleUpdate = (trendType: number) => {
      if (globalConfigStore.DataListParams) {
        const updateParams = getTrendTypeUpdate(trendType)
        Object.assign(globalConfigStore.DataListParams, updateParams)
      }
    }

    return {
      optionsData,
      globalConfigStore,
      handleUpdate
    }
  },
  render() {
    return (
      // <USelect
      //   class={`mr-4 min-w-35 selectTransparent !w-auto`}
      //   size="small"
      //   value={this.globalConfigStore.DataListParams?.trendType}
      //   options={this.optionsData.map(item => Object.assign({ style: 'font-size: 12px' }, item))}
      //   onUpdate:value={value => this.handleUpdate(value)}
      // ></USelect>
      <ul class="flex items-center">
        {this.optionsData.map((item, index: number) => (
          <li
            class={[
              style.subNavItem,
              `${
                this.globalConfigStore.DataListParams?.trendType === item.value
                  ? style.subNavItemCur
                  : ''
              }`
            ]}
            onClick={() => this.handleUpdate(item.value)}
          >
            {item.label}
          </li>
        ))}
      </ul>
    )
  }
})
