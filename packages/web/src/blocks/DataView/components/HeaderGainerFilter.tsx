import { defineComponent, ref } from 'vue'
import style from './HeaderTagFilter.module.css'
import { useGlobalConfigStore } from '@/stores'

export default defineComponent({
  name: 'HeaderGainerFilter',
  props: {
    value: {
      type: Number
    }
  },
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()

    const tagData = ref([
      {
        name: 'Top Gainers',
        value: -1
      },
      {
        name: 'Top Losers',
        value: 1
      }
    ])

    return {
      tagData,
      globalConfigStore
    }
  },
  render() {
    const handleClick = (item: any) => {
      if (this.globalConfigStore.DataListParams) {
        this.globalConfigStore.DataListParams.rankType = item.value
      }
    }

    return (
      <ul class="flex items-center">
        {this.tagData.map(item => (
          <li
            class={[
              style.subNavItem,
              `${
                this.globalConfigStore.DataListParams &&
                this.globalConfigStore.DataListParams.rankType === item.value
                  ? style.subNavItemCur
                  : ''
              }`
            ]}
            onClick={() => handleClick(item)}
          >
            {item.name}
          </li>
        ))}
      </ul>
    )
  }
})
