import { UPopover, UInput, UButton, UPagination } from '@wedex/components'
import { ArrowDownOutlined } from '@wedex/icons'
import { defineComponent, PropType, ref, computed, watch } from 'vue'
import Overlap from '@/components/Overlap'
import { useGlobalConfigStore } from '@/stores'

export type MultiSelectorValueType = number | string
export type MultiSelectorOptionType = {
  label: string
  value?: MultiSelectorValueType
  icon?: string
}

export { default as NetworkSelector } from './NetworkSelector'

export { default as DexSelector } from './DexSelector'

export { default as DexShowcase } from './DexShowcase'
export { default as ChainShowcase } from './ChainShowcase'

export default defineComponent({
  name: 'MultiSelector',
  props: {
    class: {
      type: String
    },
    value: {
      type: Array as PropType<MultiSelectorValueType[]>
    },
    options: {
      type: Array as PropType<MultiSelectorOptionType[]>,
      default() {
        return []
      }
    },
    topOptions: {
      type: Array as PropType<MultiSelectorOptionType[]>,
      default() {
        return []
      }
    },
    placeholder: {
      type: String,
      default: 'Please Select'
    },
    customRender: {
      type: Function as PropType<
        (values: MultiSelectorValueType[], valueObjs: MultiSelectorOptionType[]) => any
      >
    },
    pageSize: {
      type: Number
    }
  },
  emits: ['change'],
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const tipRef = ref()
    const optionSelectedMap = ref<{ [key: MultiSelectorValueType]: any }>({})
    const searchKeywords = ref('')

    const optionSelect = computed(() => {
      return Object.keys(optionSelectedMap.value)
    })

    const handleOptionClick = (option: MultiSelectorOptionType) => {
      if (option.value === null || option.value === undefined) {
        optionSelectedMap.value = {}
      } else if (optionSelectedMap.value[option.value]) {
        delete optionSelectedMap.value[option.value]
      } else {
        optionSelectedMap.value[option.value] = option
      }
    }

    const finnalOptions = computed<MultiSelectorOptionType[]>(() => {
      if (searchKeywords.value.length) {
        const pattern = new RegExp(searchKeywords.value.toLowerCase())
        return props.options.filter(opt => pattern.test(opt.label.toLowerCase()))
      }
      return props.options
    })

    const pageIndex = ref(1)
    const finnalPageSize = computed(
      () => props.pageSize || (globalConfigStore.isLargeScreen ? 15 : 10)
    )
    const listData = computed<MultiSelectorOptionType[]>(() => {
      if (finnalOptions.value.length > finnalPageSize.value) {
        return finnalOptions.value.slice(
          Math.max(0, pageIndex.value - 1) * finnalPageSize.value,
          pageIndex.value * finnalPageSize.value
        )
      } else {
        pageIndex.value = 1
        return finnalOptions.value
      }
    })

    const handleSave = () => {
      ctx.emit('change', optionSelect.value)
      tipRef.value && tipRef.value.setShow?.(false)
    }

    const syncPropValue = () => {
      if (props.value?.length) {
        const result: { [key: MultiSelectorValueType]: any } = {}
        props.value.map(key => {
          const targetIndex = props.options.findIndex(opt => String(opt.value) === String(key))
          if (key !== null && targetIndex !== -1) {
            result[key] = props.options[targetIndex]
          }
        })
        optionSelectedMap.value = result
      } else {
        optionSelectedMap.value = {}
      }
    }

    const handleClose = () => {
      syncPropValue()
    }

    watch([() => props.value, () => props.options], syncPropValue, {
      immediate: true,
      deep: true
    })

    return {
      globalConfigStore,
      tipRef,
      optionSelectedMap,
      optionSelect,
      handleOptionClick,
      searchKeywords,
      finnalOptions,
      listData,
      pageIndex,
      finnalPageSize,
      handleSave,
      handleClose
    }
  },
  render() {
    const renderLableFromValues = () => {
      if (this.optionSelect.length) {
        return this.optionSelect.map(val => this.optionSelectedMap[val].label)
      }
      return this.placeholder
    }

    return (
      <UPopover
        ref={ref => (this.tipRef = ref)}
        trigger="click"
        placement={this.globalConfigStore.isLargeScreen ? 'bottom' : 'bottom-start'}
        raw={true}
        arrowStyle={{ background: this.globalConfigStore.theme === 'dark' ? '#2C3138' : '#F5F5F5' }}
        contentStyle={{
          boxShadow: '0 3px 6px -4px #0000001f, 0 6px 16px 0 #00000014, 0 9px 28px 8px #0000000d'
        }}
        on-update:show={(show: boolean) => !show && this.handleClose()}
        v-slots={{
          trigger: () => (
            <div
              class={`cursor-pointer flex items-center select-none hover:text-primary ${this.class}`}
            >
              <div class="px-1">
                {typeof this.customRender === 'function'
                  ? this.customRender(
                      this.optionSelect,
                      this.optionSelect.map(key => this.optionSelectedMap[key])
                    )
                  : renderLableFromValues()}
              </div>
              <ArrowDownOutlined class="h-3 w-3" />
            </div>
          ),
          default: () => (
            <div
              class={`border border-color-border rounded bg-bg2 text-xs min-h-30 ${
                this.globalConfigStore.isLargeScreen ? 'w-90' : 'w-70'
              } p-5 text-color3`}
            >
              <div>
                <UInput
                  class="mb-5"
                  size="small"
                  value={this.searchKeywords}
                  on-update:value={(value: string) => (this.searchKeywords = value.trim())}
                  clearable
                />
              </div>
              {/* top position */}
              {this.$slots.top && <div class="mb-2">{this.$slots.top()}</div>}
              {/* topOptions */}
              {this.topOptions.length ? (
                <ul
                  class={`mb-5 grid gap-2.5 ${
                    this.globalConfigStore.isLargeScreen ? 'grid-cols-3' : 'grid-cols-2'
                  }`}
                >
                  {this.topOptions.map((option: MultiSelectorOptionType) => (
                    <li
                      class={`flex items-center justify-center cursor-pointer select-none bg-bg3 rounded-sm text-color1 hover:bg-primary-bg pl-2 pr-1 h-6 ${
                        (option.value !== null &&
                          option.value !== undefined &&
                          this.optionSelectedMap[option.value]) ||
                        (!this.optionSelect.length &&
                          (option.value === null || option.value === undefined))
                          ? '!bg-primary-bg !text-primary'
                          : ''
                      }`}
                      onClick={() => this.handleOptionClick(option)}
                    >
                      {option.icon && <Overlap nodes={[option]} />}
                      <span class="flex-1 ml-1 truncate" title={option.label}>
                        {option.label}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {/* list */}
              {this.$slots.total && <div class="mb-2">{this.$slots.total()}</div>}
              <ul
                class={`mb-5 grid gap-2.5 ${
                  this.globalConfigStore.isLargeScreen ? 'grid-cols-3' : 'grid-cols-2'
                }`}
              >
                {this.listData.map((option: MultiSelectorOptionType) => (
                  <li
                    class={`flex items-center justify-center cursor-pointer select-none bg-bg3 rounded-sm text-color1 hover:bg-primary-bg pl-2 pr-1 h-6 ${
                      (option.value !== null &&
                        option.value !== undefined &&
                        this.optionSelectedMap[option.value]) ||
                      (!this.optionSelect.length &&
                        (option.value === null || option.value === undefined))
                        ? '!bg-primary-bg !text-primary'
                        : ''
                    }`}
                    onClick={() => this.handleOptionClick(option)}
                  >
                    {option.icon && <Overlap nodes={[option]} />}
                    <span class="flex-1 ml-1 truncate" title={option.label}>
                      {option.label}
                    </span>
                  </li>
                ))}
              </ul>
              {this.finnalOptions.length > this.finnalPageSize && (
                <UPagination
                  v-model:page={this.pageIndex}
                  pageSize={this.finnalPageSize}
                  itemCount={this.options.length}
                  pageSlot={5}
                  style={{ margin: '0 auto 10px', justifyContent: 'center' }}
                />
              )}
              <div class="flex justify-end">
                <UButton
                  type="primary"
                  ghost
                  size="small"
                  class="px-5"
                  onClick={() => this.handleSave()}
                >
                  Save
                </UButton>
              </div>
            </div>
          )
        }}
      />
    )
  }
})
