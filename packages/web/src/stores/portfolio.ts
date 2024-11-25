import { defineStore } from 'pinia'
import type { ApiDocuments } from '@/services/a2s.namespace'

export type PortfolioState = Record<string, ApiDocuments.proto_PortfolioResponse[]>

export const usePortfolioStore = defineStore('PortfolioStore', {
  state: (): PortfolioState => ({}),
  actions: {
    get(key: string) {
      return this.$state[key]
    },
    set(key: string, value: any) {
      this.$state[key] = value
    },
    all() {
      return this.$state
    }
  }
})
