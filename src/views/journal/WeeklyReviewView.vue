<template>
  <div class="weekly-review-page">
    <!-- Top Header Bar -->
    <div class="page-top-bar">
      <div class="title-col">
        <div class="title-with-back">
          <router-link to="/journals" class="back-link">
            <el-button circle size="small">
              <el-icon><ArrowLeft /></el-icon>
            </el-button>
          </router-link>
          <h1 class="page-title">Weekly Review & Reflection</h1>
          <el-tag
            :type="currentReview?.status === 'COMPLETED' ? 'success' : 'info'"
            round
            effect="dark"
            class="status-tag"
          >
            {{ currentReview?.status === 'COMPLETED' ? 'Completed' : 'Draft' }}
          </el-tag>
        </div>
        <p class="page-desc">Pause to reflect on what went well, capture lessons learned, and plan for next week.</p>
      </div>

      <div class="top-controls">
        <el-button circle size="small" @click="changeWeek(-1)">
          <el-icon><ArrowLeft /></el-icon>
        </el-button>
        <span class="week-label">{{ weekRangeFormatted }}</span>
        <el-button circle size="small" @click="changeWeek(1)">
          <el-icon><ArrowRight /></el-icon>
        </el-button>
        <el-button size="small" plain @click="goToCurrentWeek">This Week</el-button>
        <el-button size="small" @click="historyDrawerVisible = true">
          <el-icon><Clock /></el-icon>
          History
        </el-button>
      </div>
    </div>

    <!-- Weekly Summary KPI Metrics Strip -->
    <div v-loading="loadingSummary" class="stats-row">
      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-title">Journals This Week</span>
          <div class="stat-icon-wrapper journal-icon">
            <el-icon><EditPen /></el-icon>
          </div>
        </div>
        <div class="stat-value-group">
          <span class="stat-value">{{ weeklySummary?.journalDaysCount ?? 0 }} / 7 <small>days</small></span>
          <span class="stat-subtext">Activities logged</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-title">Mood & Energy</span>
          <div class="stat-icon-wrapper mood-icon">
            <span class="emoji-icon">😊</span>
          </div>
        </div>
        <div class="stat-value-group">
          <span class="stat-value">
            {{ weeklySummary?.averageMood ? weeklySummary.averageMood + ' / 5' : '--' }}
          </span>
          <span class="stat-subtext">
            Energy: {{ weeklySummary?.averageEnergy ? weeklySummary.averageEnergy + ' / 5' : '--' }}
          </span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-title">Completed Tasks</span>
          <div class="stat-icon-wrapper task-icon">
            <el-icon><CircleCheck /></el-icon>
          </div>
        </div>
        <div class="stat-value-group">
          <span class="stat-value">{{ weeklySummary?.completedTasksCount ?? 0 }} <small>tasks</small></span>
          <span class="stat-subtext">Weekly due: {{ weeklySummary?.totalTasksCount ?? 0 }} tasks</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-title">Habit Check-ins</span>
          <div class="stat-icon-wrapper habit-icon">
            <el-icon><Timer /></el-icon>
          </div>
        </div>
        <div class="stat-value-group">
          <span class="stat-value">{{ weeklySummary?.habitCheckinsCount ?? 0 }} <small>check-ins</small></span>
          <span class="stat-subtext">Stay consistent</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-title">Weekly Finances</span>
          <div class="stat-icon-wrapper finance-icon">
            <span class="emoji-icon">💰</span>
          </div>
        </div>
        <div class="stat-value-group">
          <span class="stat-value expense-text">
            -{{ formatCurrency(weeklySummary?.totalExpense ?? 0) }}
          </span>
          <span class="stat-subtext income-text">
            Income: +{{ formatCurrency(weeklySummary?.totalIncome ?? 0) }}
          </span>
        </div>
      </div>
    </div>

    <!-- Main Structured Weekly Review Form -->
    <div v-loading="loadingReview" class="review-sections-container">
      <!-- Toolbar Header -->
      <div class="form-header-bar">
        <div class="header-left">
          <span class="header-badge">Week {{ currentWeekNumber }}</span>
          <h2 class="form-heading">Weekly Review Sheet</h2>
          <span v-if="currentReview?.completedAt" class="completed-time-str">
            <el-icon><Check /></el-icon>
            Completed at {{ formatCompletedTime(currentReview.completedAt) }}
          </span>
        </div>

        <div class="header-actions">
          <el-tooltip content="Auto-fill recorded finance, habit, and mood stats for this week" placement="top">
            <el-button size="small" type="primary" plain @click="autoPopulateStats">
              <el-icon><MagicStick /></el-icon>
              Auto-fill Stats
            </el-button>
          </el-tooltip>

          <el-tooltip content="Export and copy the entire review as Markdown" placement="top">
            <el-button size="small" plain @click="copyMarkdown">
              <el-icon><CopyDocument /></el-icon>
              Copy Markdown
            </el-button>
          </el-tooltip>

          <el-tooltip content="Clear all input fields to start fresh" placement="top">
            <el-button size="small" plain @click="handleClearForm">
              <el-icon><RefreshRight /></el-icon>
              Clear Form
            </el-button>
          </el-tooltip>
        </div>
      </div>

      <!-- Row 1: Section 1 & Section 2 -->
      <div class="sections-grid-row">
        <!-- Section 1: Weekly Summary -->
        <div class="section-card">
          <div class="section-card-head">
            <div class="sec-title-group">
              <span class="sec-icon">🌟</span>
              <span class="sec-title">Weekly Summary</span>
            </div>
            <span class="sec-hint">Big picture of the past 7 days</span>
          </div>

          <div class="section-card-body">
            <div class="field-item">
              <label class="field-label">How did my week go?</label>
              <el-input
                v-model="formData.summaryOverview"
                type="textarea"
                :autosize="{ minRows: 3, maxRows: 12 }"
                placeholder="Briefly summarize your pace, overall feelings, and key events of the past week..."
              />
            </div>

            <div class="fields-grid-2">
              <div class="field-item">
                <label class="field-label">3 words to describe this week:</label>
                <el-input
                  v-model="formData.threeWords"
                  type="textarea"
                  :autosize="{ minRows: 1, maxRows: 4 }"
                  placeholder="e.g. Busy, Productive, Peaceful..."
                />
              </div>
              <div class="field-item">
                <label class="field-label">Most memorable event:</label>
                <el-input
                  v-model="formData.memorableEvent"
                  type="textarea"
                  :autosize="{ minRows: 2, maxRows: 6 }"
                  placeholder="The standout moment, meeting, or event of the week..."
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Section 2: Wins -->
        <div class="section-card">
          <div class="section-card-head">
            <div class="sec-title-group">
              <span class="sec-icon">🏆</span>
              <span class="sec-title">Wins & Achievements</span>
            </div>
            <span class="sec-hint">Positive outcomes achieved</span>
          </div>

          <div class="section-card-body">
            <div class="field-item">
              <label class="field-label">Things I completed:</label>
              <el-input
                v-model="formData.completedThings"
                type="textarea"
                :autosize="{ minRows: 3, maxRows: 12 }"
                placeholder="Projects, tasks, or goals you finished this week..."
              />
            </div>

            <div class="fields-grid-2">
              <div class="field-item">
                <label class="field-label">What I'm proud of:</label>
                <el-input
                  v-model="formData.proudOf"
                  type="textarea"
                  :autosize="{ minRows: 2, maxRows: 6 }"
                  placeholder="A good decision, overcoming a challenge, or staying persistent..."
                />
              </div>
              <div class="field-item">
                <label class="field-label">Habits I maintained:</label>
                <el-input
                  v-model="formData.habitsMaintained"
                  type="textarea"
                  :autosize="{ minRows: 2, maxRows: 6 }"
                  placeholder="Good habits you stayed consistent with this week..."
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Row 2: Section 3 & Section 6 -->
      <div class="sections-grid-row">
        <!-- Section 3: Lessons Learned -->
        <div class="section-card">
          <div class="section-card-head">
            <div class="sec-title-group">
              <span class="sec-icon">💡</span>
              <span class="sec-title">Lessons Learned</span>
            </div>
            <span class="sec-hint">Reflect honestly on gaps to grow</span>
          </div>

          <div class="section-card-body">
            <div class="fields-grid-2">
              <div class="field-item">
                <label class="field-label">What I didn't do well:</label>
                <el-input
                  v-model="formData.notDoneWell"
                  type="textarea"
                  :autosize="{ minRows: 2, maxRows: 8 }"
                  placeholder="Delayed plans, mistakes, or things you weren't satisfied with..."
                />
              </div>
              <div class="field-item">
                <label class="field-label">What did I procrastinate on?</label>
                <el-input
                  v-model="formData.procrastinatedOn"
                  type="textarea"
                  :autosize="{ minRows: 2, maxRows: 8 }"
                  placeholder="Tasks you hesitated to start or postponed repeatedly..."
                />
              </div>
            </div>

            <div class="fields-grid-2">
              <div class="field-item">
                <label class="field-label">Root cause:</label>
                <el-input
                  v-model="formData.rootCause"
                  type="textarea"
                  :autosize="{ minRows: 2, maxRows: 6 }"
                  placeholder="Lack of planning, social media distractions, fatigue, or stress..."
                />
              </div>
              <div class="field-item">
                <label class="field-label">Lesson learned:</label>
                <el-input
                  v-model="formData.lessonLearned"
                  type="textarea"
                  :autosize="{ minRows: 2, maxRows: 6 }"
                  placeholder="Key takeaways to improve and avoid repeating next week..."
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Section 6: Financial Review -->
        <div class="section-card">
          <div class="section-card-head">
            <div class="sec-title-group">
              <span class="sec-icon">💰</span>
              <span class="sec-title">Financial Review</span>
            </div>
            <span class="sec-hint">Cash flow control & financial lessons</span>
          </div>

          <div class="section-card-body">
            <div class="fields-grid-2">
              <div class="field-item">
                <label class="field-label">Total income:</label>
                <el-input
                  v-model="formData.totalIncome"
                  type="textarea"
                  :autosize="{ minRows: 1, maxRows: 4 }"
                  placeholder="e.g. 15,000,000 ₫ (click 'Auto-fill Stats' for actuals)"
                />
              </div>
              <div class="field-item">
                <label class="field-label">Total expenses:</label>
                <el-input
                  v-model="formData.totalExpenses"
                  type="textarea"
                  :autosize="{ minRows: 1, maxRows: 4 }"
                  placeholder="e.g. 3,500,000 ₫ (click 'Auto-fill Stats' for actuals)"
                />
              </div>
            </div>

            <div class="fields-grid-2">
              <div class="field-item">
                <label class="field-label">Biggest expense:</label>
                <el-input
                  v-model="formData.biggestExpense"
                  type="textarea"
                  :autosize="{ minRows: 2, maxRows: 6 }"
                  placeholder="The expense that took up the largest share of your weekly budget..."
                />
              </div>
              <div class="field-item">
                <label class="field-label">Unnecessary expenses:</label>
                <el-input
                  v-model="formData.unnecessaryExpenses"
                  type="textarea"
                  :autosize="{ minRows: 2, maxRows: 6 }"
                  placeholder="Impulse purchases or non-essential spending..."
                />
              </div>
            </div>

            <div class="field-item">
              <label class="field-label">Financial lesson:</label>
              <el-input
                v-model="formData.financialLesson"
                type="textarea"
                :autosize="{ minRows: 2, maxRows: 6 }"
                placeholder="Takeaways on budgeting, spending habits, or financial discipline..."
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Row 3: Section 7 & Section 8 -->
      <div class="sections-grid-row-3-1">
        <!-- Section 6: Self-Improvement -->
        <div class="section-card">
          <div class="section-card-head">
            <div class="sec-title-group">
              <span class="sec-icon">🚀</span>
              <span class="sec-title">Self-Improvement</span>
            </div>
            <span class="sec-hint">Keep - Stop - Start framework for continuous growth</span>
          </div>

          <div class="section-card-body">
            <div class="fields-grid-3">
              <div class="field-item">
                <label class="field-label text-keep">Keep:</label>
                <el-input
                  v-model="formData.keep"
                  type="textarea"
                  :autosize="{ minRows: 3, maxRows: 10 }"
                  placeholder="Habits and behaviors working well and creating high value..."
                />
              </div>
              <div class="field-item">
                <label class="field-label text-stop">Stop:</label>
                <el-input
                  v-model="formData.stop"
                  type="textarea"
                  :autosize="{ minRows: 3, maxRows: 10 }"
                  placeholder="Bad habits, time-wasters, or things draining your energy..."
                />
              </div>
              <div class="field-item">
                <label class="field-label text-start">Start:</label>
                <el-input
                  v-model="formData.start"
                  type="textarea"
                  :autosize="{ minRows: 3, maxRows: 10 }"
                  placeholder="New actions or experiments to begin next week..."
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Section 7: Next Week Priorities -->
        <div class="section-card">
          <div class="section-card-head">
            <div class="sec-title-group">
              <span class="sec-icon">🎯</span>
              <span class="sec-title">Next Week (Top 3 Priorities)</span>
            </div>
            <span class="sec-hint">Core focus</span>
          </div>

          <div class="section-card-body">
            <div class="priority-list">
              <div class="priority-item">
                <span class="priority-badge p1">1</span>
                <el-input
                  v-model="formData.priority1"
                  placeholder="Top priority #1..."
                />
              </div>
              <div class="priority-item">
                <span class="priority-badge p2">2</span>
                <el-input
                  v-model="formData.priority2"
                  placeholder="Top priority #2..."
                />
              </div>
              <div class="priority-item">
                <span class="priority-badge p3">3</span>
                <el-input
                  v-model="formData.priority3"
                  placeholder="Top priority #3..."
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Section 8: Reflection -->
      <div class="section-card">
        <div class="section-card-head">
          <div class="sec-title-group">
            <span class="sec-icon">🧘</span>
            <span class="sec-title">Reflection & Alignment</span>
          </div>
          <span class="sec-hint">Reconnect with your core values and who you want to become</span>
        </div>

        <div class="section-card-body">
          <div class="field-item">
            <label class="field-label">Who am I becoming?</label>
            <el-input
              v-model="formData.becomingWho"
              type="textarea"
              :autosize="{ minRows: 2, maxRows: 8 }"
              placeholder="Reflect on the growth, character, and qualities you are building daily..."
            />
          </div>

          <div class="field-item">
            <label class="field-label">Am I living true to my values?</label>
            <el-input
              v-model="formData.livingTrueValues"
              type="textarea"
              :autosize="{ minRows: 2, maxRows: 8 }"
              placeholder="Did your decisions and actions this week align with your principles..."
            />
          </div>

          <div class="field-item">
            <label class="field-label">What do I need to remind myself of next week?</label>
            <el-input
              v-model="formData.reminderForNextWeek"
              type="textarea"
              :autosize="{ minRows: 2, maxRows: 6 }"
              placeholder="An important message, motto, or reminder for yourself..."
            />
          </div>
        </div>
      </div>

      <!-- Action Footer -->
      <div class="form-actions-footer">
        <div class="footer-left">
          <el-popconfirm
            v-if="currentReview?.id"
            title="Are you sure you want to delete this weekly review?"
            confirm-button-text="Delete"
            cancel-button-text="Cancel"
            confirm-button-type="danger"
            @confirm="deleteReview"
          >
            <template #reference>
              <el-button type="danger" plain round :loading="saving">
                Delete Review
              </el-button>
            </template>
          </el-popconfirm>
        </div>

        <div class="footer-right">
          <el-button round :loading="saving" @click="saveReview('DRAFT')">
            Save Draft
          </el-button>
          <el-button
            type="success"
            round
            :icon="Check"
            :loading="saving"
            @click="saveReview('COMPLETED')"
          >
            Complete Review
          </el-button>
        </div>
      </div>
    </div>

    <!-- History Drawer -->
    <el-drawer
      v-model="historyDrawerVisible"
      title="Weekly Review History"
      direction="rtl"
      size="380px"
    >
      <div v-loading="loadingHistory" class="history-list">
        <div v-if="historyList.length === 0" class="empty-history">
          <el-empty description="No review history yet" />
        </div>
        <div
          v-for="item in historyList"
          :key="item.id"
          class="history-item-card"
          :class="{ active: item.weekStartDate === selectedMondayStr }"
          @click="selectHistoryWeek(item.weekStartDate)"
        >
          <div class="hist-head">
            <span class="hist-dates">{{ formatWeekRange(item.weekStartDate, item.weekEndDate) }}</span>
            <el-tag size="small" :type="item.status === 'COMPLETED' ? 'success' : 'info'" round>
              {{ item.status === 'COMPLETED' ? 'Completed' : 'Draft' }}
            </el-tag>
          </div>
          <p v-if="item.summary" class="hist-summary">{{ truncateText(item.summary, 100) }}</p>
          <p v-else class="hist-summary empty-sum">No summary</p>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import {
  ArrowLeft,
  ArrowRight,
  EditPen,
  CircleCheck,
  Timer,
  Clock,
  Check,
  MagicStick,
  CopyDocument,
  RefreshRight
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { reviewApi } from '@/api/reviewApi'
import type { WeeklyReview, WeeklyReviewFormData, WeeklySummary } from '@/types/review'

// Current Week State (always points to Monday)
const selectedMondayStr = ref(getCurrentMondayIso())

const currentReview = ref<WeeklyReview | null>(null)
const weeklySummary = ref<WeeklySummary | null>(null)
const historyList = ref<WeeklyReview[]>([])

const loadingReview = ref(false)
const loadingSummary = ref(false)
const loadingHistory = ref(false)
const saving = ref(false)
const historyDrawerVisible = ref(false)

// Structured form state
const formData = reactive<WeeklyReviewFormData>({
  // 1. Weekly Summary
  summaryOverview: '',
  threeWords: '',
  memorableEvent: '',

  // 2. Wins
  completedThings: '',
  proudOf: '',
  habitsMaintained: '',

  // 3. Lessons Learned
  notDoneWell: '',
  procrastinatedOn: '',
  rootCause: '',
  lessonLearned: '',

  // Financial Review
  totalIncome: '',
  totalExpenses: '',
  biggestExpense: '',
  unnecessaryExpenses: '',
  financialLesson: '',

  // Self-Improvement
  keep: '',
  stop: '',
  start: '',

  // Next Week Priorities
  priority1: '',
  priority2: '',
  priority3: '',

  // Reflection
  becomingWho: '',
  livingTrueValues: '',
  reminderForNextWeek: ''
})

// Current Week Number
const currentWeekNumber = computed(() => {
  if (!selectedMondayStr.value) return 1
  return getWeekNumber(new Date(selectedMondayStr.value))
})

// Formatted week range string
const weekRangeFormatted = computed(() => {
  if (!selectedMondayStr.value) return ''
  const m = new Date(selectedMondayStr.value)
  const s = new Date(selectedMondayStr.value)
  s.setDate(s.getDate() + 6)
  return `${m.getDate()}/${m.getMonth() + 1} - ${s.getDate()}/${s.getMonth() + 1}/${s.getFullYear()}`
})

// Currency Formatter
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0
  }).format(amount)
}

