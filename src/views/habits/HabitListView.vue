<template>
  <div class="habit-page">
    <!-- 1. Header -->
    <header class="habit-header">
      <h1 class="page-title">Habits</h1>
      <el-button type="primary" @click="openCreateModal">
        <el-icon class="mr-1"><Plus /></el-icon> New Habit
      </el-button>
    </header>

    <!-- 2. Dashboard Summary (4 compact metrics) -->
    <section class="summary-grid">
      <div class="metric-card">
        <div class="metric-top">
          <span class="metric-label">Total Habits</span>
          <span class="metric-icon bg-slate-100 text-slate-600">📋</span>
        </div>
        <div class="metric-value">{{ habitStore.statistics?.totalHabits ?? habitStore.habits.length }}</div>
      </div>

      <div class="metric-card">
        <div class="metric-top">
          <span class="metric-label">Completed Today</span>
          <span class="metric-icon bg-emerald-50 text-emerald-600">✓</span>
        </div>
        <div class="metric-value text-emerald-600">
          {{ habitStore.statistics?.completedTodayCount ?? 0 }}
          <span class="metric-sub">/ {{ habitStore.statistics?.todayScheduledCount ?? 0 }}</span>
        </div>
      </div>

      <div class="metric-card">
        <div class="metric-top">
          <span class="metric-label">Best Streak</span>
          <span class="metric-icon bg-amber-50 text-amber-600">🔥</span>
        </div>
        <div class="metric-value text-amber-600">
          {{ bestCurrentStreak }} <span class="metric-sub">days</span>
        </div>
      </div>

      <div class="metric-card">
        <div class="metric-top">
          <span class="metric-label">Completion Rate</span>
          <span class="metric-icon bg-blue-50 text-blue-600">📈</span>
        </div>
        <div class="metric-value text-blue-600">
          {{ Math.round(habitStore.statistics?.overallCompletionRate ?? 0) }}%
        </div>
      </div>
    </section>

    <!-- 3. Weekly Habit Calendar -->
    <section class="week-calendar-card">
      <div class="week-nav">
        <span class="week-title">{{ weekRangeLabel }}</span>
        <div class="flex items-center gap-2">
          <el-button size="small" plain @click="shiftWeek(-1)">‹</el-button>
          <el-button size="small" plain @click="goToday">Today</el-button>
          <el-button size="small" plain @click="shiftWeek(1)">›</el-button>
        </div>
      </div>

      <div class="week-days">
        <button
          v-for="day in weekDays"
          :key="day.dateStr"
          type="button"
          class="day-pill"
          :class="{
            selected: habitStore.selectedDate === day.dateStr,
            today: day.isToday
          }"
          @click="selectDate(day.dateStr)"
        >
          <span class="day-name">{{ day.label }}</span>
          <span class="day-num">{{ day.dayNum }}</span>
          <span class="day-status" :class="{ done: day.completedCount > 0 }">
            {{ day.completedCount }}/{{ totalActiveHabits }}
          </span>
        </button>
      </div>
    </section>

    <!-- 4. Habit List -->
    <section class="habit-list-card">
      <div class="list-toolbar">
        <div class="filter-tabs">
          <button
            v-for="tab in filterTabs"
            :key="tab.id"
            type="button"
            class="filter-tab"
            :class="{ active: activeFilter === tab.id }"
            @click="activeFilter = tab.id"
          >
            {{ tab.label }}
          </button>
        </div>
        <span class="viewing-date">
          Viewing date: {{ formatDisplayDate(habitStore.selectedDate) }}
        </span>
      </div>

      <div v-loading="habitStore.loading || habitStore.dateLoading" class="habit-rows stagger">
        <div v-if="filteredHabits.length === 0" class="empty-state">
          No habits found in this view.
        </div>

        <div
          v-for="habit in filteredHabits"
          :key="habit.id"
          class="habit-row"
          @click="openDetail(habit)"
        >
          <!-- Check-in button -->
          <button
            type="button"
            class="checkin-btn"
            :class="{ checked: isHabitDoneOnSelectedDate(habit) }"
            :title="isHabitDoneOnSelectedDate(habit) ? 'Completed' : 'Mark as complete'"
            @click.stop="handleCheckin(habit)"
          >
            <el-icon v-if="isHabitDoneOnSelectedDate(habit)"><Check /></el-icon>
          </button>

          <!-- Icon + Name + Frequency -->
          <div class="habit-info">
            <span class="habit-cat-icon" :class="habit.frequency === 'DAILY' ? 'cat-daily' : 'cat-weekly'">
              {{ getHabitIcon(habit) }}
            </span>
            <div class="min-w-0">
              <div class="habit-name" :class="{ 'text-slate-400 line-through': isHabitDoneOnSelectedDate(habit) }">
                {{ habit.name }}
              </div>
              <div class="habit-freq">
                {{ habit.frequency === 'DAILY' ? 'Daily' : 'Weekly' }}
                <span v-if="habit.currentStreak > 0" class="ml-2 text-amber-600">🔥 {{ habit.currentStreak }} days</span>
              </div>
            </div>
          </div>

          <!-- Progress -->
          <div class="habit-progress-wrap">
            <div class="progress-numbers">
              <span class="text-xs font-semibold text-slate-700">
                {{ getSelectedDateCount(habit) }}/{{ habit.targetCount }}
              </span>
              <span class="viewing-date">{{ Math.round(habit.completionRate || 0) }}%</span>
            </div>
            <div class="progress-track">
              <div
                class="progress-fill"
                :style="{ width: Math.min(100, Math.round(habit.completionRate || 0)) + '%' }"
              />
            </div>
          </div>

          <!-- More Actions -->
          <div @click.stop>
            <el-dropdown trigger="click" @command="(cmd: string) => handleRowCommand(cmd, habit)">
              <button type="button" class="more-btn" aria-label="Actions">⋮</button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="detail">View Analytics</el-dropdown-item>
                  <el-dropdown-item command="edit">Edit</el-dropdown-item>
                  <el-dropdown-item command="delete" divided>
                    <span class="text-red-500">Delete</span>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </div>
    </section>

    <!-- 5. Habit Analytics Detail Modal -->
    <el-dialog
      v-model="detailOpen"
      :title="selectedHabit ? selectedHabit.name : 'Habit Analytics'"
      width="680px"
      style="max-width: 95vw"
    >
      <div v-if="selectedHabit" class="analytics-body">
        <div class="analytics-kpis">
          <div class="kpi-box">
            <span class="kpi-label">Current Streak</span>
            <span class="kpi-val text-amber-600">🔥 {{ selectedHabit.currentStreak }} days</span>
          </div>
          <div class="kpi-box">
            <span class="kpi-label">Best Streak</span>
            <span class="kpi-val text-indigo-600">🏆 {{ selectedHabit.longestStreak }} days</span>
          </div>
          <div class="kpi-box">
            <span class="kpi-label">Completion Rate</span>
            <span class="kpi-val text-emerald-600">{{ Math.round(selectedHabit.completionRate || 0) }}%</span>
          </div>
        </div>

        <!-- Weekly Completion Chart -->
        <div class="analytics-section">
          <div class="section-title">Last 7 Days</div>
          <div class="weekly-bars">
            <div v-for="bar in detailWeeklyBars" :key="bar.dateStr" class="bar-col">
              <div class="bar-track">
                <div class="bar-fill" :style="{ height: bar.pct + '%' }" />
              </div>
              <span class="bar-label">{{ bar.label }}</span>
            </div>
          </div>
        </div>

        <!-- Monthly Heatmap (28 days) -->
        <div class="analytics-section">
          <div class="section-title">28-Day Heatmap</div>
          <div class="heatmap-grid">
            <div
              v-for="cell in detailHeatmap"
              :key="cell.dateStr"
              class="heatmap-cell"
              :class="{ active: cell.count > 0 }"
              :title="`${cell.dateStr}: ${cell.count} times`"
            />
          </div>
        </div>

        <!-- Completion History -->
        <div class="analytics-section">
          <div class="section-title">Recent Completion History</div>
          <div v-if="!selectedHabit.recentCheckins?.length" class="text-xs text-slate-400">
            No check-in history yet.
          </div>
          <div v-else class="history-list">
            <div v-for="c in selectedHabit.recentCheckins.slice(0, 8)" :key="c.id" class="history-item">
              <span class="text-sm text-slate-700">{{ formatDisplayDate(c.completionDate) }}</span>
              <span class="text-xs font-semibold text-emerald-600">+{{ c.count }} times</span>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 6. Create / Edit Habit Modal -->
    <el-dialog
      v-model="modalOpen"
      :title="isEditMode ? 'Edit Habit' : 'Create Habit'"
      width="480px"
      style="max-width: 95vw"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-position="top">
        <el-form-item label="Habit Name" prop="name">
          <el-input v-model="formData.name" placeholder="e.g., Read 20 mins, Go for a run..." />
        </el-form-item>
        <el-form-item label="Description">
          <el-input v-model="formData.description" type="textarea" :rows="2" placeholder="Additional notes..." />
        </el-form-item>
        <el-form-item label="Icon">
          <div class="icon-picker-grid">
            <button
              v-for="ic in habitIconOptions"
              :key="ic"
              type="button"
              class="icon-opt"
              :class="{ active: selectedIcon === ic }"
              @click="selectedIcon = ic"
            >
              {{ ic }}
            </button>
          </div>
        </el-form-item>
        <div class="modal-grid-2">
          <el-form-item label="Frequency">
            <el-select v-model="formData.frequency" style="width: 100%">
              <el-option label="Daily" value="DAILY" />
              <el-option label="Weekly" value="WEEKLY" />
            </el-select>
          </el-form-item>
          <el-form-item label="Target / session">
            <el-input-number v-model="formData.targetCount" :min="1" :max="20" style="width: 100%" />
          </el-form-item>
        </div>
      </el-form>
      <template #footer>
        <el-button @click="modalOpen = false">Cancel</el-button>
        <el-button type="primary" :loading="saving" @click="saveHabit">Save</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { Plus, Check } from '@element-plus/icons-vue'
