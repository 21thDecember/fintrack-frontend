<template>
  <nav class="english-pill-nav" aria-label="English OS Navigation">
    <router-link
      v-for="tab in tabs"
      :key="tab.to"
      :to="tab.to"
      class="pill-item"
      :class="{ active: isActive(tab.to) }"
    >
      <span class="pill-icon" v-html="tab.icon" aria-hidden="true"></span>
      <span class="pill-label">{{ tab.label }}</span>
    </router-link>
    <EnglishSelectionPopup />
  </nav>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import EnglishSelectionPopup from './EnglishSelectionPopup.vue'

const route = useRoute()

const tabs = [
  {
    to: '/english',
    label: 'Overview',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>',
  },
  {
    to: '/english/sessions',
    label: 'Sessions',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
  },
  {
    to: '/english/reading',
    label: 'Reading',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
  },
  {
    to: '/english/writing',
    label: 'Writing',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  },
  {
    to: '/english/listening',
    label: 'Listening',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/></svg>',
  },
  {
    to: '/english/speaking',
    label: 'Speaking',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>',
  },
  {
    to: '/english/vocabulary',
    label: 'Vocabulary & Review',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
  },
  {
    to: '/english/resources',
    label: 'Resources',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  },
  {
    to: '/english/analytics',
    label: 'Weekly Review',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/><path d="m9 16 2 2 4-4"/></svg>',
  },
]

function isActive(path: string) {
  if (path === '/english') {
    return route.path === '/english'
  }
  return route.path.startsWith(path)
}
</script>

<style scoped>
.english-pill-nav {
  display: flex;
  align-items: center;
  gap: 4px;
  background: var(--app-card-bg, var(--el-bg-color));
  border: 1px solid var(--color-border);
  border-radius: 20px;
  padding: 6px 8px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
  overflow-x: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
  max-width: 100%;
}
.english-pill-nav::-webkit-scrollbar {
  display: none;
}
.pill-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 8px 14px;
  border-radius: 14px;
  color: var(--color-text-secondary);
  text-decoration: none;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
}
.pill-item:hover {
  background: var(--color-surface-secondary);
  color: var(--color-text-secondary);
}
.pill-item.active {
  background: var(--color-primary-soft);
  color: var(--color-primary);
}
.pill-item.active::after {
  content: '';
  position: absolute;
  bottom: 2px;
  left: 16px;
  right: 16px;
  height: 2.5px;
  border-radius: 9999px;
  background: var(--color-primary);
}
.pill-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}
.pill-label {
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
}
</style>