function getWeekNumber(d: Date): number {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const dayNum = date.getUTCDay() || 7
  date.setUTCDate(date.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1))
  return Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
}

function getCurrentMondayIso(): string {
  const d = new Date()
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  const monday = new Date(d.setDate(diff))
  const y = monday.getFullYear()
  const m = String(monday.getMonth() + 1).padStart(2, '0')
  const dt = String(monday.getDate()).padStart(2, '0')
  return `${y}-${m}-${dt}`
}

function formatWeekRange(start: string, end: string): string {
  try {
    const [, m1, d1] = start.split('-')
    const [y2, m2, d2] = end.split('-')
    return `${d1}/${m1} - ${d2}/${m2}/${y2}`
  } catch {
    return `${start} - ${end}`
  }
}

function formatCompletedTime(timeStr?: string | null): string {
  if (!timeStr) return ''
  try {
    const d = new Date(timeStr)
    return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')} on ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`
  } catch {
    return timeStr
  }
}

function truncateText(txt: string, len: number): string {
  if (!txt) return ''
  return txt.length > len ? txt.substring(0, len) + '...' : txt
}

function changeWeek(delta: number) {
  const d = new Date(selectedMondayStr.value)
  d.setDate(d.getDate() + delta * 7)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const dt = String(d.getDate()).padStart(2, '0')
  selectedMondayStr.value = `${y}-${m}-${dt}`
  loadWeekData()
}

