import { defineComponent, PropType } from 'vue'
import { useGlobalConfigStore } from '@/stores'
import { ossPath } from '@/utils/static'

export type nodeItem = { icon?: string; label?: string; logoStyle?: any }

export default defineComponent({
  name: 'Overlap',
  props: {
    nodes: {
      type: Array as PropType<nodeItem[]>
    },
    noOverlap: {
      type: Boolean,
      default: false
    },
    localIcon: {
      type: Boolean,
      default: false
    }
  },
  setup(props) {
    const globalConfig = useGlobalConfigStore()

    return {
      globalConfig
    }
  },
  render() {
    const plusNumber = (this.nodes?.length || 0) - 5
    const iconWrapClass =
      'rounded-full h-4 w-4 box-content relative inline-block overflow-hidden align-middle'
    const iconImgClass = 'h-full w-full object-contain'

    return Array.isArray(this.nodes) ? (
      this.nodes.length === 1 ? (
        <div
          class={this.$attrs.class || iconWrapClass}
          title={this.nodes[0].label}
          style={this.nodes[0].logoStyle ? this.nodes[0].logoStyle[this.globalConfig.theme] : null}
        >
          {this.nodes[0].icon && (
            <img
              src={this.localIcon ? this.nodes[0].icon : ossPath(this.nodes[0].icon)}
              class={iconImgClass}
            />
          )}
        </div>
      ) : (
        <div class={`leading-0 whitespace-nowrap`}>
          {this.nodes.slice(0, 5).map((item: nodeItem) => (
            <span
              class={`${iconWrapClass} ${this.noOverlap ? 'ml-1' : '-ml-1'} first:ml-0`}
              style={item.logoStyle ? item.logoStyle[this.globalConfig.theme] : null}
            >
              {item.icon && (
                <img src={this.localIcon ? item.icon : ossPath(item.icon)} class={iconImgClass} />
              )}
            </span>
          ))}
          {plusNumber > 0 && <span class="h-4 ml-1 text-color3 leading-4">+{plusNumber}</span>}
        </div>
      )
    ) : null
  }
})
