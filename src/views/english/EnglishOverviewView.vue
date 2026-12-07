<template>
  <div class="english-page">
    <div class="page-top-bar">
      <div class="title-group">
        <h1 class="page-title">
          English OS
          <span class="lifeos-pill">LifeOS</span>
        </h1>
      </div>
      <div class="nav-pills">
        <router-link to="/english" class="nav-pill active">Tổng quan</router-link>
        <router-link to="/english/sessions" class="nav-pill">Phiên học</router-link>
        <router-link to="/english/reading" class="nav-pill">Reading</router-link>
        <router-link to="/english/writing" class="nav-pill">Writing</router-link>
        <router-link to="/english/listening" class="nav-pill">Listening</router-link>
        <router-link to="/english/speaking" class="nav-pill">Speaking</router-link>
        <router-link to="/english/vocabulary" class="nav-pill">Từ vựng & Ôn tập</router-link>
        <router-link to="/english/resources" class="nav-pill">Tài liệu</router-link>
        <router-link to="/english/analytics" class="nav-pill">Weekly Review</router-link>
      </div>
    </div>

    <!-- Time Selector & Quick Start -->
    <el-card class="quick-plan-card" shadow="never">
      <div class="quick-plan-row">
        <div>
          <h3 class="font-bold text-base">Kế hoạch hôm nay</h3>
          <p class="text-xs text-gray-500 mt-0.5">Chọn quỹ thời gian bạn có để bắt đầu một phiên học tập trung</p>
        </div>
        <div class="time-chips">
          <button
            v-for="mins in [10, 30, 60]"
            :key="mins"
            type="button"
            class="time-chip"
            :class="{ active: selectedMinutes === mins }"
            @click="selectedMinutes = mins"
          >
            {{ mins }} phút
          </button>
          <el-button type="primary" @click="goStartSession">
            + Bắt đầu phiên {{ selectedMinutes }}p
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- Stats Cards -->
    <div class="stats-row" v-loading="loading">
      <div class="stat-box">
        <span class="stat-label">Phiên học tuần này</span>
        <div class="stat-main">
          <span class="stat-num">{{ dashboard?.sessionsCompletedThisWeek || 0 }}</span>
          <span class="stat-unit">phiên</span>
        </div>
      </div>
      <div class="stat-box">
        <span class="stat-label">Thời lượng tuần này</span>
        <div class="stat-main">
          <span class="stat-num blue">{{ dashboard?.minutesThisWeek || 0 }}</span>
          <span class="stat-unit">phút</span>
        </div>
      </div>
      <div class="stat-box clickable" @click="$router.push('/english/vocabulary')">
        <span class="stat-label">Từ vựng đến hạn ôn</span>
        <div class="stat-main">
          <span class="stat-num amber">{{ dashboard?.dueReviewCount || 0 }}</span>
          <span class="stat-unit">thẻ →</span>
        </div>
      </div>
      <div class="stat-box">
        <span class="stat-label">Mục tiêu đang chạy</span>
        <div class="stat-main">
          <span class="stat-num green">{{ dashboard?.activeGoals?.length || 0 }}</span>
          <span class="stat-unit">mục tiêu</span>
        </div>
      </div>
    </div>

    <!-- Skill Breakdown & Recent -->
    <div class="two-col-grid">
      <el-card shadow="never" class="section-card">
        <template #header>
          <span class="font-bold">Thời lượng theo kỹ năng (Tuần này)</span>
        </template>
        <div class="skill-bars">
          <div v-for="s in skillList" :key="s.key" class="skill-row">
            <div class="skill-head">
              <span>{{ s.emoji }} {{ s.label }}</span>
              <strong>{{ dashboard?.minutesBySkill?.[s.key] || 0 }} phút</strong>
            </div>
            <el-progress
              :percentage="Math.min(100, Math.round(((dashboard?.minutesBySkill?.[s.key] || 0) / 60) * 100))"
              :color="s.color"
              :show-text="false"
              :stroke-width="8"
            />
          </div>
        </div>
      </el-card>

      <el-card shadow="never" class="section-card">
        <template #header>
          <div class="card-header-row">
            <span class="font-bold">Mục tiêu học tập</span>
            <el-button size="small" type="primary" plain @click="goalModalOpen = true">+ Thêm mục tiêu</el-button>
          </div>
        </template>
        <div v-if="!dashboard?.activeGoals?.length" class="text-sm text-gray-400 py-6 text-center">
          Chưa có mục tiêu nào. Hãy tạo mục tiêu đầu tiên!
        </div>
        <div v-else class="goal-list">
          <div v-for="g in dashboard.activeGoals" :key="g.id" class="goal-item">
            <div class="font-semibold text-sm">{{ g.title }}</div>
            <div class="text-xs text-gray-500 mt-0.5">
              Mục tiêu: {{ g.targetValue }} {{ g.targetUnit === 'MINUTES' ? 'phút/tuần' : 'phiên/tuần' }}
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- Create Goal Dialog -->
    <el-dialog v-model="goalModalOpen" title="Tạo mục tiêu English" width="440px">
      <el-form :model="goalForm" label-position="top">
        <el-form-item label="Tên mục tiêu">
          <el-input v-model="goalForm.title" placeholder="VD: Luyện nghe & nói 120 phút/tuần" />
        </el-form-item>
        <el-form-item label="Mục tiêu (phút/tuần)">
          <el-input-number v-model="goalForm.targetValue" :min="15" :step="15" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="goalModalOpen = false">Hủy</el-button>
        <el-button type="primary" @click="saveGoal">Lưu</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { englishApi } from '@/api/englishApi'
