import { useNetwork, useElementSize, useEventBus } from '@vueuse/core'
import { UBadge } from '@wedex/components'
import {
  SearchOutlined,
  RocketOutlined,
  WalletOutlined,
  PenOutlined,
  MultiOutlined,
  NotificationOutlined,
  ThemeDarkOutlined,
  ThemeLightOutlined,
  TelegramFilled,
  DiscordFilled,
  TwitterFilled,
  OnlineOutlined,
  OfflineOutlined
} from '@wedex/icons'
import { defineComponent, ref, computed, nextTick, watch } from 'vue'
import Alerts from '@/blocks/Alerts'
import { FunctionKey } from '@/blocks/Alerts/index'
import EmbeddedBlock from '@/blocks/DataDetail/components/EmbeddedBlock'
import MultiChart from '@/blocks/MultiChart'
import Notebook from '@/blocks/Notebook'
import Portfolio from '@/blocks/Portfolio'
import Search from '@/blocks/Search'
// import WatchList from '@/blocks/WatchList'
import { usePair, useCustomDataSync } from '@/hooks'

import { useGlobalConfigStore, useUserStore } from '@/stores'
//
const iconClass = 'w-full h-full align-top'

export default defineComponent({
  name: 'ExtentionBar',
  setup() {
    const Pair = usePair()
    const globalConfigStore = useGlobalConfigStore()
    const userStore = useUserStore()
    const currentExtention = ref<string | null>('Search')
    const bus = useEventBus<string>('extentionBar')
    const NetworkState = useNetwork()

    const alertsListStore = useCustomDataSync(FunctionKey)
    const alertActiveLength = computed(
      () => alertsListStore.list.value?.filter(e => e.status === 1).length || 0
    )

    const componentsMap = computed<{
      [key: string]: any
    }>(() => {
      return {
        Search: {
          component: <Search />,
          icon: <SearchOutlined class={iconClass} />,
          action: () => {
            if (globalConfigStore.currentExpand === 'right') {
              globalConfigStore.currentExpand = 'left'
            }
          }
        },
        RocketOutlined: {
          icon: <RocketOutlined class={iconClass} />,
          action: () => {
            window.open(`${import.meta.env.VITE_LAUNCH_URL}`)
          }
        },
        Portfolio: {
          component: <Portfolio />,
          icon: <WalletOutlined class={iconClass} />,
          action: () => {
            if (globalConfigStore.currentExpand === 'right') {
              globalConfigStore.currentExpand = 'left'
            }
          }
        },
        Notebook: {
          component: <Notebook />,
          icon: <PenOutlined class={iconClass} />
        },
        MultiChart: {
          component: <MultiChart />,
          icon: <MultiOutlined class={iconClass} />,
          action: () => {
            globalConfigStore.currentExpand = 'right'
          }
        },
        Alerts: {
          component: <Alerts />,
          icon: <NotificationOutlined class={iconClass} />,
          badge() {
            return (
              <UBadge
                value={alertActiveLength.value}
                class="transform -top-1 -right-1 scale-80 absolute"
              />
            )
          },
          action: () => {
            if (globalConfigStore.currentExpand === 'right') {
              globalConfigStore.currentExpand = 'left'
            }
          }
        },
        Theme: {
          icon:
            globalConfigStore.theme === 'dark' ? (
              <ThemeLightOutlined class={iconClass} />
            ) : (
              <ThemeDarkOutlined class={iconClass} />
            ),
          action: () => {
            globalConfigStore.switchTheme()
          }
        }
      }
    })

    const EmbeddedBlockRef = ref()

    const detailLoaded = ref(true)
    watch(
      () => Pair.detail?.value,
      () => {
        detailLoaded.value = false
        nextTick(() => (detailLoaded.value = true))
      }
    )
    // share
    const shareTypes = [
      {
        title: 'twitter',
        icon: <TwitterFilled class={iconClass} />,
        link: 'https://twitter.com/WEconomyNetwork'
      },
      {
        title: 'telegram',
        icon: <TelegramFilled class={iconClass} />,
        link: 'https://t.me/WEconomyNetwork'
      },
      {
        title: 'discord',
        icon: <DiscordFilled class={iconClass} />,
        link: 'https://discord.com/invite/zyM3G4pUCc'
      }
      // {
      //   title: 'exit',
      //   icon: <ExitFilled class={iconClass} />,
      //   action: () => {
      //     this.userStore.logout()
      //   }
      // }
    ]

    const wrapDom = ref()
    const { height } = useElementSize(wrapDom)
    const embedMaxHeight = computed(() => (height.value ? height.value - 64 : 0))

    bus.on((event: string) => {
      switch (event) {
        case 'hideEmbed':
          EmbeddedBlockRef.value && EmbeddedBlockRef.value.hide()
          break
        default:
          break
      }
    })

    return {
      EmbeddedBlockRef,
      currentPairId: Pair.currentPairId,
      globalConfigStore,
      currentExtention,
      userStore,
      NetworkState,
      componentsMap,
      detailLoaded,
      shareTypes,
      wrapDom,
      embedMaxHeight
    }
  },
  render() {
    const toggleExtention = (name: string) => {
      if (this.currentExtention !== name) {
        this.currentExtention = name
      }
      this.EmbeddedBlockRef && this.EmbeddedBlockRef.hide()
    }

    return (
      <div class="border-color-border flex border-l-1" ref={ref => (this.wrapDom = ref)}>
        <div class="flex flex-col flex-1 overflow-hidden">
          <div class="flex-1 min-h-14 overflow-hidden">
            {this.currentExtention &&
              this.componentsMap &&
              this.componentsMap[this.currentExtention].component}
          </div>
          {this.globalConfigStore.currentExpand === 'center' && this.detailLoaded && (
            <EmbeddedBlock
              maxHeight={this.embedMaxHeight}
              pairId={this.currentPairId}
              ref={ref => (this.EmbeddedBlockRef = ref)}
            />
          )}
        </div>
        {/* icons */}
        <div class="border-color-border flex flex-col border-l-1 w-11">
          <div class="flex-1 overflow-hidden">
            {this.componentsMap &&
              Object.keys(this.componentsMap).map((key: string) => (
                <div
                  class={`relative rounded-sm cursor-pointer mx-auto h-8 my-3 text-center text-color3 leading-8  w-8 hover:bg-bg2 hover:text-color1 ${
                    this.currentExtention === key ? '!bg-primary-bg !text-primary' : ''
                  }`}
                  onClick={() => {
                    this.componentsMap[key].component && toggleExtention(key)
                    typeof this.componentsMap[key].action === 'function' &&
                      this.componentsMap[key].action()
                  }}
                >
                  <div class={`h-5 w-5 inline-block align-middle -mt-[2px]`}>
                    {this.componentsMap[key].icon}
                  </div>
                  {this.componentsMap[key].badge && this.componentsMap[key].badge()}
                </div>
              ))}
          </div>
          {/* links */}
          {this.shareTypes.map((item: any) => (
            <div
              class="rounded-sm cursor-pointer mx-auto h-8 my-2 text-center text-color3 leading-8  w-8 hover:bg-bg2 hover:text-color1"
              title={item.title}
              onClick={() =>
                typeof item.action === 'function'
                  ? item.action()
                  : item.link
                  ? window.open(item.link)
                  : null
              }
            >
              <div class={`h-5 w-5 inline-block align-middle -mt-[2px]`}>{item.icon}</div>
            </div>
          ))}
          <div class={`h-10 text-center leading-10`}>
            {this.NetworkState.isOnline.value ? (
              <OnlineOutlined class="w-5" />
            ) : (
              <OfflineOutlined class="w-5" />
            )}
          </div>
        </div>
      </div>
    )
  }
})
