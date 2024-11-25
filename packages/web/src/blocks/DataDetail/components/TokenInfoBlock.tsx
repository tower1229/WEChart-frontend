import { UAddress } from '@wedex/components'
import { ShareOutlined } from '@wedex/icons'
import { defineComponent, computed } from 'vue'
import SocialIcon from '@/components/SocialIcon'
import { usePair, useNetwork } from '@/hooks'
import { useGlobalConfigStore } from '@/stores'
import { formatCurrency, formatUnits } from '@/utils/number'
import { socialLinkTransform } from '@/utils/social'

const socialTagClass =
  'capitalize min-w-25 h-6 flex items-center px-2 text-color2 border-1 border-color-border rounded-sm hover:bg-primary-bg hover:text-primary hover:border-primary-bg cursor-pointer <lg:h-8'
const socialIconClass = 'w-4 h-4 mr-2 text-[0] leading-0'

const urlSuffix = (chainId: number) => {
  let result = ''
  switch (chainId) {
    case 57:
      // syscoin
      result = '/token-holders'
      break
    default:
      result = '#balances'
  }
  return result
}

export default defineComponent({
  name: 'TokenInfoBlock',
  setup(props, ctx) {
    const Pair = usePair()
    const NetworkHook = useNetwork()
    const globalConfigStore = useGlobalConfigStore()
    const iconRect = computed(() => (globalConfigStore.isLargeScreen ? 'w-4 h-4' : 'w-5 h-5'))

    const info = computed(() => {
      return Pair.detail.value || null
    })

    const dataList = computed<any[]>(() =>
      info.value
        ? [
            {
              label: 'Total Supply',
              content: (
                <strong>
                  {formatCurrency(
                    formatUnits(
                      info.value.tokenW0Info?.totalSupply || 0,
                      Pair.detail.value.tokenW0Info.decimals
                    )
                  )}
                </strong>
              )
            },
            {
              label: 'Holders',
              content: (
                <a
                  href={
                    NetworkHook.getNetByChainId(
                      info.value.tokenW0Info?.chainId
                    ).value?.explorer?.replace(/\/$/, '') +
                    '/token/' +
                    info.value.tokenW0Info?.contractAddress +
                    urlSuffix(info.value.chainId)
                  }
                  target="_blank"
                >
                  <ShareOutlined class={'text-color3 ' + iconRect.value} />
                </a>
              )
            },
            {
              label: 'Contract',
              content: (
                <UAddress
                  class="w-full"
                  address={info.value.tokenW0Info?.contractAddress}
                  blockchainExplorerUrl={
                    NetworkHook.getNetByChainId(
                      info.value.tokenW0Info?.chainId
                    ).value?.explorer?.replace(/\/$/, '') + '/address/'
                  }
                />
              )
            }
          ]
        : []
    )

    return {
      Pair,
      info,
      dataList,
      iconRect
    }
  },
  render() {
    return (
      <div class="bg-color-body rounded m-2 text-xs min-h-20 py-2 px-3 relative <lg:text-base">
        <div class="flex font-bold text-sm text-color1 items-center">
          <div class="flex-1 whitespace-nowrap <lg:text-base">Project Info</div>
          <span
            class="font-normal text-xs ml-2 text-color3 truncate <lg:text-sm"
            title={`${this.info.tokenW0Info?.symbol} ${this.info.tokenW0Info?.name}`}
          >
            {this.info.tokenW0Info?.symbol} {this.info.tokenW0Info?.name}
          </span>
        </div>
        {this.info ? (
          <>
            {/* base */}
            <div class="py-2 relative">
              {this.dataList.map(item => (
                <div class="flex mb-2 items-center last:mb-0">
                  {item.label && <div class="flex-1 mr-1 text-color3">{item.label}</div>}
                  <div class=" text-color4 truncate">{item.content}</div>
                </div>
              ))}

              {/* token logo */}
              {/* {this.info.tokenW0Info?.logo && (
                <div class="bg-white rounded-full h-7 top-1 right-0 w-7 absolute overflow-hidden">
                  <img src={this.info.tokenW0Info?.logo} class="h-full w-full" />
                </div>
              )} */}
            </div>

            {/* social */}
            {(this.info.tokenW0Info?.links || []).length > 0 && (
              <div class="flex flex-wrap mb-2 py-2 gap-2">
                {this.info.tokenW0Info?.links.map((item: any) => (
                  <a
                    href={socialLinkTransform(item.value, item.key)}
                    target="_blank"
                    class={socialTagClass}
                  >
                    <SocialIcon icon={item.key} class={socialIconClass} />
                    {item.key || '--'}
                  </a>
                ))}
              </div>
            )}
          </>
        ) : null}

        {/* Description */}
        <div class="text-color4">
          <div class="flex">
            <div class="flex-1 font-700 mb-2 text-color4">Description</div>
            <a href={import.meta.env.VITE_LAUNCH_URL} target="_blank" class="hover:text-primary">
              Update
              <ShareOutlined class={'-mt-[2px] ml-1 text-color3 align-middle ' + this.iconRect} />
            </a>
          </div>
          <div class="text-color3">{this.info.tokenW0Info?.description || 'No description'}</div>
        </div>
      </div>
    )
  }
})