import { useHabitStore } from '@/stores/habit'
import type { Habit, HabitRequest } from '@/types/habit'
import dayjs from '@/utils/date'
import { ElMessageBox, type FormInstance, type FormRules } from 'element-plus'

const habitStore = useHabitStore()

// Summary
const bestCurrentStreak = computed(() => {
  if (!habitStore.habits.length) return 0
  return Math.max(...habitStore.habits.map(h => h.currentStreak || 0))
})

const totalActiveHabits = computed(() => habitStore.habits.filter(h => h.isActive !== false).length)

// Weekly Calendar
const weekOffset = ref(0)

const weekStart = computed(() => dayjs().startOf('week').add(1 + weekOffset.value * 7, 'day'))
const weekRangeLabel = computed(() => {
  const start = weekStart.value
  const end = start.add(6, 'day')
  return `${start.format('DD/MM')} – ${end.format('DD/MM/YYYY')}`
})

const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const weekDays = computed(() => {
  const todayStr = dayjs().format('YYYY-MM-DD')
  return Array.from({ length: 7 }, (_, i) => {
    const d = weekStart.value.add(i, 'day')
    const dateStr = d.format('YYYY-MM-DD')
    const completedIds = new Set(
      habitStore.weekCheckins
        .filter(c => c.completionDate === dateStr && c.count > 0)
        .map(c => c.habitId)
    )
    return {
      dateStr,
      label: dayLabels[i],
      dayNum: d.format('DD'),
      isToday: dateStr === todayStr,
      completedCount: completedIds.size
    }
  })
})

