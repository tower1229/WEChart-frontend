import { UDrawer, USwitch, UBadge } from '@wedex/components'
import {
  SearchOutlined,
  FunctionOutlined,
  HomeOutlined,
  WalletOutlined,
  PenOutlined,
  NotificationOutlined,
  ThemeDarkOutlined,
  ThemeLightOutlined,
  MenuCloseOutlined
} from '@wedex/icons'
import { defineComponent, ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { FunctionKey } from '@/blocks/Alerts/index'
import ChainNav from '@/blocks/ChainNav/index'
import { socialList } from '@/blocks/PairCaroucel/index'
import Overlap from '@/components/Overlap'
import { useCustomDataSync, useNetwork } from '@/hooks'
import { useGlobalConfigStore } from '@/stores'

const iconWrapClass = 'w-5 h-5 leading-0 mx-2'
const menuIconClass = 'w-full h-full align-top'

export default defineComponent({
  name: 'TopHeader',
  props: {
    fixed: {
      type: Boolean
    },
    title: {
      type: String,
      default: ''
    }
  },
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const showMenu = ref(false)
    const router = useRouter()
    const route = useRoute()
    const networkHook = useNetwork()

    const alertsListStore = useCustomDataSync(FunctionKey)
    const alertActiveLength = computed(
      () => alertsListStore.list.value?.filter(e => e.status === 1).length || 0
    )

    const menuList = computed(() => [
      {
        title: 'Home',
        icon: <HomeOutlined class={menuIconClass} />,
        action() {
          if (route.path === '/m') {
            showMenu.value = false
          } else {
            router.push('/m')
          }
        }
      },
      {
        title: 'Notebook',
        icon: <PenOutlined class={menuIconClass} />,
        action() {
          if (route.path === '/m/notebook') {
            showMenu.value = false
          } else {
            router.push('/m/notebook')
          }
        }
      },
      {
        title: 'Portfolio',
        icon: <WalletOutlined class={menuIconClass} />,
        action() {
          if (route.path === '/m/portfolio') {
            showMenu.value = false
          } else {
            router.push('/m/portfolio')
          }
        }
      },
      {
        title: 'Alerts',
        icon: <NotificationOutlined class={menuIconClass} />,
        action() {
          if (route.path === '/m/alerts') {
            showMenu.value = false
          } else {
            router.push('/m/alerts')
          }
        }
      },
      {
        title: globalConfigStore.theme,
        icon:
          globalConfigStore.theme === 'dark' ? (
            <ThemeLightOutlined class={menuIconClass} />
          ) : (
            <ThemeDarkOutlined class={menuIconClass} />
          ),
        suffix() {
          return (
            <USwitch
              value={isLightTheme.value}
              onUpdateValue={(value: boolean) => globalConfigStore.switchTheme()}
            />
          )
        }
      }
    ])

    const isLightTheme = computed(() => globalConfigStore.theme === 'light')

    const handleSearch = () => {
      router.push('/m/search')
    }

    const showChains = ref(false)
    const currentChains = computed(() => {
      if (globalConfigStore.DataListParams.channelType === 0) {
        return networkHook
          .getNetByNames(globalConfigStore.DataListParams.chains || [])
          .map(item => {
            return {
              label: (item.name || '').indexOf(' ') > 1 ? item.chainName?.toUpperCase() : item.name,
              value: item.chainName,
              icon: item.logo,
              logoStyle: item.logoStyle
            }
          })
      } else {
        return []
      }
    })

    const handleHome = () => {
      router.push(`${globalConfigStore.mobileRoutePrefix}/`)
    }

    return {
      showMenu,
      menuList,
      isLightTheme,
      handleSearch,
      alertActiveLength,
      socialList,
      showChains,
      currentChains,
      handleHome
    }
  },
  render() {
    return (
      <div
        class={`bg-color-body border-color-border flex border-b-1 h-14 px-2 z-10 items-center ${
          this.fixed ? 'sticky top-0' : 'relative'
        }`}
      >
        {!this.title && (
          <img
            src="/logo/logo.png"
            class="h-6 mr-2 ml-2 w-6"
            alt="logo"
            onClick={this.handleHome}
          />
        )}
        {this.title && <div class="font-bold text-lg text-color1">{this.title}</div>}
        <div class="flex-1 mx-2"></div>
        {!this.title &&
          this.socialList.map(item => (
            <span class={iconWrapClass} onClick={() => item.link && window.open(item.link)}>
              {item.icon}
            </span>
          ))}
        {typeof this.$slots.extention === 'function' ? this.$slots.extention() : null}
        <div class={iconWrapClass} onClick={this.handleSearch}>
          <SearchOutlined class="h-full w-full" />
        </div>
        <div class={iconWrapClass} onClick={() => (this.showMenu = !this.showMenu)}>
          <FunctionOutlined class="h-full w-full" />
        </div>
        {!this.title && (
          <div
            class="bg-primary-bg rounded cursor-pointer flex text-primary ml-2 py-1 px-1.5 items-center"
            onClick={() => (this.showChains = !this.showChains)}
          >
            <MenuCloseOutlined class="h-5 w-5" />
            {this.currentChains.length ? (
              <Overlap
                nodes={this.currentChains}
                class={'rounded-full overflow-hidden h-4 w-4 mr-0.5'}
              />
            ) : null}
            {this.currentChains[0]?.label || 'Networks'}
          </div>
        )}
        {/* menu Drawer */}
        <UDrawer
          v-model:show={this.showMenu}
          placement="right"
          showMask="transparent"
          style={{
            background: this.isLightTheme ? '#fff' : '#131313',
            boxShadow: '0px 0px 5px rgba(0, 0, 0, 0.5)'
          }}
          width={200}
        >
          <div class="p-4 text-color1">
            <ul>
              {this.menuList.map(item => (
                <li
                  class="flex mt-2 p-2 items-center hover:text-primary"
                  onClick={() => typeof item.action === 'function' && item.action()}
                >
                  <div class="h-5 w-5">{item.icon}</div>
                  <div class="flex-1 mx-2 truncate capitalize">{item.title}</div>
                  {/* alert */}
                  {item.title === 'Alerts' && this.alertActiveLength ? (
                    <UBadge value={this.alertActiveLength} />
                  ) : null}
                  {typeof item.suffix === 'function' && item.suffix()}
                </li>
              ))}
            </ul>
          </div>
        </UDrawer>
        {/* chains Drawer */}
        <UDrawer
          v-model:show={this.showChains}
          placement="right"
          showMask="transparent"
          style={{
            background: this.isLightTheme ? '#fff' : '#131313',
            boxShadow: '0px 0px 5px rgba(0, 0, 0, 0.5)'
          }}
          width={200}
        >
          <ChainNav embeded class="h-full w-auto" onClose={() => (this.showChains = false)} />
        </UDrawer>
      </div>
    )
  }
})
