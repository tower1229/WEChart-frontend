import { loadingBar } from '@wedex/components'
import { setupLayouts } from 'virtual:generated-layouts'
import generatedRoutes from 'virtual:generated-pages'
import { createRouter, createWebHistory } from 'vue-router'
import { isLargeScreen } from '@/stores'

const routes = setupLayouts(generatedRoutes)

const router = createRouter({
  history: createWebHistory(),
  // ...
  routes,
  scrollBehavior(to, from, savedPosition) {
    window.scrollTo({ top: savedPosition?.top ?? 0 })
  }
})

if (isLargeScreen.value) {
  router.beforeEach(() => {
    loadingBar.start()
  })

  router.afterEach(() => {
    loadingBar.finish()
  })
}

export default router
