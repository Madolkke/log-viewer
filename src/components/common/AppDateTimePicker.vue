<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { format } from 'date-fns'

defineOptions({
  name: 'AppDateTimePicker'
})

interface Props {
  modelValue?: Date | null
  type?: 'datetime' | 'date' | 'time'
  placeholder?: string
  disabled?: boolean
  minDate?: Date | null
  maxDate?: Date | null
  size?: 'sm' | 'md' | 'lg'
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: null,
  type: 'datetime',
  placeholder: '选择日期时间',
  disabled: false,
  minDate: null,
  maxDate: null,
  size: 'md',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: Date | null): void
  (e: 'change', value: Date | null): void
}>()

const sizeClasses = {
  sm: 'px-2.5 py-1.5 text-sm',
  md: 'px-3 py-2 text-sm',
  lg: 'px-4 py-2.5 text-base',
}

const dateInputRef = ref<HTMLInputElement | null>(null)
const isOpen = ref(false)
const tempDate = ref<Date | null>(null)
const tempHour = ref(0)
const tempMinute = ref(0)
const tempSecond = ref(0)

const displayValue = computed(() => {
  if (!props.modelValue) return ''
  const formatStr = props.type === 'datetime'
    ? 'yyyy-MM-dd HH:mm:ss'
    : props.type === 'date'
      ? 'yyyy-MM-dd'
      : 'HH:mm:ss'
  return format(props.modelValue, formatStr)
})

const inputValue = computed(() => {
  if (!tempDate.value) return ''
  return format(tempDate.value, 'yyyy-MM-dd')
})

function handleInputChange(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.value) {
    const newDate = new Date(target.value)
    if (!isNaN(newDate.getTime())) {
      if (props.type === 'datetime') {
        newDate.setHours(tempHour.value, tempMinute.value, tempSecond.value)
      }
      tempDate.value = newDate
      emit('update:modelValue', newDate)
      emit('change', newDate)
    }
  }
}

function setTime() {
  if (tempDate.value) {
    const newDate = new Date(tempDate.value)
    newDate.setHours(tempHour.value, tempMinute.value, tempSecond.value)
    tempDate.value = newDate
    emit('update:modelValue', newDate)
    emit('change', newDate)
  }
}

function clearValue() {
  tempDate.value = null
  tempHour.value = 0
  tempMinute.value = 0
  tempSecond.value = 0
  emit('update:modelValue', null)
  emit('change', null)
}

function openPicker() {
  if (!props.disabled) {
    isOpen.value = true
    if (props.modelValue) {
      tempDate.value = new Date(props.modelValue)
      tempHour.value = props.modelValue.getHours()
      tempMinute.value = props.modelValue.getMinutes()
      tempSecond.value = props.modelValue.getSeconds()
    }
  }
}

function closePicker() {
  isOpen.value = false
}

function confirmSelection() {
  if (tempDate.value) {
    const newDate = new Date(tempDate.value)
    if (props.type === 'datetime') {
      newDate.setHours(tempHour.value, tempMinute.value, tempSecond.value)
    }
    emit('update:modelValue', newDate)
    emit('change', newDate)
  }
  closePicker()
}

watch(() => props.modelValue, (val) => {
  if (val) {
    tempDate.value = new Date(val)
    tempHour.value = val.getHours()
    tempMinute.value = val.getMinutes()
    tempSecond.value = val.getSeconds()
  } else {
    tempDate.value = null
  }
}, { immediate: true })
</script>

<template>
  <div class="relative w-full">
    <div
      :class="[
        'w-full rounded-lg border bg-white cursor-pointer transition-colors flex items-center justify-between',
        'hover:border-primary-400',
        disabled ? 'opacity-50 cursor-not-allowed bg-gray-50' : '',
        sizeClasses[size],
      ]"
      @click="openPicker"
    >
      <span :class="displayValue ? 'text-gray-900' : 'text-gray-400'">
        {{ displayValue || placeholder }}
      </span>
      <div class="flex items-center gap-1">
        <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
    </div>

    <!-- Dropdown Picker -->
    <Transition
      enter-active-class="transition ease-out duration-100"
      enter-from-class="transform opacity-0 scale-95"
      enter-to-class="transform opacity-100 scale-100"
      leave-active-class="transition ease-in duration-75"
      leave-from-class="transform opacity-100 scale-100"
      leave-to-class="transform opacity-0 scale-95"
    >
      <div
        v-if="isOpen"
        class="absolute z-50 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4 w-72"
      >
        <!-- Date Input -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-700 mb-1">日期</label>
          <input
            ref="dateInputRef"
            type="date"
            :value="inputValue"
            :min="minDate ? format(minDate, 'yyyy-MM-dd') : undefined"
            :max="maxDate ? format(maxDate, 'yyyy-MM-dd') : undefined"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            @input="handleInputChange"
          />
        </div>

        <!-- Time Input -->
        <div v-if="type === 'datetime' || type === 'time'" class="mb-3">
          <label class="block text-sm font-medium text-gray-700 mb-1">时间</label>
          <div class="flex items-center gap-2">
            <select
              v-model.number="tempHour"
              class="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              @change="setTime"
            >
              <option v-for="h in 24" :key="h - 1" :value="h - 1">
                {{ String(h - 1).padStart(2, '0') }}
              </option>
            </select>
            <span class="text-gray-500">:</span>
            <select
              v-model.number="tempMinute"
              class="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              @change="setTime"
            >
              <option v-for="m in 60" :key="m - 1" :value="m - 1">
                {{ String(m - 1).padStart(2, '0') }}
              </option>
            </select>
            <span class="text-gray-500">:</span>
            <select
              v-model.number="tempSecond"
              class="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              @change="setTime"
            >
              <option v-for="s in 60" :key="s - 1" :value="s - 1">
                {{ String(s - 1).padStart(2, '0') }}
              </option>
            </select>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex justify-between items-center pt-3 border-t border-gray-200">
          <button
            type="button"
            class="text-sm text-gray-500 hover:text-gray-700"
            @click="clearValue"
          >
            清除
          </button>
          <div class="flex gap-2">
            <button
              type="button"
              class="px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
              @click="closePicker"
            >
              取消
            </button>
            <button
              type="button"
              class="px-3 py-1.5 text-sm text-white bg-primary-600 hover:bg-primary-700 rounded-lg"
              @click="confirmSelection"
            >
              确定
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>