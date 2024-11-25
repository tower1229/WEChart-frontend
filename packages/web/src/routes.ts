export const layoutGroupedRoutes = {
  'auth/index': ['/auth/login', '/auth/callback/*', '/auth/register/*', '/auth/association'],
  'mobile/index': ['/m', '/m/*']
  // default: ['*']
} as const
