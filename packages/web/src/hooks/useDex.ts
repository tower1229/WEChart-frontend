import { ref, computed } from 'vue'
import { services } from '@/services'
import type { ApiDocuments } from '@/services/a2s.namespace'

const list = ref<Record<string, ApiDocuments.proto_DEXResponse[]>>({})
let controller: any = null
const loading = ref(false)

export function useDex() {
  const getData = async (chains?: string[], ad?: number, reload?: boolean) => {
    if (loading.value) {
      if (controller) {
        console.log(999999999999, controller)
        controller.abort()
      }
    }
    controller = new AbortController()
    const chainsKey = [chains?.join(',') || 'all', ad || 0, reload || false].join('-')
    if (Array.isArray(list.value[chainsKey]) && !reload) {
      return list.value[chainsKey]
    } else {
      loading.value = true
      const { error, data } = await services['DEX@get-dex-list']({
        chains,
        ad,
        signal: controller.signal
      } as any)

      controller = null

      if (!error) {
        list.value[chainsKey] = data?.list || []
      } else {
        list.value[chainsKey] = []
      }
      loading.value = false
      return list.value[chainsKey]
    }
  }

  const getDexById = (id: string) => {
    return computed(() => {
      const totalList = Object.keys(list.value)
        .map(e => list.value[e])
        .flat()
      return totalList.find(item => item.id === id)
    })
  }

  return {
    get: getData,
    getDexById
  }
}
