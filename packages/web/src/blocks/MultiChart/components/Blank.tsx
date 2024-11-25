import { CirclePlusOutlined } from '@wedex/icons'
import { defineComponent, ref } from 'vue'
import { maxLength } from '../index'
import Search from '@/blocks/Search'

export default defineComponent({
  name: 'MultiChartBlank',
  props: {
    dataLength: {
      type: Number
    }
  },
  emits: ['create'],
  setup(props, ctx) {
    const isSearch = ref(false)

    const handleSave = (row: any) => {
      if (row && Array.isArray(row.tokenPair)) {
        ctx.emit('create', {
          index: props.dataLength || 0,
          displayName: row.tokenPair
            .map((e: any) => (e?.symbol || '--').toLocaleUpperCase())
            .join('/'),
          pairId: row.pairId
        })
      }

      isSearch.value = false
    }

    return {
      isSearch,
      handleSave
    }
  },
  render() {
    // border-color-border border-1 hover:border-primary overflow-hidden
    return this.isSearch ? (
      <Search
        class={this.$attrs.class || ''}
        embedMode
        onCancel={() => (this.isSearch = false)}
        onChange={this.handleSave}
      />
    ) : (
      <div
        class={'cursor-pointer flex items-center ' + (this.$attrs.class || '')}
        onClick={() => (this.isSearch = true)}
      >
        <div class="flex-1 text-center py-15 leading-6">
          <CirclePlusOutlined class="h-6 mb-2 w-6" />
          <p>Add Chart</p>
          <p class="text-primary">{`${
            maxLength - (this.dataLength || 0)
          } of ${maxLength} slots remaining`}</p>
        </div>
      </div>
    )
  }
})
