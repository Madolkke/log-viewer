<script setup lang="ts">
import { ref } from 'vue'
import { SavedChartList } from '@/components/chart-mgmt'
import { CalibrationPanel } from '@/components/calibration'

const activeTab = ref<'charts' | 'calibration'>('charts')
</script>

<template>
  <aside class="h-full bg-white border-r border-gray-200/80 flex flex-col overflow-hidden shadow-sm">
    <!-- Tabs -->
    <div class="flex border-b border-gray-100 bg-gray-50/50">
      <button
        :class="[
          'relative flex-1 px-4 py-3 text-sm font-medium transition-all duration-200',
          activeTab === 'charts'
            ? 'text-primary-600'
            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100/50',
        ]"
        @click="activeTab = 'charts'"
      >
        图表管理
        <span
          v-if="activeTab === 'charts'"
          class="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary-500 to-primary-600 rounded-t-full"
        />
      </button>
      <button
        :class="[
          'relative flex-1 px-4 py-3 text-sm font-medium transition-all duration-200',
          activeTab === 'calibration'
            ? 'text-primary-600'
            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100/50',
        ]"
        @click="activeTab = 'calibration'"
      >
        时间校准
        <span
          v-if="activeTab === 'calibration'"
          class="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary-500 to-primary-600 rounded-t-full"
        />
      </button>
    </div>

    <!-- Content -->
    <div class="flex-1 overflow-y-auto p-4 animate-fade-in">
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