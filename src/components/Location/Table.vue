<script setup lang="ts">
import { ref } from 'vue'
import { notification } from 'ant-design-vue'
import useLocations from '@/services/locations'
import Modal from './Modal.vue'

const locationsPinia = useLocations()
const search = ref('')
const stationsRef = ref()

// Pagination state
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const columns = [
  {
    title: '№',
    dataIndex: 'index',
    key: 'index',
    customRender: ({ index }: any) => index + 1 + (currentPage.value - 1) * pageSize.value,
  },
  { title: 'Manzil', dataIndex: 'address', key: 'address', width: 200 },
  { title: 'O‘rni (Landmark)', dataIndex: 'landmark', key: 'landmark' },
  { title: 'Ijaraga beruvchi', dataIndex: 'lessor', key: 'lessor' },
  {
    title: 'Koordinatalar',
    dataIndex: 'coordinates',
    key: 'coordinates',
    customRender: ({ record }: any) =>
      record.latitude && record.longitude
        ? `${record.latitude}, ${record.longitude}`
        : 'Koordinata yo‘q',
  },
  {
    title: 'Stansiyalar soni',
    dataIndex: 'stationCount',
    key: 'status',
    customRender: ({ record }: any) => record.stationCount || 0,
  },
  {
    title: 'Quvvati (kW)',
    dataIndex: 'stationPowerInfo',
    key: 'power',
    customRender: ({ record }: any) => record.stationPowerInfo || '—',
  },

  { title: 'Amallar', dataIndex: 'actions', key: 'actions' },
]

// Ma’lumotlarni yuklash
async function loadData(page = 0) {
  try {
    await locationsPinia.getLocations(search.value, page, pageSize.value)
    total.value = locationsPinia.total
  } catch (error: any) {
    notification.error({
      message: 'Xatolik yuz berdi',
      description: error.message || 'Ma’lumot yuklanmadi',
    })
  }
}

// Debounce qidiruv
let searchTimeout: any
function debounceSearch() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    currentPage.value = 1
    loadData(0)
  }, 400)
}

// Table pagination change
function handleTableChange(pagination: any) {
  currentPage.value = pagination.current
  loadData(pagination.current - 1)
}

// Dastlabki yuklash
loadData()
</script>

<template>
  <div>
    <Modal ref="stationsRef" />
    <a-card title="Lokatsiyalar ro‘yxati">
      <div class="flex justify-between mb-3">
        <a-input
          v-model:value="search"
          placeholder="Manzil bo‘yicha qidirish"
          style="width: 220px"
          allowClear
          @input="debounceSearch"
        />
        <a-button @click="stationsRef.openModal(null)" type="primary">Lokatsiya qo'shish</a-button>
      </div>

      <a-table
        :data-source="locationsPinia.locations"
        :columns="columns"
        bordered
        size="middle"
        row-key="id"
        class="mt-3"
        :scroll="{ x: 1000 }"
        :pagination="{
          current: currentPage,
          pageSize: pageSize,
          total: total,
        }"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'actions'">
            <a-space>
              <a-button size="small" @click="stationsRef.openModal(record)">Tahrirlash</a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>
