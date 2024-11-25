import { WalletOutlined } from '@wedex/icons'
import { defineComponent, ref, watch } from 'vue'
import { useUserStore, useWalletStore } from '@/stores'

export default defineComponent({
  name: 'SyncLink',
  emits: ['linkState'],
  setup(props, ctx) {
    const userStore = useUserStore()
    const walletStore = useWalletStore()
    const loading = ref(false)

    const walletLogin = async () => {
      loading.value = true
      try {
        await walletStore.ensureWalletConnected(true)
      } catch (error) {
        // do nothing
      }
      loading.value = false
    }

    watch(
      () => userStore.logged,
      value => {
        ctx.emit('linkState', value)
      },
      {
        immediate: true
      }
    )

    return {
      loading,
      walletLogin,
      userStore
    }
  },
  render() {
    return this.userStore.logged ? null : (
      <div
        class="cursor-pointer flex h-10 text-xs px-4 items-center justify-end select-none hover:text-primary"
        onClick={this.walletLogin}
      >
        <WalletOutlined class="mr-1 w-4" />
        Sync your data to cloud
      </div>
    )
  }
})
