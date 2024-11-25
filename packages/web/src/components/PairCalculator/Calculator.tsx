import { UForm, UFormItem, UInputNumber, UInput } from '@wedex/components'
import { SwapOutlined } from '@wedex/icons'
import { defineComponent, ref, PropType, computed, watch } from 'vue'
import Overlap from '@/components/Overlap'
import { useGlobalConfigStore } from '@/stores'
import { formatUnits, formatBigNumber, formatCurrency } from '@/utils/number'

export type AlertSetType = {
  tokenW0Number: number
  tokenW1Number?: number | string
}

type CaclulatorItem = {
  logo: string
  symbol: string
  logoStyle?: Record<string, any>
  price: number
  decimals: number
}

export default defineComponent({
  name: 'Calculator',
  emits: ['confirm', 'cancel'],
  props: {
    tokenPair: {
      type: Array as PropType<CaclulatorItem[]>,
      required: true
    }
  },
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const formData = ref<AlertSetType>({ tokenW0Number: 0, tokenW1Number: 0 })

    const reverse = ref(false)
    const finnalPair = computed(() => {
      const copyPair = [...props.tokenPair]
      return reverse.value ? copyPair.reverse() : copyPair
    })

    const thePrice = computed(() =>
      formatUnits(finnalPair.value[0].price, finnalPair.value[1].decimals)
    )

    const calculatResult = computed(() => formData.value.tokenW0Number * Number(thePrice.value))

    const caculatorTip = computed(() => {
      if (formData.value.tokenW0Number) {
        return `${formData.value.tokenW0Number} ${finnalPair.value[0].symbol} = ${formatBigNumber(
          calculatResult.value
        )} ${finnalPair.value[1].symbol}`
      } else {
        return ''
      }
    })

    watch(
      () => calculatResult.value,
      result => {
        if (!isNaN(Number(result))) {
          formData.value.tokenW1Number = formatCurrency(result)
        }
      }
    )

    const inputProps = computed(() => {
      return {
        tokenW0Number: (
          <div class="flex border-bg2 border-l-1 max-w-20 pl-1 text-color1 items-center">
            <Overlap
              class="h-4 w-4"
              nodes={[
                {
                  icon: finnalPair.value[0].logo,
                  logoStyle: finnalPair.value[0].logoStyle
                }
              ]}
            />
            <div class="ml-0.5">{finnalPair.value[0].symbol}</div>
          </div>
        ),
        tokenW1Number: (
          <div class="flex border-bg2 border-l-1 max-w-20 pl-1 text-color1 items-center">
            <Overlap
              class="h-4 w-4"
              nodes={[
                {
                  icon: finnalPair.value[1].logo,
                  logoStyle: finnalPair.value[1].logoStyle
                }
              ]}
            />
            <div class="ml-0.5">{finnalPair.value[1].symbol}</div>
          </div>
        )
      }
    })

    return {
      globalConfigStore,
      formData,
      inputProps,
      reverse,
      caculatorTip
    }
  },
  render() {
    const triggerReverse = () => {
      this.reverse = !this.reverse
      // reset
      this.formData.tokenW0Number = 0
      this.formData.tokenW1Number = 0
    }

    return (
      <>
        <UForm size={this.globalConfigStore.isLargeScreen ? 'small' : 'medium'}>
          <UFormItem
            v-slots={{
              label() {
                return <div class="text-color3">Swap</div>
              }
            }}
          >
            <UInputNumber
              class="w-full"
              value={this.formData.tokenW0Number}
              min={0}
              v-slots={{
                suffix: () => this.inputProps?.tokenW0Number
              }}
              onUpdate:value={value => (this.formData.tokenW0Number = value || 0)}
            />
          </UFormItem>
          <UFormItem
            labelStyle={{
              position: 'relative'
            }}
            v-slots={{
              label() {
                return (
                  <div class="text-color3">
                    <SwapOutlined
                      class="cursor-pointer h-5 transform -top-2 right-18 text-color1 w-5 rotate-90 absolute hover:text-primary"
                      onClick={triggerReverse}
                    />
                    To
                  </div>
                )
              }
            }}
          >
            <UInput
              class="w-full"
              value={String(this.formData.tokenW1Number)}
              v-slots={{
                suffix: () => this.inputProps?.tokenW1Number
              }}
              readonly
            />
          </UFormItem>
        </UForm>
        <div class="text-color3">{this.caculatorTip}</div>
      </>
    )
  }
})
