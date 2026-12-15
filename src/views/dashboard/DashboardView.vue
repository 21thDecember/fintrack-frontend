<template>
  <div class="dashboard-view">
    <!-- Top Filter & Welcome Header -->
    <div class="dashboard-header">
      <div class="welcome-box">
        <h1 class="welcome-title">Welcome back, {{ authStore.user?.fullName || 'there' }}</h1>
      </div>

      <!-- Header Right Group: Weather -->
      <div class="header-right-tools">
        <!-- Weather Widget Đà Nẵng -->
        <WeatherWidget />
      </div>
    </div>

    <!-- Top 3 Weekly Priorities (from Weekly Review) -->
    <div class="weekly-priorities-card">
      <div class="wp-header">
        <div class="wp-title-group">
          <span class="wp-icon">🎯</span>
          <span class="wp-title">Top 3 Priorities</span>
          <span v-if="prioritiesSourceLabel" class="wp-source-badge">{{ prioritiesSourceLabel }}</span>
        </div>
        <router-link to="/journal/weekly-review" class="wp-edit-link">
          {{ weeklyPriorities.length > 0 ? 'Update in Review →' : 'Set Priorities →' }}
        </router-link>
      </div>

      <div v-if="weeklyPriorities.length === 0" class="wp-empty">
        No priorities set yet. Add your Top 3 Priorities in Weekly Review to keep them top of mind here.
      </div>
      <div v-else class="wp-list">
        <div
          v-for="(item, idx) in weeklyPriorities"
          :key="idx"
          class="wp-item"
        >
          <span class="wp-badge" :class="`p${idx + 1}`">{{ idx + 1 }}</span>
          <span class="wp-text" :title="item">{{ item }}</span>
        </div>
      </div>
    </div>

    <!-- LifeOS Daily Focus: Tasks, Habits & Goals -->
    <div class="lifeos-daily-grid">
      <!-- Card 1: Today's Tasks (Large - 50% width on desktop) -->
      <div class="daily-focus-card large">
        <div class="card-body">
          <div class="card-head">
            <span class="card-title">Today's Tasks</span>
            <router-link to="/tasks" class="view-link green">
              View all →
            </router-link>
          </div>

          <div v-if="todayPendingTasks.length === 0" class="empty-note">
            🎉 No pending tasks for today!
          </div>
          <div v-else class="item-list">
            <div
              v-for="task in todayPendingTasks.slice(0, 4)"
              :key="task.id"
              class="focus-item task-item"
            >
              <div class="item-left">
                <button
                  class="mini-check"
                  :title="'Mark as complete: ' + task.title"
                  @click="taskStore.updateStatus(task.id, 'COMPLETED')"
                />
                <span class="item-name" :class="{ overdue: task.isOverdue }" :title="task.title">
                  {{ task.title }}
                </span>
              </div>
              <div class="item-right">
                <span v-if="task.priority === 'HIGH'" class="priority-dot high" title="High priority" />
                <span v-if="task.isOverdue" class="overdue-tag">Overdue</span>
              </div>
            </div>
          </div>
        </div>

        <div class="card-foot">
          <span>{{ taskStore.statistics?.completedTasks || 0 }}/{{ taskStore.statistics?.totalTasks || 0 }} done</span>
          <span class="foot-highlight green">{{ taskStore.statistics?.completionRate || 0 }}%</span>
        </div>
      </div>

      <!-- Card 2: Today's Habits (Large - 50% width on desktop) -->
      <div class="daily-focus-card large">
        <div class="card-body">
          <div class="card-head">
            <span class="card-title">
              <span class="emoji">⚡</span> Today's Habits
            </span>
            <router-link to="/habits" class="view-link amber">
              View all →
            </router-link>
          </div>

          <div v-if="habitStore.todayHabits.length === 0" class="empty-note">
            🌿 No habits scheduled for today.
          </div>
          <div v-else class="item-list">
            <div
              v-for="habit in habitStore.todayHabits.slice(0, 4)"
              :key="habit.id"
              class="focus-item habit-item"
            >
              <div class="item-left">
                <span class="item-name" :class="{ completed: isHabitDone(habit) }" :title="habit.name">
                  {{ habit.name }}
                </span>
                <span v-if="habit.currentStreak > 0" class="habit-streak-badge" title="Current streak">
                  🔥 {{ habit.currentStreak }}
                </span>
              </div>
              <button
                class="mini-checkin-btn"
                :class="{ done: isHabitDone(habit) }"
                :title="isHabitDone(habit) ? 'Checked in today (Click to undo)' : 'Click to check in'"
                @click="toggleHabitCheckin(habit)"
              >
                <el-icon v-if="isHabitDone(habit)" style="margin-right: 3px;"><Check /></el-icon>
                {{ isHabitDone(habit) ? 'Done' : '+1 Check in' }}
              </button>
            </div>
          </div>
        </div>

        <div class="card-foot">
          <span>{{ habitStore.statistics?.completedTodayCount || 0 }}/{{ habitStore.statistics?.todayScheduledCount || 0 }} habits</span>
          <span class="foot-highlight amber">{{ habitStore.statistics?.overallCompletionRate || 0 }}% consistency</span>
        </div>
      </div>

      <!-- Card 3: Goals In Progress (Medium - 33.3% width on desktop) -->
      <div class="daily-focus-card medium">
        <div class="card-body">
          <div class="card-head">
            <span class="card-title">
              <span class="emoji">🎯</span> Focus Goals
            </span>
            <router-link to="/goals" class="view-link indigo">
              View all →
            </router-link>
          </div>

          <div v-if="goalStore.goals.length === 0" class="empty-note">
            🚀 Set your first goal!
          </div>
          <div v-else class="goal-list">
            <div
              v-for="goal in goalStore.goals.slice(0, 5)"
              :key="goal.id"
              class="mini-goal-item"
            >
              <div class="goal-top">
                <router-link :to="'/goals/' + goal.id" class="goal-title" :title="goal.title">
                  {{ goal.title }}
                </router-link>
                <span class="goal-pct">{{ goal.progressPercentage }}%</span>
              </div>
              <el-progress :percentage="goal.progressPercentage" :show-text="false" :stroke-width="6" color="var(--color-info)" />
            </div>
          </div>
        </div>

        <div class="card-foot">
          <span>{{ goalStore.statistics?.completedGoals || 0 }}/{{ goalStore.statistics?.totalGoals || 0 }} completed</span>
          <span class="foot-highlight indigo">{{ goalStore.statistics?.averageProgressPercentage || 0 }}% avg</span>
        </div>
      </div>

      <!-- Card 4: Today's Journal & Mood (Medium - 33.3% width on desktop) -->
      <div class="daily-focus-card medium">
        <div class="card-body">
          <div class="card-head">
            <span class="card-title">
              <span class="emoji">📖</span> Journal & Mood
            </span>
            <router-link to="/journals" class="view-link purple">
              View all →
            </router-link>
          </div>

          <div v-if="!todayJournal" class="empty-note">
            🌿 You haven't logged your mood or journal today.
            <div style="margin-top: 8px;">
              <router-link to="/journals/daily">
                <el-button type="primary" size="small" round>Write Journal</el-button>
              </router-link>
            </div>
          </div>
          <div v-else class="journal-preview-box">
            <div class="today-mood-row">
              <span class="mood-em">{{ todayMoodEmoji }}</span>
              <span class="mood-lb">{{ todayMoodLabel }}</span>
              <span v-if="todayJournal?.energyScore" class="energy-pill">⚡ {{ todayJournal.energyScore }}/5</span>
            </div>
            <p v-if="todayJournal?.title" class="journal-title-p">
              {{ todayJournal.title }}
            </p>
            <p v-if="todayJournal?.content" class="journal-snippet-p">
              {{ todayJournal.content }}
            </p>
          </div>
        </div>

        <div class="card-foot">
          <span>{{ todayJournal?.content ? 'Journal written' : 'No entry yet' }}</span>
          <router-link to="/journals/daily" class="foot-highlight purple">
            {{ todayJournal ? 'Edit →' : 'Write now →' }}
          </router-link>
        </div>
      </div>

      <!-- Card 5: Learning & Skills (Medium - 33.3% width on desktop) -->
      <div class="daily-focus-card medium">
        <div class="card-body">
          <div class="card-head">
            <span class="card-title">
              <span class="emoji">📚</span> Learning & Skills
            </span>
            <router-link to="/learning" class="view-link blue">
              View all →
            </router-link>
          </div>

          <div class="learning-preview-box">
            <div v-if="learningDashboard && learningDashboard.learningTimeTodayMinutes > 0" class="today-mood-row">
              <span class="mood-em">⏱️</span>
              <span class="mood-lb">Today: <strong>{{ learningDashboard.learningTimeTodayMinutes }} min</strong></span>
            </div>
            <div v-else class="empty-note" style="padding: 8px 0;">
              💡 No study time logged today.
              <div style="margin-top: 8px;">
                <router-link to="/learning/sessions">
                  <el-button type="success" size="small" round>Log Session</el-button>
                </router-link>
              </div>
            </div>
            <div v-if="learningDashboard" class="learning-pills-row">
              <span class="learn-badge courses">🎓 {{ learningDashboard.activeCoursesCount }} courses</span>
              <span class="learn-badge books">📖 {{ learningDashboard.readingBooksCount }} books</span>
            </div>
          </div>
        </div>

        <div class="card-foot">
          <span>{{ learningDashboard?.activeSkillsCount || 0 }} active skills</span>
          <router-link to="/learning" class="foot-highlight blue">
            Start learning →
          </router-link>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Check } from '@element-plus/icons-vue'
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