function goToCurrentWeek() {
  selectedMondayStr.value = getCurrentMondayIso()
  loadWeekData()
}

function selectHistoryWeek(mondayStr: string) {
  selectedMondayStr.value = mondayStr
  historyDrawerVisible.value = false
  loadWeekData()
}

function resetFormFields() {
  formData.summaryOverview = ''
  formData.threeWords = ''
  formData.memorableEvent = ''
  formData.completedThings = ''
  formData.proudOf = ''
  formData.habitsMaintained = ''
  formData.notDoneWell = ''
  formData.procrastinatedOn = ''
  formData.rootCause = ''
  formData.lessonLearned = ''
  formData.totalIncome = ''
  formData.totalExpenses = ''
  formData.biggestExpense = ''
  formData.unnecessaryExpenses = ''
  formData.financialLesson = ''
  formData.keep = ''
  formData.stop = ''
  formData.start = ''
  formData.priority1 = ''
  formData.priority2 = ''
  formData.priority3 = ''
  formData.becomingWho = ''
  formData.livingTrueValues = ''
  formData.reminderForNextWeek = ''
}

async function loadWeekData() {
  loadingReview.value = true
  loadingSummary.value = true
  resetFormFields()

  try {
    const [revRes, sumRes] = await Promise.all([
      reviewApi.getReviewByWeek(selectedMondayStr.value),
      reviewApi.getWeeklySummary(selectedMondayStr.value)
    ])

    currentReview.value = revRes
    weeklySummary.value = sumRes

    if (revRes) {
      // If content is JSON, populate directly
      if (revRes.content) {
        try {
          const parsed = JSON.parse(revRes.content)
          Object.assign(formData, parsed)
        } catch {
          // If content was raw markdown, populate summary
          formData.summaryOverview = revRes.summary || revRes.content
        }
      } else {
        // Fallback to legacy fields
        formData.summaryOverview = revRes.summary || ''
        formData.completedThings = revRes.wins || ''
        formData.lessonLearned = revRes.lessonsLearned || ''
        if (revRes.nextWeekPriorities) {
          const lines = revRes.nextWeekPriorities.split('\n')
          formData.priority1 = lines[0]?.replace(/^\d+\.\s*/, '') || ''
          formData.priority2 = lines[1]?.replace(/^\d+\.\s*/, '') || ''
          formData.priority3 = lines[2]?.replace(/^\d+\.\s*/, '') || ''
        }
      }
    }
  } catch (err) {
    console.error('Failed to load review data', err)
  } finally {
    loadingReview.value = false
    loadingSummary.value = false
  }
}