async function loadWeek() {
  const from = weekStart.value.format('YYYY-MM-DD')
  const to = weekStart.value.add(6, 'day').format('YYYY-MM-DD')
  await habitStore.fetchWeekCheckins(from, to)
}

function shiftWeek(delta: number) {
  weekOffset.value += delta
  loadWeek()
}

function goToday() {
  weekOffset.value = 0
  const todayStr = dayjs().format('YYYY-MM-DD')
  selectDate(todayStr)
  loadWeek()
}

function selectDate(dateStr: string) {
  habitStore.fetchHabitsByDate(dateStr)
}

function formatDisplayDate(dateStr: string) {
  return dayjs(dateStr).format('DD/MM/YYYY')
}

// Filters
const activeFilter = ref<'all' | 'maintaining'>('all')
const filterTabs = [
  { id: 'all', label: 'All' },
  { id: 'maintaining', label: 'On Track' }
] as const

function getSelectedDateCount(habit: Habit): number {
  const found = habitStore.dateHabits.find(d => d.id === habit.id)
  if (found) return found.todayCount || 0
  return habit.todayCount || 0
}

function isHabitDoneOnSelectedDate(habit: Habit): boolean {
  const found = habitStore.dateHabits.find(d => d.id === habit.id)
  if (found) return Boolean(found.completedToday || found.isCompletedToday || (found.todayCount >= found.targetCount))
  return Boolean(habit.completedToday || habit.isCompletedToday)
}

