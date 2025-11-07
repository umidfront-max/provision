import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
   plugins: [
      vue(),
      vueJsx(),
      vueDevTools(),
      tailwindcss(),
   ],
   server: {
      host: 'localhost',  // yoki '0.0.0.0' ham bo'lishi mumkin
      port: 555,          // port raqami
   },
   resolve: {
      alias: {
         '@': fileURLToPath(new URL('./src', import.meta.url))
      },
   },
})
