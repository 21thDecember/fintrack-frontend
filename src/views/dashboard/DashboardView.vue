<template>
  <div class="dashboard-view">
    <!-- A. Compact Header -->
    <header class="dashboard-header">
      <div class="welcome-box">
        <h1 class="welcome-title">{{ timeGreeting }}, {{ authStore.user?.fullName || 'there' }}</h1>
        <span class="current-date">{{ formattedToday }}</span>
      </div>
      <div class="header-right-tools">
        <WeatherWidget />
      </div>
    </header>

    <!-- B. Daily Overview (3 Compact Metrics) -->
    <section class="daily-overview-grid stagger" aria-label="Daily Overview">
      <div class="overview-metric-card metric-tasks">
        <span class="metric-label">Tasks Completed</span>
        <span class="metric-value">
          {{ todayCompletedTasksCount }}<span class="metric-total">/{{ todayTotalTasksCount }}</span>
        </span>
      </div>
      <div class="overview-metric-card metric-habits">
        <span class="metric-label">Habits Completed</span>
        <span class="metric-value">
          {{ habitStore.statistics?.completedTodayCount || 0 }}<span class="metric-total">/{{ habitStore.statistics?.todayScheduledCount || 0 }}</span>
        </span>
      </div>
      <div class="overview-metric-card metric-learning">
        <span class="metric-label">Learning Time</span>
        <span class="metric-value">
          {{ learningDashboard?.learningTimeTodayMinutes || 0 }}<span class="metric-total"> min</span>
        </span>
      </div>
    </section>

    <!-- C. Top 3 Priorities -->
    <section class="weekly-priorities-card" aria-label="Top 3 Priorities">
      <div class="section-head">
        <div class="section-title-group">
          <span class="section-title">Top 3 Priorities</span>
          <span v-if="prioritiesSourceLabel" class="source-badge">{{ prioritiesSourceLabel }}</span>
        </div>
        <router-link to="/journal/weekly-review" class="section-link">
          {{ weeklyPriorities.length > 0 ? 'Update →' : 'Set Priorities →' }}
        </router-link>
      </div>

      <div v-if="weeklyPriorities.length === 0" class="empty-inline">
        No priorities set yet. Add your Top 3 Priorities in Weekly Review.
      </div>
      <div v-else class="wp-list">
        <div v-for="(item, idx) in weeklyPriorities" :key="idx" class="wp-item">
          <span class="wp-badge" :class="`p${idx + 1}`">{{ idx + 1 }}</span>
          <span class="wp-text" :title="item">{{ item }}</span>
        </div>
      </div>
    </section>

    <!-- D. Today's Main Focus -->
    <section class="main-focus-card" aria-label="Today's Main Focus">
      <div class="section-head">
        <div class="section-title-group">
          <span class="focus-indicator" />
          <span class="section-title">Today's Main Focus</span>
        </div>
        <div v-if="mainFocusTask" class="focus-head-actions">
          <el-select
            v-model="mainFocusTaskId"
            placeholder="Switch task"
            size="small"
            filterable
            clearable
            style="width: 180px"
            @change="saveMainFocus"
          >
            <el-option
              v-for="t in todayPendingTasks"
              :key="t.id"
              :label="t.title"
              :value="t.id"
            />
          </el-select>
        </div>
      </div>

      <div v-if="mainFocusTask" class="main-focus-body">
        <div class="focus-info">
          <h2 class="focus-task-title">{{ mainFocusTask.title }}</h2>
          <p v-if="mainFocusTask.description" class="focus-task-desc">{{ mainFocusTask.description }}</p>
          <div class="focus-meta">
            <span class="status-pill" :class="mainFocusTask.status.toLowerCase()">
              {{ mainFocusTask.status === 'IN_PROGRESS' ? 'In Progress' : 'To Do' }}
            </span>
            <span v-if="mainFocusTask.dueDate" class="meta-text" :class="{ overdue: mainFocusTask.isOverdue }">
              Due: {{ mainFocusTask.dueDate.slice(0, 10) }}
            </span>
          </div>
        </div>

        <div class="focus-cta">
          <el-button
            v-if="mainFocusTask.status === 'TODO'"
            type="primary"
            @click="taskStore.updateStatus(mainFocusTask.id, 'IN_PROGRESS')"
          >
            Start Focus
          </el-button>
          <el-button
            v-else
            type="success"
            @click="completeMainFocus"
          >
            Mark Complete
          </el-button>
        </div>
      </div>

      <div v-else class="main-focus-empty">
        <span class="empty-inline">Choose the single most important task to focus on today.</span>
        <el-select
          v-model="mainFocusTaskId"
          placeholder="Select a task as Main Focus..."
          size="default"
          filterable
          style="width: 260px"
          @change="saveMainFocus"
        >
          <el-option
            v-for="t in todayPendingTasks"
            :key="t.id"
            :label="t.title"
            :value="t.id"
          />
        </el-select>
      </div>
    </section>

    <!-- E & F. Today's Tasks & Today's Habits -->
    <div class="two-col-grid stagger">
      <!-- E. Today's Tasks -->
      <section class="panel-card">
        <div class="section-head">
          <span class="section-title">Today's Tasks</span>
          <router-link to="/tasks" class="section-link">View all →</router-link>
        </div>

        <div v-if="todayPendingTasks.length === 0" class="empty-inline">
          No pending tasks for today.
        </div>
        <div v-else class="compact-list">
          <div
            v-for="task in todayPendingTasks.slice(0, 5)"
            :key="task.id"
            class="compact-row"
          >
            <div class="row-left">
              <button
                type="button"
                class="mini-check"
                :title="'Complete: ' + task.title"
                @click="taskStore.updateStatus(task.id, 'COMPLETED')"
              />
              <span class="row-title" :class="{ overdue: task.isOverdue }" :title="task.title">
                {{ task.title }}
              </span>
            </div>
            <span v-if="task.isOverdue" class="overdue-tag">Overdue</span>
          </div>
        </div>
      </section>

      <!-- F. Today's Habits -->
      <section class="panel-card">
        <div class="section-head">
          <div class="section-title-group">
            <span class="section-title">Today's Habits</span>
            <span class="muted-count">
              {{ habitStore.statistics?.completedTodayCount || 0 }}/{{ habitStore.statistics?.todayScheduledCount || 0 }}
            </span>
          </div>
          <router-link to="/habits" class="section-link">View all →</router-link>
        </div>

        <el-progress
          :percentage="habitCompletionPercent"
          :show-text="false"
          :stroke-width="5"
          color="var(--color-success)"
        />

        <div v-if="habitStore.todayHabits.length === 0" class="empty-inline">
          No habits scheduled for today.
        </div>
        <div v-else class="compact-list">
          <div
            v-for="habit in habitStore.todayHabits.slice(0, 5)"
            :key="habit.id"
            class="compact-row"
          >
            <div class="row-left">
              <span class="row-title" :class="{ completed: isHabitDone(habit) }" :title="habit.name">
                {{ habit.name }}
              </span>
              <span v-if="habit.currentStreak > 0" class="streak-tag">
                {{ habit.currentStreak }}d
              </span>
            </div>
            <button
              type="button"
              class="mini-checkin-btn"
              :class="{ done: isHabitDone(habit) }"
              @click="toggleHabitCheckin(habit)"
            >
              {{ isHabitDone(habit) ? 'Done' : 'Check in' }}
            </button>
          </div>
        </div>
      </section>
    </div>

    <!-- G. Focus Goals -->
    <section class="panel-card">
      <div class="section-head">
        <span class="section-title">Focus Goals</span>
        <router-link to="/goals" class="section-link">View all →</router-link>
      </div>

      <div v-if="activeGoals.length === 0" class="empty-inline">
        No active goals yet.
      </div>
      <div v-else class="goals-grid stagger">
        <div v-for="goal in activeGoals" :key="goal.id" class="goal-item">
          <div class="goal-top">
            <div class="goal-title-wrap">
              <span class="goal-cat-tag" :class="`cat-${goal.category.toLowerCase()}`">{{ formatCategory(goal.category) }}</span>
              <router-link :to="'/goals/' + goal.id" class="goal-title" :title="goal.title">
                {{ goal.title }}
              </router-link>
            </div>
            <span class="goal-pct">{{ goal.progressPercentage }}%</span>
          </div>
          <el-progress
            :percentage="goal.progressPercentage"
            :show-text="false"
            :stroke-width="6"
            color="var(--color-primary)"
          />
          <div class="goal-meta">
            <span v-if="goal.goalType === 'NUMERIC'">
              {{ goal.currentValue || 0 }} / {{ goal.targetValue || 0 }} {{ goal.unit || '' }}
            </span>
            <span v-else-if="goal.goalType === 'MILESTONE'">
              {{ goal.completedMilestones }}/{{ goal.totalMilestones }} milestones
            </span>
            <span v-else>{{ goal.progressPercentage }}%</span>
            <span v-if="goal.targetDate">Due: {{ goal.targetDate }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- H & I. Learning & Skills + Journal & Mood -->
    <div class="two-col-grid stagger">
      <!-- H. Learning & Skills -->
      <section class="panel-card">
        <div class="section-head">
          <span class="section-title">Learning & Skills</span>
          <router-link to="/learning" class="section-link">Continue Learning →</router-link>
        </div>

        <div class="learning-stats-row">
          <div class="learn-stat">
            <span class="learn-val">{{ learningDashboard?.learningTimeTodayMinutes || 0 }} min</span>
            <span class="learn-lbl">Today</span>
          </div>
          <div class="learn-stat">
            <span class="learn-val">{{ learningDashboard?.learningTimeThisWeekMinutes || 0 }} min</span>
            <span class="learn-lbl">This Week</span>
          </div>
          <div class="learn-stat">
            <span class="learn-val">{{ learningDashboard?.activeCoursesCount || 0 }}</span>
            <span class="learn-lbl">Active Courses</span>
          </div>
          <div class="learn-stat">
            <span class="learn-val">{{ learningDashboard?.activeSkillsCount || 0 }}</span>
            <span class="learn-lbl">Skills</span>
          </div>
        </div>

        <div v-if="featuredLearningItem" class="featured-learning">
          <span class="featured-label">In Progress:</span>
          <span class="featured-name">{{ featuredLearningItem.title }}</span>
          <span class="featured-pct">{{ featuredLearningItem.progressPercent }}%</span>
        </div>
      </section>

      <!-- I. Journal & Mood -->
      <section class="panel-card">
        <div class="section-head">
          <span class="section-title">Journal & Mood</span>
          <router-link to="/journals/daily" class="section-link">
            {{ todayJournal ? 'Edit →' : 'Write Journal →' }}
          </router-link>
        </div>

        <div v-if="!todayJournal" class="empty-inline">
          No journal or mood logged today.
        </div>
        <div v-else class="journal-compact">
          <div class="mood-row">
            <component :is="todayMoodIcon" class="mood-emoji" size="1em" />
            <span class="mood-label">{{ todayMoodLabel }}</span>
            <span v-if="todayJournal.energyScore" class="energy-pill">
              Energy {{ todayJournal.energyScore }}/5
            </span>
          </div>
          <p v-if="todayJournal.content" class="journal-snippet">
            {{ todayJournal.content }}
          </p>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useTaskStore } from '@/stores/task'