const filteredHabits = computed(() => {
  if (activeFilter.value === 'maintaining') {
    return habitStore.habits.filter(h => isHabitDoneOnSelectedDate(h) || h.currentStreak > 0)
  }
  return habitStore.habits
})

async function handleCheckin(habit: Habit) {
  if (isHabitDoneOnSelectedDate(habit)) {
    await habitStore.removeCheckin(habit.id, habitStore.selectedDate)
  } else {
    await habitStore.checkin(habit.id, habitStore.selectedDate)
  }
  await loadWeek()
}

// Detail Analytics Modal
const detailOpen = ref(false)
const selectedHabit = ref<Habit | null>(null)

function openDetail(habit: Habit) {
  selectedHabit.value = habit
  detailOpen.value = true
}

const detailWeeklyBars = computed(() => {
  if (!selectedHabit.value) return []
  const checkins = selectedHabit.value.recentCheckins || []
  const target = selectedHabit.value.targetCount || 1
  return Array.from({ length: 7 }, (_, i) => {
    const d = dayjs().subtract(6 - i, 'day')
    const dateStr = d.format('YYYY-MM-DD')
    const sum = checkins.filter(c => c.completionDate === dateStr).reduce((acc, c) => acc + c.count, 0)
    return {
      dateStr,
      label: d.format('DD/MM'),
      pct: Math.min(100, Math.round((sum / target) * 100))
    }
  })
})

const detailHeatmap = computed(() => {
  if (!selectedHabit.value) return []
  const checkins = selectedHabit.value.recentCheckins || []
  return Array.from({ length: 28 }, (_, i) => {
    const d = dayjs().subtract(27 - i, 'day')
    const dateStr = d.format('YYYY-MM-DD')
    const count = checkins.filter(c => c.completionDate === dateStr).reduce((acc, c) => acc + c.count, 0)
    return { dateStr, count }
  })
})

// Habit Icons (smart defaults + localStorage custom selection)
const ICON_STORAGE_KEY = 'fintrack_habit_icons'
const habitIconOptions = ['📚', '😴', '📝', '🧴', '💧', '🏃', '🛡️', '🗣️', '🧘', '💻', '🎯', '🥗', '🎵', '💰', '☀️', '📅']
const customIcons = reactive<Record<string, string>>(
  JSON.parse(localStorage.getItem(ICON_STORAGE_KEY) || '{}')
)
const selectedIcon = ref('☀️')

function getHabitIcon(habit: Habit): string {
  if (customIcons[habit.id]) return customIcons[habit.id]
  const n = (habit.name || '').toLowerCase()
  if (n.includes('đọc') || n.includes('sách') || n.includes('book') || n.includes('read')) return '📚'
  if (n.includes('ngủ') || n.includes('sleep')) return '😴'
  if (n.includes('review') || n.includes('nhật ký') || n.includes('viết')) return '📝'
  if (n.includes('skincare') || n.includes('da') || n.includes('mặt')) return '🧴'
  if (n.includes('nước') || n.includes('water')) return '💧'
  if (n.includes('vận động') || n.includes('tập') || n.includes('gym') || n.includes('chạy')) return '🏃'
  if (n.includes('nofap') || n.includes('kỷ luật') || n.includes('cai')) return '🛡️'
  if (n.includes('tiếng anh') || n.includes('english') || n.includes('học')) return '🗣️'
  if (n.includes('thiền') || n.includes('meditate')) return '🧘'
  if (n.includes('code') || n.includes('lập trình')) return '💻'
  return habit.frequency === 'WEEKLY' ? '📅' : '☀️'
}

function saveCustomIcon(habitId: string, icon: string) {
  customIcons[habitId] = icon
  localStorage.setItem(ICON_STORAGE_KEY, JSON.stringify(customIcons))
}

// Create / Edit / Delete
const modalOpen = ref(false)
const isEditMode = ref(false)
const editingId = ref<string | null>(null)
const saving = ref(false)
const formRef = ref<FormInstance>()

