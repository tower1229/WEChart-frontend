import { defineComponent, PropType, ref, computed } from 'vue'
import {
  default as MultiSelector,
  MultiSelectorOptionType,
  MultiSelectorValueType
} from '@/components/MultiSelector'
import { default as Overlap, nodeItem } from '@/components/Overlap'
import { services } from '@/services'
import type { ApiDocuments } from '@/services/a2s.namespace'

export default defineComponent({
  name: 'ChainShowcase',
  props: {
    value: {
      type: Array as PropType<MultiSelectorValueType[]>
    },
    showLength: {
      type: Number,
      default: 6
    },
    multiChoose: {
      type: Boolean
    }
  },
  emits: ['change'],
  setup(props, ctx) {
    const list = ref<ApiDocuments.proto_ChainResponse[]>([])
    const queryParam = ref({
      ad: true
    })
    const loading = ref(false)
    const getDataList = async () => {
      if (!loading.value) {
        loading.value = true
        const { error, data } = await services['Chain@get-chain-list'](queryParam.value)
        if (!error) {
          list.value = data?.list || []
        } else {
          list.value = []
        }
        loading.value = false
      }
    }

    // init
    getDataList()

    const options = computed(() => [
      ...list.value.map(item => {
        return {
          label: item.name as string,
          value: item.chainName,
          icon: item.logo,
          logoStyle: item.logoStyle
        }
      })
    ])

    const handleChange = (params: any[]) => {
      ctx.emit('change', params)
    }

    const valueObjs = computed(
      () =>
        (props.value
          ?.map(key => {
            const targetIndex = options.value.findIndex(item => item.value === key)
            if (targetIndex !== -1) {
              return options.value[targetIndex]
            } else {
              return null
            }
          })
          .filter(e => e && e.label) || []) as nodeItem[]
    )

    const defaultShowItems = computed(() => options.value.slice(0, props.showLength))
    const moreShowItems = computed(() => [...options.value.slice(props.showLength)])

    const handleItemClick = (item: any) => {
      if (item && item.value) {
        if (props.value?.indexOf(item.value) === -1) {
          handleChange([...props.value, item.value])
        } else {
          handleChange((props.value || [])?.filter(e => e !== item.value))
        }
      } else {
        handleChange([])
      }
    }

    return {
      options,
      handleChange,
      valueObjs,
      defaultShowItems,
      moreShowItems,
      handleItemClick
    }
  },
  render() {
    const itemsClass = `cursor-pointer flex h-6 truncate px-2 items-center text-color2 rounded-sm hover:text-primary`
    const itemsHoverClass = `text-primary`

    return this.defaultShowItems.length ? (
      <div class="flex items-center">
        <div
          class={`${itemsClass} ${!this.value?.length ? itemsHoverClass : ''} mr-2`}
          onClick={this.handleItemClick}
        >
          <span class="w-16">Networks</span>
        </div>

        {/* default show items */}
        <ul class="flex flex-1 gap-2 overflow-hidden">
          {this.defaultShowItems.map((item: any) => (
            <li
              class={`${itemsClass} ${
                item.value && this.value?.indexOf(item.value) !== -1 ? itemsHoverClass : ''
              }`}
              onClick={() => this.handleItemClick(item)}
            >
              {item.icon && (
                <Overlap
                  class="rounded-full h-4 mr-1 w-4 inline-block overflow-hidden"
                  nodes={[
                    {
                      icon: item.icon,
                      label: item.name,
                      logoStyle: item.logoStyle
                    }
                  ]}
                />
              )}

              {item.label}
            </li>
          ))}
        </ul>
        {this.moreShowItems.filter((e: any) => e.value).length ? (
          <MultiSelector
            placeholder="Networks"
            value={this.value}
            options={this.moreShowItems}
            onChange={this.handleChange}
            customRender={(
              values: MultiSelectorValueType[],
              valueObjs: MultiSelectorOptionType[]
            ) => 'More'}
            v-slots={{
              total: () => null
              // <>
              //   Dexes:{' '}
              //   <span class="text-color1">{` ${this.options.filter(e => e.value).length}`}</span>
              // </>
            }}
          />
        ) : null}
      </div>
    ) : null
  }
})
