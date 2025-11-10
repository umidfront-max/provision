import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
   history: createWebHistory(import.meta.env.BASE_URL),
   routes: [
      {
         path: '/',
         component: () => import('../layouts/DefaultLayout.vue'),
         children: [
            {
               path: '',
               redirect: '/transactions',
            },
            {
               path: '/transactions',
               name: 'transactions',
               meta: { title: 'Tranzaksiyalar' },
               component: () => import('../pages/TransactionsPage.vue'),
            },
            {
               path: '/stations',
               name: 'stations',
               meta: { title: 'Stansiya' },
               component: () => import('../pages/Stansiya.vue'),
            },
            {
               path: '/statistics',
               name: 'statistics',
               meta: { title: 'Statistika' },
               component: () => import('../pages/StatisticsPage.vue'),
            },
         ],
      },
      {
         path: '/login',
         name: 'login',
         component: () => import('../pages/Login.vue'),
      },
      {
         path: '/:pathMatch(.*)*',
         name: 'not-found',
         meta: { title: 'Sahifa topilmadi' },
         component: () => import('../pages/NotFound.vue'),
      },
   ],
})

export default router
