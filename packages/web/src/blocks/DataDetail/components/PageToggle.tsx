import { defineComponent, ref } from 'vue'

type itemType = string

export default defineComponent({
  name: 'PageToggle',
  emits: ['change'],
  props: {
    value: {
      type: Number
    }
  },
  setup(props, ctx) {
    const currentValue = ref(0)
    const options = ref<itemType[]>(['Pool', 'Market'])
    const handleClick = (item: itemType) => {
      const targetIndex = options.value.indexOf(item)
      if (targetIndex === -1 || targetIndex === currentValue.value) {
        return
      }
      currentValue.value = targetIndex
      ctx.emit('change', currentValue.value)
    }

    return {
      currentValue,
      options,
      handleClick
    }
  },
  render() {
    return (
      <div class="bg-color-body rounded flex m-2 text-center p-1">
        {this.options.map((item, index) => (
          <div
            class={
              'rounded flex-1 cursor-pointer py-2' +
              (index === this.currentValue ? ' text-primary bg-bg3' : '')
            }
            onClick={() => this.handleClick(item)}
          >
            {item}
          </div>
        ))}
      </div>
    )
  }
})
