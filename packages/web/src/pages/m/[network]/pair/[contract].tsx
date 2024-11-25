import { defineComponent, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import EmbeddedBlock from '@/blocks/DataDetail/components/EmbeddedBlock'
import { usePair } from '@/hooks'
import MobileDetailHeader from '@/pages/m/components/DetailHeader'
import { useGlobalConfigStore } from '@/stores'

export default defineComponent({
  name: 'pairDetail',
  setup() {
    const Pair = usePair()
    const globalConfigStore = useGlobalConfigStore()
    const loading = ref<boolean>(false)
    const router = useRouter()
    const route = useRoute()

    console.log('m detail', route.params)
    if (route.params.network && route.params.contract) {
      // pair detail
      if (globalConfigStore.isLargeScreen) {
        router.replace(
          `${globalConfigStore.mobileRoutePrefix}/${route.params.network}/pair/${route.params.contract}${window.location.search}`
        )
      } else {
        Pair.setCurrent({
          pairMarking: `${route.params.network},${route.params.contract}`
        })
      }
    }

    return {
      loading,
      Pair
    }
  },
  render() {
    return (
      <div class="pb-14">
        <MobileDetailHeader />

        <EmbeddedBlock pairId={this.Pair.currentPairId?.value} detailPage />
      </div>
    )
  }
})
