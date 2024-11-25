import { useMutationObserver } from '@vueuse/core'
import { UInput } from '@wedex/components'
import {
  PlusOutlined,
  ArrLeftFilled,
  ArrRightFilled,
  ConfirmOutlined,
  SettingOutlined
} from '@wedex/icons'
import { defineComponent, ref, PropType, onMounted } from 'vue'
import style from '@/blocks/DataView/components/HeaderTagFilter.module.css'
import { watchListItem } from '@/blocks/WatchList/index'

export default defineComponent({
  name: 'WatchListBar',
  props: {
    current: {
      type: Number
    },
    list: {
      type: Array as PropType<watchListItem[]>,
      default: () => []
    }
  },
  emits: ['indexChange', 'create', 'toggleEditMode'],
  setup(props, ctx) {
    // create list
    const createItem = ref<watchListItem | undefined>()

    const handleSave = (item: watchListItem) => {
      ctx.emit('create', item)
      handleCancelEdit(item)
    }

    const handleCancelEdit = (item: watchListItem) => {
      createItem.value = undefined
    }

    const listWrapRef = ref()

    const showArrBtn = ref(false)
    useMutationObserver(
      listWrapRef,
      mutations => {
        const el = listWrapRef.value
        showArrBtn.value = el && el.scrollWidth > el.clientWidth
      },
      {
        childList: true,
        subtree: true
      }
    )

    const handleNavArr = (direct: 'left' | 'right') => {
      switch (direct) {
        case 'left':
          listWrapRef.value.scrollLeft -= 200
          break
        case 'right':
          listWrapRef.value.scrollLeft += 200
          break
      }
    }

    onMounted(() => {
      setTimeout(() => {
        const el = listWrapRef.value
        showArrBtn.value = el && el.scrollWidth > el.clientWidth
      }, 0)
    })

    return {
      createItem,
      handleSave,
      handleCancelEdit,
      listWrapRef,
      showArrBtn,
      handleNavArr
    }
  },
  render() {
    return (
      <div
        class={`flex px-3 items-center relative border-b-1 border-color-border globalHoverShowList h-10`}
      >
        <div class="h-full flex-1 overflow-hidden">
          <ul
            class="h-full text-xs pt-2.5  whitespace-nowrap overflow-x-scroll overflow-y-hidden thin-scroll <lg:text-base"
            style={{ scrollBehavior: 'smooth' }}
            ref={ref => (this.listWrapRef = ref)}
          >
            {this.list.map((item, index) => (
              <li
                class={[style.subNavItem, `${this.current === index ? style.subNavItemCur : ''}`]}
                onClick={() => this.$emit('indexChange', index)}
              >
                {item.title}
              </li>
            ))}
            {this.createItem ? (
              <li class={[style.subNavItem, 'w-30']}>
                <UInput
                  placeholder="List name"
                  size="tiny"
                  value={this.createItem.title}
                  autofocus
                  on-update:value={(value: string) =>
                    this.createItem && (this.createItem.title = value)
                  }
                  onKeyup={(e: any) =>
                    e.key === 'Enter'
                      ? this.handleSave(this.createItem as watchListItem)
                      : e.key === 'Escape'
                      ? this.handleCancelEdit(this.createItem as watchListItem)
                      : null
                  }
                  onBlur={() =>
                    this.createItem &&
                    !this.createItem.title &&
                    this.handleCancelEdit(this.createItem)
                  }
                />
              </li>
            ) : null}
          </ul>
        </div>

        {this.createItem ? (
          <ConfirmOutlined
            class="cursor-pointer h-5 mx-1 text-color3 w-5 hover:text-color1"
            onClick={() => {
              this.createItem && this.createItem.title
                ? this.handleSave(this.createItem as watchListItem)
                : this.handleCancelEdit(this.createItem as watchListItem)
            }}
          />
        ) : (
          <PlusOutlined
            class="cursor-pointer h-5 mx-1 text-color3 w-5 hover:text-color1"
            onClick={() => {
              if (!this.createItem) {
                this.createItem = { title: '', index: this.list.length }
                setTimeout(() => {
                  this.listWrapRef.scrollLeft = this.listWrapRef.offsetWidth
                }, 0)
              }
            }}
          />
        )}
        <span
          class={`cursor-pointer px-2 text-color3 leading-0 hover:text-color1`}
          onClick={() => this.$emit('toggleEditMode')}
        >
          <SettingOutlined class="h-4 w-4" />
        </span>

        {/* arr btns */}
        {this.showArrBtn && (
          <>
            <div
              class="cursor-pointer flex text-center top-0 bottom-0 left-0 text-color3 w-4 items-center absolute hover:bg-primary-bg hover:text-primary "
              onClick={() => this.handleNavArr('left')}
            >
              <ArrLeftFilled class="flex-1 h-2" />
            </div>
            <div
              class="cursor-pointer flex text-center top-0 right-0 bottom-0 text-color3 w-4 items-center absolute hover:bg-primary-bg hover:text-primary "
              onClick={() => this.handleNavArr('right')}
            >
              <ArrRightFilled class="flex-1 h-2" />
            </div>
          </>
        )}
      </div>
    )
  }
})
