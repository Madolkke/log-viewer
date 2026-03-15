<script setup lang="ts">
import { ref, watch } from 'vue'
import { AppModal, AppInput, AppButton } from '@/components/common'

const props = defineProps<{
  modelValue: boolean
  initialName?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'save', name: string): void
}>()

const name = ref('')

watch(() => props.modelValue, (val) => {
  if (val) {
    name.value = props.initialName || ''
  }
})

function handleSave() {
  if (name.value.trim()) {
    emit('save', name.value.trim())
  }
}

function close() {
  emit('update:modelValue', false)
}
</script>

<template>
  <AppModal :model-value="modelValue" title="保存图表" size="sm" @update:model-value="emit('update:modelValue', $event)">
    <div class="space-y-3">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1.5">图表名称</label>
        <AppInput
          v-model="name"
          placeholder="输入图表名称"
          @keyup.enter="handleSave"
        />
      </div>
    </div>

    <template #footer>
      <div class="flex justify-end gap-2">
        <AppButton variant="secondary" @click="close">取消</AppButton>
        <AppButton :disabled="!name.trim()" @click="handleSave">保存</AppButton>
      </div>
    </template>
  </AppModal>
</template>