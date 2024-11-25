import { UPopover, shortenAddress } from '@wedex/components'
import { WalletOutlined, ArrowDownOutlined, ConfirmOutlined } from '@wedex/icons'
import { defineComponent, ref, computed } from 'vue'
import { accountTable } from '@/blocks/Portfolio'
import { useWalletStore, useGlobalConfigStore, useUserStore } from '@/stores'
import { formatCurrency } from '@/utils/number'

export default defineComponent({
  name: 'WalletAddress',
  props: {
    address: {
      type: String
    }
  },
  emits: ['updateAddress'],
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const walletStore = useWalletStore()
    const userStore = useUserStore()
    const loading = ref(false)

    const tipRef = ref()

    const walletLogin = async () => {
      loading.value = true
      try {
        await walletStore.ensureWalletConnected(true)
      } catch (error) {
        // do nothing
      }
      loading.value = false
    }

    const accountList = computed(() =>
      accountTable.value
        ? Object.keys(accountTable.value).map(key => {
            return {
              ...accountTable.value[key],
              address: key
            }
          })
        : []
    )

    const setCurrentAddress = (address: string) => {
      ctx.emit('updateAddress', address)
      tipRef.value.setShow(false)
    }

    return {
      globalConfigStore,
      tipRef,
      walletStore,
      userStore,
      walletLogin,
      accountList,
      setCurrentAddress
    }
  },
  render() {
    return (
      <div class="text-xs px-2 <lg:text-base">
        {this.userStore.logged && this.walletStore.connected ? (
          <UPopover
            ref={ref => (this.tipRef = ref)}
            trigger="click"
            placement="bottom"
            raw={true}
            arrowStyle={{
              background: this.globalConfigStore.theme === 'dark' ? '#2C3138' : '#F5F5F5'
            }}
            v-slots={{
              trigger: () => (
                <div class="cursor-pointer flex items-center select-none hover:text-primary">
                  {this.accountList.find(account => account.address === this.address)
                    ? shortenAddress(
                        this.accountList.find(account => account.address === this.address)
                          ?.address as string
                      )
                    : ''}
                  <ArrowDownOutlined class="ml-1 text-color3 w-3" />
                </div>
              ),
              default: () => (
                <div class="border border-color-border rounded bg-bg2 text-xs p-5 text-color3 w-62">
                  <ul>
                    {this.accountList.map(item => (
                      <li class="mb-3">
                        <div class="flex items-center">
                          <strong
                            class={`cursor-pointer flex-1 overflow-hidden hover:text-primary ${
                              item.address === this.address ? 'text-primary' : ''
                            }`}
                            onClick={() =>
                              item.address === this.address
                                ? null
                                : this.setCurrentAddress(item.address)
                            }
                          >
                            {shortenAddress(item.address)}
                          </strong>
                          {item.address === this.address && (
                            <ConfirmOutlined class="text-primary ml-2 w-4" />
                          )}
                          <span
                            class="cursor-pointer text-right ml-2 w-16 hover:text-primary"
                            onClick={() => {
                              item.isCurrent ? this.walletStore.disconnectWallet() : null
                            }}
                          >
                            {item.isCurrent ? 'Disconnect' : ''}
                          </span>
                        </div>
                        <div>${formatCurrency(item.balanceUSD || 0)}</div>
                      </li>
                    ))}
                  </ul>
                  {/* <div
                    class="cursor-pointer flex text-primary items-center select-none hover:opacity-80"
                    onClick={() => {
                      this.tipRef.value && this.tipRef.value.setShow(false)
                    }}
                  >
                    <PlusOutlined class="mr-1 w-4" /> New Account
                  </div> */}
                </div>
              )
            }}
          />
        ) : (
          <div
            class="cursor-pointer flex text-primary items-center hover:opacity-90"
            onClick={this.walletLogin}
          >
            <WalletOutlined
              class={this.globalConfigStore.isLargeScreen ? 'mr-1 w-4' : 'mr-1 w-5'}
            />
            Connect Wallet
          </div>
        )}
      </div>
    )
  }
})
