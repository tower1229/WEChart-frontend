import { UForm, UFormItem, UInputNumber, UButton, USelect } from '@wedex/components'
import { defineComponent, ref, PropType, computed } from 'vue'
import { AlertTypes } from '@/blocks/Alerts/util'
import { useGlobalConfigStore } from '@/stores'

export type AlertSetType = {
  alertType: number
  alertValue?: number
}

export default defineComponent({
  name: 'AlertSetForm',
  emits: ['confirm', 'cancel'],
  props: {
    values: {
      type: Object as PropType<AlertSetType>,
      default() {
        return {
          alertType: 0,
          alertValue: undefined
        }
      }
    },
    inline: {
      type: Boolean,
      default: false
    }
  },
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const formData = ref<AlertSetType>(Object.assign({}, props.values) as AlertSetType)

    const handleCancel = () => {
      ctx.emit('cancel')
    }

    const handleSave = () => {
      if (formData.value.alertValue) {
        ctx.emit('confirm', formData.value)
      }
    }

    const inputProps = computed(() => {
      if (formData.value.alertType > 1) {
        // percent
        return {
          prefix: undefined,
          suffix: '%',
          max: 100
        }
      } else {
        // usd
        return {
          prefix: '$',
          suffix: undefined
        }
      }
    })

    return {
      globalConfigStore,
      formData,
      inputProps,
      handleCancel,
      handleSave
    }
  },
  render() {
    return (
      <>
        <UForm
          size={this.globalConfigStore.isLargeScreen ? 'small' : 'medium'}
          inline={this.inline}
        >
          <UFormItem label={this.inline ? '' : 'Alert Type'}>
            <USelect
              class={this.inline ? 'w-85' : ''}
              value={this.formData.alertType}
              options={AlertTypes}
              onUpdate:value={value => {
                this.formData.alertType = value
              }}
            ></USelect>
          </UFormItem>
          <UFormItem label={this.inline ? '' : 'Alert Value'}>
            <UInputNumber
              class="w-full"
              value={this.formData.alertValue}
              min={0}
              max={this.inputProps.max}
              v-slots={{
                prefix: () => this.inputProps?.prefix,
                suffix: () => this.inputProps?.suffix
              }}
              onUpdate:value={value => (this.formData.alertValue = value || 0)}
            />
          </UFormItem>
        </UForm>
        <div class="flex gap-2 justify-end">
          <UButton
            type="primary"
            ghost
            size={this.globalConfigStore.isLargeScreen ? 'small' : 'medium'}
            class="px-5"
            onClick={() => this.handleCancel()}
          >
            {this.inline ? 'Cancel' : this.values.alertValue ? 'Delete' : 'Cancel'}
          </UButton>
          <UButton
            type="primary"
            size={this.globalConfigStore.isLargeScreen ? 'small' : 'medium'}
            class="text-white px-5 hover:opacity-80"
            onClick={() => this.handleSave()}
          >
            {this.inline ? 'Save' : this.values.alertValue ? 'Save' : 'Create Alert'}
          </UButton>
        </div>
      </>
    )
  }
})
