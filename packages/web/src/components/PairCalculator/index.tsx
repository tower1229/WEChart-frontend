import { UPopover } from '@wedex/components'
import { CalculatorOutlined, CloseOutlined, SwapOutlined, ShareOutlined } from '@wedex/icons'
import { defineComponent, ref, PropType } from 'vue'
import Calculator from './Calculator'
import type { AlertSetType } from '@/blocks/Alerts/components/AlertSetForm'

export default defineComponent({
  name: 'PairCalculator',
  props: {
    pairDetailData: {
      type: Object as PropType<any>,
      required: true
    },
    iconClass: {
      type: String,
      default: `h-6 w-6`
    }
  },
  setup(props) {
    const tipRef = ref()

    const closeSelfModal = () => {
      tipRef.value && tipRef.value.setShow?.(false)
    }

    const handleConfirm = (newValue: AlertSetType) => {
      closeSelfModal()
    }

    const handleCancel = () => {
      closeSelfModal()
    }

    return {
      tipRef,
      handleConfirm,
      handleCancel,
      closeSelfModal
    }
  },
  render() {
    return (
      <UPopover
        ref={ref => (this.tipRef = ref)}
        trigger="click"
        placement="bottom"
        raw={true}
        arrowStyle={{ background: '--u-bg-2' }}
        contentStyle={{
          transform: 'translateX(-10px)',
          boxShadow: '0 3px 6px -4px #0000001f, 0 6px 16px 0 #00000014, 0 9px 28px 8px #0000000d'
        }}
        v-slots={{
          trigger: () => {
            return (
              <div
                class={`leading-0 cursor-pointer ignoreClick transition ${this.$attrs.class || ''}`}
              >
                <CalculatorOutlined class={`pointer-events-none ${this.iconClass}`} />
              </div>
            )
          },
          default: () => (
            <div class="border border-color-border rounded bg-bg2 text-xs p-5 text-color3 w-60 relative">
              <CloseOutlined
                class="cursor-pointer h-4 top-1 right-1 w-4 absolute hover:text-color1"
                onClick={this.closeSelfModal}
              />
              {this.pairDetailData && (
                <Calculator
                  tokenPair={[
                    Object.assign({}, this.pairDetailData.tokenW0Info, {
                      logo:
                        this.pairDetailData.tokenW0Info.logo || this.pairDetailData.network.logo,
                      logoStyle: this.pairDetailData.tokenW0Info.logo
                        ? this.pairDetailData.tokenW0Info.logoStyle
                        : this.pairDetailData.network.logoStyle,
                      price: this.pairDetailData.pairReportIM.priceW0
                    }),
                    Object.assign({}, this.pairDetailData.tokenW1Info, {
                      price: this.pairDetailData.pairReportIM.priceW1
                    })
                  ]}
                  onConfirm={this.handleConfirm}
                  onCancel={this.handleCancel}
                />
              )}
              <div
                class="border-primary rounded-sm cursor-pointer flex border-1 h-6 mt-5 text-primary text-xs px-2 items-center <lg:h-8 <lg:mt-0 hover:bg-primary hover:text-white"
                onClick={() => {
                  // if (this.pairDetailData) {
                  //   window.open(
                  //     dexSwapLink(this.pairDetailData.dex as ApiDocuments.model_DEX, {
                  //       inputAddress: this.pairDetailData.tokenW0,
                  //       outputAddress: this.pairDetailData.tokenW1,
                  //       chainId: this.pairDetailData.chainId,
                  //       inputSymbol: this.pairDetailData.tokenW0Info?.symbol,
                  //       outputSymbol: this.pairDetailData.tokenW1Info?.symbol
                  //     })
                  //   )
                  // }
                }}
              >
                <SwapOutlined class="h-4 w-4" />
                <div class="flex-1">Trade on WEDex</div>
                <ShareOutlined class="h-4 w-4" />
              </div>
            </div>
          )
        }}
      />
    )
  }
})
