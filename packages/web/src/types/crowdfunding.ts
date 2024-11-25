import { ServiceReturn } from '@/services'

export type CrowdfundingItem = NonNullable<
  NonNullable<ServiceReturn<'Crowdfunding@get-crowdfunding'>>['list']
>[number]
