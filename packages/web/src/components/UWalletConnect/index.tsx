import { defineComponent } from 'vue'
import { default as UWalletConnect, UWalletConnectPropsType } from './WalletConnect'
import { useUserStore, useWalletStore, useGlobalConfigStore } from '@/stores'

const WalletConnectBlock = defineComponent({
  name: 'WalletConnectBlock',
  setup() {
    const walletStore = useWalletStore()
    const userStore = useUserStore()
    const globalConfigStore = useGlobalConfigStore()

    const onWalletClick: UWalletConnectPropsType['onClick'] = async type => {
      // mobile use WalletConnect
      if (!globalConfigStore.isLargeScreen) {
        type = 'WalletConnect'
      }
      const wallet = await walletStore.onSelectWallet(type)
      // wallet &&
      //   walletStore.getBalance(await wallet.getAddress()).then(balance => console.log(balance))
      if (wallet) {
        const newAddress = await wallet.getAddress()
        if (newAddress !== userStore.address) {
          const loginRes = await userStore.loginWithWalletAddress(wallet)
          if (loginRes) {
            walletStore.resolveWalletConnect(!!wallet)
          } else {
            walletStore.disconnectWallet()
          }
        } else {
          console.log('reconnect')
          walletStore.resolveWalletConnect(!!wallet)
        }
      }
    }

    const updateModalOpened = (value: boolean) => {
      walletStore.connectModalOpened = value
    }

    return () => (
      <UWalletConnect
        show={walletStore.connectModalOpened}
        onUpdateShow={updateModalOpened}
        onClick={onWalletClick}
        onClose={() => {
          walletStore.closeConnectModal()
        }}
      />
    )
  }
})

export default WalletConnectBlock
