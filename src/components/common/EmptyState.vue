<template>
  <div class="qf-empty-state">
    <p class="empty-text">{{ message }}</p>
    <slot name="action" />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  message: string
}>()
</script>

<style scoped>
.qf-empty-state {
  padding: 40px 16px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.empty-text {
  font-size: 14px;
  color: var(--color-text-secondary);
  margin: 0;
}
</style>