import { useHabitStore } from '@/stores/habit'
import { useGoalStore } from '@/stores/goal'
import { journalApi } from '@/api/journalApi'
import { learningApi } from '@/api/learningApi'
import { reviewApi } from '@/api/reviewApi'
import type { DailyJournal } from '@/types/journal'
import type { LearningDashboard } from '@/types/learning'
import type { WeeklyReview } from '@/types/review'
import { MOOD_CONFIG } from '@/types/mood'
import WeatherWidget from '@/components/dashboard/WeatherWidget.vue'

const authStore = useAuthStore()
const taskStore = useTaskStore()
const habitStore = useHabitStore()
const goalStore = useGoalStore()

const timeGreeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
})

const formattedToday = computed(() => {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
})

// Tasks & Main Focus
const MAIN_FOCUS_KEY = 'lifeos_main_focus_task_id'
const mainFocusTaskId = ref<string>(localStorage.getItem(MAIN_FOCUS_KEY) || '')

const todayPendingTasks = computed(() => {
  return taskStore.tasks.filter(t => t.status !== 'COMPLETED' && t.status !== 'CANCELLED')
})

const todayAllTasks = computed(() => {
  const todayStr = getTodayDateString()
  return taskStore.tasks.filter(t => t.dueDate && t.dueDate.startsWith(todayStr))
})

