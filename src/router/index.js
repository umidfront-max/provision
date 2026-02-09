import { createRouter, createWebHistory } from 'vue-router'
import { _token } from '@/services/auth'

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
            {
               path: '/locations',
               name: 'locations',
               meta: { title: 'Lokatsiyalar' },
               component: () => import('../pages/Locations.vue'),
            },
            {
               path: '/camera',
               name: 'camera',
               meta: { title: 'Kameralar' },
               component: () => import('../pages/Camera.vue'),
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

// Global navigation guard
router.beforeEach((to, from, next) => {
   if (_token.value) {
      // Agar token mavjud bo'lsa va user /login ga kirsa, /stations ga yo'naltiramiz
      if (to.name === 'login') {
         return next({ name: 'stations' })
      }
      return next()
   } else {
      // Token yo'q bo'lsa va user /login yoki public sahifaga kirmasa, loginga yo'naltiramiz
      if (to.name !== 'login') {
         return next({ name: 'login' })
      }
      return next()
   }
})

export default router
