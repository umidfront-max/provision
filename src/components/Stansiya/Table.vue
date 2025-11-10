<template>
  <div>
    <StansiyaModal ref="transactionRef" />

    <a-card title="Tranzaksiyalar ro‘yxati">
      <div class="flex justify-between mb-3">
        <div class="filters">
          <a-select
            v-model:value="filterType"
            placeholder="Turi bo‘yicha"
            style="width: 200px"
            allowClear
            @change="filterLoad"
          >
            <a-select-option value="income">Daromad</a-select-option>
            <a-select-option value="expense">Xarajat</a-select-option>
          </a-select>

          <a-input
            v-model:value="search"
            placeholder="Kategoriya yoki izoh bo‘yicha qidirish"
            style="width: 280px; margin-left: 10px"
            allowClear
            @input="debounceSearch"
          />
        </div>

        <a-button type="primary" @click="transactionRef.isOpen()">
          ➕ Tranzaksiya qo‘shish
        </a-button>
      </div>
      <a-table
        :data-source="stationsPinia.stations"
        :columns="columns"
        bordered
        size="middle"
        :pagination="{ pageSize: 10 }"
        class="mt-3"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'type'">
            <a-tag :color="record.type === 'income' ? 'green' : 'red'">
              {{ record.type === 'income' ? 'Daromad' : 'Xarajat' }}
            </a-tag>
          </template>

          <template v-else-if="column.dataIndex === 'date'">
            {{ formatDate_UTIL(record.date) }}
          </template>

          <template v-else-if="column.dataIndex === 'amount'">
            {{ record.amount?.toLocaleString() }}
          </template>

          <template v-else-if="column.dataIndex === 'actions'">
            <a-space>
              <a-button size="small" @click="transactionRef.isOpen(record)"> Tahrirlash </a-button>
              <a-popconfirm
                title="O‘chirishni tasdiqlaysizmi?"
                ok-text="Ha"
                cancel-text="Yo‘q"
                @confirm="remove(record.id)"
              >
                <a-button danger size="small">O‘chirish</a-button>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import StansiyaModal from './Modal.vue'
import { _transactionList } from '@/services/transactionService'
import { notification } from 'ant-design-vue'
import { formatDate_UTIL } from '@/utils/formatDate'
import useStations from '@/services/stations'

const stationsPinia = useStations()

const filterType = ref<string>('')
const search = ref('')

const transactionRef = ref()

const columns = [
  {
    title: '№',
    dataIndex: 'index',
    key: 'index',
    customRender: ({ index }: any) => index + 1,
  },
  { title: 'Summa', dataIndex: 'amount', key: 'amount', sorter: (a, b) => a.amount - b.amount },
  {
    title: 'Kategoriya',
    dataIndex: 'category',
    key: 'category',
    sorter: (a, b) => a.type.localeCompare(b.category),
  },

  { title: 'Turi', dataIndex: 'type', key: 'type' },
  { title: 'Izoh', dataIndex: 'comment', key: 'comment' },
  { title: 'Sana', dataIndex: 'date', key: 'date' },
  { title: 'Amallar', dataIndex: 'actions', key: 'actions' },
]

function filterLoad() {
  const type = filterType.value?.toLowerCase() || ''
  const term = search.value?.toLowerCase() || ''
  stationsPinia.getStations()
}

let searchTimeout: any
function debounceSearch() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    filterLoad()
  }, 300)
}

function remove(id: number) {
  _transactionList.value = _transactionList.value.filter((el) => el.id !== id)
  notification.success({
    message: 'Tranzaksiya o‘chirildi',
  })
  filterLoad()
}

watch(
  _transactionList,
  () => {
    filterLoad()
  },
  {
    deep: true,
  },
)
</script>

<style scoped>
.filters {
  display: flex;
  align-items: center;
}
.mt-3 {
  margin-top: 10px;
}
</style>
