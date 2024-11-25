import { defineComponent } from 'vue'
import USkeleton from '@/components/USkeleton'

export default defineComponent({
  name: 'MobileIndexSkeleton',
  setup() {
    return {}
  },
  render() {
    return (
      <div class="pb-12">
        <USkeleton class="h-14 m-2" />
        <USkeleton class="h-10 m-2" />
        <USkeleton class="h-14 m-2" />
        <USkeleton class="h-10 m-2" />
        <USkeleton class="h-10 m-2" />
        <USkeleton class="h-100 m-2" />
      </div>
    )
  }
})