const todayPendingTasks = computed(() => {
  return taskStore.tasks.filter(t => t.status !== 'COMPLETED' && t.status !== 'CANCELLED')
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

const todayJournal = ref<DailyJournal | null>(null)
const todayMoodEmoji = computed(() => {
  if (!todayJournal.value?.moodScore) return '❓'
  return MOOD_CONFIG[todayJournal.value.moodScore]?.emoji || '😐'
})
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

const learningDashboard = ref<LearningDashboard | null>(null)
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
          prioritiesSourceLabel.value = `From Week ${getIsoWeekNumber(rev.weekStartDate)} Review`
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

async function loadLearningDashboard() {
  try {
    learningDashboard.value = await learningApi.getDashboard()
  } catch (err) {
    console.error('Failed to load learning dashboard', err)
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
  min-width: 0;
  max-width: 100%;
  width: 100%;

  // Header
  .dashboard-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
    padding-bottom: 2px;

    .welcome-title {
      font-size: 1.375rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--app-text);
    }

    .welcome-desc {
      font-size: 0.8125rem;
      color: var(--app-text-muted);
      margin-top: 2px;
    }

    .header-right-tools {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;

      @media (max-width: 768px) {
        width: 100%;
        justify-content: space-between;
      }
    }

    .time-filter {
      :deep(.el-radio-group) {
        background: var(--app-card-bg);
        border: 1px solid var(--app-card-border);
        padding: 3px;
        border-radius: 8px;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);

        .el-radio-button__inner {
          border: none !important;
          border-radius: 6px !important;
          padding: 6px 12px !important;
          font-size: 0.8125rem !important;
          font-weight: 500 !important;
          background: transparent !important;
          color: var(--app-text-muted) !important;
          box-shadow: none !important;
          transition: all 0.15s ease !important;
        }

        .el-radio-button.is-active .el-radio-button__inner {
          background: var(--app-bg) !important;
          color: var(--app-text) !important;
          font-weight: 600 !important;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06) !important;
        }
      }
    }
  }

  .unclassified-alert {
    border-radius: 8px;
    border: 1px solid rgba(245, 158, 11, 0.25);

    .alert-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      flex-wrap: wrap;
      gap: 10px;
    }
  }

  // Bento Consolidated Finance Overview
  .finance-overview-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    width: 100%;

    @media (max-width: 900px) {
      grid-template-columns: 1fr;
    }

    .finance-card {
      background: var(--app-card-bg);
      border: 1px solid var(--app-card-border);
      border-radius: 12px;
      padding: 18px 20px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 14px;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;

      &:hover {
        border-color: rgba(16, 185, 129, 0.35);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.03);
      }

      .finance-card-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;

        .head-left {
          display: flex;
          align-items: center;
          gap: 10px;

          .icon-bubble {
            width: 32px;
            height: 32px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;

            &.purple {
              background: rgba(99, 102, 241, 0.08);
              color: var(--color-info);
            }

            &.emerald {
              background: rgba(16, 185, 129, 0.08);
              color: var(--color-success);
            }
          }

          .head-info {
            display: flex;
            flex-direction: column;

            .title-with-badge {
              display: flex;
              align-items: center;
              gap: 8px;
            }

            .finance-title {
              font-size: 0.9375rem;
              font-weight: 600;
              color: var(--app-text);
              margin: 0;
            }

            .time-range-badge {
              padding: 1px 7px;
              border-radius: 6px;
              font-size: 0.6875rem;
              font-weight: 600;
              background: rgba(16, 185, 129, 0.08);
              color: var(--color-success);
            }

            .finance-sub {
              font-size: 0.75rem;
              color: var(--app-text-muted);
              margin-top: 1px;
            }
          }
        }

        .quick-link {
          font-size: 0.78125rem;
          font-weight: 500;
          color: var(--app-text-muted);
          text-decoration: none;
          transition: color 0.15s ease;
          white-space: nowrap;

          &:hover {
            color: var(--el-color-primary);
          }
        }
      }

      .hero-spotlight {
        padding: 2px 0 6px 0;
        display: flex;
        flex-direction: column;
        gap: 2px;

        .hero-label {
          font-size: 0.72rem;
          font-weight: 600;
          color: var(--app-text-muted);
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }

        .hero-value-wrap {
          display: flex;
          align-items: baseline;
          gap: 6px;

          .hero-value {
            font-size: 1.875rem;
            font-weight: 700;
            letter-spacing: -0.02em;
            color: var(--app-text);

            &.purple { color: var(--color-info); }
            &.green { color: var(--color-success); }
            &.red { color: var(--color-danger); }
          }
        }

        .hero-formula {
          font-size: 0.72rem;
          color: var(--app-text-muted);
        }
      }

      .sub-metrics-row {
        display: grid;
        gap: 12px;
        padding-top: 14px;
        border-top: 1px solid var(--app-card-border);

        &.assets-breakdown {
          grid-template-columns: repeat(3, 1fr);

          @media (max-width: 540px) {
            grid-template-columns: 1fr;
          }
        }

        &.cashflow-breakdown {
          grid-template-columns: repeat(2, 1fr);

          @media (max-width: 540px) {
            grid-template-columns: 1fr;
          }
        }

        .metric-pill {
          display: flex;
          flex-direction: column;
          gap: 2px;

          .pill-head {
            display: flex;
            align-items: center;
            gap: 6px;

            .dot-indicator {
              width: 6px;
              height: 6px;
              border-radius: 50%;

              &.green { background: var(--color-success); }
              &.blue { background: var(--color-primary); }
              &.red { background: var(--color-danger); }
            }

            .arrow-icon {
              &.green { color: var(--color-success); }
              &.red { color: var(--color-danger); }
            }

            .pill-label {
              font-size: 0.72rem;
              font-weight: 500;
              color: var(--app-text-muted);
            }
          }

          .pill-value {
            font-size: 1.0625rem;
            font-weight: 700;
            margin-top: 2px;

            &.green { color: var(--color-success); }
            &.blue { color: var(--color-primary); }
            &.red { color: var(--color-danger); }
          }

          .pill-caption {
            font-size: 0.6875rem;
            color: var(--app-text-muted);
          }
        }
      }

      .spending-ratio-box {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding-top: 8px;
        border-top: 1px solid var(--app-card-border);

        .ratio-header {
          display: flex;
          justify-content: space-between;
          font-size: 0.72rem;
          color: var(--app-text-muted);

          strong {
            font-weight: 600;
          }
        }
      }
    }
  }

  // LifeOS Daily Focus (Clean, Notion-style)
  .lifeos-daily-grid {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 16px;

    @media (max-width: 1100px) {
      grid-template-columns: repeat(2, 1fr);
    }

    @media (max-width: 680px) {
      grid-template-columns: 1fr;
    }

    .daily-focus-card {
      background: var(--app-card-bg);
      border: 1px solid var(--app-card-border);
      border-radius: 12px;
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 12px;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;

      &.large {
        grid-column: span 3;
        min-height: 220px;

        @media (max-width: 1100px) {
          grid-column: span 1;
        }
      }

      &.medium {
        grid-column: span 2;
        min-height: 280px;

        @media (max-width: 1100px) {
          grid-column: span 1;
        }
      }

      &:hover {
        border-color: rgba(16, 185, 129, 0.35);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.03);
      }

      .card-body {
        display: flex;
        flex-direction: column;
        gap: 10px;

        .card-head {
          display: flex;
          align-items: center;
          justify-content: space-between;

          .card-title {
            font-size: 0.9375rem;
            font-weight: 600;
            color: var(--app-text);
            display: flex;
            align-items: center;
            gap: 6px;

            .emoji {
              font-size: 1rem;
            }
          }

          .view-link {
            font-size: 0.78125rem;
            font-weight: 500;
            color: var(--app-text-muted);
            text-decoration: none;
            transition: color 0.15s ease;

            &:hover {
              color: var(--el-color-primary);
            }
          }
        }

        .journal-preview-box {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding: 2px 0;

          .today-mood-row {
            display: flex;
            align-items: center;
            gap: 8px;
            .mood-em { font-size: 20px; line-height: 1; }
            .mood-lb { font-size: 13px; font-weight: 600; color: var(--app-text); }
            .energy-pill {
              font-size: 11px;
              background: rgba(245, 158, 11, 0.1);
              color: #d97706;
              padding: 1px 7px;
              border-radius: 4px;
              font-weight: 600;
            }
          }
          .journal-title-p {
            font-size: 13px;
            font-weight: 600;
            color: var(--app-text);
            margin: 0;
            line-height: 1.4;
          }
          .journal-snippet-p {
            font-size: 12px;
            color: var(--app-text-muted);
            margin: 0;
            line-height: 1.5;
            display: -webkit-box;
            -webkit-line-clamp: 6;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }
        }

        .learning-preview-box {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding: 2px 0;

          .today-mood-row {
            display: flex;
            align-items: center;
            gap: 8px;
            .mood-em { font-size: 20px; line-height: 1; }
            .mood-lb { font-size: 13px; color: var(--app-text); }
          }

          .learning-pills-row {
            display: flex;
            align-items: center;
            gap: 6px;
            flex-wrap: wrap;

            .learn-badge {
              font-size: 0.72rem;
              font-weight: 600;
              padding: 2px 8px;
              border-radius: 4px;

              &.courses {
                background: rgba(99, 102, 241, 0.08);
                color: var(--color-info);
              }

              &.books {
                background: rgba(16, 185, 129, 0.08);
                color: var(--color-success);
              }
            }
          }
        }

        .empty-note {
          font-size: 0.8125rem;
          color: var(--app-text-muted);
          padding: 14px 0;
          text-align: center;
        }

        .item-list {
          display: flex;
          flex-direction: column;
          gap: 6px;

          .focus-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            padding: 6px 10px;
            border-radius: 6px;
            background: rgba(0, 0, 0, 0.02);
            transition: background-color 0.15s ease;

            &:hover {
              background: rgba(0, 0, 0, 0.04);
            }

            .item-left {
              display: flex;
              align-items: center;
              gap: 8px;
              min-width: 0;
              flex: 1;

              .mini-check {
                width: 18px;
                height: 18px;
                border-radius: 4px;
                border: 1.5px solid var(--app-card-border);
                background: transparent;
                cursor: pointer;
                flex-shrink: 0;
                transition: all 0.15s ease;

                &:hover {
                  border-color: var(--color-success);
                  background: rgba(16, 185, 129, 0.1);
                }

                &:active {
                  transform: scale(0.92);
                }
              }

              .item-name {
                font-size: 0.8125rem;
                font-weight: 500;
                color: var(--app-text);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;

                &.overdue {
                  color: var(--color-danger);
                  font-weight: 600;
                }

                &.completed {
                  text-decoration: line-through;
                  color: var(--app-text-muted);
                }
              }

              .habit-streak-badge {
                font-size: 0.6875rem;
                font-weight: 700;
                color: #d97706;
                background: rgba(245, 158, 11, 0.1);
                padding: 1px 6px;
                border-radius: 4px;
                flex-shrink: 0;
              }
            }

            .item-right {
              display: flex;
              align-items: center;
              gap: 6px;
              flex-shrink: 0;

              .priority-dot {
                width: 6px;
                height: 6px;
                border-radius: 50%;
                &.high { background: var(--color-danger); }
              }

              .overdue-tag {
                font-size: 0.6875rem;
                font-weight: 600;
                color: var(--color-danger);
                background: rgba(239, 68, 68, 0.08);
                padding: 1px 5px;
                border-radius: 4px;
              }
            }

            .mini-checkin-btn {
              padding: 3px 8px;
              border-radius: 6px;
              font-size: 0.75rem;
              font-weight: 600;
              cursor: pointer;
              border: 1px solid var(--app-card-border);
              flex-shrink: 0;
              display: flex;
              align-items: center;
              gap: 3px;
              transition: all 0.15s ease;
              background: var(--app-bg);
              color: var(--app-text-muted);

              &:hover {
                border-color: #d97706;
                color: #d97706;
              }

              &.done {
                background: rgba(16, 185, 129, 0.08);
                border-color: rgba(16, 185, 129, 0.25);
                color: var(--color-primary-hover);

                &:hover {
                  background: rgba(16, 185, 129, 0.15);
                  color: #047857;
                }
              }
            }
          }
        }

        .goal-list {
          display: flex;
          flex-direction: column;
          gap: 10px;

          .mini-goal-item {
            display: flex;
            flex-direction: column;
            gap: 5px;

            .goal-top {
              display: flex;
              align-items: center;
              justify-content: space-between;
              font-size: 0.8125rem;

              .goal-title {
                font-weight: 500;
                color: var(--app-text);
                text-decoration: none;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                max-width: 80%;

                &:hover {
                  color: var(--el-color-primary);
                }
              }

              .goal-pct {
                font-weight: 600;
                color: var(--el-color-primary);
              }
            }
          }
        }
      }

      .card-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-top: 10px;
        border-top: 1px solid var(--app-card-border);
        font-size: 0.78125rem;
        color: var(--app-text-muted);

        .foot-highlight {
          font-weight: 600;
          color: var(--app-text);
          text-decoration: none;

          &:hover {
            color: var(--el-color-primary);
          }
        }
      }
    }
  }

  // Row 4: Charts Grid
  .charts-grid {
    display: grid;
    grid-template-columns: 1.5fr 1fr;
    gap: 16px;

    @media (max-width: 1024px) {
      grid-template-columns: 1fr;
    }

    .chart-card {
      border-radius: 12px;
      border: 1px solid var(--app-card-border);
      box-shadow: none;
    }
  }

  // Row 5: Tables & Debts Grid
  .tables-grid {
    display: grid;
    grid-template-columns: 1.5fr 1fr;
    gap: 16px;

    @media (max-width: 1024px) {
      grid-template-columns: 1fr;
    }

    .recent-transactions-card,
    .upcoming-debts-card {
      border-radius: 12px;
      border: 1px solid var(--app-card-border);
      box-shadow: none;
    }
  }

  .card-header-row {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
      font-size: 0.9375rem;

      .title-icon {
        color: var(--el-color-primary);
      }
    }
  }

  .desc-col {
    display: flex;
    align-items: center;
    gap: 6px;
    max-width: 100%;
    overflow: hidden;

    .font-medium {
      font-weight: 500;
      color: var(--app-text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      flex: 1;
      min-width: 0;
    }
  }

  .mobile-tx-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  // Debts list
  .debts-list {
    display: flex;
    flex-direction: column;
    gap: 8px;

    .debt-item-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 12px;
      border-radius: 8px;
      background: rgba(0, 0, 0, 0.015);
      border: 1px solid var(--app-card-border);
      transition: border-color 0.15s ease;

      &:hover {
        border-color: rgba(16, 185, 129, 0.35);
      }

      .debt-left {
        display: flex;
        flex-direction: column;
        gap: 2px;

        .debt-person-row {
          display: flex;
          align-items: center;
          gap: 6px;

          .person-name {
            font-size: 0.84rem;
            font-weight: 600;
          }
        }

        .debt-desc {
          font-size: 0.72rem;
          color: var(--app-text-muted);
        }

        .debt-due {
          font-size: 0.6875rem;
          color: var(--color-warning);
        }
      }

      .debt-right {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 4px;
      }
    }
  }
}

