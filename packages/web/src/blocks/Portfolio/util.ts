import type { ApiDocuments } from '@/services/a2s.namespace'
type SocketDataValue = ApiDocuments.proto_PairReportIM | undefined
type DataItem = ApiDocuments.proto_TokenBalance

export const updateListWithSocketData = (list: DataItem[], SocketData?: SocketDataValue) => {
  return list.map(item => {
    const newIMData: SocketDataValue = SocketData || item.pair?.pairReportIM
    if (newIMData && item.pair?.id === newIMData.pairId) {
      return {
        ...item,
        pair: {
          ...(item.pair || {}),
          pairReportIM: newIMData
        }
      }
    } else {
      return item
    }
  })
}
