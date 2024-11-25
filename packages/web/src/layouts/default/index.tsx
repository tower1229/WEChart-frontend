import { defineComponent } from 'vue'
import { RouterView } from 'vue-router'
import ChainNav from '@/blocks/ChainNav'
import PairCaroucel from '@/blocks/PairCaroucel'
import { useGlobalConfigStore } from '@/stores'

const DefaultLayout = defineComponent({
  name: 'DefaultLayout',
  setup() {
    const globalConfigStore = useGlobalConfigStore()

    return () => (
      <>
        {globalConfigStore.isLargeScreen ? <PairCaroucel /> : null}
        <div class="flex flex-1 overflow-hidden">
          {globalConfigStore.isLargeScreen ? <ChainNav /> : null}
          <RouterView class="flex-1 homePage" />
        </div>
      </>
    )
  }
})

export default DefaultLayout
