import { UPopover } from '@wedex/components'
import { StarOutlined, StarFilled } from '@wedex/icons'
import { defineComponent, ref, computed } from 'vue'
import { FunctionKey } from '@/blocks/WatchList/index'
import { useCustomDataSync } from '@/hooks'
import { useGlobalConfigStore } from '@/stores'

export default defineComponent({
  name: 'AddToWatchList',
  props: {
    pairId: {
      type: String,
      required: true
    },
    iconClass: {
      type: String,
      default: `h-6 w-6`
    }
  },
  setup(props) {
    const globalConfigStore = useGlobalConfigStore()
    const tipRef = ref()
    const watchListStore = useCustomDataSync(FunctionKey)

    const addToWatchList = (item: any, isInList?: boolean) => {
      if (isInList) {
        item.list = (item.list || []).filter((e: any) => e.pairId !== props.pairId)
      } else {
        item.list = (item.list || []).concat({
          pairId: props.pairId
        })
      }

      watchListStore.update(item)

      tipRef.value && tipRef.value.setShow?.(false)
    }

    const isInWatch = computed(() =>
      watchListStore.inited.value
        ? !!watchListStore.findWatchListByPiarid(props.pairId)?.length
        : false
    )

    return {
      globalConfigStore,
      tipRef,
      watchListStore,
      addToWatchList,
      isInWatch
    }
  },
  render() {
    const iconClass = ' pointer-events-none'

    return (
      <UPopover
        ref={ref => (this.tipRef = ref)}
        trigger="click"
        placement="bottom"
        raw={true}
        arrowStyle={{ background: '--u-bg-2' }}
        contentStyle={{
          transform: this.globalConfigStore.isLargeScreen ? 'translateX(14px)' : '',
          boxShadow: '0 3px 6px -4px #0000001f, 0 6px 16px 0 #00000014, 0 9px 28px 8px #0000000d'
        }}
        v-slots={{
          trigger: () => {
            return (
              <div
                class={`leading-0 cursor-pointer ignoreClick hover:opacity-80 transition ${
                  this.$attrs.class || ''
                }`}
              >
                {this.isInWatch ? (
                  <StarFilled
                    class={`${iconClass} text-primary text-color3 hover:text-primary ${this.iconClass}`}
                  />
                ) : (
                  <StarOutlined
                    class={`${iconClass} text-color3 hover:text-primary ${this.iconClass}`}
                  />
                )}
              </div>
            )
          },
          default: () => (
            <div class="border border-color-border rounded bg-bg2 text-xs p-2 text-color3 w-25 <lg:text-base <lg:w-30">
              <ul>
                {(this.watchListStore.list.value || []).map((item: any, index: number) => {
                  const isInList = this.watchListStore
                    .findWatchListByPiarid(this.pairId)
                    ?.find((e: any) => e.id === item.id)
                  return (
                    <li
                      class={`h-8 flex items-center cursor-pointer hover:text-primary ${
                        isInList ? 'text-primary font-700' : ''
                      }`}
                      onClick={() => this.addToWatchList(item, isInList)}
                    >
                      {isInList ? (
                        <StarFilled class="h-4 mr-1 w-4" />
                      ) : (
                        <StarOutlined class="h-4 mr-1 w-4" />
                      )}
                      <div class="flex-1 truncate" title={item.title}>
                        {item.title}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        }}
      />
    )
  }
})
