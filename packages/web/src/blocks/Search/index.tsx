import { useEventBus } from '@vueuse/core'
import { UInput } from '@wedex/components'
import { ExpandOutlined, ReduceRightOutlined } from '@wedex/icons'
import { defineComponent, ref, computed } from 'vue'
import Empty from './components/Empty'
import SearchList from './components/SearchList'
import { useGlobalConfigStore } from '@/stores'

export default defineComponent({
  name: 'Search',
  props: {
    embedMode: {
      type: Boolean
    }
  },
  emits: ['change', 'cancel'],
  setup() {
    const globalConfigStore = useGlobalConfigStore()
    const bus = useEventBus<string>('extentionBar')
    const inputValue = ref()

    const triggerDetailHide = () => {
      bus.emit('hideEmbed')
    }

    const ClassStatic = {
      layout: globalConfigStore.isLargeScreen ? 'flex flex-col h-full' : '',
      cont: globalConfigStore.isLargeScreen ? 'flex-1' : ''
    }

    const isExpand = computed(() => globalConfigStore.currentExpand === 'right')

    return {
      inputValue,
      globalConfigStore,
      triggerDetailHide,
      ClassStatic,
      isExpand
    }
  },
  render() {
    const handleToggle = () => {
      if (this.isExpand) {
        this.globalConfigStore.currentExpand = 'left'
      } else {
        this.globalConfigStore.currentExpand = 'right'
      }
    }
    const iconClass = 'h-5 w-5 text-color2 hover:text-primary'

    return (
      <div class={`${this.ClassStatic.layout} relative overflow-hidden ${this.$attrs.class || ''}`}>
        {this.globalConfigStore.isLargeScreen ? (
          <div class="cursor-pointer -top-0.5 -left-0.5 absolute" onClick={handleToggle}>
            {this.isExpand ? (
              <ReduceRightOutlined class={iconClass} />
            ) : (
              <ExpandOutlined class={iconClass} />
            )}
          </div>
        ) : null}
        <div class="border-color-border flex border-b-1 h-16 items-center overflow-hidden">
          <UInput
            class="font-bold flex-1 mx-3"
            style={{
              '--n-border': 0,
              '--n-border-focus': 0,
              '--n-box-shadow-focus': 'none',
              background: 'none'
            }}
            autofocus
            placeholder="Search by token、pair or address"
            value={this.inputValue}
            clearable={true}
            onUpdate:value={(value: string) => {
              this.inputValue = value
              this.triggerDetailHide()
            }}
            onKeyup={(e: any) => (e.key === 'Escape' ? (this.inputValue = '') : null)}
            onFocus={this.triggerDetailHide}
            v-slots={{
              suffix: () =>
                this.embedMode ? (
                  <span
                    class="cursor-pointer hover:text-primary"
                    onClick={() => this.$emit('cancel')}
                  >
                    Cancel
                  </span>
                ) : (
                  ''
                )
            }}
          />
        </div>
        <div class={`${this.ClassStatic.cont} relative overflow-hidden`}>
          {this.inputValue ? (
            <SearchList
              keywords={this.inputValue}
              onChange={this.embedMode ? (row: any) => this.$emit('change', row) : undefined}
            />
          ) : (
            <Empty
              onChange={this.embedMode ? (row: any) => this.$emit('change', row) : undefined}
            />
          )}
        </div>
      </div>
    )
  }
})
