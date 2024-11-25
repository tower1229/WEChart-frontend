// import './polyfil'
import 'virtual:windi.css'
import * as Sentry from '@sentry/vue'
import dayjs from 'dayjs'
import durationPlugin from 'dayjs/plugin/duration'
import utcPlugin from 'dayjs/plugin/utc'
import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App'
import router from './router'
import './styles/index.css'

dayjs.extend(durationPlugin)
dayjs.extend(utcPlugin)

const app = createApp(App)

Sentry.init({
  app,
  dsn: 'https://dd29306b9bac46ea840c5fc192a9d78b@o370409.ingest.sentry.io/4505316007804928',
  integrations: [
    new Sentry.BrowserTracing({
      // Set `tracePropagationTargets` to control for which URLs distributed tracing should be enabled
      tracePropagationTargets: ['localhost', /^https:\/\/wechart\.io\/api/],
      routingInstrumentation: Sentry.vueRouterInstrumentation(router)
    }),
    new Sentry.Replay()
  ],
  // Performance Monitoring
  tracesSampleRate: 1.0, // Capture 100% of the transactions, reduce in production!
  // Session Replay
  replaysSessionSampleRate: 0.1, // This sets the sample rate at 10%. You may want to change it to 100% while in development and then sample at a lower rate in production.
  replaysOnErrorSampleRate: 1.0 // If you're not already sampling the entire session, change the sample rate to 100% when sampling sessions where errors occur.
})

app.use(createPinia()).use(router).mount('#app')

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').then(() => {
    console.log('Service Worker Registered')
  })
}
