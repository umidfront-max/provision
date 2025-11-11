import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import Antd from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'
const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(Antd)

app.use(Antd, {
   theme: {
      token: {
         colorPrimary: '#C2F657', // Asosiy rang
         colorLink: '#C2F657',
         colorInfo: '#C2F657',
         colorSuccess: '#C2F657',
      },
   },
})
app.mount('#app')
