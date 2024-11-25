export const AlertTypes = [
  {
    label: 'Goes over',
    value: 0
  },
  {
    label: 'Goes under',
    value: 1
  },
  {
    label: 'Goes up more than',
    value: 2
  },
  {
    label: 'Goes down more than',
    value: 3
  }
]

export const AlertValidMap = [
  (newValue: number, AlertValue: number) => newValue > AlertValue,
  (newValue: number, AlertValue: number) => newValue < AlertValue,
  (newValue: number, AlertValue: number, initPrice: number) => {
    console.log('alertlist trigger alert', newValue > (initPrice * (100 + AlertValue)) / 100)
    return newValue > (initPrice * (100 + AlertValue)) / 100
  },
  (newValue: number, AlertValue: number, initPrice: number) => {
    return newValue < (initPrice * (100 - AlertValue)) / 100
  }
]

type noticeConfig = { title: string; body: string; icon?: string }

function sendNotification(config: noticeConfig) {
  new Notification(config.title, {
    body: config.body,
    icon: config.icon,
    requireInteraction: true
  })
}
export const notice = (config: noticeConfig) => {
  if (window.Notification.permission == 'granted') {
    sendNotification(config)
  } else if (window.Notification.permission != 'denied') {
    window.Notification.requestPermission(function (permission) {
      sendNotification(config)
    })
  }
}
