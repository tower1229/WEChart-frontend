import { useStorage } from '@vueuse/core'
import { message } from '@wedex/components'
import { defineStore } from 'pinia'
import { STORE_KEY_TOKEN, STORE_KEY_TOKEN_ADRRESS } from '@/constants'
import { services } from '@/services'
import { useWalletStore } from '@/stores'
import AbstractWallet from '@/wallets/AbstractWallet'

export type UserState = {
  // user token
  token: string | null
  address: string | null
}

const REF_STORE_KEY_TOKEN = useStorage(STORE_KEY_TOKEN, localStorage.getItem(STORE_KEY_TOKEN))
const REF_STORE_KEY_TOKEN_ADRRESS = useStorage(
  STORE_KEY_TOKEN_ADRRESS,
  localStorage.getItem(STORE_KEY_TOKEN_ADRRESS)
)

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    token: REF_STORE_KEY_TOKEN.value,
    address: REF_STORE_KEY_TOKEN_ADRRESS.value
  }),
  getters: {
    logged: state => !!state.token
  },
  actions: {
    refreshToken(token?: string) {
      this.token = token || REF_STORE_KEY_TOKEN.value
      REF_STORE_KEY_TOKEN.value = this.token as string
    },
    async loginWithWalletAddress(wallet: AbstractWallet) {
      const walletAddress = await wallet.getAddress()
      const { error, data } = await services['Authorization@get-nonce-by-address']({
        walletAddress
      })
      if (!error) {
        let signedMsg
        try {
          signedMsg = await wallet.sign(`Track your portfolio using wechart.io

${data.nonce}`)
        } catch (err) {
          console.error('Wallet sign errored', err)
          return false
        }
        const { error: tokenError, data: tokenData } = await services[
          'Authorization@login-by-wallet-address'
        ]({
          walletAddress,
          nonce: `Track your portfolio using wechart.io

${data.nonce}`,
          signature: signedMsg
        })
        if (tokenError) {
          console.error('login-by-wallet-address fail')
          return false
        }
        if (tokenData?.token) {
          this.onLogin(tokenData?.token, walletAddress)
          return true
        } else {
          console.error('get token fail')
          return false
        }
      } else {
        console.error('Login failed when get nonce')
        return false
      }
    },
    onLogin(token: string, walletAddress?: string) {
      REF_STORE_KEY_TOKEN.value = token
      if (walletAddress) {
        this.address = walletAddress
        REF_STORE_KEY_TOKEN_ADRRESS.value = walletAddress
      }
      this.token = token
    },
    logout(msg?: false | string, keepWalletState?: boolean) {
      const walletStore = useWalletStore()
      this.token = null
      this.address = null
      sessionStorage.clear()
      REF_STORE_KEY_TOKEN.value = null
      REF_STORE_KEY_TOKEN_ADRRESS.value = null
      if (!keepWalletState) {
        walletStore.wallet && walletStore.disconnectWallet()
      }

      if (msg) {
        message.info(typeof msg === 'string' ? msg : 'You have been logged out')
      }
    }
  }
})
