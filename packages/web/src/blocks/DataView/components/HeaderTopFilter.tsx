import { defineComponent, ref, watch } from 'vue'
import style from './HeaderTagFilter.module.css'
import { useGlobalConfigStore } from '@/stores'

export default defineComponent({
  name: 'HeaderTopFilter',
  props: {
    value: {
      type: String
    }
  },
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()

    const tagData = ref([
      {
        name: 'Top10',
        value: 10
      },
      {
        name: 'Top50',
        value: 50
      },
      {
        name: 'Top100',
        value: 100
      }
    ])

    const currentIndex = ref<number | undefined>()

    // set query filter
    watch(
      () => currentIndex.value,
      () => {
        if (globalConfigStore.DataListParams) {
          if (currentIndex.value !== undefined) {
            globalConfigStore.DataListParams.size = tagData.value[currentIndex.value].value
            globalConfigStore.DataListParams.page = 1
          } else {
            globalConfigStore.DataListParams.size = globalConfigStore.defaultPageSize
          }

          globalConfigStore.DataListParams.disablePaginate = currentIndex.value !== undefined
        }
      }
    )

    return {
      currentIndex,
      tagData
    }
  },
  render() {
    return (
      <ul class="flex items-center">
        {this.tagData.map((item, index: number) => (
          <li
            class={[style.subNavItem, `${this.currentIndex === index ? style.subNavItemCur : ''}`]}
            onClick={() => (this.currentIndex = this.currentIndex === index ? undefined : index)}
          >
            {item.name}
          </li>
        ))}
      </ul>
    )
  }
})
