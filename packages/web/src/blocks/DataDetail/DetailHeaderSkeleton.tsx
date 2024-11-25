import { defineComponent } from 'vue'
import USkeleton from '@/components/USkeleton'

export default defineComponent({
  setup() {
    return {}
  },
  render() {
    return (
      <div class="border-color-border flex border-b-1 h-16 px-2.5 items-center">
        <div class="mr-5 pl-5 w-40 ">
          <USkeleton class="font-700 h-5 text-base text-color2 leading-6 whitespace-nowrap"></USkeleton>
          <USkeleton class="h-3 mt-2 text-xs text-color3 leading-5 w-[68%] whitespace-nowrap"></USkeleton>
        </div>

        <div class="flex flex-1 gap-2 overflow-x-scroll hover-scroll">
          <div class="min-w-20 pl-2">
            <USkeleton class="font-700 h-5 text-base text-color2 leading-6 whitespace-nowrap"></USkeleton>
            <USkeleton class="h-3 mt-2 text-xs leading-5 whitespace-nowrap"></USkeleton>
          </div>

          <div class="min-w-20 pl-2">
            <USkeleton class="font-700 h-5 text-base text-color2 leading-6 whitespace-nowrap"></USkeleton>
            <USkeleton class="h-3 mt-2 text-xs leading-5 whitespace-nowrap"></USkeleton>
          </div>
          <div class="mr-2 min-w-20 pl-2">
            <USkeleton class="font-700 h-5 text-base text-color2 leading-6 whitespace-nowrap"></USkeleton>
            <USkeleton class="h-3 mt-2 text-xs leading-5 whitespace-nowrap"></USkeleton>
          </div>

          <div class="min-w-20 pl-2">
            <USkeleton class="font-700 h-5 text-base text-color2 leading-6 whitespace-nowrap"></USkeleton>
            <USkeleton class="h-3 mt-2 text-xs leading-5 whitespace-nowrap"></USkeleton>
          </div>
          <div class="min-w-20 pl-2">
            <USkeleton class="font-700 h-5 text-base text-color2 leading-6 whitespace-nowrap"></USkeleton>
            <USkeleton class="h-3 mt-2 text-xs leading-5 whitespace-nowrap"></USkeleton>
          </div>
          <div class="min-w-20 pl-2">
            <USkeleton class="font-700 h-5 text-base text-color2 leading-6 whitespace-nowrap"></USkeleton>
            <USkeleton class="h-3 mt-2 text-xs leading-5 whitespace-nowrap"></USkeleton>
          </div>
        </div>

        <USkeleton class="h-5 text-primary ml-5 w-6" />
      </div>
    )
  }
})