async function loadHistory() {
  loadingHistory.value = true
  try {
    const res = await reviewApi.getReviews({ page: 0, size: 30 })
    historyList.value = res.content || []
  } catch (err) {
    console.error('Failed to load review history', err)
  } finally {
    loadingHistory.value = false
  }
}

// Clear form confirm
async function handleClearForm() {
  try {
    await ElMessageBox.confirm(
      'Are you sure you want to clear all fields for this week?',
      'Confirm Clear',
      {
        confirmButtonText: 'Clear',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }
    )
    resetFormFields()
    ElMessage.success('Form cleared!')
  } catch {
    // cancelled
  }
}

// Auto-populate stats from system
function autoPopulateStats() {
  const s = weeklySummary.value
  if (!s) {
    ElMessage.info('No summary data available for this week.')
    return
  }

  // Financial fields
  if (s.totalIncome !== undefined) {
    formData.totalIncome = formatCurrency(s.totalIncome)
  }
  if (s.totalExpense !== undefined) {
    formData.totalExpenses = formatCurrency(s.totalExpense)
  }

  // Tasks completed
  if (s.completedTasksCount !== undefined && s.completedTasksCount > 0) {
    const taskRatio = s.totalTasksCount ? `${s.completedTasksCount}/${s.totalTasksCount}` : `${s.completedTasksCount}`
    if (!formData.completedThings) {
      formData.completedThings = `Completed ${taskRatio} weekly goal tasks`
    }
  }

  // Habits maintained
  if (s.habitCheckinsCount !== undefined && s.habitCheckinsCount > 0) {
    if (!formData.habitsMaintained) {
      formData.habitsMaintained = `Maintained ${s.habitCheckinsCount} habit check-ins`
    }
  }

  ElMessage.success('Weekly stats auto-filled!')
}

