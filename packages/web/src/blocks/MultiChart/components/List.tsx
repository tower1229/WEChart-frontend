import { DeleteOutlined, ArrLeftFilled, ArrRightFilled, FullscreenOutlined } from '@wedex/icons'
import { defineComponent, PropType, watch, nextTick, ref } from 'vue'
import { maxLength, MultiChartType } from '../index'
import Blank from './Blank'
import ChartActions from './ChartActions'
import ChartHeader from './ChartHeader'

import TradingView from '@/blocks/DataDetail/components/TradingView'
import { Resolution } from '@/utils/trading'

export default defineComponent({
  name: 'MultiChartList',
  emits: ['create', 'delete', 'sort'],
  props: {
    headerShow: {
      type: Array as PropType<string[]>,
      default() {
        return []
      }
    },
    dataList: {
      type: Array as PropType<MultiChartType[]>
    },
    intervalSet: {
      type: String as PropType<keyof typeof Resolution>,
      default: '1'
    }
  },
  setup(props, ctx) {
    const moveFront = (index: number) => {
      if (index > 0) {
        const dataListCopy = [...(props.dataList || [])]
        const theItem = dataListCopy.splice(index, 1)[0]
        dataListCopy.splice(index - 1, 0, theItem)
        ctx.emit('sort', dataListCopy)
      }
    }

    const moveBack = (index: number) => {
      if (index < (props.dataList?.length || 0)) {
        const dataListCopy = [...(props.dataList || [])]
        const theItem = dataListCopy.splice(index, 1)[0]
        dataListCopy.splice(index + 1, 0, theItem)
        ctx.emit('sort', dataListCopy)
      }
    }

    const reloadMark = ref(true)

    watch(
      () => props.dataList,
      () => {
        reloadMark.value = false
        nextTick(() => (reloadMark.value = true))
      }
    )

    const refs = ref<Record<string, any>>({})

    return {
      maxLength,
      moveFront,
      moveBack,
      reloadMark,
      refs
    }
  },
  render() {
    const itemClass =
      'aspect-square border-color-border border-1 hover:border-primary overflow-hidden'
    const iconClass = 'cursor-pointer h-4 w-4 hover:text-primary mr-2'

    return (
      <>
        {this.reloadMark
          ? this.dataList?.map((item, index) => (
              <div class={itemClass}>
                <div class="flex flex-col h-full">
                  {this.headerShow.find(key => key === 'Header') ? (
                    <ChartHeader
                      pairId={item.pairId}
                      onInit={(priceW0USD: string) => (item.priceW0USD = priceW0USD)}
                    />
                  ) : null}
                  {item.priceW0USD ? (
                    <TradingView
                      ref={ref => (this.refs[item.pairId] = ref)}
                      displayName={item.displayName}
                      currentPairId={item.pairId}
                      class="flex-1"
                      intervalSet={this.intervalSet}
                      presetMode="mobile"
                      priceScale={Number(item.priceW0USD) > 1 ? 4 : 8}
                      chartType={2}
                    />
                  ) : null}
                  {this.headerShow.find(key => key === 'Footer') ? (
                    <div class="flex p-2 items-center">
                      <div class="flex-1">
                        <ArrLeftFilled
                          class={iconClass + ' p-1' + (index === 0 ? ' cursor-not-allowed' : '')}
                          onClick={() => this.moveFront(index)}
                        />
                        <ArrRightFilled
                          class={
                            iconClass +
                            ' p-1' +
                            (index === (this.dataList?.length as number) - 1
                              ? ' cursor-not-allowed'
                              : '')
                          }
                          onClick={() => this.moveBack(index)}
                        />
                        <DeleteOutlined
                          class={iconClass}
                          onClick={() => item.id && this.$emit('delete', item as any)}
                        />
                        <FullscreenOutlined
                          class={iconClass}
                          onClick={() => this.refs[item.pairId]?.toggleFullscreen()}
                        />
                      </div>
                      <ChartActions pairId={item.pairId} iconClass={iconClass} />
                    </div>
                  ) : null}
                </div>
              </div>
            ))
          : null}
        {this.dataList && maxLength > this.dataList.length ? (
          <Blank
            class={itemClass}
            dataLength={this.dataList.length}
            onCreate={(item: MultiChartType) => this.$emit('create', item)}
          />
        ) : null}
      </>
    )
  }
})
