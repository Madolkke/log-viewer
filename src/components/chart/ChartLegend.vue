<script setup lang="ts">
import type { Curve } from '@/types/filter'

defineProps<{
  curves: Curve[]
}>()

const emit = defineEmits<{
  (e: 'toggle', curveId: string): void
  (e: 'remove', curveId: string): void
  (e: 'edit', curveId: string): void
}>()
</script>

<template>
  <div class="w-52 border-l border-gray-100 bg-white/80 backdrop-blur-sm overflow-y-auto">
    <div class="px-4 py-3 border-b border-gray-100 bg-gray-50/50 sticky top-0">
      <h4 class="text-sm font-medium text-gray-700">图例</h4>
    </div>
    <ul class="p-2 space-y-1">
      <li
        v-for="curve in curves"
        :key="curve.id"
        class="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-gray-50 group transition-all duration-150"
      >
        <!-- Color indicator -->
        <button
          type="button"
          class="w-3.5 h-3.5 rounded-full flex-shrink-0 border-2 transition-all duration-150 hover:scale-110"
          :style="{
            backgroundColor: curve.visible ? curve.color : 'transparent',
            borderColor: curve.color,
          }"
          @click="emit('toggle', curve.id)"
        />

        <!-- Name -->
        <span
          :class="[
            'flex-1 text-sm truncate transition-colors duration-150',
            curve.visible ? 'text-gray-900' : 'text-gray-400',
          ]"
        >
          {{ curve.name }}
        </span>

        <!-- Actions -->
        <div class="hidden group-hover:flex items-center gap-0.5">
          <button
            type="button"
            class="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
            @click="emit('edit', curve.id)"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
          <button
            type="button"
            class="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
            @click="emit('remove', curve.id)"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </li>
    </ul>
  </div>
</template>