// Generate Markdown from form fields
function generateMarkdownFromForm(): string {
  const weekNum = currentWeekNumber.value
  const dateStr = weekRangeFormatted.value

  return `# Weekly Review

**Week:** Week ${weekNum}
**Date:** ${dateStr}

## Weekly Summary
- How did my week go? ${formData.summaryOverview || ''}
- 3 words to describe this week: ${formData.threeWords || ''}
- Most memorable event: ${formData.memorableEvent || ''}

## Wins
- Things I completed: ${formData.completedThings || ''}
- What I'm proud of: ${formData.proudOf || ''}
- Habits I maintained: ${formData.habitsMaintained || ''}

## Lessons Learned
- What I didn't do well: ${formData.notDoneWell || ''}
- What did I procrastinate on? ${formData.procrastinatedOn || ''}
- Root cause: ${formData.rootCause || ''}
- Lesson learned: ${formData.lessonLearned || ''}

## Financial Review
- Total income: ${formData.totalIncome || ''}
- Total expenses: ${formData.totalExpenses || ''}
- Biggest expense: ${formData.biggestExpense || ''}
- Unnecessary expenses: ${formData.unnecessaryExpenses || ''}
- Financial lesson: ${formData.financialLesson || ''}

## Self-Improvement
- Keep: ${formData.keep || ''}
- Stop: ${formData.stop || ''}
- Start: ${formData.start || ''}

## Next Week
### My 3 priorities
1. ${formData.priority1 || ''}
2. ${formData.priority2 || ''}
3. ${formData.priority3 || ''}

## Reflection
- Who am I becoming? ${formData.becomingWho || ''}
- Am I living true to my values? ${formData.livingTrueValues || ''}
- What do I need to remind myself of next week? ${formData.reminderForNextWeek || ''}`
}

