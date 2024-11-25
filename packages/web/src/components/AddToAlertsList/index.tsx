import { UPopover } from '@wedex/components'
import { AlertOutlined, CloseOutlined } from '@wedex/icons'
import { defineComponent, computed, ref } from 'vue'
import AlertSetForm from '@/blocks/Alerts/components/AlertSetForm'
import type { AlertSetType } from '@/blocks/Alerts/components/AlertSetForm'
import { FunctionKey } from '@/blocks/Alerts/index'
import { useCustomDataSync } from '@/hooks'

export default defineComponent({
  name: 'AddToAlertsList',
  props: {
    pairId: {
      type: String,
      required: true
    },
    initPrice: {
      type: Number,
      required: true
    },
    iconClass: {
      type: String,
      default: `h-6 w-6`
    }
  },
  setup(props) {
    const alertsListStore = useCustomDataSync(FunctionKey)
    const tipRef = ref()

    const isInAlert = computed(() =>
      alertsListStore.inited.value ? !!alertsListStore.findAlertByPiarid(props.pairId) : false
    )

    const alertItem = computed(() =>
      isInAlert.value
        ? alertsListStore.findAlertByPiarid(props.pairId)
        : {
            pairId: props.pairId,
            initPrice: props.initPrice,
            status: 1,
            alertType: 0,
            alertValue: undefined
          }
    )

    const closeSelfModal = () => {
      tipRef.value && tipRef.value.setShow?.(false)
    }

    const handleConfirm = (newValue: AlertSetType) => {
      if (isInAlert.value) {
        alertsListStore.update(Object.assign(alertItem.value, newValue))
      } else {
        alertsListStore.add(Object.assign(alertItem.value, newValue))
      }
      closeSelfModal()
    }

    const handleCancel = () => {
      if (isInAlert.value) {
        alertsListStore.remove(alertItem.value)
      }
      closeSelfModal()
    }

    return {
      tipRef,
      alertsListStore,
      isInAlert,
      alertItem,
      handleConfirm,
      handleCancel,
      closeSelfModal
    }
  },
  render() {
    const iconClass = 'pointer-events-none'

    return (
      <UPopover
        ref={ref => (this.tipRef = ref)}
        trigger="click"
        placement="bottom"
        raw={true}
        arrowStyle={{ background: '--u-bg-2' }}
        contentStyle={{
          transform: 'translateX(12px)',
          boxShadow: '0 3px 6px -4px #0000001f, 0 6px 16px 0 #00000014, 0 9px 28px 8px #0000000d'
        }}
        v-slots={{
          trigger: () => {
            return (
              <div
                class={`leading-0 cursor-pointer ignoreClick transition ${this.$attrs.class || ''}`}
              >
                {this.isInAlert ? (
                  <AlertOutlined class={`${iconClass} text-primary ${this.iconClass}`} />
                ) : (
                  <AlertOutlined class={`${iconClass} ${this.iconClass}`} />
                )}
              </div>
            )
          },
          default: () => (
            <div class="border border-color-border rounded bg-bg2 text-xs p-5 text-color3 w-60 relative <lg:w-62">
              <CloseOutlined
                class="cursor-pointer h-4 top-1 right-1 w-4 absolute hover:text-color1"
                onClick={this.closeSelfModal}
              />
              <AlertSetForm
                values={this.alertItem}
                onConfirm={this.handleConfirm}
                onCancel={this.handleCancel}
              />
            </div>
          )
        }}
      />
    )
  }
})
