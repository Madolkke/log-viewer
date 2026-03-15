<script setup lang="ts">
defineOptions({
  name: 'AppCheckbox'
})

interface Props {
  modelValue?: boolean
  indeterminate?: boolean
  disabled?: boolean
  label?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  indeterminate: false,
  disabled: false,
  label: '',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'change', value: boolean): void
}>()

function toggle() {
  if (!props.disabled) {
    const newValue = !props.modelValue
    emit('update:modelValue', newValue)
    emit('change', newValue)
  }
}
</script>

<template>
  <label
    :class="[
      'inline-flex items-center gap-2 cursor-pointer select-none',
      disabled ? 'opacity-50 cursor-not-allowed' : '',
    ]"
    @click.prevent="toggle"
  >
    <span
      :class="[
        'w-4 h-4 rounded border-2 flex items-center justify-center transition-colors',
        modelValue
          ? 'bg-primary-600 border-primary-600'
          : 'bg-white border-gray-300',
        disabled ? '' : 'hover:border-primary-400',
      ]"
    >
      <svg
        v-if="modelValue && !indeterminate"
        class="w-3 h-3 text-white"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
      </svg>
      <svg
        v-if="indeterminate"
        class="w-3 h-3 text-white"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M20 12H4" />
      </svg>
    </span>
    <span v-if="label" class="text-sm text-gray-700">{{ label }}</span>
    <slot />
  </label>
</template>