const todayCompletedTasksCount = computed(() => {
  return todayAllTasks.value.filter(t => t.status === 'COMPLETED').length
})

const todayTotalTasksCount = computed(() => {
  return todayAllTasks.value.length
})

const mainFocusTask = computed(() => {
  if (!mainFocusTaskId.value) return null
  return todayPendingTasks.value.find(t => t.id === mainFocusTaskId.value) || null
})

function saveMainFocus(val: string) {
  if (val) {
    localStorage.setItem(MAIN_FOCUS_KEY, val)
  } else {
    localStorage.removeItem(MAIN_FOCUS_KEY)
  }
}

async function completeMainFocus() {
  if (!mainFocusTask.value) return
  await taskStore.updateStatus(mainFocusTask.value.id, 'COMPLETED')
  mainFocusTaskId.value = ''
  localStorage.removeItem(MAIN_FOCUS_KEY)
}

// Habits
const habitCompletionPercent = computed(() => {
  const total = habitStore.statistics?.todayScheduledCount || 0
  const done = habitStore.statistics?.completedTodayCount || 0
  if (total <= 0) return 0
  return Math.min(100, Math.round((done / total) * 100))
})

function isHabitDone(habit: any): boolean {
  if (!habit) return false
  return Boolean(
    habit.isCompletedToday ||
    habit.completedToday ||
    (habit.todayCount != null && habit.targetCount != null && habit.todayCount >= habit.targetCount)
  )
}

