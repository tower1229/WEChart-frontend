import * as Sentry from '@sentry/vue'

export const reportError = Sentry.captureException

export const reportMsg = Sentry.captureMessage
