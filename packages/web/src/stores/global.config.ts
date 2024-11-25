import { useMediaQuery, useStorage } from '@vueuse/core'
import { defineStore } from 'pinia'
import { TradingDataItem } from '@/components/TradingDataList'
import { DataListParamsType } from '@/pages/index'
import { urlParams } from '@/utils/static'

export type GlobalConfigState = {
  // current theme, default: light
  theme: 'light' | 'dark'
  currentExpand: 'left' | 'center' | 'right'
  DataListParams: DataListParamsType
  DataListCache: TradingDataItem[]
  saveListState: boolean
  routeInitMark: boolean
  currentFromSearch: boolean
}

const localData = useStorage(
  'globalConfig',
  localStorage.getItem('globalConfig')
    ? JSON.parse(localStorage.getItem('globalConfig') as string)
    : {},
  localStorage
)
export const isLargeScreen = useMediaQuery('(min-width: 1024px)')

export const useGlobalConfigStore = defineStore('globalConfig', {
  state: (): GlobalConfigState => ({
    theme: localData.value?.theme || 'dark',
    currentExpand: 'left',
    DataListParams: {
      chains: urlParams.chains ? (urlParams.chains as string).split(',') : [],
      dexs: urlParams.dexs ? (urlParams.dexs as string).split(',') : [],
      page: 1,
      timeInterval: '24h',
      categories: urlParams.c ? [urlParams.c as string] : [],
      channelType: 4,
      rankType: -1,
      rankBy: 'pairReportIM.lastTxAt',
      disablePaginate: false,
      trendType: 2,
      viewsMin: 0
    },
    DataListCache: [],
    saveListState: false,
    routeInitMark: true,
    currentFromSearch: false
  }),
  getters: {
    isLargeScreen: () => isLargeScreen.value,
    defaultPageSize: () => (isLargeScreen.value ? 50 : 20),
    mobileRoutePrefix: () => (isLargeScreen.value ? '' : '/m')
  },
  actions: {
    switchTheme() {
      this.theme = this.theme === 'light' ? 'dark' : 'light'
      localData.value.theme = this.theme
    }
  }
})
