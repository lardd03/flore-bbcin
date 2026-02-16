import { createRouter, createWebHistory } from 'vue-router'
import FloresView from '../views/FloresView.vue'
import CompanyView from '../views/CompanyView.vue'

const routes = [
  {
    path: '/',
    redirect: '/flores'
  },
  {
    path: '/flores',
    name: 'Flores',
    component: FloresView
  },
  {
    path: '/company',
    name: 'Company',
    component: CompanyView
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

export default router
