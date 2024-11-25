import {
  UStyleProvider,
  UMessage,
  UMessageProvider,
  UUploadProvider,
  ULoadingBarProvider,
  ULoadingBar,
  UModalProvider
} from '@wedex/components'
import { defineComponent } from 'vue'
import { RouterView } from 'vue-router'
import { upload as onUpload } from './services/a2s.adapter'
import { useGlobalConfigStore, useWalletStore } from './stores'
import WalletConnectBlock from '@/components/UWalletConnect'

export default defineComponent({
  name: 'App',
  setup() {
    const globalConfigStore = useGlobalConfigStore()
    const walletStore = useWalletStore()
    // init wallet state
    walletStore.init()

    return () => (
      <UStyleProvider theme={globalConfigStore.theme}>
        <UMessageProvider>
          <UMessage />
        </UMessageProvider>
        <ULoadingBarProvider>
          <ULoadingBar />
          <UUploadProvider onUpload={onUpload}>
            <UModalProvider>
              <RouterView />
            </UModalProvider>
          </UUploadProvider>
        </ULoadingBarProvider>
        <WalletConnectBlock />
      </UStyleProvider>
    )
  }
})
