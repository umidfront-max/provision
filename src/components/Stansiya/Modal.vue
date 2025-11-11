<script setup lang="ts">
import { ref, reactive, nextTick } from 'vue'
import { notification, Form } from 'ant-design-vue'
import useStations from '@/services/stations'
const stationsPinia = useStations()
interface Station {
  id?: number
  latitude: number
  longitude: number
  address: string
  landmark: string
  power: number
  countOfConnector: number
  pricePerKWhOriginal: number
  pricePerKWhActual: number
  taxRate: number
  chargingStationType: string
}

const isModalOpen = ref(false)

const modelRef = reactive<Station>({
  latitude: 0,
  longitude: 0,
  address: '',
  landmark: '',
  power: 0,
  countOfConnector: 0,
  pricePerKWhOriginal: 0,
  pricePerKWhActual: 0,
  taxRate: 0,
  chargingStationType: 'NOT_LAUNCHED',
})

const rulesRef = reactive({
  latitude: [{ required: true, message: 'Kenglik kiritilishi kerak!' }],
  longitude: [{ required: true, message: 'Uzunlik kiritilishi kerak!' }],
  address: [{ required: true, message: 'Manzil kiritilishi shart!' }],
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
    latitude: 0,
    longitude: 0,
    address: '',
    landmark: '',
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
    <a-form layout="vertical" :model="modelRef">
      <div class="grid grid-cols-2 gap-4">
        <a-form-item label="Kenglik (latitude)" v-bind="validateInfos.latitude">
          <a-input-number v-model:value="modelRef.latitude" style="width: 100%" />
        </a-form-item>

        <a-form-item label="Uzunlik (longitude)" v-bind="validateInfos.longitude">
          <a-input-number v-model:value="modelRef.longitude" style="width: 100%" />
        </a-form-item>

        <a-form-item label="Manzil" v-bind="validateInfos.address">
          <a-input v-model:value="modelRef.address" placeholder="Masalan: Toshkent, Chilonzor..." />
        </a-form-item>

        <a-form-item label="Landmark">
          <a-input v-model:value="modelRef.landmark" placeholder="Masalan: Yaqin oraliq ob’ekt" />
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
          <a-select v-model:value="modelRef.chargingStationType" placeholder="Tanlang">
            <a-select-option value="NOT_LAUNCHED">Ishga tushmagan</a-select-option>
            <a-select-option value="LAUNCHED">Ishga tushgan</a-select-option>
            <a-select-option value="MAINTENANCE">Ta’mirda</a-select-option>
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
