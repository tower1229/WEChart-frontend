import { defineComponent } from 'vue'
import style from './style.module.css'

export default defineComponent({
  name: 'USkeleton',
  setup(props) {
    return {}
  },
  render() {
    return (
      <div
        class={style.skeleton + ' ' + (this.$attrs.class || '')}
        style={{
          '--n-bezier': 'cubic-bezier(.4, 0, .2, 1)'
        }}
      ></div>
    )
  }
})
