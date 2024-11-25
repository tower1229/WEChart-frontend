import type { Prop } from 'vue'

declare type RequiredKeys<T> = {
  [K in keyof T]: T[K] extends {
    required: true
  }
    ? // remove default as it is optional
      // | {
      //     default: any
      //   }
      // | BooleanConstructor
      // | {
      //     type: BooleanConstructor
      //   }
      T[K] extends {
        default: undefined | (() => undefined)
      }
      ? never
      : K
    : never
}[keyof T]

declare type OptionalKeys<T> = Exclude<keyof T, RequiredKeys<T>>

declare type IfAny<T, Y, N> = 0 extends 1 & T ? Y : N

declare type InferPropType<T> = [T] extends [null]
  ? any
  : [T] extends [
      {
        type: null | true
      }
    ]
  ? any
  : [T] extends [
      | ObjectConstructor
      | {
          type: ObjectConstructor
        }
    ]
  ? Record<string, any>
  : [T] extends [
      | BooleanConstructor
      | {
          type: BooleanConstructor
        }
    ]
  ? boolean
  : [T] extends [
      | DateConstructor
      | {
          type: DateConstructor
        }
    ]
  ? Date
  : [T] extends [
      | (infer U)[]
      | {
          type: (infer U)[]
        }
    ]
  ? U extends DateConstructor
    ? Date | InferPropType<U>
    : InferPropType<U>
  : [T] extends [Prop<infer V, infer D>]
  ? unknown extends V
    ? IfAny<V, V, D>
    : V
  : T

export declare type ExtractPropTypes<O> = {
  [K in keyof Pick<O, RequiredKeys<O>>]: InferPropType<O[K]>
} & {
  [K in keyof Pick<O, OptionalKeys<O>>]?: InferPropType<O[K]>
}

export function isValidAddress(address: string) {
  return /^0x[0-9a-fA-F]{40}$/.test(address)
}
/**
 * hex to rgb
 */
export function hex2rgb(hex: string) {
  const hexValue = hex.replace(/^#/, '')
  const r = hexValue.slice(0, 2)
  const g = hexValue.slice(2, 4)
  const b = hexValue.slice(4, 6)
  return {
    r: +`0x${r}`,
    g: +`0x${g}`,
    b: +`0x${b}`
  }
}
const sizeUnits = ['B', 'kB', 'MB', 'GB', 'TB']
/**
 * size format, retain 2 decimal places
 * @param size file size in bytes
 */
export function sizeFormat(size: number): string {
  if (size <= 0) return '0'
  const digitGroups = Math.floor(Math.log10(size) / Math.log10(1024))
  return `${Math.round((100 * size) / 1024 ** digitGroups) / 100} ${sizeUnits[digitGroups]}`
}
export function omitObject<T extends Record<string, any>, K extends Extract<keyof T, string>>(
  obj: T,
  ...keys: K[]
): Omit<T, K> {
  const result: Record<string, any> = {}
  Object.keys(obj).forEach(key => {
    if (!keys.includes(key as K)) {
      result[key] = obj[key]
    }
  })
  return result as Omit<T, K>
}
const hostBlackList = ['localhost']
export function effectiveUrlValidator(value: string): boolean {
  // return /^(https|http):(\/\/|\\)(www)\.+[a-zA-Z]+\.\w/.test(value);
  if (!/^https?:\/\//.test(value)) {
    return false
  }
  try {
    const url = new URL(value)
    // no invalid
    if (!url.hostname.includes('.')) {
      return false
    }
    // no ip addr
    if (/(\d+\.){3}(\d+)/.test(url.hostname)) {
      return false
    }
    if (hostBlackList.includes(url.hostname)) {
      return false
    }
    return true
  } catch (error) {
    return false
  }
}
