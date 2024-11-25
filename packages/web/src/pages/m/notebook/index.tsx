import { EditOutlined } from '@wedex/icons'
import { defineComponent, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import Notebook from '@/blocks/Notebook'
import TopHeader from '@/pages/m/components/TopHeader'
import { useGlobalConfigStore } from '@/stores'

export default defineComponent({
  name: 'MobileNotebook',
  setup() {
    const theRef = ref()
    const handleClickEdit = () => {
      theRef.value && theRef.value.handleClickEdit()
    }
    const editMode = computed(() => (theRef.value ? theRef.value.currentEdit : false))
    const router = useRouter()
    const globalConfigStore = useGlobalConfigStore()

    if (globalConfigStore.isLargeScreen) {
      // redirect to PC
      router.replace(`${globalConfigStore.mobileRoutePrefix}/${window.location.search}`)
    }

    return {
      theRef,
      editMode,
      handleClickEdit
    }
  },
  render() {
    return (
      <div class="flex flex-col h-[100vh]">
        <TopHeader
          title="Notebook"
          v-slots={{
            extention: () => {
              return (
                <EditOutlined
                  class={`h-5 mr-2 w-5 ${this.editMode ? 'text-primary' : 'text-color3'}`}
                  onClick={this.handleClickEdit}
                />
              )
            }
          }}
        />
        <Notebook ref={ref => (this.theRef = ref)} class="flex-1 overflow-hidden" />
      </div>
    )
  }
})
