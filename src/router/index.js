import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user'
import { routes } from './routes'

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  const token = userStore.token
  if (to.meta.requiresAuth && !token) {
    next('/auth/login')
  } else if (token && (to.path.startsWith('/auth/'))) {
    next('/dashboard')
  } else {
    next()
  }
})

export default router 