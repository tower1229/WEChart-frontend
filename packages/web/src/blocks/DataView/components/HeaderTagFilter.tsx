import { defineComponent, computed } from 'vue'
import style from './HeaderTagFilter.module.css'
import { useCategory } from '@/hooks'
import { useGlobalConfigStore } from '@/stores'

export default defineComponent({
  name: 'HeaderTagFilter',
  props: {
    value: {
      type: String
    }
  },
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const categoryHook = useCategory()

    const tagData = computed(() => [
      {
        name: 'All',
        value: undefined
      },
      ...categoryHook.list.value.map(item => {
        return {
          name: item,
          value: item
        }
      })
    ])

    return {
      tagData,
      globalConfigStore
    }
  },
  render() {
    return (
      <ul class="flex items-center">
        {this.tagData.map(item => (
          <li
            class={[
              style.subNavItem,
              `${
                this.globalConfigStore.DataListParams &&
                ((!this.globalConfigStore.DataListParams.categories?.length && !item.value) ||
                (item.value &&
                  this.globalConfigStore.DataListParams.categories?.indexOf(item.value) !== -1)
                  ? style.subNavItemCur
                  : '')
              }`
            ]}
            onClick={() => {
              if (this.globalConfigStore.DataListParams) {
                item.value
                  ? (this.globalConfigStore.DataListParams.categories = [item.value])
                  : (this.globalConfigStore.DataListParams.categories = [])
                this.globalConfigStore.DataListParams.page = 1
              }
            }}
          >
            {item.name}
          </li>
        ))}
      </ul>
    )
  }
})
