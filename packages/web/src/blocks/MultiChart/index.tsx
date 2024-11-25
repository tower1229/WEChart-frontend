import { USelect, UCheckbox, UCheckboxGroup, UPopconfirm } from '@wedex/components'
import { DeleteOutlined } from '@wedex/icons'
import { defineComponent, ref, computed } from 'vue'
import List from './components/List'
import Loading from '@/components/Loading'
import SyncLink from '@/components/SyncLink'
import { useCustomDataSync } from '@/hooks'
import { useGlobalConfigStore } from '@/stores'
import { Resolution } from '@/utils/trading'

export type MultiChartType = {
  id?: number
  index: number
  displayName: string
  pairId: string
  priceW0USD?: string
  updateTime?: number
}
export const FunctionKey = 'multichart-data'

export const maxLength = 16

export default defineComponent({
  name: 'MultiChart',
  setup() {
    const globalConfigStore = useGlobalConfigStore()
    const isExpand = computed(() => globalConfigStore.currentExpand === 'right')

    const CustomData = useCustomDataSync(FunctionKey)

    const handleAdd = (item: MultiChartType) => {
      CustomData.add(item)
    }

    const handleRemove = (item: { id: string }) => {
      CustomData.remove(item)
    }

    const handleSort = (list: MultiChartType[]) => {
      if (list && list.length) {
        CustomData.sortItms(list)
      }
    }

    const timeInterval = ref('1')
    const rangeData = computed(() =>
      Object.keys(Resolution).map(key => {
        const val = Resolution[key].name
        return {
          label: val,
          value: key
        }
      })
    )

    const headerShow = ref(['Header', 'Footer'])

    const handleClear = () => {
      CustomData.clear()
    }

    return {
      globalConfigStore,
      isExpand,
      timeInterval,
      rangeData,
      CustomData,
      handleAdd,
      handleRemove,
      handleSort,
      headerShow,
      handleClear
    }
  },
  render() {
    return (
      <div class="flex flex-col h-full relative">
        {/* loading */}
        {this.CustomData.loading.value && <Loading />}
        <div class="border-color-border flex border-b-1 h-16 min-h-16 items-center overflow-hidden">
          <strong class="flex-1 mx-3 text-color4">MultiChart</strong>
        </div>
        <div
          class={
            'flex h-10 px-2 items-center text-xs text-color3' +
            (this.isExpand ? '' : ' overflow-x-auto whitespace-nowrap')
          }
        >
          <div class="flex items-center">
            Chart interval：
            <USelect
              class="text-color1 w-20 selectTransparent"
              size="small"
              placeholder="Default"
              value={this.timeInterval}
              options={this.rangeData}
              onUpdate:value={value => (this.timeInterval = value)}
            ></USelect>
          </div>
          {this.isExpand ? <div class="flex-1"></div> : null}
          <span class="mr-2">show:</span>
          <UCheckboxGroup v-model:value={this.headerShow}>
            <UCheckbox size="small" value={'Header'}>
              Header
            </UCheckbox>
            <UCheckbox size="small" value={'Footer'}>
              Footer
            </UCheckbox>
          </UCheckboxGroup>

          <UPopconfirm
            onPositiveClick={this.handleClear}
            v-slots={{
              default: () => 'Sure to clear all charts?',
              trigger: () => (
                <div class="cursor-pointer flex ml-2 text-color2 items-center hover:text-error">
                  <DeleteOutlined class="h-4 mr-1 w-4" /> Clear ALL
                </div>
              )
            }}
          />
        </div>
        <div class="flex-1 px-2 pb-2 overflow-y-auto">
          <div class={'grid gap-2 ' + (this.isExpand ? 'grid-cols-2 2xl:grid-cols-3' : '')}>
            <List
              headerShow={this.headerShow}
              intervalSet={this.timeInterval}
              dataList={this.CustomData.list.value}
              onCreate={this.handleAdd}
              onDelete={this.handleRemove}
              onSort={this.handleSort}
            />
          </div>
        </div>
        {this.globalConfigStore.currentExpand !== 'center' && <SyncLink />}
      </div>
    )
  }
})