:global(html.dark) {
  .dashboard-view {
    .lifeos-daily-grid .focus-item,
    .debts-list .debt-item-card {
      background: rgba(255, 255, 255, 0.02);

      &:hover {
        background: rgba(255, 255, 255, 0.04);
      }
    }

    .time-filter .el-radio-group .el-radio-button.is-active .el-radio-button__inner {
      background: rgba(255, 255, 255, 0.08) !important;
      color: #FFFFFF !important;
    }
  }
}

.weekly-priorities-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 14px;
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wp-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.wp-title-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.wp-icon {
  font-size: 1rem;
  line-height: 1;
}

.wp-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--color-text-primary);
}

.wp-source-badge {
  font-size: 0.72rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 9999px;
  background: var(--color-primary-soft);
  color: var(--color-primary);
}

.wp-edit-link {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--color-primary);
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
}

.wp-empty {
  font-size: 0.84rem;
  color: var(--color-text-secondary);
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
  background: var(--color-background);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  min-width: 0;
}

.wp-badge {
  width: 24px;
  height: 24px;
  border-radius: 7px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.78rem;
  font-weight: 700;
  flex-shrink: 0;

  &.p1 { background: #FBEAEA; color: #C25E5A; }
  &.p2 { background: #FAF0E1; color: #B88035; }
  &.p3 { background: #E9F1FA; color: #4A7AB5; }
}

.wp-text {
  font-size: 0.86rem;
  font-weight: 500;
  color: var(--color-text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
