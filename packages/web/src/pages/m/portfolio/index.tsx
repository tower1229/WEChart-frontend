import { defineComponent, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import Portfolio from '@/blocks/Portfolio'
import WalletAddress from '@/blocks/Portfolio/components/WalletAddress'
import TopHeader from '@/pages/m/components/TopHeader'
import { useGlobalConfigStore } from '@/stores'

export default defineComponent({
  name: 'MobilePortfolio',
  setup() {
    const theRef = ref()
    const setCurrentAddress = (value: string) => {
      theRef.value && theRef.value.setCurrentAddress(value)
    }
    const currentAddress = computed(() => (theRef.value ? theRef.value.currentAddress : undefined))

    const router = useRouter()
    const globalConfigStore = useGlobalConfigStore()

    if (globalConfigStore.isLargeScreen) {
      // redirect to PC
      router.replace(`${globalConfigStore.mobileRoutePrefix}/${window.location.search}`)
    }

    return {
      theRef,
      currentAddress,
      setCurrentAddress
    }
  },
  render() {
    return (
      <div class="flex flex-col h-[100vh]">
        <TopHeader
          title="Portfolio"
          v-slots={{
            extention: () => (
              <WalletAddress
                address={this.currentAddress}
                onUpdateAddress={this.setCurrentAddress}
              />
            )
          }}
        />
        <Portfolio ref={ref => (this.theRef = ref)} class="flex-1 overflow-hidden" />
      </div>
    )
  }
})
