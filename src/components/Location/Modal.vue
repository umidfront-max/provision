<script setup lang="ts">
import { ref, reactive } from 'vue'
import { notification, Form } from 'ant-design-vue'
import useLocations from '@/services/locations'

const locationsPinia = useLocations()
const isModalOpen = ref(false)

interface Location {
  id?: string
  latitude: number
  longitude: number
  address: string
  landmark: string
  lessor: string
}

const modelRef = reactive<Location>({
  id: '',
  latitude: 0,
  longitude: 0,
  address: '',
  landmark: '',
  lessor: '',
})

const rulesRef = reactive({
  latitude: [{ required: true, message: 'Kenglik kiritilishi kerak!' }],
  longitude: [{ required: true, message: 'Uzunlik kiritilishi kerak!' }],
  address: [{ required: true, message: 'Manzil kiritilishi shart!' }],
  landmark: [{ required: true, message: 'Landmark kiritilishi shart!' }],
  lessor: [{ required: true, message: 'Lessorni tanlang!' }],
})

const { validate, validateInfos, resetFields } = Form.useForm(modelRef, rulesRef)

function openModal(item?: Location) {
  isModalOpen.value = true
  if (item) Object.assign(modelRef, item)
  else resetForm()
}

function resetForm() {
  resetFields()
  Object.assign(modelRef, {
    id: '',
    latitude: 0,
    longitude: 0,
    address: '',
    landmark: '',
    lessor: '',
  })
}

async function submitLocation() {
  try {
    await validate()

    if (modelRef.id) {
      // Tahrirlash
      await locationsPinia.updateLocation(modelRef)
      notification.success({ message: 'Lokatsiya tahrirlandi ✅' })
    } else {
      // Yangi qo‘shish
      await locationsPinia.createLocation(modelRef)
      notification.success({ message: 'Yangi lokatsiya qo‘shildi ✅' })
    }

    resetForm()
    isModalOpen.value = false
  } catch (err: any) {
    console.warn('❌ Validatsiya xato:', err)
    notification.error({ message: 'Xatolik yuz berdi', description: err.message || '' })
  }
}

defineExpose({ openModal })
</script>

<template>
  <a-modal
    v-model:open="isModalOpen"
    :title="modelRef.id ? 'Lokatsiyani tahrirlash' : 'Yangi lokatsiya qo‘shish'"
    :ok-text="modelRef.id ? 'Tahrirlash' : 'Qo‘shish'"
    cancel-text="Bekor qilish"
    @ok="submitLocation"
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

        <a-form-item label="Landmark" v-bind="validateInfos.landmark">
          <a-input v-model:value="modelRef.landmark" placeholder="Masalan: Yaqin oraliq ob’ekt" />
        </a-form-item>

        <a-form-item label="Lessor" v-bind="validateInfos.lessor">
          <a-input v-model:value="modelRef.lessor" placeholder="Masalan: A, B, C..." />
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
