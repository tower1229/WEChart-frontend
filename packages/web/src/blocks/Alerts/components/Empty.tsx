import { NotificationOutlined } from '@wedex/icons'
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'WatchListEmpty',
  setup() {
    return {}
  },
  render() {
    return (
      <div class="text-center py-15 leading-6">
        <NotificationOutlined class="h-6 mb-2 w-6" />
        <p>You haven't set any alerts yet</p>
        <p class="text-color3">
          To set price alerts for a pair,click the button <NotificationOutlined class="-mb-1" /> on
          the pair detail screen
        </p>
      </div>
    )
  }
})
