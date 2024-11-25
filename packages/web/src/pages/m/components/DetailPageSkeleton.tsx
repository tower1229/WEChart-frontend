import { defineComponent } from 'vue'
import USkeleton from '@/components/USkeleton'

export default defineComponent({
  name: 'DetailPageSkeleton',
  setup() {
    return {}
  },
  render() {
    return (
      <div class={this.$attrs.class}>
        <div class="text-xs grid px-2 pt-2 text-color3 leading-6 gap-2 grid-cols-3">
          <USkeleton class="rounded bg-bg3 h-15"></USkeleton>
          <USkeleton class="rounded bg-bg3 h-15"></USkeleton>
          <USkeleton class="rounded bg-bg3 h-15"></USkeleton>
          <USkeleton class="rounded bg-bg3 h-15"></USkeleton>
          <USkeleton class="rounded bg-bg3 h-15"></USkeleton>
          <USkeleton class="rounded bg-bg3 h-15"></USkeleton>
        </div>
        <USkeleton class="rounded bg-bg3 h-55 m-2 w-auto"></USkeleton>
        <div class="flex my-2 mx-1 text-color2 items-center">
          <USkeleton class="rounded cursor-pointer bg-bg3 flex-1 h-8 mx-1 text-center leading-8 <lg:h-10 <lg:leading-10 hover:text-color1 first:border-0" />
          <USkeleton class="rounded cursor-pointer bg-bg3 flex-1 h-8 mx-1 text-center leading-8 <lg:h-10 <lg:leading-10 hover:text-color1 first:border-0" />
          <USkeleton class="rounded cursor-pointer bg-bg3 flex-1 h-8 mx-1 text-center leading-8 <lg:h-10 <lg:leading-10 hover:text-color1 first:border-0" />
          <USkeleton class="rounded cursor-pointer bg-bg3 flex-1 h-8 mx-1 text-center leading-8 <lg:h-10 <lg:leading-10 hover:text-color1 first:border-0" />
        </div>
        <div class="flex my-2 mx-1 text-color2 items-center">
          <USkeleton class="rounded cursor-pointer bg-bg3 flex-1 h-8 mx-1 text-center leading-8 <lg:h-10 <lg:leading-10 hover:text-color1 first:border-0" />
          <USkeleton class="rounded cursor-pointer bg-bg3 flex-1 h-8 mx-1 text-center leading-8 <lg:h-10 <lg:leading-10 hover:text-color1 first:border-0" />
        </div>
        <USkeleton class="rounded bg-bg3 h-55 m-2 w-auto"></USkeleton>
      </div>
    )
  }
})
