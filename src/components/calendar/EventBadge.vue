<script setup lang="ts">
import { computed } from 'vue'

const { title, color } = defineProps<{ title: string; color: 'primary' | 'secondary' | 'red' }>()
const colorClass = computed(
  () =>
    ({
      primary: 'primary',
      secondary: 'secondary',
      red: 'error',
    })[color],
)
</script>
<template>
  <div :class="['event-badge', colorClass]">
    <div class="event-badge-text">
      {{ title }}
    </div>
  </div>
</template>

<style scoped>
.event-badge {
  display: block;
  overflow: hidden;
  white-space: nowrap;
  max-width: 100%;
  width: 100%;
  border-radius: 0.25rem;
  padding: 0.25rem;
  font-size: 0.7rem;
  height: auto;
  box-sizing: border-box;
}

.event-badge-text {
  width: 100%;
  -webkit-mask-image: linear-gradient(to right, #000 calc(100% - 0.5rem), transparent);
  mask-image: linear-gradient(to right, #000 calc(100% - 0.5rem), transparent);
}
</style>
