<template>
  <div class="nav-pills">
    <router-link
      v-for="tab in tabs"
      :key="tab.to"
      :to="tab.to"
      class="nav-pill"
      :class="{ active: isActive(tab.to) }"
    >
      {{ tab.label }}
    </router-link>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()

const tabs = [
  { to: '/english', label: 'Tổng quan' },
  { to: '/english/sessions', label: 'Phiên học' },
  { to: '/english/reading', label: 'Reading' },
  { to: '/english/writing', label: 'Writing' },
  { to: '/english/listening', label: 'Listening' },
  { to: '/english/speaking', label: 'Speaking' },
  { to: '/english/vocabulary', label: 'Từ vựng & Ôn tập' },
  { to: '/english/resources', label: 'Tài liệu' },
  { to: '/english/analytics', label: 'Weekly Review' },
]

function isActive(path: string) {
  if (path === '/english') {
    return route.path === '/english'
  }
  return route.path.startsWith(path)
}
</script>

<style scoped>
.nav-pills {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.nav-pill {
  padding: 8px 14px;
  border-radius: 8px;
  background: var(--el-fill-color-light, #f5f7fa);
  color: var(--el-text-color-regular, #606266);
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s;
  border: 1px solid transparent;
}
.nav-pill:hover {
  color: var(--el-color-primary, #409eff);
  border-color: var(--el-color-primary-light-5, #a0cfff);
}
.nav-pill.active {
  background: var(--el-color-primary-light-9, #ecf5ff);
  color: var(--el-color-primary, #409eff);
  border-color: var(--el-color-primary-light-7, #c6e2ff);
}
</style>
