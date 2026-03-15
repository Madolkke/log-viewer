<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Annotation, AnnotationColor, AnnotationForm } from '@/types/annotation'
import { AnnotationColorLabels, AnnotationColorValues } from '@/types/annotation'
import { AppModal, AppInput, AppButton, AppDateTimePicker } from '@/components/common'

const props = defineProps<{
  modelValue: boolean
  annotation?: Annotation | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'save', form: AnnotationForm): void
}>()

const form = ref<AnnotationForm>({
  type: 'point',
  timestamp: new Date(),
  startTimestamp: new Date(),
  endTimestamp: new Date(),
  title: '',
  description: '',
  color: 'blue',
})

const colorOptions = Object.entries(AnnotationColorLabels).map(([value, label]) => ({
  value,
  label,
}))

watch(() => props.annotation, (annotation) => {
  if (annotation) {
    form.value = {
      type: annotation.type,
      timestamp: annotation.type === 'point' ? new Date(annotation.timestamp) : new Date(),
      startTimestamp: annotation.type === 'range' ? new Date(annotation.startTimestamp) : new Date(),
      endTimestamp: annotation.type === 'range' ? new Date(annotation.endTimestamp) : new Date(),
      title: annotation.title,
      description: annotation.description,
      color: annotation.color,
    }
  } else {
    form.value = {
      type: 'point',
      timestamp: new Date(),
      startTimestamp: new Date(),
      endTimestamp: new Date(),
      title: '',
      description: '',
      color: 'blue',
    }
  }
}, { immediate: true })

function handleSave() {
  if (!form.value.title.trim()) return
  emit('save', form.value)
  emit('update:modelValue', false)
}

function close() {
  emit('update:modelValue', false)
}
</script>

<template>
  <AppModal
    :model-value="modelValue"
    :title="annotation ? '编辑标注' : '新建标注'"
    size="md"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="space-y-4">
      <!-- Type Selection -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">标注类型</label>
        <div class="flex gap-4">
          <label class="inline-flex items-center gap-2 cursor-pointer">
            <input
              v-model="form.type"
              type="radio"
              value="point"
              class="text-primary-600 focus:ring-primary-500"
            />
            <span class="text-sm text-gray-700">时间点</span>
          </label>
          <label class="inline-flex items-center gap-2 cursor-pointer">
            <input
              v-model="form.type"
              type="radio"
              value="range"
              class="text-primary-600 focus:ring-primary-500"
            />
            <span class="text-sm text-gray-700">时间段</span>
          </label>
        </div>
      </div>

      <!-- Timestamp (Point) -->
      <div v-if="form.type === 'point'">
        <label class="block text-sm font-medium text-gray-700 mb-1">时间点</label>
        <AppDateTimePicker v-model="form.timestamp" />
      </div>

      <!-- Time Range -->
      <div v-if="form.type === 'range'" class="space-y-3">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">开始时间</label>
          <AppDateTimePicker v-model="form.startTimestamp" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">结束时间</label>
          <AppDateTimePicker v-model="form.endTimestamp" />
        </div>
      </div>

      <!-- Title -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">标题</label>
        <AppInput v-model="form.title" placeholder="输入标注标题" />
      </div>

      <!-- Description -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">描述</label>
        <textarea
          v-model="form.description"
          class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          rows="3"
          placeholder="输入标注描述（可选）"
        />
      </div>

      <!-- Color -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">颜色</label>
        <div class="flex gap-2">
          <button
            v-for="color in colorOptions"
            :key="color.value"
            type="button"
            :class="[
              'w-8 h-8 rounded-full border-2 transition-transform',
              form.color === color.value ? 'scale-110 border-gray-900' : 'border-transparent',
            ]"
            :style="{ backgroundColor: AnnotationColorValues[color.value as AnnotationColor] }"
            :title="color.label"
            @click="form.color = color.value as AnnotationColor"
          />
        </div>
      </div>
    </div>

    <template #footer>
      <div class="flex justify-end gap-2">
        <AppButton variant="secondary" @click="close">取消</AppButton>
        <AppButton :disabled="!form.title.trim()" @click="handleSave">
          {{ annotation ? '更新' : '创建' }}
        </AppButton>
      </div>
    </template>
  </AppModal>
</template>