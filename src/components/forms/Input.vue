<script setup lang="ts">
import { cls } from '@/app/common/classes'
import { computed, inject, ref, watch, type Component } from 'vue'
import { formSubmitted } from './inject'

const {
  label,
  icon,
  type = 'text',
  variant = 'border',
  round = true,
  autofocus = false,
  grow = false,
  errorText,
} = defineProps<{
  label?: string
  icon?: Component
  type?: 'text' | 'time' | 'date'
  variant?: 'border' | 'clear' | 'large'
  autofocus?: boolean
  round?: boolean
  grow?: boolean
  errorText?: string
}>()
const model = defineModel<string>()
const dirty = ref(false)
const submitted = inject(formSubmitted)

const showError = computed(() => errorText !== undefined && (dirty.value || submitted?.value))

const classes = computed(() =>
  cls([
    'field',
    label != null && 'label',
    showError.value && 'invalid',
    variant === 'border' && 'border',
    variant === 'large' && 'large prefix',
    round && 'round',
    grow && 'grow',
  ]),
)

watch(model, (newValue) => {
  if ((newValue?.length ?? 0) > 0) {
    dirty.value = true
  }
})
</script>
<template>
  <div :class="classes">
    <i v-if="icon != null" class="front">
      <component :is="icon"></component>
    </i>
    <input ref="input" :type="type" v-model="model" placeholder=" " :autofocus="autofocus" />
    <label v-if="label != null">{{ label }}</label>
    <output v-if="showError" class="invalid">{{ errorText }}</output>
  </div>
</template>
