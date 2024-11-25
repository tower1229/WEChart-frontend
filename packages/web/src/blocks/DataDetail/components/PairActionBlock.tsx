import { defineComponent, computed } from 'vue'
import AddToAlertsList from '@/components/AddToAlertsList'
import AddToWatchList from '@/components/AddToWatchList'
import PairCalculator from '@/components/PairCalculator'
import PairShare from '@/components/PairShare'

import { usePair } from '@/hooks'
import { useGlobalConfigStore } from '@/stores'
const iconClass = 'w-5 h-5 align-middle -mt-[2px] <lg:w-6 <lg:h-6'

export default defineComponent({
  name: 'PairActionBlock',
  props: {
    pairId: {
      type: String
    }
  },
  setup(props, ctx) {
    const Pair = usePair()
    const globalConfigStore = useGlobalConfigStore()
    const dataList = computed(() =>
      Pair.currentPairId?.value && Pair.detail.value?.pairReportIM
        ? [
            {
              content: (
                <AddToWatchList
                  class="inline-block"
                  pairId={Pair.currentPairId?.value}
                  iconClass={`${iconClass} text-primary`}
                />
              )
            },
            {
              content: (
                <AddToAlertsList
                  class="inline-block"
                  pairId={Pair.currentPairId?.value}
                  initPrice={Pair.detail.value?.pairReportIM.priceW0USD}
                  iconClass={iconClass}
                />
              )
            },
            {
              content: (
                <PairCalculator
                  class="inline-block"
                  pairDetailData={Pair.detail?.value}
                  iconClass={iconClass}
                />
              )
            },
            {
              content: (
                <PairShare
                  class="inline-block"
                  pairDetailData={Pair.detail?.value}
                  iconClass={iconClass}
                />
              )
            }
          ]
        : []
    )

    return {
      dataList,
      globalConfigStore
    }
  },
  render() {
    return (
      <div class="flex my-2 mx-1 text-color2 items-center">
        {this.dataList.map(item => (
          <div
            class={
              'rounded cursor-pointer flex-1 h-8 mx-1 text-center leading-8 <lg:h-10 <lg:leading-10 hover:text-color1 first:border-0 ' +
              (this.globalConfigStore.theme === 'dark' ? 'bg-bg3' : 'bg-color-body')
            }
          >
            {item.content}
          </div>
        ))}
      </div>
    )
  }
})
