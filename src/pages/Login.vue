<script setup lang="ts">
import { ref } from 'vue'
import { message } from 'ant-design-vue'

const username = ref('')
const password = ref('')
const agree = ref(false)

// Validatsiya regexlari
const usernameRegex = /^\+?\d{10,15}$/

const login = () => {
  if (!username.value || !usernameRegex.test(username.value)) {
    message.error('Введите корректный номер телефона')
    return
  }

  if (!password.value) {
    message.error('Введите пароль')
    return
  }

  if (!agree.value) {
    message.error('Вы должны согласиться с условиями соглашения')
    return
  }

  // Login logic
  console.log('Phone:', username.value)
  console.log('Password:', password.value)

  message.success('Успешный вход!')
}

async function submit() {
   
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50">
    <div class="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
      <!-- Logo -->
      <div class="flex flex-col items-center mb-6">
        <img src="@/assets/img/logo.svg" alt="" />
      </div>
      <p class="text-2xl !mb-8 text-left border-b-2 border-black/10 pb-3">Вход в AvtoTok</p>
      <!-- Form -->
      <form @submit.prevent="login" class="space-y-6">
        <!-- Phone Input -->
        <div class="relative w-full">
          <input
            id="username"
            type="text"
            v-model="username"
            placeholder=" "
            class="peer w-full border border-gray-300 rounded-md p-4 pt-6 text-gray-900 focus:outline-none focus:border-green-400"
          />
          <label
            for="username"
            class="absolute cursor-auto left-4 top-4 text-gray-400 text-sm transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-gray-400 peer-placeholder-shown:text-base peer-focus:top-1 peer-focus:text-green-400 peer-focus:text-sm"
          >
            Номер телефона
          </label>
        </div>

        <!-- Password Input -->
        <div class="relative w-full">
          <input
            id="password"
            type="password"
            v-model="password"
            placeholder=" "
            class="peer w-full border border-gray-300 rounded-md p-4 pt-6 text-gray-900 focus:outline-none focus:border-green-400"
          />
          <label
            for="password"
            class="absolute cursor-auto left-4 top-4 text-gray-400 text-sm transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-gray-400 peer-placeholder-shown:text-base peer-focus:top-1 peer-focus:text-green-400 peer-focus:text-sm"
          >
            Пароль
          </label>
        </div>
        <div class="flex justify-between flex-col gap-4 text-sm">
          <a href="#" class="text-blue-500 hover:underline">Забыли пароль?</a>
        </div>

        <a-button
         @click="submit"
          type="primary"
          size="large"
          html-type="submit"
          class="w-full !h-12 !text-xl !text-black !bg-yellow !border-green-400 !hover:bg-green-500"
        >
          Войти
        </a-button>
      </form>
    </div>
  </div>
</template>

<style scoped>
/* Floating label transition handled by Tailwind peer classes */
</style>
