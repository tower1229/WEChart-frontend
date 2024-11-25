import { defineComponent, ref } from 'vue'
import style from './HeaderTagFilter.module.css'
import { DataListParamsType } from '@/pages/index'
import { useGlobalConfigStore } from '@/stores'

export const getAgeUpdate = (type: number) => {
  const updateParams: DataListParamsType = {
    liquidityMin: undefined,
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
    page: 1
  }
  // pairAgeMax unit : seconds
  switch (type) {
    case 1:
      updateParams.pairAgeMax = 5 * 60
      break
    case 2:
      updateParams.pairAgeMax = 30 * 60
      break
    case 3:
      updateParams.pairAgeMax = 1 * 60 * 60
      break
    case 4:
      updateParams.pairAgeMax = 4 * 60 * 60
      break
    case 5:
      updateParams.pairAgeMax = 12 * 60 * 60
      break
    case 6:
      updateParams.pairAgeMax = 24 * 60 * 60
      break
    default:
      updateParams.pairAgeMax = undefined
  }
  return updateParams
}

export default defineComponent({
  name: 'HeaderAgeFilter',
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()

    const optionsData = ref([
      {
        label: 'All',
        value: 0
      },
      {
        label: 'Latest 5mins',
        value: 1
      },
      {
        label: 'Latest 30mins',
        value: 2
      },
      {
        label: 'Latest 1h',
        value: 3
      },
      {
        label: 'Latest 4h',
        value: 4
      },
      {
        label: 'Latest 12h',
        value: 5
      },
      {
        label: 'Latest 24h',
        value: 6
      }
    ])

    const handleUpdate = (trendType: number) => {
      filterValue.value = trendType
      const updateParams = getAgeUpdate(trendType)
      Object.assign(globalConfigStore.DataListParams, updateParams)
    }

    const filterValue = ref(0)

    return {
      optionsData,
      handleUpdate,
      filterValue
    }
  },
  render() {
    return (
      <ul class="flex items-center">
        {this.optionsData.map((item, index: number) => (
          <li
            class={[
              style.subNavItem,
              `${this.filterValue === item.value ? style.subNavItemCur : ''}`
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
