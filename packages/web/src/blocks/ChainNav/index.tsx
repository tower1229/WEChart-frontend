import { MenuOpenOutlined, MenuCloseOutlined } from '@wedex/icons'
import { defineComponent, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import watchlistIco from '@/assets/watchlist.png'
import { setChannelFilter } from '@/blocks/DataView/MainHeader'
import { MultiSelectorOptionType } from '@/components/MultiSelector'
import Overlap from '@/components/Overlap'
import { useNetwork } from '@/hooks'
import { useGlobalConfigStore } from '@/stores'

export default defineComponent({
  name: 'ChainNav',
  emits: ['close'],
  props: {
    embeded: {
      type: Boolean
    }
  },
  setup(props, ctx) {
    const networkHook = useNetwork()
    const globalConfigStore = useGlobalConfigStore()
    const router = useRouter()

    const isOpen = ref(false)
    const networksOptions = computed<MultiSelectorOptionType[]>(() => [
      {
        label: 'Watchlist',
        value: 7,
        icon: watchlistIco
      },
      ...networkHook.list.value.map(item => {
        return {
          label: item.name as string,
          value: item.chainName,
          icon: item.logo,
          logoStyle: item.logoStyle
        }
      })
    ])

    const handleMainNavClick = (item: any) => {
      if (item.link) {
        window.open(item.link)
      } else {
        router.push(
          `${globalConfigStore.mobileRoutePrefix}/${item.name.replaceAll(' ', '').toLowerCase()}${
            window.location.search
          }`
        )
      }
    }

    const routeWithChainsAndDexs = (chains: string[], dexs: string[]) => {
      if (!dexs.length && !chains.length) {
        router.push(`${globalConfigStore.mobileRoutePrefix}/${window.location.search}`)
      } else {
        router.push(
          `${globalConfigStore.mobileRoutePrefix}/${
            chains?.length ? chains.join(',').toLowerCase() : 'all'
          }${dexs.length ? '/dex/' + dexs.join(',').toLowerCase() : ''}${window.location.search}`
        )
      }
    }

    const handleChainNavClick = (item: MultiSelectorOptionType) => {
      if (typeof item.value === 'number') {
        handleMainNavClick({
          name: item.label
        })
      } else {
        const updateParams = {
          chains: [],
          dexs: [],
          or: undefined,
          sortType: undefined,
          sortBy: undefined,
          channelType: 0,
          page: 1,
          size: undefined,
          disablePaginate: false,
          ...setChannelFilter(2, globalConfigStore.DataListParams.timeInterval as string)
        }
        Object.assign(globalConfigStore.DataListParams, updateParams)
        setTimeout(() => {
          routeWithChainsAndDexs([((item.value || item.label) as string).toLowerCase()], [])
        }, 0)
      }
      ctx.emit('close')
    }

    return {
      isOpen,
      networksOptions,
      handleChainNavClick,
      globalConfigStore
    }
  },
  render() {
    const cellClass = 'rounded cursor-pointer h-8 flex items-center mb-1'
    const iconClass = 'w-6 h-6'
    const isActive = (item: MultiSelectorOptionType) => {
      if (typeof item.value === 'number') {
        return this.globalConfigStore.DataListParams.channelType === item.value
      } else {
        return (
          this.globalConfigStore.DataListParams.channelType === 0 &&
          this.globalConfigStore.DataListParams.chains?.includes(
            ((item.value || item.label) as string).toLowerCase()
          )
        )
      }
    }

    return (
      <div class={'flex flex-col w-11 z-99 relative select-none ' + (this.$attrs.class || '')}>
        <div
          class={
            'absolute left-0 top-0 h-full flex flex-col border-r-1 border-color-border' +
            (this.embeded ? ' w-full' : this.isOpen ? ' w-52 bg-color-body' : ' w-11')
          }
        >
          {/* toggle */}
          {
            <div
              class={
                cellClass + (this.embeded ? '  !h-14 mb-0' : ' !h-10') + ' pl-2.5 hover:text-color1'
              }
              onClick={() => {
                this.isOpen = !this.isOpen
                this.$emit('close')
              }}
            >
              {this.isOpen ? (
                <MenuCloseOutlined class={iconClass} />
              ) : (
                <MenuOpenOutlined class={iconClass} />
              )}
            </div>
          }
          {/* list */}
          <ul class="border-color-border border-t-1 flex-1 p-1 overflow-y-auto hide-scroll">
            {this.networksOptions.map(item => (
              <li
                class={
                  cellClass +
                  ' hover:bg-color-hover' +
                  (this.embeded || this.isOpen ? ' px-1.5' : ' justify-center') +
                  (isActive(item) ? ' bg-color-hover' : '')
                }
                title={item.label}
                onClick={() => !isActive(item) && this.handleChainNavClick(item)}
              >
                <Overlap
                  localIcon={item.label === 'Watchlist'}
                  nodes={[item]}
                  class={'rounded-full overflow-hidden ' + iconClass}
                />
                {this.embeded || this.isOpen ? (
                  <strong class="text-sm ml-3 text-color1 truncate">{item.label}</strong>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </div>
    )
  }
})
