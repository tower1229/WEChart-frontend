import { defineComponent, watch, ref, nextTick, computed } from 'vue'

export type ControlSlotValueType = 'up' | 'down' | null

export default defineComponent({
  name: 'DynamicNumber',
  props: {
    value: {
      type: [Number, String, Object]
    },
    symbol: {
      type: Number,
      default: 0
    },
    relativeSymbol: {
      type: Boolean
    },
    prefix: {
      type: String
    },
    suffix: {
      type: String
    },
    baseClass: {
      type: String,
      default: 'text-color3'
    },
    formater: {
      type: Function,
      default: (value: any) => value
    }
  },
  setup(props) {
    const showShadow = ref(false)
    const timer = ref()
    const absoluteSymbol = ref<number>(props.relativeSymbol ? 0 : props.symbol)

    watch(
      () => props.value,
      (newValue, oldValue) => {
        if (showShadow.value) {
          showShadow.value = false
          timer.value && (timer.value = clearTimeout(timer.value))
        }
        nextTick(() => {
          showShadow.value = true
          timer.value = setTimeout(() => (showShadow.value = false), 800)
        })
        if (props.relativeSymbol) {
          if (!isNaN(Number(newValue)) && !isNaN(Number(oldValue))) {
            absoluteSymbol.value =
              newValue === oldValue ? 0 : Number(newValue) > Number(oldValue) ? 1 : -1
          }
        }
      }
    )

    const finnalSymbol = computed(() => {
      return props.relativeSymbol ? absoluteSymbol.value : props.symbol
    })

    return {
      showShadow,
      finnalSymbol
    }
  },
  render() {
    const textColor =
      this.finnalSymbol > 0
        ? '!text-color-up'
        : this.finnalSymbol < 0
        ? '!text-color-down'
        : this.baseClass
    // const shadowColor =
    //   this.finnalSymbol > 0 ? 'bg-color-up' : this.finnalSymbol < 0 ? 'bg-color-down' : ''

    return (
      <div class={`relative overflow-hidden text-right ${textColor}`}>
        {this.prefix}
        {this.formater(this.value)}
        {this.suffix}
        {/* {this.showShadow ? (
          <span
            class={`numberPulse absolute top-0 right-0 bottom-0 bg-color-up ${shadowColor}`}
          ></span>
        ) : null} */}
      </div>
    )
  }
})
