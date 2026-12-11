<template>
  <div class="english-page">
    <div class="page-top-bar">
      <div class="title-group">
        <h1 class="page-title">Weekly Review & Analytics <span class="lifeos-pill">LifeOS</span></h1>
      </div>
      <EnglishSubNav />
    </div>

    <el-card shadow="never">
      <div class="toolbar-row">
        <div>
          <h3 class="font-bold text-base">Tổng kết tuần học tập</h3>
          <p class="text-xs text-gray-500">AI tổng hợp dựa trên số liệu phiên học, từ vựng và mục tiêu thực tế của bạn</p>
        </div>
        <el-button type="primary" :loading="generating" @click="generateReview">+ Tạo AI Weekly Review tuần này</el-button>
      </div>

      <div v-if="!currentReview" class="text-sm text-gray-400 py-8 text-center">
        Chưa có Weekly Review nào. Bấm nút bên trên để tạo bản tổng kết tuần!
      </div>
      <div v-else class="review-content">
        <div class="text-xs text-gray-500 mb-3">Tuần: {{ currentReview.weekStart }} → {{ currentReview.weekEnd }}</div>
        <div v-if="parsedReview?.recap" class="p-3 rounded-lg bg-blue-50/70 text-sm mb-4">
          <strong class="text-blue-700 block mb-1">Tóm tắt tuần:</strong>
          {{ parsedReview.recap }}
        </div>
        <div v-if="parsedReview?.actionItems?.length" class="mb-4">
          <div class="text-xs font-bold text-emerald-600 uppercase mb-2">3 Việc cần làm tuần tới</div>
          <ul class="list-disc pl-5 text-sm space-y-1">
            <li v-for="(act, idx) in parsedReview.actionItems" :key="idx">{{ act }}</li>
          </ul>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import EnglishSubNav from '@/components/english/EnglishSubNav.vue'
import { ref, computed, onMounted } from 'vue'
import { englishApi } from '@/api/englishApi'
import { ElMessage } from 'element-plus'

const generating = ref(false)
const reviews = ref<any[]>([])
const currentReview = computed(() => reviews.value[0] || null)

const parsedReview = computed(() => {
  if (!currentReview.value?.generatedReviewJson) return null
  try { return JSON.parse(currentReview.value.generatedReviewJson) } catch { return null }
})

async function loadReviews() {
  reviews.value = await englishApi.getWeeklyReviews()
}

async function generateReview() {
  generating.value = true
  try {
    await englishApi.generateWeeklyReview(true)
    ElMessage.success('Đã tạo Weekly Review!')
    loadReviews()
  } finally {
    generating.value = false
  }
}

onMounted(loadReviews)
</script>

<style scoped lang="scss">
.english-page { display: flex; flex-direction: column; gap: 16px; }
.page-top-bar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;
  .page-title { font-size: 1.5rem; font-weight: 800; display: flex; align-items: center; gap: 8px;
    .lifeos-pill { font-size: 0.75rem; padding: 2px 8px; border-radius: 9999px; background: rgba(16, 185, 129, 0.12); color: var(--color-success); }
  }
}
.nav-pills { display: flex; gap: 8px; flex-wrap: wrap;
  .nav-pill { padding: 6px 14px; border-radius: 8px; font-size: 0.875rem; font-weight: 600; text-decoration: none;
    color: var(--app-text-muted); background: var(--app-card-bg); border: 1px solid var(--app-card-border);
    &.active { background: rgba(59, 130, 246, 0.12); color: var(--color-primary); border-color: rgba(59, 130, 246, 0.3); }
  }
}
.toolbar-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 16px; }
</style>
