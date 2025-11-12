<template>
  <div>
    <Modal ref="stationsRef" />
    <a-card title="Zaryad stansiyalari ro‘yxati">
      <div class="flex justify-between mb-3">
        <a-input
          v-model:value="search"
          placeholder="Manzil bo‘yicha qidirish"
          style="width: 220px"
          allowClear
          @input="debounceSearch"
        />
      </div>

      <a-table
        :data-source="stationsPinia.stations"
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
        <!-- Custom hujayralar -->
        <template #bodyCell="{ column, record }">
          <!-- Stansiya turi -->
          <template v-if="column.dataIndex === 'status'">
            <a-tag
              :color="
                record.status === 'ONLINE'
                  ? 'blue'
                  : record.status === 'MAINTENANCE'
                    ? 'green'
                    : 'red'
              "
            >
              {{ getTransitionName(record.status) }}
            </a-tag>
          </template>

          <!-- Koordinatalar -->
          <template v-else-if="column.dataIndex === 'coordinates'">
            <span v-if="record.location.latitude && record.location.longitude">
              {{ record.location.latitude }}, {{ record.location.longitude }}
            </span>
            <span v-else class="text-gray-400 italic">Koordinata yo‘q</span>
          </template>

          <!-- Narx -->
          <template v-else-if="column.dataIndex === 'price'">
            <span>
              <b>{{ record.pricePerKWhActual?.toLocaleString() }}</b>
              <span class="text-gray-500"> so‘m/kWh</span>
              <template
                v-if="
                  record.pricePerKWhOriginal &&
                  record.pricePerKWhOriginal !== record.pricePerKWhActual
                "
              >
                <br />
                <del class="text-gray-400">{{ record.pricePerKWhOriginal?.toLocaleString() }}</del>
              </template>
            </span>
          </template>

          <!-- Konnektorlar -->
          <template v-else-if="column.dataIndex === 'connectors'">
            <div v-if="record.connectors?.length">
              <div
                v-for="(conn, idx) in record.connectors"
                :key="idx"
                class="flex items-center gap-2"
              >
                <a-tag color="purple">{{ conn.connectorType || '—' }}</a-tag>
                <a-tag
                  :color="
                    conn.status === 'Available'
                      ? 'green'
                      : conn.status === 'Charging'
                        ? 'blue'
                        : 'orange'
                  "
                >
                  {{ conn.status }}
                </a-tag>
              </div>
            </div>
            <span v-else class="text-gray-400 italic">Konnektor yo‘q</span>
          </template>

          <!-- Amallar -->
          <template v-else-if="column.dataIndex === 'actions'">
            <a-space>
              <a-button size="small" @click="stationsRef.openModal(record)">Tahrirlash</a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { notification } from 'ant-design-vue'
import useStations from '@/services/stations'
import Modal from './Modal.vue'

const stationsPinia = useStations()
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
  {
    title: 'Manzil',
    dataIndex: 'address',
    key: 'address',
    customRender: ({ record }: any) => record.location?.address || '-',
    width: 200,
  },
  {
    title: 'O‘rni (Landmark)',
    dataIndex: 'landmark',
    customRender: ({ record }: any) => record.location?.landmark || '-',
    key: 'landmark',
  },
  { title: 'Status', dataIndex: 'status',  key: 'status' },
  { title: 'Quvvati (kW)', dataIndex: 'power', key: 'power' },
  { title: 'Narx (so‘m/kWh)', dataIndex: 'price', key: 'price' },
  { title: 'Konnektorlar', dataIndex: 'connectors', key: 'connectors' },
  { title: 'Koordinatalar', dataIndex: 'coordinates', key: 'coordinates' },
  { title: 'Amallar', dataIndex: 'actions', key: 'actions' },
]

// Ma’lumotlarni yuklash
async function loadData(page = 0) {
  try {
    stationsPinia.getStationsStatuses()
    await stationsPinia.getStations(search.value, page, pageSize.value)
    total.value = stationsPinia.total
  } catch (error: any) {
    notification.error({
      message: 'Xatolik yuz berdi',
      description: error.message || 'Ma’lumot yuklanmadi',
    })
  }
}

function getTransitionName(status: string) {
  return stationsPinia.statuses.find((el) => el.name == status)?.uz || status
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
<style scoped>
.mt-3 {
  margin-top: 10px;
}
.text-gray-400 {
  color: #9ca3af;
}
.text-gray-500 {
  color: #6b7280;
}
.flex {
  display: flex;
}
.items-center {
  align-items: center;
}
.gap-2 {
  gap: 8px;
}
</style>
