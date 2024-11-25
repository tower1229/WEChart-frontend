import { defineComponent, PropType, ref, watch, computed } from 'vue'
import {
  default as MultiSelector,
  MultiSelectorOptionType,
  MultiSelectorValueType
} from '@/components/MultiSelector'
import { default as Overlap } from '@/components/Overlap'
import { useDex } from '@/hooks'
import type { ApiDocuments } from '@/services/a2s.namespace'
import { useGlobalConfigStore } from '@/stores'

export default defineComponent({
  name: 'DexShowcase',
  props: {
    value: {
      type: Array as PropType<MultiSelectorValueType[]>
    },
    showLength: {
      type: Number,
      default: 6
    }
  },
  emits: ['change'],
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const useDexHook = useDex()

    const list = ref<ApiDocuments.proto_DEXResponse[]>([])
    const queryParam = ref({
      ad: !globalConfigStore.DataListParams?.chains?.length ? 2 : 0,
      chains: globalConfigStore.DataListParams?.chains || []
    })
    const getDexList = async () =>
      (list.value = await useDexHook.get(queryParam.value.chains, queryParam.value.ad))

    // init
    getDexList()
    // listener
    watch(
      () => globalConfigStore.DataListParams,
      () => {
        if (globalConfigStore.DataListParams) {
          if (
            queryParam.value.chains.join(',') !== globalConfigStore.DataListParams.chains?.join(',')
          ) {
            queryParam.value = {
              ad: !globalConfigStore.DataListParams?.chains?.length ? 2 : 0,
              chains: globalConfigStore.DataListParams?.chains || []
            }
            getDexList()
          }
        }
      },
      {
        deep: true
      }
    )

    const options = computed(() => [
      ...list.value.map(item => {
        return {
          label: item.name as string,
          value: item.id,
          icon: item.logo,
          logoStyle: item.logoStyle
        }
      })
    ])

    const handleChange = (params: any[]) => {
      // let payload = [...params]
      // if (payload.length === 0) {
      //   payload = options.value.map(e => e.value)
      // }
      ctx.emit('change', params)
    }

    const valueObjs = computed(
      () =>
        props.value
          ?.map(key => {
            const targetIndex = options.value.findIndex(item => item.value === key)
            if (targetIndex !== -1) {
              return options.value[targetIndex]
            } else {
              return null
            }
          })
          .filter(e => e && e.label) || []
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

    watch(
      () => options.value,
      () => {
        const filterValue = props.value?.filter(e => options.value.find(o => o.value === e))
        filterValue && handleChange(filterValue)
      }
    )

    return {
      queryParam,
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

    return (
      <div class="flex items-center">
        <div
          class={`${itemsClass} ${!this.value?.length ? itemsHoverClass : ''} mr-2`}
          onClick={this.handleItemClick}
        >
          <span class="w-16">Dexes</span>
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
            placeholder="Dexes"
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
    )
  }
})
