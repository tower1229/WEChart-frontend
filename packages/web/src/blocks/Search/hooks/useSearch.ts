import { ref } from 'vue'
import { TradingDataItem } from '@/components/TradingDataList'
import { services } from '@/services'

const queryParams = {
  limit: 10
}

const hotPair = ref<TradingDataItem[]>([])
const loading = ref(true)

const getHotPair = async (reload?: boolean) => {
  if (hotPair.value.length && !reload) {
    return
  }
  loading.value = true
  const { error, data } = await services['Pair@get-top-search'](queryParams)
  if (!error) {
    hotPair.value = data.list || []
  }
  loading.value = false
}

export function useSearch() {
  getHotPair()

  return {
    hotPair,
    loading
  }
}