import type { EnglishDashboard, EnglishSkill } from '@/types/english'
import { ElMessage } from 'element-plus'

const router = useRouter()
const loading = ref(false)
const dashboard = ref<EnglishDashboard | null>(null)
const selectedMinutes = ref(30)
const goalModalOpen = ref(false)

const goalForm = reactive({
  title: '',
  targetValue: 120,
  targetType: 'WEEKLY_MINUTES',
  targetUnit: 'MINUTES'
})

const skillList: { key: EnglishSkill; label: string; emoji: string; color: string }[] = [
  { key: 'LISTENING', label: 'Listening', emoji: '🎧', color: '#3B82F6' },
  { key: 'SPEAKING', label: 'Speaking', emoji: '🗣️', color: '#10B981' },
  { key: 'READING', label: 'Reading', emoji: '📖', color: '#8B5CF6' },
  { key: 'WRITING', label: 'Writing', emoji: '✍️', color: '#F59E0B' },
  { key: 'VOCABULARY', label: 'Vocabulary', emoji: '🗂️', color: '#EC4899' },
  { key: 'GRAMMAR', label: 'Grammar', emoji: '🧩', color: '#6366F1' }
]

async function loadDashboard() {
  loading.value = true
  try {
    dashboard.value = await englishApi.getDashboard()
  } finally {
    loading.value = false
  }
}

function goStartSession() {
  router.push({ path: '/english/sessions', query: { minutes: String(selectedMinutes.value) } })
}

async function saveGoal() {
  if (!goalForm.title.trim()) return
  await englishApi.createGoal(goalForm)
  ElMessage.success('Đã tạo mục tiêu')
  goalModalOpen.value = false
  goalForm.title = ''
  loadDashboard()
}

onMounted(loadDashboard)
</script>

<style scoped lang="scss">
.english-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.page-top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  .page-title {
    font-size: 1.5rem;
    font-weight: 800;
    display: flex;
    align-items: center;
    gap: 8px;
    .lifeos-pill {
      font-size: 0.75rem;
      padding: 2px 8px;
      border-radius: 9999px;
      background: rgba(16, 185, 129, 0.12);
      color: #10B981;
    }
  }
}
.nav-pills {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  .nav-pill {
    padding: 6px 14px;
    border-radius: 8px;
    font-size: 0.875rem;
    font-weight: 600;
    text-decoration: none;
    color: var(--app-text-muted);
    background: var(--app-card-bg);
    border: 1px solid var(--app-card-border);
    &.active {
      background: rgba(59, 130, 246, 0.12);
      color: #3B82F6;
      border-color: rgba(59, 130, 246, 0.3);
    }
  }
}
.quick-plan-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  .time-chips {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    .time-chip {
      padding: 6px 12px;
      border-radius: 8px;
      border: 1px solid var(--app-card-border);
      background: transparent;
      cursor: pointer;
      font-weight: 600;
      font-size: 0.8125rem;
      &.active {
        background: rgba(59, 130, 246, 0.12);
        color: #3B82F6;
        border-color: #3B82F6;
      }
    }
  }
}
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }
  .stat-box {
    background: var(--app-card-bg);
    border: 1px solid var(--app-card-border);
    border-radius: 12px;
    padding: 16px;
    &.clickable { cursor: pointer; }
    .stat-label { font-size: 0.75rem; color: var(--app-text-muted); font-weight: 600; }
    .stat-main {
      margin-top: 6px;
      display: flex;
      align-items: baseline;
      gap: 6px;
      .stat-num { font-size: 1.5rem; font-weight: 800; &.blue { color: #3B82F6; } &.amber { color: #F59E0B; } &.green { color: #10B981; } }
      .stat-unit { font-size: 0.75rem; color: var(--app-text-muted); }
    }
  }
}
.two-col-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  @media (max-width: 768px) { grid-template-columns: 1fr; }
}
.skill-bars {
  display: flex;
  flex-direction: column;
  gap: 12px;
  .skill-head {
    display: flex;
    justify-content: space-between;
    font-size: 0.8125rem;
    margin-bottom: 4px;
  }
}
.goal-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  .goal-item {
    padding: 10px 12px;
    border-radius: 8px;
    background: rgba(0, 0, 0, 0.02);
    border: 1px solid var(--app-card-border);
  }
}
.card-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
</style>
