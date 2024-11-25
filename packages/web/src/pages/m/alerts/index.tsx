import { defineComponent, ref } from 'vue'
import { useRouter } from 'vue-router'
import Alerts from '@/blocks/Alerts'
import TopHeader from '@/pages/m/components/TopHeader'
import { useGlobalConfigStore } from '@/stores'

export default defineComponent({
  name: 'MobileAlerts',
  setup() {
    const loading = ref<boolean>(false)

    const router = useRouter()
    const globalConfigStore = useGlobalConfigStore()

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
        <TopHeader title="Alert" fixed />
        <Alerts />
      </div>
    )
  }
})