const formData = reactive<HabitRequest>({
  name: '',
  description: '',
  frequency: 'DAILY',
  targetCount: 1,
  activeDays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
  isActive: true
})

const formRules: FormRules = {
  name: [{ required: true, message: 'Please enter a habit name', trigger: 'blur' }]
}

function openCreateModal() {
  isEditMode.value = false
  editingId.value = null
  selectedIcon.value = '☀️'
  Object.assign(formData, {
    name: '',
    description: '',
    frequency: 'DAILY',
    targetCount: 1,
    activeDays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
    isActive: true
  })
  modalOpen.value = true
}

function openEditModal(habit: Habit) {
  isEditMode.value = true
  editingId.value = habit.id
  selectedIcon.value = getHabitIcon(habit)
  Object.assign(formData, {
    name: habit.name,
    description: habit.description || '',
    frequency: habit.frequency,
    targetCount: habit.targetCount || 1,
    activeDays: habit.activeDays || ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
    isActive: habit.isActive
  })
  modalOpen.value = true
}

async function handleRowCommand(cmd: string, habit: Habit) {
  if (cmd === 'detail') openDetail(habit)
  else if (cmd === 'edit') openEditModal(habit)
  else if (cmd === 'delete') {
    try {
      await ElMessageBox.confirm(`Delete habit "${habit.name}"?`, 'Confirm', {
        type: 'warning',
        confirmButtonText: 'Delete',
        cancelButtonText: 'Cancel'
      })
      await habitStore.deleteHabit(habit.id)
    } catch {
      // cancelled
    }
  }
}

async function saveHabit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    saving.value = true
    try {
      if (isEditMode.value && editingId.value) {
        await habitStore.updateHabit(editingId.value, formData)
        saveCustomIcon(editingId.value, selectedIcon.value)
      } else {
        const created = await habitStore.createHabit(formData)
        if (created?.id) saveCustomIcon(created.id, selectedIcon.value)
      }
      modalOpen.value = false
    } finally {
      saving.value = false
    }
  })
}

onMounted(async () => {
  await Promise.all([
    habitStore.fetchHabits(),
    habitStore.fetchTodayHabits(),
    habitStore.fetchHabitsByDate(habitStore.selectedDate),
    habitStore.fetchStatistics(),
    loadWeek()
  ])
})
</script>

<style scoped lang="scss">
.habit-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 1120px;
  margin: 0 auto;
}

.habit-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
.metric-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 14px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.metric-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  .metric-label { font-size: 0.8rem; color: var(--color-text-secondary); font-weight: 500; }
  .metric-icon {
    width: 26px; height: 26px; border-radius: 8px;
    display: inline-flex; align-items: center; justify-content: center; font-size: 0.85rem;
  }
}
.metric-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-text-primary);
  .metric-sub { font-size: 0.85rem; font-weight: 500; color: var(--color-text-secondary); }
}

.week-calendar-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 14px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.week-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  .week-title { font-size: 0.88rem; font-weight: 600; color: var(--color-text-primary); }
}
.week-days {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 8px;
}
.day-pill {
  border: 1px solid var(--color-border);
  background: var(--color-surface-secondary);
  border-radius: 12px;
  padding: 10px 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  transition: all 0var(--dur-fast) ease;
  &:hover { border-color: var(--el-border-color); }
  &.today { border-color: var(--color-primary); }
  &.selected {
    background: var(--color-primary-soft);
    border-color: var(--color-primary);
    .day-num { color: var(--color-primary); }
  }
  .day-name { font-size: 0.72rem; color: var(--color-text-secondary); font-weight: 600; }
  .day-num { font-size: 1rem; font-weight: 700; color: var(--color-text-primary); }
  .day-status {
    font-size: 0.7rem; color: var(--color-text-secondary);
    &.done { color: var(--color-success); font-weight: 600; }
  }
}

