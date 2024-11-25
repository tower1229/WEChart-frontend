import { useUrlSearchParams } from '@vueuse/core'

export const ossPath = (shortPath?: string) => {
  if (!shortPath || !shortPath.split) {
    return shortPath
  }
  if (shortPath.indexOf('http') === 0) {
    return shortPath
  }
  return `//wechart.io/oss${shortPath}`
  // return `//${import.meta.env.VITE_HOST}/oss${shortPath}`
}

export const urlParams = useUrlSearchParams('history')
