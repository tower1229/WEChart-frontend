import { CopyOutlined, ShareOutlined } from '@wedex/icons'
import copy from 'copy-to-clipboard'
import { utils } from 'ethers'
import { defineComponent, toRefs, ref } from 'vue'
import type { PropType } from 'vue'
import { UTooltip } from '../UTooltip'
import { ExtractPropTypes } from '../utils'
//
import './address.css'

export function shortenAddress(address: string, prefixLength = 4, suffixLength = 4): string {
  return `${address.substring(0, prefixLength + 2)}...${address.substring(
    address.length - suffixLength
  )}`
}

export const UAddressProps = {
  prefixLength: {
    type: Number,
    default: 8
  },
  suffixLength: {
    type: Number,
    default: 10
  },
  autoSlice: {
    type: Boolean,
    default: true
  },
  address: {
    type: String,
    required: true
  },
  type: {
    type: String as PropType<'tx' | 'address'>,
    default: 'tx'
  },
  blockchainExplorerUrl: {
    type: String
  },
  withCopy: {
    type: Boolean,
    default: true
  }
} as const

export type UAddressPropsType = ExtractPropTypes<typeof UAddressProps>

const UAddress = defineComponent({
  name: 'UAddress',
  props: UAddressProps,
  setup(props, { attrs }) {
    const isMobile = window.innerWidth < 1024
    const showTooltipRef = ref<boolean>(false)
    const iconClass = isMobile ? 'h-5 w-5' : 'h-4 w-4'
    const { address, autoSlice } = toRefs(props)

    return () => {
      const addressVal = utils.getAddress(address.value)
      if (!addressVal) {
        return ''
      }

      return (
        <div class="u-address">
          <span class="u-address__text">
            {autoSlice.value ? shortenAddress(addressVal) : addressVal}
          </span>

          {props.withCopy ? (
            <span
              class="u-address__icon"
              onClick={e => {
                e.stopPropagation()
                showTooltipRef.value = copy(addressVal)
              }}
              onMouseleave={e => {
                e.stopPropagation()
                showTooltipRef.value = false
              }}
            >
              <UTooltip show={showTooltipRef.value}>
                {{
                  trigger: () => <CopyOutlined class={iconClass} />,
                  default: () => 'Copied!'
                }}
              </UTooltip>
            </span>
          ) : null}

          {props.blockchainExplorerUrl && (
            <a
              class="u-address__icon"
              target="_blank"
              href={`${props.blockchainExplorerUrl.replace(/\/$/, '')}/${addressVal}`}
            >
              <ShareOutlined class={iconClass} />
            </a>
          )}
        </div>
      )
    }
  }
})

export default UAddress

export const copyToClipboard = copy
