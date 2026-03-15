<script setup lang="ts">
import { computed } from 'vue'
import { useUIStore } from '@/stores/useUIStore'
import TopToolbar from './TopToolbar.vue'
import LeftSidebar from './LeftSidebar.vue'
import RightSidebar from './RightSidebar.vue'
import MainTimeline from './MainTimeline.vue'

defineOptions({
  name: 'AppLayout'
})

const uiStore = useUIStore()

const leftSidebarOpen = computed(() => uiStore.leftSidebarOpen)
const rightSidebarOpen = computed(() => uiStore.rightSidebarOpen)
</script>

<template>
  <div class="h-screen w-screen flex flex-col bg-white">
    <!-- Top Toolbar -->
    <TopToolbar />

    <!-- Main Content -->
    <div class="flex-1 flex overflow-hidden">
      <!-- Left Sidebar -->
      <LeftSidebar v-if="leftSidebarOpen" class="w-64 flex-shrink-0" />

      <!-- Center: Chart + Timeline -->
      <div class="flex-1 flex flex-col min-w-0">
        <!-- Chart Area -->
        <main class="flex-1 min-h-0 overflow-hidden bg-gray-50">
          <slot />
        </main>

        <!-- Bottom Timeline -->
        <div class="h-24 flex-shrink-0 border-t border-gray-200">
          <MainTimeline />
        </div>
      </div>

      <!-- Right Sidebar -->
      <RightSidebar v-if="rightSidebarOpen" class="w-80 flex-shrink-0" />
    </div>
  </div>
</template>