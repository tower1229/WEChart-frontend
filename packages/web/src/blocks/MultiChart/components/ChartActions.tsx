import { UPopover, copyToClipboard, message } from '@wedex/components'
import { MoreVerticalOutlined, CopyOutlined, SwapOutlined } from '@wedex/icons'
import { defineComponent, computed, ref } from 'vue'
import { dexSwapLink } from '@/constants'
import { usePair } from '@/hooks'

export default defineComponent({
  name: 'ChartActions',
  props: {
    pairId: {
      type: String,
      required: true
    },
    iconClass: {
      type: String,
      default: ''
    }
  },
  setup(props, ctx) {
    const Pair = usePair({ pairId: props.pairId })
    const theDetail = computed(() => Pair.theDetail.value)
    const popRef = ref()

    const handleCopy = (value: string) => {
      copyToClipboard(value) && message.success('Successfully copy.')
      popRef.value?.setShow?.(false)
    }

    const handleDex = () => {
      if (theDetail.value) {
        window.open(
          dexSwapLink(theDetail.value.dex, {
            inputAddress: theDetail.value.tokenW0,
            outputAddress: theDetail.value.tokenW1,
            chainId: theDetail.value.chainId,
            inputSymbol: theDetail.value.tokenW0Info.symbol,
            outputSymbol: theDetail.value.tokenW1Info.symbol
          })
        )
      }
      popRef.value?.setShow?.(false)
    }

    return {
      popRef,
      theDetail,
      handleCopy,
      handleDex
    }
  },
  render() {
    return this.theDetail ? (
      <UPopover
        ref={ref => (this.popRef = ref)}
        trigger="click"
        raw={true}
        arrowStyle={{ background: '--u-bg-2' }}
        v-slots={{
          trigger: () => <MoreVerticalOutlined class={this.iconClass} />,
          default: () => (
            <div class="border border-color-border rounded bg-bg2 text-xs p-2 text-color1 w-45">
              <ul>
                <li
                  class={`h-8 flex items-center cursor-pointer hover:text-primary `}
                  onClick={() => this.handleCopy(this.theDetail.tokenW0Info?.contractAddress)}
                >
                  <CopyOutlined class="h-4 mr-1 w-4" />
                  <div class="flex-1 truncate">Copy Ethereum address</div>
                </li>
                <li
                  class={`h-8 flex items-center cursor-pointer hover:text-primary `}
                  onClick={() => this.handleCopy(this.theDetail.pairAddress)}
                >
                  <CopyOutlined class="h-4 mr-1 w-4" />
                  <div class="flex-1 truncate">Copy pair address</div>
                </li>
                <li
                  class={`h-8 flex items-center cursor-pointer hover:text-primary `}
                  onClick={this.handleDex}
                >
                  <SwapOutlined class="h-4 mr-1 w-4" />
                  <div class="flex-1 truncate">Trade on {this.theDetail?.dex?.name}</div>
                </li>
              </ul>
            </div>
          )
        }}
      />
    ) : null
  }
})
