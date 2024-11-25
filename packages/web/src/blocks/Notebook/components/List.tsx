import { useDateFormat } from '@vueuse/core'

import { defineComponent, PropType, unref } from 'vue'
import { NotebookType } from '@/blocks/Notebook/index'

export default defineComponent({
  name: 'NotebookList',
  props: {
    data: {
      type: Array as PropType<NotebookType[]>,
      require: true
    }
  },
  emits: ['edit'],
  setup(props, ctx) {
    return {}
  },
  render() {
    return (
      <ul class="min-h-10">
        {this.data?.map(item => (
          <li
            class="border-color-border cursor-pointer border-b-1 py-2 px-4 hover:bg-bg2"
            onClick={() => this.$emit('edit', item)}
          >
            <div class="mb-1 text-color1 truncate">{item.content}</div>
            <span class="text-xs text-color3">
              {unref(useDateFormat(item.updateTime, 'MM/DD/YYYY'))}
            </span>
          </li>
        ))}
      </ul>
    )
  }
})