// Copy Markdown
async function copyMarkdown() {
  const mdContent = generateMarkdownFromForm()
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(mdContent)
    } else {
      const ta = document.createElement('textarea')
      ta.value = mdContent
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    ElMessage.success('Markdown copied to clipboard!')
  } catch {
    ElMessage.error('Failed to copy to clipboard')
  }
}

// Save Review
async function saveReview(targetStatus: 'DRAFT' | 'COMPLETED') {
  saving.value = true
  try {
    const contentJson = JSON.stringify(formData)
    const summaryText = formData.summaryOverview || formData.threeWords || 'Weekly summary'
    const prioritiesText = [formData.priority1, formData.priority2, formData.priority3]
      .filter(Boolean)
      .map((p, idx) => `${idx + 1}. ${p}`)
      .join('\n')

    const res = await reviewApi.saveReview({
      weekStartDate: selectedMondayStr.value,
      summary: summaryText,
      content: contentJson,
      wins: formData.completedThings || formData.proudOf,
      lessonsLearned: formData.lessonLearned,
      nextWeekPriorities: prioritiesText,
      status: targetStatus
    })

    currentReview.value = res
    ElMessage.success(targetStatus === 'COMPLETED' ? 'Weekly review completed!' : 'Draft saved!')
    loadHistory()
  } catch (err: any) {
    ElMessage.error(err.response?.data?.message || 'Failed to save review')
  } finally {
    saving.value = false
  }
}

