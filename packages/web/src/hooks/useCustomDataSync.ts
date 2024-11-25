import { useStorage, StorageSerializers } from '@vueuse/core'
import { ref, watch, computed } from 'vue'
import { services } from '@/services'
import { useUserStore } from '@/stores'

const store = ref<Record<string, any>>({})
const storeInitMark = ref<Record<string, string>>({})

const userStore = useUserStore()
const isLogged = computed(() => userStore.logged)

export function useCustomDataSync(functionKey: string) {
  const localStorageData = useStorage(
    functionKey,
    localStorage.getItem(functionKey),
    localStorage,
    { serializer: StorageSerializers.object }
  )
  const loading = ref(false)
  // get list
  const fetchData = (callback?: (list: any[]) => void) => {
    if (!loading.value) {
      loading.value = true
      services['CustomFunction@get-custom-func-list']({
        function: functionKey,
        rankBy: 'index',
        rankType: 1
      })
        .then(res => {
          loading.value = false
          if (res && res.data) {
            store.value[functionKey] = res.data.list
            typeof callback === 'function' && callback(res.data.list)
          } else {
            console.warn('custom api errir', res)
          }
        })
        .catch(() => {
          loading.value = false
        })
    }
  }

  // create item
  const addData = (item: Record<string, any>) => {
    if (!loading.value) {
      loading.value = true
      services['CustomFunction@create-custom-func']({
        function: functionKey,
        item
      })
        .then(res => {
          loading.value = false
          if (res && res.data) {
            // store.value[functionKey] = res.data.list
            // update list
            fetchData()
          } else {
            console.warn('custom api errir', res)
          }
        })
        .catch(() => {
          loading.value = false
        })
    }
  }

  // edit item
  const editData = (item: { id: string } & Record<string, any>) => {
    if (!loading.value) {
      loading.value = true
      services['CustomFunction@update-custom-func']({
        function: functionKey,
        id: item.id,
        item
      })
        .then(res => {
          loading.value = false
          if (res && res.data) {
            store.value[functionKey] = res.data.list
            // update list
            fetchData()
          } else {
            console.warn('custom api errir', res)
          }
        })
        .catch(() => {
          loading.value = false
        })
    }
  }

  // delete item
  const removeData = (id: string) => {
    loading.value = true
    services['CustomFunction@delete-custom-func-item']({
      function: functionKey,
      id
    })
      .then(res => {
        loading.value = false
        if (res && res.data) {
          // update list
          fetchData()
        } else {
          console.warn('custom api errir', res)
        }
      })
      .catch(() => {
        loading.value = false
      })
  }

  const addDataLocal = (item: Record<string, any>) => {
    if (Array.isArray(store.value[functionKey])) {
      store.value[functionKey].push({
        id: `localid_${Math.ceil(Math.random() * 1e8)}`,
        ...item
      })
      localStorageData.value = store.value[functionKey]
    }
  }

  const editDataLocal = (item: { id: string } & Record<string, any>) => {
    const targetIndex = Array.isArray(store.value[functionKey])
      ? store.value[functionKey].findIndex((e: any) => e.id === item.id)
      : -1
    if (targetIndex !== -1 && Array.isArray(store.value[functionKey])) {
      store.value[functionKey][targetIndex] = item
      localStorageData.value = store.value[functionKey]
    }
  }

  const removeDataLocal = (item: { id: string } & Record<string, any>) => {
    const targetIndex = Array.isArray(store.value[functionKey])
      ? store.value[functionKey].findIndex((e: any) => e.id === item.id)
      : -1
    if (targetIndex !== -1 && Array.isArray(store.value[functionKey])) {
      store.value[functionKey].splice(targetIndex, 1)
      localStorageData.value = store.value[functionKey]
    }
  }

  const syncCreateItems = (items: any[], callback?: () => void) => {
    loading.value = true
    const updateTime = new Date().getTime()
    services['CustomFunction@sync-custom-func-items']({
      function: functionKey,
      list: items.map(e => {
        e.updateTime = updateTime
        return e
      })
    })
      .then(res => {
        loading.value = false
        if (res && res.data) {
          typeof callback === 'function' && callback()
          // update list
          fetchData()
        } else {
          console.warn('custom api addItems errir', res)
        }
      })
      .catch(() => {
        loading.value = false
      })
  }

  const syncUpdateItms = (items: any[]) => {
    if (!loading.value) {
      loading.value = true
      services['CustomFunction@save-custom-func-items']({
        function: functionKey,
        list: items
      })
        .then(res => {
          loading.value = false
          if (res && res.data) {
            // update list
            fetchData()
          } else {
            console.warn('custom api addItems errir', res)
          }
        })
        .catch(() => {
          loading.value = false
        })
    }
  }

  // init
  watch(
    () => isLogged.value,
    isLogged => {
      const localData: Record<string, any>[] = (localStorageData.value || []) as Record<
        string,
        any
      >[]
      if (isLogged) {
        if (storeInitMark.value[functionKey] === 'isLogged') {
          // console.warn(`${functionKey} is inited with isLogged`)
          return
        }
        storeInitMark.value[functionKey] = 'isLogged'

        fetchData(list => {
          if (!list.length && Array.isArray(localData) && localData.length) {
            syncCreateItems(localData, () => {
              console.log('sycn to cloud success, clean local data')
              localStorageData.value = null
            })
          }
        })
      } else {
        if (storeInitMark.value[functionKey] === 'unLogged') {
          // console.warn(`${functionKey} is inited with unLogged`)
          return
        }

        if (Array.isArray(localData)) {
          localData.sort((l, r) => (l.index > r.index ? 1 : -1))
          store.value[functionKey] = localData
          storeInitMark.value[functionKey] = 'unLogged'
        } else {
          console.log(`get local ${functionKey} data error: `, localData)
        }
      }
    },
    {
      immediate: true
    }
  )

  // methods
  return {
    loading,
    functionKey,
    inited: computed(() => storeInitMark.value[functionKey]),
    list: computed<any[]>(() => store.value[functionKey]),
    add: (item: Record<string, any>) => {
      const updateTime = new Date().getTime()
      isLogged.value ? addData({ ...item, updateTime }) : addDataLocal({ ...item, updateTime })
    },
    update: (item: { id: string } & Record<string, any>) => {
      const updateTime = new Date().getTime()
      isLogged.value ? editData({ ...item, updateTime }) : editDataLocal({ ...item, updateTime })
    },
    remove: (item: { id: string } & Record<string, any>) => {
      if (item.id) {
        isLogged.value ? removeData(item.id) : removeDataLocal(item)
      } else {
        removeDataLocal(item)
      }
    },
    clear() {
      if (Array.isArray(store.value[functionKey])) {
        store.value[functionKey].forEach(this.remove)
      }
    },
    syncCreateItems,
    sortItms: (list: { index: number }[]) => {
      const updateTime = new Date().getTime()
      const sortList = list.map((e: any, index: number) => {
        e.index = index
        e.updateTime = updateTime
        return e
      })
      if (isLogged.value) {
        syncUpdateItms(sortList)
      } else {
        sortList.forEach(item => {
          editDataLocal({ ...item, updateTime })
        })
      }
    },
    findWatchListByPiarid: (pairId?: string) => {
      return store.value[functionKey]?.filter(
        (item: any) => !!item.list?.find((e: any) => e.pairId === pairId)
      )
    },
    findAlertByPiarid: (pairId?: string) => {
      return store.value[functionKey]?.find((item: any) => item.pairId === pairId)
    }
  }
}
