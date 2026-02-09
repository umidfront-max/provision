<script setup lang="ts">
import { ref, reactive } from 'vue'
import { notification, Form } from 'ant-design-vue'
import useLocations from '@/services/locations'

const locationsPinia = useLocations()
const isModalOpen = ref(false)

interface Location {
  id?: string
  name: string
}

const modelRef = reactive<Location>({
  name: '',
})

const rulesRef = reactive({
  name: [{ required: true, message: 'Manzil kiritilishi shart!' }],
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
    name: '',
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
      <div>
        <a-form-item label="Manzil" v-bind="validateInfos.address">
          <a-input v-model:value="modelRef.name" placeholder="Masalan: Toshkent, Chilonzor..." />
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