function getTodayDateString(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

async function toggleHabitCheckin(habit: any) {
  if (isHabitDone(habit)) {
    await habitStore.removeCheckin(habit.id, getTodayDateString())
  } else {
    await habitStore.checkin(habit.id)
  }
}

// Goals
const activeGoals = computed(() => {
  return goalStore.goals
    .filter(g => g.status !== 'COMPLETED' && g.status !== 'CANCELLED')
    .slice(0, 4)
})

function formatCategory(cat: string): string {
  switch (cat) {
    case 'CAREER': return 'Career'
    case 'FINANCE': return 'Finance'
    case 'HEALTH': return 'Health'
    case 'LEARNING': return 'Learning'
    case 'PERSONAL': return 'Personal Growth'
    default: return 'Other'
  }
}

// Journal & Mood
const todayJournal = ref<DailyJournal | null>(null)
const todayMoodIcon = computed(() => MOOD_CONFIG[todayJournal.value?.moodScore ?? 3]?.icon ?? MOOD_CONFIG[3].icon)
const todayMoodLabel = computed(() => {
  if (!todayJournal.value?.moodScore) return 'Not logged'
  return MOOD_CONFIG[todayJournal.value.moodScore]?.label || 'Neutral'
})

async function loadTodayJournal() {
  try {
    todayJournal.value = await journalApi.getJournalByDate(getTodayDateString())
  } catch (err) {
    console.error('Failed to load today journal', err)
  }
}

// Learning & Skills
const learningDashboard = ref<LearningDashboard | null>(null)
const featuredLearningItem = computed(() => {
  const course = learningDashboard.value?.inProgressCourses?.[0]
  if (course) return { title: course.title, progressPercent: course.progressPercent || 0 }
  const book = learningDashboard.value?.readingBooks?.[0]
  if (book) return { title: book.title, progressPercent: book.progressPercent || 0 }
  return null
})

async function loadLearningDashboard() {
  try {
    learningDashboard.value = await learningApi.getDashboard()
  } catch (err) {
    console.error('Failed to load learning dashboard', err)
  }
}

// Top 3 Priorities
const weeklyPriorities = ref<string[]>([])
const prioritiesSourceLabel = ref<string>('')

function extractPrioritiesFromReview(rev: WeeklyReview): string[] {
  if (rev.content) {
    try {
      const parsed = JSON.parse(rev.content)
      const list = [parsed.priority1, parsed.priority2, parsed.priority3]
        .filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
        .map(p => p.trim())
      if (list.length > 0) return list
    } catch {
      // ignore non-JSON content
    }
  }
  if (rev.nextWeekPriorities) {
    return rev.nextWeekPriorities
      .split('\n')
      .map(line => line.replace(/^\d+\.\s*/, '').trim())
      .filter(Boolean)
      .slice(0, 3)
  }
  return []
}

function getIsoWeekNumber(dateStr: string): number {
  const d = new Date(dateStr)
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const dayNum = date.getUTCDay() || 7
  date.setUTCDate(date.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1))
  return Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
}

