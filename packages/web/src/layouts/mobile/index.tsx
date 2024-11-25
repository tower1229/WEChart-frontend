import { defineComponent } from 'vue'
import { RouterView } from 'vue-router'

const MobileLayout = defineComponent({
  name: 'MobileLayout',
  setup() {
    return () => <RouterView />
  }
})

export default MobileLayout
