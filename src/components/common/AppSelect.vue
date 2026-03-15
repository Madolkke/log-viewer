<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'

defineOptions({
  name: 'AppSelect'
})

interface Option {
  value: string | number
  label: string
  disabled?: boolean
}

interface Props {
  modelValue?: string | number | null
  options: Option[]
  placeholder?: string
  disabled?: boolean
  error?: string
  size?: 'sm' | 'md' | 'lg'
  clearable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: null,
  placeholder: '请选择',
  disabled: false,
  error: '',
  size: 'md',
  clearable: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number | null): void
  (e: 'change', value: string | number | null): void
}>()

const isOpen = ref(false)
const selectRef = ref<HTMLElement | null>(null)

const sizeClasses = {
  sm: 'px-2.5 py-1.5 text-sm',
  md: 'px-3 py-2 text-sm',
  lg: 'px-4 py-2.5 text-base',
}

const selectedLabel = computed(() => {
  if (props.modelValue === null || props.modelValue === '') return ''
  const option = props.options.find(o => o.value === props.modelValue)
  return option?.label ?? ''
})

function toggleDropdown() {
  if (!props.disabled) {
    isOpen.value = !isOpen.value
  }
}

function selectOption(option: Option) {
  if (!option.disabled) {
    emit('update:modelValue', option.value)
    emit('change', option.value)
    isOpen.value = false
  }
}

function clearValue(event: Event) {
  event.stopPropagation()
  emit('update:modelValue', null)
  emit('change', null)
}

function handleClickOutside(event: MouseEvent) {
  if (selectRef.value && !selectRef.value.contains(event.target as Node)) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <div ref="selectRef" class="relative w-full">
    <div
      :class="[
        'w-full rounded-lg border bg-white cursor-pointer transition-all duration-150',
        'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500',
        'disabled:bg-gray-100 disabled:cursor-not-allowed',
        'hover:border-gray-400',
        sizeClasses[size],
        error
          ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
          : 'border-gray-300',
        disabled ? 'opacity-50 cursor-not-allowed' : '',
      ]"
      @click="toggleDropdown"
    >
      <div class="flex items-center justify-between">
        <span
          :class="[
            selectedLabel ? 'text-gray-900' : 'text-gray-400',
          ]"
        >
          {{ selectedLabel || placeholder }}
        </span>
        <div class="flex items-center gap-1">
          <button
            v-if="clearable && selectedLabel"
            type="button"
            class="p-0.5 hover:bg-gray-200 rounded transition-colors"
            @click="clearValue"
          >
            <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <svg
            class="w-4 h-4 text-gray-400 transition-transform duration-200"
            :class="isOpen ? 'rotate-180' : ''"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </div>

    <!-- Dropdown -->
    <Transition
      enter-active-class="transition ease-out duration-100"
      enter-from-class="transform opacity-0 scale-95 -translate-y-1"
      enter-to-class="transform opacity-100 scale-100 translate-y-0"
      leave-active-class="transition ease-in duration-75"
      leave-from-class="transform opacity-100 scale-100 translate-y-0"
      leave-to-class="transform opacity-0 scale-95 -translate-y-1"
    >
      <div
        v-if="isOpen"
        class="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-elevated max-h-60 overflow-auto"
      >
        <ul class="py-1">
          <li
            v-for="option in options"
            :key="option.value"
            :class="[
              'px-3 py-2 cursor-pointer transition-colors duration-150',
              option.disabled
                ? 'opacity-50 cursor-not-allowed'
                : 'hover:bg-primary-50 hover:text-primary-700',
              modelValue === option.value ? 'bg-primary-50 text-primary-700 font-medium' : 'text-gray-700',
            ]"
            @click="selectOption(option)"
          >
            {{ option.label }}
          </li>
        </ul>
      </div>
    </Transition>

    <p v-if="error" class="mt-1 text-sm text-red-600">{{ error }}</p>
  </div>
</template>