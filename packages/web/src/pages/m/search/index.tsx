import { defineComponent, ref } from 'vue'
import { useRouter } from 'vue-router'
import Search from '@/blocks/Search'
import TopHeader from '@/pages/m/components/TopHeader'
import { useGlobalConfigStore } from '@/stores'

export default defineComponent({
  name: 'MobileSearch',
  setup() {
    const router = useRouter()
    const globalConfigStore = useGlobalConfigStore()

    const loading = ref<boolean>(false)
    if (globalConfigStore.isLargeScreen) {
      // redirect to PC
      router.replace(`${globalConfigStore.mobileRoutePrefix}/${window.location.search}`)
    }

    return {
      loading
    }
  },
  render() {
    return (
      <div class="flex flex-col">
        <TopHeader fixed />
        <Search class="flex-1 overflow-hidden" />
      </div>
    )
  }
})
