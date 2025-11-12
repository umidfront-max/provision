<script setup lang="ts">
import { ref, reactive } from 'vue'
import { notification, Form } from 'ant-design-vue'
import useStations from '@/services/stations'
import useLocations from '@/services/locations'
const stationsPinia = useStations()
const locationsPinia = useLocations()

interface Station {
  id?: number
  locationId: string
  status: string
  power: number
  countOfConnector: number
  pricePerKWhOriginal: number
  pricePerKWhActual: number
  taxRate: number
  chargingStationType: string
}

const isModalOpen = ref(false)

const modelRef = reactive<Station>({
  locationId: '',
  power: 0,
  status: '',
  countOfConnector: 0,
  pricePerKWhOriginal: 0,
  pricePerKWhActual: 0,
  taxRate: 0,
  chargingStationType: 'NOT_LAUNCHED',
})

const rulesRef = reactive({
  power: [
    { required: true, type: 'number', min: 1, message: 'Quvvat 0 dan katta bo‘lishi kerak!' },
  ],
  countOfConnector: [{ required: true, type: 'number', min: 1, message: 'Konnektor soni kerak!' }],
  pricePerKWhOriginal: [
    { required: true, type: 'number', min: 1, message: 'Asl narxni kiriting!' },
  ],
  pricePerKWhActual: [
    { required: true, type: 'number', min: 1, message: 'Amaldagi narxni kiriting!' },
  ],
  taxRate: [{ required: true, type: 'number', message: 'Soliq stavkasini kiriting!' }],
})

const { validate, validateInfos, resetFields } = Form.useForm(modelRef, rulesRef)

// Simulyatsiya qilingan ro‘yxat (asosan test uchun)
const stations = ref<Station[]>([])

function openModal(item?: Station) {
  isModalOpen.value = true
  locationsPinia.getLocations('', 0, 100)
  if (item) Object.assign(modelRef, item)
  else resetForm()
}

async function submitStation() {
  try {
    await validate()

    if (modelRef.id) {
      // tahrirlash
      stationsPinia.updateStations(modelRef)
      notification.success({ message: 'Stansiya tahrirlandi ✅' })
    } else {
      // yangi qo‘shish
      stations.value.unshift({ ...modelRef, id: +new Date() })
      notification.success({ message: 'Yangi stansiya qo‘shildi ✅' })
    }

    resetForm()
    isModalOpen.value = false
  } catch (err) {
    console.warn('❌ Validatsiya xato:', err)
  }
}

function resetForm() {
  resetFields()
  Object.assign(modelRef, {
    id: 0,
    locationId: '',
    power: 0,
    countOfConnector: 0,
    pricePerKWhOriginal: 0,
    pricePerKWhActual: 0,
    taxRate: 0,
    chargingStationType: 'NOT_LAUNCHED',
  })
}

defineExpose({ openModal })
</script>

<template>
  <a-modal
    v-model:open="isModalOpen"
    :title="modelRef.id ? 'Stansiyani tahrirlash' : 'Yangi stansiya qo‘shish'"
    :ok-text="modelRef.id ? 'Tahrirlash' : 'Qo‘shish'"
    cancel-text="Bekor qilish"
    @ok="submitStation"
  >
    <a-form layout="vertical" :model="modelRef"
      >
      <div class="grid grid-cols-2 gap-4">
        <a-form-item label="Lokatsiya">
          <a-select v-model:value="modelRef.locationId" placeholder="Tanlang">
            <a-select-option
              v-for="item in locationsPinia.locations"
              :key="item.id"
              :value="item.id"
              >{{ item.address + ' ' + item.landmark }}</a-select-option
            >
          </a-select>
        </a-form-item>

        <a-form-item label="Quvvat (kW)" v-bind="validateInfos.power">
          <a-input-number v-model:value="modelRef.power" style="width: 100%" :min="0" />
        </a-form-item>

        <a-form-item label="Konnektorlar soni" v-bind="validateInfos.countOfConnector">
          <a-input-number v-model:value="modelRef.countOfConnector" style="width: 100%" :min="1" />
        </a-form-item>

        <a-form-item label="Asl narx (so‘m/kWh)" v-bind="validateInfos.pricePerKWhOriginal">
          <a-input-number v-model:value="modelRef.pricePerKWhOriginal" style="width: 100%" />
        </a-form-item>

        <a-form-item label="Amaldagi narx (so‘m/kWh)" v-bind="validateInfos.pricePerKWhActual">
          <a-input-number v-model:value="modelRef.pricePerKWhActual" style="width: 100%" />
        </a-form-item>

        <a-form-item label="Soliq stavkasi (%)" v-bind="validateInfos.taxRate">
          <a-input-number v-model:value="modelRef.taxRate" style="width: 100%" />
        </a-form-item>

        <a-form-item label="Stansiya turi">
          <a-select v-model:value="modelRef.status" placeholder="Tanlang">
            <a-select-option
              v-for="item in stationsPinia.statuses"
              :key="item.name"
              :value="item.name"
              >{{ item.uz }}</a-select-option
            >
          </a-select>
        </a-form-item>
      </div>
    </a-form>
  </a-modal>
</template>

<style scoped>
.grid {
  display: grid;
}
.grid-cols-2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.gap-4 {
  gap: 1rem;
}
</style>
