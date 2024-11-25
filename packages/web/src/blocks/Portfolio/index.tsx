import { defineComponent, ref, watch } from 'vue'
import Assets from './components/Assets'
import Empty from './components/Empty'
import WalletAddress from './components/WalletAddress'
import { useWalletStore, usePortfolioStore, useGlobalConfigStore } from '@/stores'

export type walletAccount = {
  isCurrent?: boolean
  balanceUSD?: number
}

export const accountTable = ref<Record<string, walletAccount>>({})

export default defineComponent({
  name: 'Portfolio',
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const walletStore = useWalletStore()
    const PortfolioStore = usePortfolioStore()

    Object.keys(PortfolioStore.all()).forEach(
      (address: string) => (accountTable.value[address] = {})
    )

    const currentAddress = ref()

    watch(
      () => walletStore.address,
      () => {
        if (walletStore.address) {
          accountTable.value[walletStore.address] = {}
          currentAddress.value = walletStore.address

          Object.keys(accountTable.value).forEach(key => {
            accountTable.value[key].isCurrent = key === walletStore.address
          })
        }
      },
      {
        immediate: true
      }
    )

    const setBalanceUSD = (value: number) => {
      accountTable.value[currentAddress.value].balanceUSD = value
    }

    const setCurrentAddress = (value: string) => {
      currentAddress.value = value
    }

    ctx.expose({
      setCurrentAddress,
      currentAddress
    })

    return {
      accountTable,
      globalConfigStore,
      walletStore,
      setBalanceUSD,
      currentAddress,
      setCurrentAddress
    }
  },
  render() {
    return (
      <div class="flex flex-col h-full relative">
        {this.globalConfigStore.isLargeScreen ? (
          <div class="border-color-border flex border-b-1 h-16 items-center overflow-hidden">
            <strong class="flex-1 mx-3 text-color4">Portfolio</strong>
            <WalletAddress address={this.currentAddress} onUpdateAddress={this.setCurrentAddress} />
          </div>
        ) : null}
        <div class="flex-1 overflow-y-auto">
          {this.walletStore.connected && this.currentAddress ? (
            <Assets
              address={this.currentAddress}
              onUpdateTotalBalanceUSD={value => this.setBalanceUSD(value)}
            />
          ) : (
            <Empty />
          )}
        </div>
      </div>
    )
  }
})
