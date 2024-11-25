import { TradingDataItem } from '@/components/TradingDataList'
import type { ApiDocuments } from '@/services/a2s.namespace'

type SocketTimeData = ApiDocuments.model_PairReportIMTimeData

type SocketDataValue = ApiDocuments.proto_PairReportIM

export const updatePairListWithSocketData = (
  list: TradingDataItem[],
  SocketData?: SocketDataValue,
  timeInterval?: string,
  isInit?: boolean
) => {
  return list.map(item => {
    let newIMData: SocketDataValue | undefined = SocketData
    if (!newIMData && isInit) {
      newIMData = {
        ...item.pairReportIM,
        pairId: item.pairId
      }
    }
    if (newIMData && item.pairId === newIMData.pairId) {
      if (!newIMData.lastTxAt && newIMData.token0Price && item.pairReportIM) {
        // price update socket
        let priceW0 = newIMData.token0Price
        let priceW0USD = newIMData.token0PriceUSD
        let priceW1 = newIMData.token1Price
        let priceW1USD = newIMData.token1PriceUSD
        if (item.isReverse) {
          priceW0 = newIMData.token1Price
          priceW0USD = newIMData.token1PriceUSD
          priceW1 = newIMData.token0Price
          priceW1USD = newIMData.token0PriceUSD
        }
        newIMData = {
          ...(item.pairReportIM as SocketDataValue),
          priceW0,
          priceW0USD,
          priceW1,
          priceW1USD
        }
        // console.warn('updatePairListWithSocketData update', newIMData)
      } else {
        // trade-pair
        newIMData = {
          ...newIMData,
          priceW0: item.pairReportIM.priceW0,
          priceW0USD: item.pairReportIM.priceW0USD,
          priceW1: item.pairReportIM.priceW1,
          priceW1USD: item.pairReportIM.priceW1USD
        }
      }

      return {
        ...item,
        pairReportIM: newIMData, // for socket data
        price: newIMData?.priceW0USD, // for list show
        '5m': getTimeDataFromSocketValue(newIMData, '5m')?.priceChange,
        '1h': getTimeDataFromSocketValue(newIMData, '1h')?.priceChange,
        '4h': getTimeDataFromSocketValue(newIMData, '4h')?.priceChange,
        '6h': getTimeDataFromSocketValue(newIMData, '6h')?.priceChange,
        '24h': getTimeDataFromSocketValue(newIMData, '24h')?.priceChange,
        Txns: getTimeDataFromSocketValue(newIMData, timeInterval)?.txns?.total,
        Buys: getTimeDataFromSocketValue(newIMData, timeInterval)?.txns?.buys,
        Sells: getTimeDataFromSocketValue(newIMData, timeInterval)?.txns?.sells,
        Vol: getTimeDataFromSocketValue(newIMData, timeInterval)?.volume?.total,
        views: getTimeDataFromSocketValue(newIMData, timeInterval)?.views,
        TrendsUp: (getTimeDataFromSocketValue(newIMData, timeInterval)?.priceChange || 0) > 0,
        Liquidity: newIMData.liquidity,
        FDV: newIMData.fdv,
        MKTCap: newIMData.mktCap
      }
    } else {
      return item
    }
  })
}

export const getTimeDataFromSocketValue = (value: SocketDataValue, timeInterval?: string) => {
  return value && timeInterval && timeRangeToSocketMap(timeInterval)
    ? (value[timeRangeToSocketMap(timeInterval) as string] as SocketTimeData)
    : null
}

export type resolutionLabel =
  | 'last1m'
  | 'last5m'
  | 'last15m'
  | 'last30m'
  | 'last1h'
  | 'last4h'
  | 'last6h'
  | 'last24h'

export const Resolution: Record<string, any> = {
  '1': { name: '1m', label: 'last1m' },
  '5': { name: '5m', label: 'last5m' },
  '15': { name: '15m', label: 'last15m' },
  '30': { name: '30m', label: 'last30m' },
  '60': { name: '1h', label: 'last1h' },
  '240': { name: '4h', label: 'last4h' },
  '360': { name: '6h', label: 'last6h' },
  '1D': { name: '24h', label: 'last24h', klineType: '1d' }
}

export const timeRangeToSocketMap = (key: string) => {
  const targetKey = Object.keys(Resolution).find(
    mins => Resolution[mins].name === key.toLowerCase()
  )
  return targetKey ? Resolution[targetKey].label : undefined
}
