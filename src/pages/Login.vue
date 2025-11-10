<script setup lang="ts">
import { ref, computed } from 'vue'
import { message } from 'ant-design-vue'
import useAuth from '@/services/login'
import router from '@/router'

const authPinia = useAuth()

const username = ref('')
const password = ref('')
const isUsernameFocused = ref(false)
const isPasswordFocused = ref(false)

// Validatsiya xatolari
const errors = ref({
  username: '',
  password: '',
})

// Label joylashuvi
const usernameLabelClass = computed(() => {
  if (isUsernameFocused.value || username.value)
    return 'top-1 text-green-400 text-sm'
  return 'top-4 text-gray-400 text-base'
})
const passwordLabelClass = computed(() => {
  if (isPasswordFocused.value || password.value)
    return 'top-1 text-green-400 text-sm'
  return 'top-4 text-gray-400 text-base'
})

const login = async () => {
  errors.value.username = ''
  errors.value.password = ''

  if (!username.value) {
    errors.value.username = 'Введите номер телефона'
  } 

  if (!password.value) {
    errors.value.password = 'Введите пароль'
  }

  // Agar xatolar bo‘lsa chiqish
  if (errors.value.username || errors.value.password) {
    message.error('Исправьте ошибки в форме')
    return
  }

  try {
    await authPinia.login({ username: username.value, password: password.value }, () => {
      router.push('/')
    })
    message.success('Успешный вход!')
  } catch {
    message.error('Ошибка при входе')
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50">
    <div class="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
      <!-- Logo -->
      <div class="flex flex-col items-center mb-6">
        <img src="@/assets/img/logo.svg" alt="logo" />
      </div>

      <p class="text-2xl mb-8 text-left border-b-2 border-black/10 pb-3">
        Вход в AvtoTok
      </p>

      <!-- Form -->
      <form @submit.prevent="login" class="space-y-6">
        <!-- Username -->
        <div class="relative w-full">
          <input
            id="username"
            type="text"
            v-model="username"
            placeholder=" "
            class="peer w-full border rounded-md p-4 pt-6 text-gray-900 focus:outline-none transition-all"
            :class="[
              errors.username
                ? 'border-red-500 focus:border-red-500'
                : 'border-gray-300 focus:border-green-400',
            ]"
            @focus="isUsernameFocused = true"
            @blur="isUsernameFocused = false"
          />
          <label
            for="username"
            class="absolute left-4 transition-all cursor-auto"
            :class="usernameLabelClass"
          >
            Номер телефона
          </label>

          <!-- Xato xabari -->
          <transition name="fade">
            <p v-if="errors.username" class="text-red-500 text-sm mt-1 pl-1">
              {{ errors.username }}
            </p>
          </transition>
        </div>

        <!-- Password -->
        <div class="relative w-full">
          <input
            id="password"
            type="password"
            v-model="password"
            placeholder=" "
            class="peer w-full border rounded-md p-4 pt-6 text-gray-900 focus:outline-none transition-all"
            :class="[
              errors.password
                ? 'border-red-500 focus:border-red-500'
                : 'border-gray-300 focus:border-green-400',
            ]"
            @focus="isPasswordFocused = true"
            @blur="isPasswordFocused = false"
          />
          <label
            for="password"
            class="absolute left-4 transition-all cursor-auto"
            :class="passwordLabelClass"
          >
            Пароль
          </label>

          <!-- Xato xabari -->
          <transition name="fade">
            <p v-if="errors.password" class="text-red-500 text-sm mt-1 pl-1">
              {{ errors.password }}
            </p>
          </transition>
        </div>

        <div class="flex justify-between flex-col gap-4 text-sm">
          <a href="#" class="text-blue-500 hover:underline">Забыли пароль?</a>
        </div>

        <a-button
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
label {
  transition: all 0.2s ease;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
