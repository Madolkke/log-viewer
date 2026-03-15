<script setup lang="ts">
import { useAnnotationStore } from '@/stores/useAnnotationStore'
import type { Annotation } from '@/types/annotation'
import { AnnotationColorValues } from '@/types/annotation'
import { format } from 'date-fns'

const annotationStore = useAnnotationStore()

function handleEdit(annotation: Annotation) {
  annotationStore.openEditor(annotation)
}

function handleDelete(id: string) {
  if (confirm('确定要删除这个标注吗？')) {
    annotationStore.deleteAnnotation(id)
  }
}

function getTimeDisplay(annotation: Annotation): string {
  if (annotation.type === 'point') {
    return format(annotation.timestamp, 'HH:mm:ss')
  } else {
    return `${format(annotation.startTimestamp, 'HH:mm')} - ${format(annotation.endTimestamp, 'HH:mm')}`
  }
}
</script>

<template>
  <div class="space-y-3">
    <h4 class="text-sm font-medium text-gray-700">标注列表</h4>

    <div v-if="annotationStore.annotations.length === 0" class="text-sm text-gray-500 text-center py-4">
      暂无标注
    </div>

    <div v-else class="space-y-2">
      <div
        v-for="annotation in annotationStore.annotations"
        :key="annotation.id"
        class="p-3 bg-gray-50 rounded-lg border-l-4 group"
        :style="{ borderColor: AnnotationColorValues[annotation.color] }"
      >
        <div class="flex items-center justify-between">
          <div>
            <div class="font-medium text-gray-900 text-sm">{{ annotation.title }}</div>
            <div class="text-xs text-gray-500 mt-1">
              {{ getTimeDisplay(annotation) }}
            </div>
          </div>
          <div class="hidden group-hover:flex items-center gap-1">
            <button
              type="button"
              class="p-1 text-gray-400 hover:text-gray-600"
              @click="handleEdit(annotation)"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </button>
            <button
              type="button"
              class="p-1 text-gray-400 hover:text-red-500"
              @click="handleDelete(annotation.id)"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
        <p v-if="annotation.description" class="text-xs text-gray-600 mt-2">
          {{ annotation.description }}
        </p>
      </div>
    </div>
  </div>
</template>