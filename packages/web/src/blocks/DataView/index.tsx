import { defineComponent } from 'vue'
import DataList from './DataList'
import MainFooter from './MainFooter'
import MainHeader from './MainHeader'
import Launchpool from '@/blocks/Launchpool'
import WatchList from '@/blocks/WatchList'
import { useGlobalConfigStore } from '@/stores'

export default defineComponent({
  name: 'DataView',
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()

    return {
      globalConfigStore
    }
  },
  render() {
    return (
      <div class="flex flex-col">
        <MainHeader />
        {this.globalConfigStore.isLargeScreen ? (
          this.globalConfigStore.DataListParams.channelType === 7 ? (
            <WatchList class="flex-1" />
          ) : this.globalConfigStore.DataListParams.channelType === 9 ? (
            <Launchpool class="flex-1" />
          ) : (
            <DataList class="flex-1" />
          )
        ) : null}
        <MainFooter />
      </div>
    )
  }
})