async function loadWeeklyPriorities() {
  try {
    const res = await reviewApi.getReviews({ page: 0, size: 5 })
    const list = res?.content || []
    for (const rev of list) {
      const items = extractPrioritiesFromReview(rev)
      if (items.length > 0) {
        weeklyPriorities.value = items
        if (rev.weekStartDate) {
          prioritiesSourceLabel.value = `Week ${getIsoWeekNumber(rev.weekStartDate)}`
        }
        return
      }
    }
    weeklyPriorities.value = []
    prioritiesSourceLabel.value = ''
  } catch (err) {
    console.error('Failed to load weekly priorities', err)
  }
}

onMounted(() => {
  taskStore.fetchTasks()
  taskStore.fetchStatistics()
  habitStore.fetchTodayHabits()
  habitStore.fetchStatistics()
  goalStore.fetchGoals()
  goalStore.fetchStatistics()
  loadTodayJournal()
  loadLearningDashboard()
  loadWeeklyPriorities()
})
</script>

<style scoped lang="scss">
.dashboard-view {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 100%;
  min-width: 0;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;

  .welcome-title {
    font-size: 1.375rem;
    font-weight: 600;
    color: var(--color-text-primary);
    margin: 0;
    letter-spacing: -0.015em;
  }

  .current-date {
    font-size: 0.8125rem;
    color: var(--color-text-muted);
  }
}

/* Daily Overview */
.daily-overview-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
}

.overview-metric-card {
  background: var(--app-card-bg);
  border: 1px solid var(--app-card-border);
  border-top: 3px solid var(--app-card-border);
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;

  &.metric-tasks {
    border-top-color: var(--color-primary);
    .metric-value { color: var(--color-primary); }
  }
  &.metric-habits {
    border-top-color: var(--color-warning);
    .metric-value { color: var(--color-warning); }
  }
  &.metric-learning {
    border-top-color: var(--color-info);
    .metric-value { color: var(--color-info); }
  }

  .metric-label {
    font-size: 0.8125rem;
    color: var(--color-text-muted);
    font-weight: 500;
  }

  .metric-value {
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--color-text-primary);
  }

  .metric-total {
    font-size: 0.85rem;
    font-weight: 400;
    color: var(--color-text-muted);
  }
}

/* Shared Section Card */
.panel-card,
.weekly-priorities-card,
.main-focus-card {
  background: var(--app-card-bg);
  border: 1px solid var(--app-card-border);
  border-radius: 14px;
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.section-title-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--color-text-primary);
}

.section-link {
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--color-primary);
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
}

.empty-inline {
  font-size: 0.84rem;
  color: var(--color-text-muted);
}

/* Top 3 Priorities */
.source-badge {
  font-size: 0.72rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 9999px;
  background: var(--app-bg-secondary);
  color: var(--color-primary);
}

.wp-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
}

.wp-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-card-border);
  border-radius: 10px;
  min-width: 0;
}

.wp-badge {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
  flex-shrink: 0;

  &.p1 { background: var(--el-fill-color-light); color: var(--color-danger); }
  &.p2 { background: var(--el-fill-color-light); color: var(--color-warning); }
  &.p3 { background: var(--el-fill-color-light); color: var(--color-info); }
}

.wp-text {
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--color-text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Today's Main Focus */
.main-focus-card {
  border-left: 3px solid var(--el-color-primary);
  background: var(--el-bg-color);
}

.focus-indicator {
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  background: var(--el-color-primary);
}

.main-focus-body {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.focus-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
  min-width: 220px;
}

.focus-task-title {
  font-size: 1.0625rem;
  font-weight: 600;
  color: var(--color-text-primary);
  margin: 0;
}

.focus-task-desc {
  font-size: 0.84rem;
  color: var(--color-text-muted);
  margin: 0;
}

.focus-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 4px;
}

.status-pill {
  font-size: 0.72rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 9999px;
  background: var(--app-bg-secondary);
  color: var(--color-primary);
  &.in_progress {
    background: var(--el-fill-color-light);
    color: var(--color-warning);
  }
}

.meta-text {
  font-size: 0.78rem;
  color: var(--color-text-muted);
  &.overdue {
    color: var(--color-danger);
    font-weight: 600;
  }
}

