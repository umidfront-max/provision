<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Layout, Menu } from 'ant-design-vue'
import { BarChartOutlined, TableOutlined } from '@ant-design/icons-vue'

const route = useRoute()
const router = useRouter()

const selectedKeys = ref<string[]>([])
const pageTitle = ref('')
const collapsed = ref(false) // 👈 menyu collapse holatini saqlaydi

// 📄 Router kuzatuvchi
watch(
  () => route.fullPath,
  () => {
    selectedKeys.value = [route.path]
    pageTitle.value = (route.meta.title as string) || ''
  },
  { immediate: true },
)

function handleMenuClick({ key }: { key: string }) {
  router.push(key)
}
</script>

<template>
  <a-layout class="min-h-screen">
    <!-- 📚 Sidebar -->
    <a-layout-sider v-model:collapsed="collapsed" collapsible theme="light" width="220">
      <div class="logo text-center py-4 text-lg font-bold transition-all duration-300">
        💰
        <span v-if="!collapsed" class="ml-1">MyFinance</span>
      </div>

      <a-menu mode="inline" :selectedKeys="selectedKeys" @click="handleMenuClick">
        <a-menu-item key="/transactions">
          <template #icon><TableOutlined /></template>
          Tranzaksiyalar
        </a-menu-item>
        <a-menu-item key="/statistics">
          <template #icon><BarChartOutlined /></template>
          Statistika
        </a-menu-item>
        <a-menu-item key="/stations">
          <template #icon><BarChartOutlined /></template>
          Stansiya
        </a-menu-item>
      </a-menu>
    </a-layout-sider>

    <!-- 📊 Asosiy kontent -->
    <a-layout>
      <a-layout-header class="!bg-[#e6f4ff] shadow-sm flex items-center justify-between px-6">
        <h2 class="text-lg font-semibold">{{ pageTitle }}</h2>
      </a-layout-header>

      <a-layout-content class="p-6 bg-gray-50 h-[90vh] overflow-auto">
        <router-view />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<style>
.logo {
  color: #1890ff;
  white-space: nowrap;
  overflow: hidden;
}
.ant-layout-sider-trigger,
.ant-layout-sider-trigger {
  background: #1890ff !important;
}
</style>