async function deleteReview() {
  if (!currentReview.value?.id) return
  saving.value = true
  try {
    await reviewApi.deleteReview(currentReview.value.id)
    currentReview.value = null
    resetFormFields()
    ElMessage.success('Weekly review deleted!')
    loadHistory()
  } catch (err: any) {
    ElMessage.error(err.response?.data?.message || 'Failed to delete review')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  loadWeekData()
  loadHistory()
})
</script>

<style scoped lang="scss">
.weekly-review-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
}

.page-top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;

  .title-col {
    .title-with-back {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 4px;

      .page-title {
        font-size: 22px;
        font-weight: 700;
        color: var(--app-text, #1e293b);
        margin: 0;
      }
      .status-tag {
        font-size: 11px;
      }
    }
    .page-desc {
      font-size: 13px;
      color: var(--app-text-muted, #64748b);
      margin: 0;
    }
  }

  .top-controls {
    display: flex;
    align-items: center;
    gap: 8px;

    .week-label {
      font-size: 14px;
      font-weight: 700;
      color: var(--app-text, #1e293b);
      min-width: 130px;
      text-align: center;
    }
  }
}

/* Stats Row */
.stats-row {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 14px;
}

.stat-card {
  background: var(--app-card-bg, #ffffff);
  border: 1px solid var(--app-card-border, #e2e8f0);
  border-radius: 14px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    transform: translateY(-2px);
    box-shadow: none;

    .stat-icon-wrapper {
      transform: scale(1.08);
    }
  }

  .stat-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    .stat-title {
      font-size: 12px;
      font-weight: 600;
      color: var(--app-text-muted, #64748b);
    }
    .stat-icon-wrapper {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);

      &.journal-icon { background: rgba(59, 130, 246, 0.1); color: var(--color-primary); }
      &.mood-icon { background: rgba(245, 158, 11, 0.1); }
      &.task-icon { background: rgba(16, 185, 129, 0.1); color: var(--color-success); }
      &.habit-icon { background: rgba(236, 72, 153, 0.1); color: #ec4899; }
      &.finance-icon { background: rgba(139, 92, 246, 0.1); }
    }
  }

  .stat-value-group {
    display: flex;
    flex-direction: column;
    gap: 2px;

    .stat-value {
      font-size: 17px;
      font-weight: 700;
      color: var(--app-text, #1e293b);
      small { font-size: 13px; font-weight: normal; }

      &.expense-text {
        color: var(--color-danger);
      }
    }
    .stat-subtext {
      font-size: 12px;
      color: var(--app-text-muted, #94a3b8);

      &.income-text {
        color: var(--color-success);
        font-weight: 600;
      }
    }
  }
}

/* Review Sections Container */
.review-sections-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-header-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--app-card-bg, #ffffff);
  border: 1px solid var(--app-card-border, #e2e8f0);
  border-radius: 14px;
  padding: 14px 20px;
  flex-wrap: wrap;
  gap: 12px;

  .header-left {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;

    .header-badge {
      background: var(--color-primary);
      color: #ffffff;
      font-size: 12px;
      font-weight: 700;
      padding: 3px 10px;
      border-radius: 14px;
    }

    .form-heading {
      font-size: 16px;
      font-weight: 700;
      color: var(--app-text, #1e293b);
      margin: 0;
    }

    .completed-time-str {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      color: var(--color-success);
      font-weight: 600;
      background: rgba(16, 185, 129, 0.1);
      padding: 3px 10px;
      border-radius: 14px;
    }
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
}

/* 2-Column Row for Sections */
.sections-grid-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  align-items: stretch;

  .section-card {
    height: 100%;
    margin-bottom: 0;
  }
}

/* 3:1 Grid Row for Section 7 & 8 */
.sections-grid-row-3-1 {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(260px, 1fr);
  gap: 16px;
  align-items: stretch;

  .section-card {
    height: 100%;
    margin-bottom: 0;
  }
}

/* Individual Section Cards */
.section-card {
  background: var(--app-card-bg, #ffffff);
  border: 1px solid var(--app-card-border, #e2e8f0);
  border-radius: 14px;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    border-color: #cbd5e1;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.04);
  }

  .section-card-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid var(--app-card-border, #e2e8f0);
    padding-bottom: 10px;
    flex-wrap: wrap;
    gap: 8px;

    .sec-title-group {
      display: flex;
      align-items: center;
      gap: 8px;

      .sec-icon {
        font-size: 18px;
      }

      .sec-title {
        font-size: 15px;
        font-weight: 700;
        color: var(--app-text, #1e293b);
      }
    }

    .sec-hint {
      font-size: 12px;
      color: var(--app-text-muted, #64748b);
      font-style: italic;
    }
  }

  .section-card-body {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
}

/* Form Fields & Grids */
.field-item {
  display: flex;
  flex-direction: column;
  gap: 6px;

  .field-label {
    font-size: 13px;
    font-weight: 600;
    color: var(--app-text, #334155);

    &.text-keep { color: var(--color-success); }
    &.text-stop { color: var(--color-danger); }
    &.text-start { color: var(--color-primary); }
  }
}

.fields-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

.fields-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}

/* Priority List for Section 8 */
.priority-list {
  display: flex;
  flex-direction: column;
  gap: 10px;

  .priority-item {
    display: flex;
    align-items: center;
    gap: 12px;

    .priority-badge {
      width: 28px;
      height: 28px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      font-weight: 800;
      flex-shrink: 0;

      &.p1 { background: rgba(239, 68, 68, 0.12); color: var(--color-danger); border: 1px solid rgba(239, 68, 68, 0.2); }
      &.p2 { background: rgba(245, 158, 11, 0.12); color: var(--color-warning); border: 1px solid rgba(245, 158, 11, 0.2); }
      &.p3 { background: rgba(59, 130, 246, 0.12); color: var(--color-primary); border: 1px solid rgba(59, 130, 246, 0.2); }
    }
  }
}

/* Form Actions Footer */
.form-actions-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--app-card-bg, #ffffff);
  border: 1px solid var(--app-card-border, #e2e8f0);
  border-radius: 14px;
  padding: 16px 20px;
  flex-wrap: wrap;
  gap: 10px;

  .footer-right {
    display: flex;
    gap: 10px;
  }
}

/* History List */
.history-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.history-item-card {
  padding: 12px 14px;
  background: var(--app-bg, #f8fafc);
  border: 1px solid var(--app-card-border, #e2e8f0);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    border-color: var(--color-primary);
    transform: translateX(2px);
  }

  &.active {
    border-color: var(--color-primary);
    background: rgba(59, 130, 246, 0.08);
  }

  .hist-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 6px;

    .hist-dates {
      font-size: 13px;
      font-weight: 700;
      color: var(--app-text, #1e293b);
    }
  }

  .hist-summary {
    font-size: 12px;
    color: var(--app-text-muted, #475569);
    margin: 0;
    line-height: 1.45;

    &.empty-sum {
      font-style: italic;
      color: var(--app-text-muted, #94a3b8);
    }
  }
}

/* Responsive */
@media (max-width: 992px) {
  .sections-grid-row,
  .sections-grid-row-3-1 {
    grid-template-columns: 1fr;
  }
  .stats-row {
    grid-template-columns: repeat(3, 1fr);
  }
  .fields-grid-3 {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .stats-row {
    grid-template-columns: repeat(2, 1fr);
  }
  .fields-grid-2 {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 576px) {
  .stats-row {
    grid-template-columns: 1fr;
  }
  .page-top-bar {
    flex-direction: column;
    align-items: stretch;
    .top-controls {
      justify-content: space-between;
      width: 100%;
      .week-label {
        font-size: 12px;
        min-width: unset;
      }
    }
  }
  .form-actions-footer {
    flex-direction: column-reverse;
    width: 100%;
    .footer-left,
    .footer-right {
      width: 100%;
      display: flex;
      button {
        flex: 1;
      }
    }
  }
}
</style>
