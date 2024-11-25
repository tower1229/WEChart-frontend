import { defineComponent } from 'vue'
import USkeleton from '@/components/USkeleton'

export default defineComponent({
  setup() {
    return {}
  },
  render() {
    return (
      <div class="flex-1 mr-2 pl-5">
        <USkeleton class="font-700 h-5 text-base text-color2 leading-6 w-[48%] whitespace-nowrap"></USkeleton>
        <USkeleton class="h-3 mt-2 text-xs text-color3 leading-5 w-[28%] whitespace-nowrap"></USkeleton>
      </div>
    )
  }
})
