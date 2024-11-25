import { useEventBus } from '@vueuse/core'
import { defineStore } from 'pinia'
import { ZSTDDecoder } from 'zstddec'
const decoder = new ZSTDDecoder()
const bus = useEventBus<string>('tradingView')
const CloseSocket = false
const wsHost = import.meta.env.VITE_WEBSOCKET_URL

interface listenersType {
  [key: string]: ((p: any) => void)[]
}

export type SocketState = {
  SOCKET: any
  listeners: listenersType
}

export type SocketMsgType = {
  topic: string
  data: any
}

const initFuntions: (() => void)[] = []

let reconnectTimer: any = null

export const useSocketStore = defineStore('websocket', {
  state: (): SocketState => ({
    SOCKET: null,
    listeners: {}
  }),
  actions: {
    init(flag?: any) {
      // clear listeners
      // this.listeners = {}
      // dev mode
      if (CloseSocket) {
        return new Promise(resolve => resolve(this.SOCKET))
      }
      // return the socket
      if (this.SOCKET && this.SOCKET.readyState === 1) {
        return new Promise(resolve => {
          decoder.init().then(() => {
            resolve(this.SOCKET)
          })
        })
      } else if ('WebSocket' in window) {
        // open a web socket
        return this.createNewSocket()
      } else {
        return new Promise((resolve, reject) => {
          reject('Your browser does not support WebSocket')
        })
      }
    },
    handleMessage(received_msg: SocketMsgType) {
      if (received_msg.topic) {
        if (received_msg.topic === 'pong') {
          // this.Heartbeat()
        } else {
          // try transform msg to json
          try {
            received_msg.data = JSON.parse(received_msg.data)
          } catch (err) {
            // console.log('received_msg：', received_msg)
          }

          // trigger listeners
          const listenersKey = Object.keys(this.listeners)
          listenersKey.forEach((key: string) => {
            if (key.split('__').length === 2 && key.split('__')[1] === received_msg.data.type) {
              this.listeners[key].map(fun => fun(received_msg))
            } else if (
              key.split('__').length === 3 &&
              key.split('__')[1] === received_msg.data?.type &&
              key.split('__')[2] === received_msg.data?.value?.pairId
            ) {
              this.listeners[key].map(fun => fun(received_msg))
            }
          })
        }
      }
    },
    createNewSocket(reconnect?: boolean) {
      if (reconnect && this.SOCKET) {
        this.SOCKET = null
      }
      if (!this.SOCKET) {
        this.SOCKET = new WebSocket(`wss://${wsHost}/ws`)
        this.SOCKET.onmessage = async (evt: any) => {
          try {
            const received_msg: SocketMsgType = JSON.parse(evt.data)
            this.handleMessage(received_msg)
          } catch (err) {
            const compressedData = new Uint8Array(await (evt.data as Blob).arrayBuffer())
            const data = decoder.decode(
              compressedData,
              compressedData.byteLength > 100 ? undefined : compressedData.byteLength
            )
            console.log(11111111, compressedData.byteLength)
            const messageStr = new TextDecoder().decode(data)
            console.log(2222222, messageStr)
            const messages: SocketMsgType[] = JSON.parse(messageStr)
            messages.map(received_msg => {
              this.handleMessage(received_msg)
            })
          }
        }

        this.SOCKET.addEventListener('open', () => {
          if (reconnect) {
            this.reSubscribe()
          }
          if (reconnectTimer) {
            clearInterval(reconnectTimer)
          }
          this.send({
            topic: 'ping'
          })
          reconnectTimer = setInterval(() => {
            this.send({
              topic: 'ping'
            })
          }, 60 * 1e3)
        })
        // this.SOCKET.addEventListener('open', () => setTimeout(this.reSubscribe, 1000))

        this.SOCKET.onclose = () => {
          if (this.SOCKET.readyState !== 2) {
            // ! CLOSING
            console.warn(`SOCKET is closed, try to reconnect after 3s`)
            setTimeout(() => this.createNewSocket(true), 3 * 1e3)
            // window.location.reload()
          }
        }

        this.SOCKET.onerror = (error: Error) => {
          console.warn(`SOCKET onerror | ${new Date().toLocaleTimeString()}`)
        }
      }

      return new Promise(resolve => {
        initFuntions.push(() => {
          decoder.init().then(() => {
            resolve(this.SOCKET)
          })
        })
        this.SOCKET.onopen = () => {
          initFuntions.map(func => func())
        }
      })
    },
    reSubscribe() {
      const listenersCopy = Object.assign({}, this.listeners)
      const listenersKeys = Object.keys(listenersCopy)
      this.listeners = {}
      listenersKeys.forEach(fullKey => {
        const keyArr = fullKey.split('__')
        const type = keyArr[1]
        const value = keyArr[2] ? [keyArr[2]] : undefined
        const callback = listenersCopy[fullKey][0]
        const namespace = keyArr[0]
        this.subscribe(type, value, callback, namespace)
      })
      // send event for tradingview reload
      bus.emit('reSubscribe')
    },
    addLisener(
      key: string,
      callback?: (msg: SocketMsgType) => void,
      suffix?: string,
      namespace?: string
    ) {
      if (this.SOCKET) {
        if (key && typeof callback === 'function') {
          const finnalKey = `${namespace || 'main'}__${key}`
          if (suffix) {
            this.listeners[finnalKey + '__' + suffix] = [callback]
          } else {
            if (!Array.isArray(this.listeners[finnalKey])) {
              this.listeners[finnalKey] = []
            }
            this.listeners[finnalKey].push(callback)
          }
        }
        // console.warn('addLisener:', key, suffix, JSON.stringify(this.listeners))
      } else {
        console.warn('The socket is not ready to receive messages', this.SOCKET.readyState)
      }
    },
    removeLisener(key: string, suffix?: string, namespace?: string) {
      if (key) {
        const finnalKey = `${namespace || 'main'}__${key}`
        if (suffix) {
          delete this.listeners[finnalKey + '__' + suffix]
        } else {
          const deleteKeys = Object.keys(this.listeners).filter(key => key.indexOf(finnalKey) === 0)
          deleteKeys.forEach(key => {
            delete this.listeners[key]
          })
        }
        // console.warn('removeLisener:', this.listeners)
      }
    },
    send(json: object | string) {
      if (this.SOCKET && this.SOCKET.readyState === 1) {
        try {
          if (json && typeof json === 'object') {
            this.SOCKET.send(JSON.stringify(json))
          } else {
            this.SOCKET.send(json)
          }
        } catch (err) {
          console.warn(err)
        }
      } else if (this.SOCKET) {
        console.warn('SOCKET is not ready', json)
      }
    },
    subscribe(
      type: string,
      value?: any,
      callback?: (msg: SocketMsgType) => void,
      namespace?: string
    ) {
      if (Array.isArray(value)) {
        value.map(val => {
          this.addLisener(type, callback, val, namespace)
        })
      } else {
        this.addLisener(type, callback, value, namespace)
      }

      this.send({
        topic: 'subscribe',
        data: {
          type,
          value
        }
      })
    },
    unsubscribe(type: string, value?: any, namespace?: string) {
      if (Array.isArray(value) && value.length) {
        const unUseItems = value.filter(val => {
          const isInUse = Object.keys(this.listeners).find((key: string) => {
            return (
              key.split('__').length === 3 &&
              key.split('__')[0] !== (namespace || 'main') &&
              key.split('__')[1] === type &&
              key.split('__')[2] === val
            )
          })
          if (isInUse) {
            this.removeLisener(type, val, namespace)
          }
          return !isInUse
        })

        if (unUseItems.length) {
          this.send({
            topic: 'unsubscribe',
            data: {
              type,
              value: unUseItems
            }
          })
        }
      } else {
        this.send({
          topic: 'unsubscribe',
          data: {
            type,
            value
          }
        })
        this.removeLisener(type, value, namespace)
      }
    }
  }
})
