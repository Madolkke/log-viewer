<script setup lang="ts">
import { ref } from 'vue'
import { SavedChartList } from '@/components/chart-mgmt'
import { CalibrationPanel } from '@/components/calibration'

const activeTab = ref<'charts' | 'calibration'>('charts')
</script>

<template>
  <aside class="h-full bg-white border-r border-gray-200 flex flex-col overflow-hidden">
    <!-- Tabs -->
    <div class="flex border-b border-gray-200">
      <button
        :class="[
          'flex-1 px-4 py-3 text-sm font-medium transition-colors',
          activeTab === 'charts'
            ? 'text-primary-600 border-b-2 border-primary-600'
            : 'text-gray-500 hover:text-gray-700',
        ]"
        @click="activeTab = 'charts'"
      >
        图表管理
      </button>
      <button
        :class="[
          'flex-1 px-4 py-3 text-sm font-medium transition-colors',
          activeTab === 'calibration'
            ? 'text-primary-600 border-b-2 border-primary-600'
            : 'text-gray-500 hover:text-gray-700',
        ]"
        @click="activeTab = 'calibration'"
      >
        时间校准
      </button>
    </div>

    <!-- Content -->
    <div class="flex-1 overflow-y-auto p-4">
      <!-- Charts Tab -->
      <div v-if="activeTab === 'charts'">
        <SavedChartList />
      </div>

      <!-- Calibration Tab -->
      <div v-if="activeTab === 'calibration'">
        <CalibrationPanel />
      </div>
    </div>
  </aside>
</template>