.habit-list-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 14px;
  overflow: hidden;
}
.list-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid var(--color-border);
  flex-wrap: wrap;
  gap: 8px;
}
.filter-tabs {
  display: flex;
  gap: 4px;
  .filter-tab {
    border: none; background: transparent; padding: 5px 12px; border-radius: 8px;
    font-size: 0.84rem; font-weight: 600; color: var(--color-text-secondary); cursor: pointer;
    &:hover { background: var(--color-surface-secondary); }
    &.active { background: var(--color-primary-soft); color: var(--color-primary); }
  }
}
.viewing-date { font-size: 0.8rem; color: var(--color-text-secondary); }
.empty-state { padding: 40px 16px; text-align: center; color: var(--color-text-secondary); font-size: 0.9rem; }
.habit-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0var(--dur-fast) ease;
  & + .habit-row { border-top: 1px solid var(--color-border); }
  &:hover { background: var(--color-surface-secondary); }
}
.checkin-btn {
  width: 24px;
  height: 24px;
  border-radius: 8px;
  border: 2px solid var(--el-border-color);
  background: var(--color-surface);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
  transition: all 0var(--dur-fast) ease;
  &:hover { border-color: var(--color-success); }
  &.checked { background: var(--color-success); border-color: var(--color-success); }
}
.habit-info {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
}
.habit-cat-icon {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.95rem;
  flex-shrink: 0;
  &.cat-daily { background: color-mix(in srgb, var(--color-warning) 18%, transparent); }
  &.cat-weekly { background: var(--color-primary-soft); }
}
.habit-name {
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--color-text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.habit-freq { font-size: 0.75rem; color: var(--color-text-secondary); }
.habit-progress-wrap {
  width: 150px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.progress-numbers { display: flex; justify-content: space-between; }
.progress-track {
  height: 6px;
  background: var(--color-surface-secondary);
  border-radius: 9999px;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  background: var(--color-primary);
  border-radius: 9999px;
  transition: width 0var(--dur-base) ease;
}
.more-btn {
  width: 28px; height: 28px; border: none; background: transparent; border-radius: 6px;
  font-size: 1.1rem; color: var(--color-text-secondary); cursor: pointer;
  &:hover { background: var(--color-border); color: var(--color-text-primary); }
}

/* Analytics Modal */
.analytics-body { display: flex; flex-direction: column; gap: 20px; }
.analytics-kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.kpi-box {
  background: var(--color-surface-secondary); border-radius: 12px; padding: 12px;
  display: flex; flex-direction: column; gap: 4px;
  .kpi-label { font-size: 0.75rem; color: var(--color-text-secondary); }
  .kpi-val { font-size: 1.15rem; font-weight: 700; }
}
.section-title { font-size: 0.82rem; font-weight: 700; color: var(--color-text-primary); margin-bottom: 8px; }
.weekly-bars {
  display: grid; grid-template-columns: repeat(7, 1fr); gap: 8px; height: 110px; align-items: end;
  padding: 12px; background: var(--color-surface-secondary); border-radius: 12px;
}
.bar-col { display: flex; flex-direction: column; align-items: center; gap: 4px; height: 100%; justify-content: flex-end; }
.bar-track { width: 18px; height: 72px; background: var(--color-border); border-radius: 6px; overflow: hidden; display: flex; align-items: flex-end; }
.bar-fill { width: 100%; background: var(--color-primary); border-radius: 6px; transition: height 0var(--dur-base) ease; }
.bar-label { font-size: 0.68rem; color: var(--color-text-secondary); }
.heatmap-grid { display: grid; grid-template-columns: repeat(14, 1fr); gap: 6px; }
.heatmap-cell {
  aspect-ratio: 1; border-radius: 4px; background: var(--color-surface-secondary);
  &.active { background: var(--color-success); }
}
.history-list { display: flex; flex-direction: column; gap: 6px; }
.history-item {
  display: flex; justify-content: space-between; padding: 6px 10px;
  background: var(--color-surface-secondary); border-radius: 8px;
}
.modal-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.icon-picker-grid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 6px;
  width: 100%;
}
.icon-opt {
  height: 36px;
  border-radius: 8px;
  border: 1px solid var(--color-border);
  background: var(--color-surface-secondary);
  font-size: 1.1rem;
  cursor: pointer;
  transition: all 0var(--dur-fast) ease;
  &:hover { border-color: var(--color-primary); background: var(--color-primary-soft); }
  &.active { border-color: var(--color-primary); background: #DBEAFE; box-shadow: 0 0 0 2px rgba(52, 120, 246, 0.2); }
}

@media (max-width: 768px) {
  .summary-grid { grid-template-columns: repeat(2, 1fr); }
  .habit-progress-wrap { width: 90px; }
  .analytics-kpis { grid-template-columns: 1fr; }
}
</style>