.main-focus-empty {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

/* Two Column Grid */
.two-col-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
}

.compact-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.compact-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--app-bg-secondary);
  min-width: 0;
}

.row-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1;
}

.mini-check {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1.5px solid var(--color-text-muted);
  background: transparent;
  cursor: pointer;
  flex-shrink: 0;
  transition: border-color var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out);
  &:hover {
    border-color: var(--color-primary);
    background: rgba(110, 155, 121, 0.12);
  }
}

.row-title {
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--color-text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  &.overdue { color: var(--color-danger); }
  &.completed { text-decoration: line-through; color: var(--color-text-muted); }
}

.overdue-tag {
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--color-danger);
  flex-shrink: 0;
}

.muted-count {
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--color-text-muted);
}

.streak-tag {
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--color-warning);
  background: var(--el-fill-color-light);
  padding: 1px 6px;
  border-radius: 9999px;
  flex-shrink: 0;
}

.mini-checkin-btn {
  border: 1px solid var(--app-card-border);
  background: var(--app-card-bg);
  color: var(--color-text-primary);
  font-size: 0.75rem;
  font-weight: 500;
  padding: 4px 10px;
  border-radius: 6px;
  cursor: pointer;
  flex-shrink: 0;
  transition: all var(--dur-fast) var(--ease-out);
  &:hover {
    border-color: var(--color-primary);
    color: var(--color-primary);
  }
  &.done {
    background: var(--el-fill-color-light);
    border-color: var(--app-card-border);
    color: var(--color-primary);
  }
}

/* Focus Goals */
.goals-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

.goal-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-card-border);
  border-radius: 10px;
}

.goal-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.goal-title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.goal-cat-tag {
  font-size: 0.7rem;
  font-weight: 600;
  padding: 1px 7px;
  border-radius: 9999px;
  background: var(--app-card-bg);
  border: 1px solid var(--app-card-border);
  color: var(--color-text-muted);
  flex-shrink: 0;

  &.cat-career { background: var(--el-fill-color-light); border-color: var(--app-card-border); color: var(--color-info); }
  &.cat-finance { background: var(--el-fill-color-light); border-color: var(--app-card-border); color: var(--color-primary); }
  &.cat-health { background: var(--el-fill-color-light); border-color: var(--app-card-border); color: var(--color-danger); }
  &.cat-learning { background: var(--el-fill-color-light); border-color: var(--app-card-border); color: var(--el-color-primary); }
  &.cat-personal { background: var(--el-fill-color-light); border-color: var(--app-card-border); color: var(--color-warning); }
}

.goal-title {
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--color-text-primary);
  text-decoration: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  &:hover { color: var(--color-primary); }
}

.goal-pct {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--color-text-primary);
  flex-shrink: 0;
}

.goal-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.74rem;
  color: var(--color-text-muted);
}

/* Learning & Skills */
.learning-stats-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;

  @media (max-width: 540px) {
    grid-template-columns: repeat(2, 1fr);
  }
}

.learn-stat {
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-card-border);
  border-radius: 8px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;

  .learn-val {
    font-size: 0.95rem;
    font-weight: 600;
    color: var(--color-text-primary);
  }
  .learn-lbl {
    font-size: 0.72rem;
    color: var(--color-text-muted);
  }
}

.featured-learning {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
  padding: 8px 10px;
  background: var(--app-bg-secondary);
  border-radius: 8px;
  .featured-label { color: var(--color-text-muted); flex-shrink: 0; }
  .featured-name {
    font-weight: 500;
    color: var(--color-text-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    flex: 1;
  }
  .featured-pct { font-weight: 600; color: var(--color-primary); flex-shrink: 0; }
}

/* Journal & Mood */
.journal-compact {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mood-row {
  display: flex;
  align-items: center;
  gap: 8px;
  .mood-emoji { font-size: 1.25rem; line-height: 1; }
  .mood-label { font-size: 0.88rem; font-weight: 600; color: var(--color-text-primary); }
  .energy-pill {
    font-size: 0.72rem;
    font-weight: 600;
    padding: 2px 7px;
    border-radius: 6px;
    background: var(--el-fill-color-light);
    color: var(--color-warning);
  }
}

.journal-snippet {
  font-size: 0.82rem;
  color: var(--color-text-muted);
  line-height: 1.5;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
