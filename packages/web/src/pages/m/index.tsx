import { defineComponent, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DataList from '@/blocks/DataView/DataList'
import MainFooter from '@/blocks/DataView/MainFooter'
import { default as MainHeader, mainNavs, setChannelFilter } from '@/blocks/DataView/MainHeader'
import Launchpool from '@/blocks/Launchpool'
import PairCaroucel from '@/blocks/PairCaroucel'
import WatchList from '@/blocks/WatchList'
import TopHeader from '@/pages/m/components/TopHeader'
import { useGlobalConfigStore } from '@/stores'
import { urlParams } from '@/utils/static'

export default defineComponent({
  name: 'MobileIndex',
  setup() {
    const route = useRoute()
    const router = useRouter()
    const globalConfigStore = useGlobalConfigStore()

    watch(
      () => route.params,
      () => {
        console.log('m index', route.params)
        if (globalConfigStore.isLargeScreen) {
          // redirect to PC
          if (route.params.network && route.params.dexParameter) {
            // filter dex
            router.replace(
              `${globalConfigStore.mobileRoutePrefix}/${route.params.network}/dex/${route.params.dexParameter}${window.location.search}`
            )
          } else if (route.params.network) {
            router.replace(
              `${globalConfigStore.mobileRoutePrefix}/${route.params.network}${window.location.search}`
            )
          } else {
            // home page
            router.replace(`${globalConfigStore.mobileRoutePrefix}/${window.location.search}`)
          }
        } else {
          if (route.params.network && route.params.dexParameter) {
            // update chain
            if (globalConfigStore.DataListParams.chains?.join(',') !== route.params.network) {
              globalConfigStore.DataListParams.chains =
                route.params.network === 'all' ? [] : (route.params.network as string).split(',')
              globalConfigStore.DataListParams.page = 1
            }
            // filter dex
            if (globalConfigStore.DataListParams.dexs?.join(',') !== route.params.dexParameter) {
              globalConfigStore.DataListParams.dexs = (route.params.dexParameter as string).split(
                ','
              )
              globalConfigStore.DataListParams.page = 1
            }
          } else if (route.params.network) {
            const MainNavItem =
              route.params.network && !Array.isArray(route.params.network)
                ? mainNavs.value.find(
                    item => item.name.replaceAll(' ', '').toLowerCase() === route.params.network
                  )
                : undefined

            if (MainNavItem && globalConfigStore.DataListParams.timeInterval) {
              // main nav
              console.log('trigger main nav', MainNavItem.value)
              const updateParams = {
                or: undefined,
                sortType: undefined,
                sortBy: undefined,
                channelType: MainNavItem.value,
                page: 1,
                size: undefined,
                disablePaginate: false,
                ...setChannelFilter(
                  MainNavItem.value,
                  globalConfigStore.DataListParams.timeInterval
                )
              }
              if (!globalConfigStore.routeInitMark) {
                updateParams.chains = []
                updateParams.dexs = []
                updateParams.categories = []
              }

              Object.assign(globalConfigStore.DataListParams, updateParams)
              if (globalConfigStore.DataListParams.channelType !== 6) {
                delete urlParams.chains
                delete urlParams.dexs
              }
            } else {
              globalConfigStore.DataListParams.dexs = []
              // update chain
              if (globalConfigStore.DataListParams.chains?.join(',') !== route.params.network) {
                Object.assign(globalConfigStore.DataListParams, {
                  chains:
                    route.params.network === 'all'
                      ? []
                      : (route.params.network as string).split(','),
                  page: 1,
                  channelType: 0
                })
              }
            }
          } else {
            // home page
            const updateParams = {
              chains: [],
              dexs: [],
              or: undefined,
              sortType: undefined,
              sortBy: undefined,
              channelType: 4,
              page: 1,
              size: undefined,
              disablePaginate: false,
              ...setChannelFilter(4, globalConfigStore.DataListParams.timeInterval as string)
            }
            Object.assign(globalConfigStore.DataListParams, updateParams)
          }
        }
      },
      {
        immediate: true
      }
    )

    globalConfigStore.$subscribe((mutation, state) => {
      if (mutation.storeId === 'globalConfig') {
        if (!state.DataListParams.size) {
          state.DataListParams.size = globalConfigStore.defaultPageSize
        }
        // sync to url
        if (state.DataListParams.categories?.length) {
          urlParams.c = state.DataListParams.categories?.join(',')
        } else {
          delete urlParams.c
        }
        if (globalConfigStore.DataListParams.channelType === 6) {
          if (globalConfigStore.DataListParams.chains?.length) {
            urlParams.chains = globalConfigStore.DataListParams.chains.join(',')
          }
          if (globalConfigStore.DataListParams.dexs?.length) {
            urlParams.dexs = globalConfigStore.DataListParams.dexs.join(',')
          }
        }
      }
    })

    globalConfigStore.routeInitMark = false

    return {
      globalConfigStore
    }
  },
  render() {
    return (
      <div class="pb-12">
        <TopHeader fixed />
        <PairCaroucel />
        <MainHeader />
        {!this.globalConfigStore.isLargeScreen ? (
          this.globalConfigStore.DataListParams.channelType === 7 ? (
            <WatchList />
          ) : this.globalConfigStore.DataListParams.channelType === 9 ? (
            <Launchpool />
          ) : (
            <DataList />
          )
        ) : null}
        <MainFooter class="bg-color-body right-0 bottom-0 left-0 z-10 fixed" />
      </div>
    )
  }
})
