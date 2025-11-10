<script setup lang="ts">
import { ref, reactive, nextTick } from 'vue'
import { _transactionList } from '@/services/transactionService'
import { notification, Form } from 'ant-design-vue'

interface Transaction {
  id: number
  date: string
  type: 'income' | 'expense' | ''
  category: string
  amount: number | null
  comment: string
}

const isAddModal = ref(false)
const modelRef = reactive<Transaction>({
  id: 0,
  date: '',
  type: '',
  category: '',
  amount: null,
  comment: '',
})

const rulesRef = reactive({
  date: [{ required: true, message: 'Sana tanlanishi shart!' }],
  type: [{ required: true, message: 'Turi tanlanishi kerak!' }],
  category: [{ required: true, message: 'Kategoriya kiritilishi kerak!' }],
  amount: [
    { required: true, message: 'Summani kiriting!' },
    { type: 'number', min: 1, message: 'Summasi 0 dan katta bo‘lishi kerak!' },
  ],
})

const { validate, validateInfos, resetFields } = Form.useForm(modelRef, rulesRef)

function isOpen(item?: Transaction) {
  isAddModal.value = true
  if (item) Object.assign(modelRef, item)
  else resetForm()
}

async function addTransaction() {
  try {
    await validate()

    if (modelRef.id) {
      _transactionList.value = _transactionList.value.map((el: Transaction) =>
        el.id === modelRef.id ? { ...modelRef } : el,
      )
      notification.success({ message: 'Tranzaksiya tahrirlandi ✅' })
    } else {
      _transactionList.value.unshift({ ...modelRef, id: +new Date() })
      await nextTick()
      notification.success({ message: 'Yangi tranzaksiya qo‘shildi ✅' })
    }

    resetForm()
    isAddModal.value = false
  } catch (error) {
    console.warn('❌ Validatsiya xato:', error)
  }
}

function resetForm() {
  resetFields()
  modelRef.id = 0
}

defineExpose({ isOpen })
</script>

<template>
  <div>
    <a-modal
      v-model:open="isAddModal"
      :title="modelRef.id ? 'Tranzaksiyani tahrirlash' : 'Tranzaksiya qo‘shish'"
      @ok="addTransaction"
      :ok-text="modelRef.id ? 'Tahrirlash' : 'Qo‘shish'"
      cancel-text="Bekor qilish"
    >
      <a-form layout="vertical" :model="modelRef">
        <div class="grid grid-cols-2 gap-4">
          <a-form-item label="Sana" v-bind="validateInfos.date">
            <a-date-picker
              v-model:value="modelRef.date"
              valueFormat="YYYY-MM-DD"
              style="width: 100%"
              placeholder="Sana tanlang"
            />
          </a-form-item>

          <a-form-item label="Turi" v-bind="validateInfos.type">
            <a-select v-model:value="modelRef.type" placeholder="Daromad yoki xarajat">
              <a-select-option value="income">Daromad</a-select-option>
              <a-select-option value="expense">Xarajat</a-select-option>
            </a-select>
          </a-form-item>

          <a-form-item label="Kategoriya" v-bind="validateInfos.category">
            <a-input
              v-model:value="modelRef.category"
              placeholder="Masalan: ish haqi, oziq-ovqat..."
            />
          </a-form-item>

          <a-form-item label="Summa" v-bind="validateInfos.amount">
            <a-input-number
              v-model:value="modelRef.amount"
              style="width: 100%"
              placeholder="Masalan: 250000"
              :min="1"
              :step="1000"
              :formatter="(value) => `${value}`.replace(/\D/g, '')"
              :parser="(value) => Number(value?.replace(/[^\d]/g, '') || 0)"
            />
          </a-form-item>
        </div>

        <a-form-item label="Izoh">
          <a-textarea
            v-model:value="modelRef.comment"
            rows="3"
            placeholder="Qo‘shimcha ma’lumot (ixtiyoriy)"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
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
