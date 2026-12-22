<template>
  <div class="task-page">
    <!-- 1. Minimal Header -->
    <header class="task-header">
      <h1 class="page-title">Tasks</h1>
      <div class="header-actions">
        <div class="view-switcher" role="tablist" aria-label="Display mode">
          <button
            type="button"
            class="switch-btn"
            :class="{ active: displayMode === 'list' }"
            @click="setDisplayMode('list')"
          >
            List
          </button>
          <button
            type="button"
            class="switch-btn"
            :class="{ active: displayMode === 'kanban' }"
            @click="setDisplayMode('kanban')"
          >
            ▦ Kanban
          </button>
        </div>
        <el-button type="primary" @click="openCreateModal()">
          <el-icon class="mr-1"><Plus /></el-icon> New Task
        </el-button>
      </div>
    </header>

    <!-- 2. Compact Inline Statistics -->
    <div v-if="taskStore.statistics" class="inline-stats">
      <button type="button" class="stat-pill" @click="filterByStat('all')">
        <span class="stat-label">Total</span>
        <span class="stat-value">{{ taskStore.statistics.totalTasks }}</span>
      </button>
      <span class="stat-sep" />
      <button type="button" class="stat-pill" @click="filterByStat('in_progress')">
        <span class="stat-dot dot-blue" />
        <span class="stat-label">In Progress</span>
        <span class="stat-value">{{ taskStore.statistics.inProgressTasks }}</span>
      </button>
      <span class="stat-sep" />
      <button type="button" class="stat-pill" @click="filterByStat('overdue')">
        <span class="stat-dot dot-red" />
        <span class="stat-label">Overdue</span>
        <span class="stat-value text-red-500">{{ taskStore.statistics.overdueTasks }}</span>
      </button>
      <span class="stat-sep" />
      <button type="button" class="stat-pill" @click="filterByStat('completed')">
        <span class="stat-dot dot-green" />
        <span class="stat-label">Completed</span>
        <span class="stat-value text-emerald-600">{{ taskStore.statistics.completedTasks }}</span>
      </button>
    </div>

    <!-- 3. Minimal Quick Add -->
    <div class="quick-add-bar">
      <el-input
        v-model="quickNoteTitle"
        placeholder="Quick add task..."
        clearable
        class="quick-input"
        @keyup.enter="handleCreateQuickNote"
      />
      <div class="quick-due-group">
        <button
          v-for="chip in quickDueChips"
          :key="chip.value"
          type="button"
          class="due-chip"
          :class="{ active: quickDueChoice === chip.value }"
          @click="quickDueChoice = chip.value"
        >
          {{ chip.label }}
        </button>
      </div>
      <el-button type="primary" plain :loading="quickNoteLoading" :disabled="!quickNoteTitle.trim()" @click="handleCreateQuickNote">
        + Add
      </el-button>
    </div>

    <!-- 4. Filter & Search -->
    <div class="filter-section">
      <div class="view-tabs">
        <button
          v-for="tab in viewTabs"
          :key="tab.id"
          type="button"
          class="view-tab"
          :class="{ active: taskStore.activeView === tab.id }"
          @click="changeView(tab.id)"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="filter-row">
        <el-input
          v-model="taskStore.filters.keyword"
          placeholder="Search..."
          clearable
          size="small"
          style="width: 200px"
          @input="debouncedSearch"
        >
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>

        <el-select v-model="taskStore.filters.taskType" placeholder="Type" clearable size="small" style="width: 130px" @change="taskStore.fetchTasks(1)">
          <el-option label="Task" value="TASK" />
          <el-option label="Quick Note" value="QUICK_NOTE" />
        </el-select>

        <el-select v-model="taskStore.filters.priority" placeholder="Priority" clearable size="small" style="width: 120px" @change="taskStore.fetchTasks(1)">
          <el-option label="High" value="HIGH" />
          <el-option label="Medium" value="MEDIUM" />
          <el-option label="Low" value="LOW" />
        </el-select>

        <el-select v-model="taskStore.filters.status" placeholder="Status" clearable size="small" style="width: 135px" @change="taskStore.fetchTasks(1)">
          <el-option label="To Do" value="TODO" />
          <el-option label="In Progress" value="IN_PROGRESS" />
          <el-option label="Completed" value="COMPLETED" />
          <el-option label="Cancelled" value="CANCELLED" />
        </el-select>

        <el-button
          v-if="hasActiveFilters"
          size="small"
          text
          type="info"
          @click="resetFilters"
        >
          Reset
        </el-button>
      </div>
    </div>

    <!-- 5. List View (Default) -->
    <div v-if="displayMode === 'list'" v-loading="taskStore.loading" class="list-container stagger">
      <div v-if="!taskStore.loading && taskStore.tasks.length === 0" class="empty-state">
        No tasks found.
      </div>

      <div v-for="task in taskStore.tasks" :key="task.id" class="task-row-wrap">
        <div class="task-row" :class="{ 'is-completed': task.status === 'COMPLETED' }">
          <el-checkbox
            :model-value="task.status === 'COMPLETED'"
            @change="toggleTaskStatus(task)"
          />

          <div class="task-main" @click="openEditModal(task)">
            <span class="priority-dot" :class="`prio-${task.priority.toLowerCase()}`" :title="getPriorityLabel(task.priority)" />
            <span class="task-title">{{ task.title }}</span>
            <span v-if="task.subtaskCount > 0" class="subtask-count" @click.stop="toggleExpandSubtasks(task.id)">
              {{ task.completedSubtaskCount }}/{{ task.subtaskCount }}
            </span>
          </div>

          <div class="task-meta">
            <span v-if="task.dueDate" class="due-text" :class="{ 'is-overdue': task.isOverdue && task.status !== 'COMPLETED' }">
              {{ formatDueShort(task.dueDate) }}
            </span>

            <div class="row-actions">
              <button type="button" class="icon-btn" title="Add subtask" @click="openAddSubtask(task)">
                <el-icon><Plus /></el-icon>
              </button>
              <button type="button" class="icon-btn" title="Edit" @click="openEditModal(task)">
                <el-icon><Edit /></el-icon>
              </button>
              <button type="button" class="icon-btn danger" title="Delete" @click="handleDelete(task.id)">
                <el-icon><Delete /></el-icon>
              </button>
            </div>
          </div>
        </div>

        <!-- Inline Subtasks -->
        <div v-if="expandedSubtasks.includes(task.id)" class="subtasks-panel">
          <div v-for="sub in task.subtasks" :key="sub.id" class="subtask-row">
            <el-checkbox :model-value="sub.status === 'COMPLETED'" @change="toggleTaskStatus(sub)" />
            <span class="subtask-title" :class="{ 'line-through text-slate-400': sub.status === 'COMPLETED' }">{{ sub.title }}</span>
            <button type="button" class="icon-btn danger ml-auto" @click="handleDeleteSubtask(sub.id)">
              <el-icon><Close /></el-icon>
            </button>
          </div>
          <div class="subtask-add">
            <el-input
              v-model="quickSubtaskTitles[task.id]"
              size="small"
              placeholder="Add subtask..."
              @keyup.enter="handleQuickAddSubtask(task)"
            />
            <el-button size="small" type="primary" plain @click="handleQuickAddSubtask(task)">Add</el-button>
          </div>
        </div>
      </div>

      <div v-if="taskStore.totalPages > 1" class="pagination-bar">
        <el-pagination
          v-model:current-page="taskStore.currentPage"
          :page-size="taskStore.pageSize"
          :total="taskStore.totalElements"
          layout="prev, pager, next"
          small
          @current-change="(p: number) => taskStore.fetchTasks(p)"
        />
      </div>
    </div>

    <!-- 6. Kanban View -->
    <div v-else v-loading="taskStore.loading" class="kanban-board">
      <div
        v-for="col in kanbanColumns"
        :key="col.status"
        class="kanban-col"
        :class="[`col-${col.status.toLowerCase()}`, { 'is-drag-over': dragOverStatus === col.status }]"
        @dragover.prevent="dragOverStatus = col.status"
        @dragleave="dragOverStatus = null"
        @drop="onDropTask($event, col.status)"
      >
        <div class="kanban-col-header">
          <div class="col-title-group">
            <span class="col-dot" :class="col.dotClass" />
            <span class="col-title">{{ col.label }}</span>
            <span class="col-count">{{ tasksByStatus(col.status).length }}</span>
          </div>
          <button type="button" class="icon-btn" title="Add task" @click="openCreateModal(col.status)">
            <el-icon><Plus /></el-icon>
          </button>
        </div>

        <div class="kanban-cards">
          <div
            v-for="task in tasksByStatus(col.status)"
            :key="task.id"
            class="kanban-card"
            :class="[`card-prio-${task.priority.toLowerCase()}`, { 'is-overdue-card': task.isOverdue && task.status !== 'COMPLETED' }]"
            draggable="true"
            @dragstart="onDragStart($event, task)"
            @click="openEditModal(task)"
          >
            <div class="kanban-card-title">{{ task.title }}</div>
            <div class="kanban-card-meta">
              <span class="prio-pill" :class="`prio-${task.priority.toLowerCase()}`">{{ task.priority }}</span>
              <span v-if="task.dueDate" class="due-text" :class="{ 'is-overdue': task.isOverdue && task.status !== 'COMPLETED' }">
                {{ formatDueShort(task.dueDate) }}
              </span>
            </div>
          </div>

          <div v-if="tasksByStatus(col.status).length === 0" class="kanban-empty">
            Drag here or click + to add
          </div>
        </div>
      </div>
    </div>

    <!-- Create / Edit Modal -->
    <el-dialog
      v-model="isModalOpen"
      :title="isEditMode ? 'Edit Task' : 'Create Task'"
      width="560px"
      style="max-width: 95vw"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-position="top">
        <el-form-item label="Title" prop="title">
          <el-input v-model="formData.title" placeholder="Enter task title..." />
        </el-form-item>

        <el-form-item label="Description / Notes">
          <el-input v-model="formData.description" type="textarea" :rows="3" placeholder="Task details..." />
        </el-form-item>

        <div class="modal-grid-2">
          <el-form-item label="Priority">
            <el-select v-model="formData.priority" style="width: 100%">
              <el-option label="Low" value="LOW" />
              <el-option label="Medium" value="MEDIUM" />
              <el-option label="High" value="HIGH" />
            </el-select>
          </el-form-item>

          <el-form-item label="Status">
            <el-select v-model="formData.status" style="width: 100%">
              <el-option label="To Do" value="TODO" />
              <el-option label="In Progress" value="IN_PROGRESS" />
              <el-option label="Completed" value="COMPLETED" />
              <el-option label="Cancelled" value="CANCELLED" />
            </el-select>
          </el-form-item>
        </div>

        <div class="modal-grid-2">
          <el-form-item label="Task Type">
            <el-select v-model="formData.taskType" style="width: 100%">
              <el-option label="Task" value="TASK" />
              <el-option label="Quick Note" value="QUICK_NOTE" />
            </el-select>
          </el-form-item>

          <el-form-item label="Due Date">
            <el-date-picker
              v-model="formData.dueDate"
              type="datetime"
              placeholder="Select date & time"
              style="width: 100%"
            />
          </el-form-item>
        </div>
      </el-form>

      <template #footer>
        <div class="task-dialog-footer">
          <el-button v-if="isEditMode && currentTaskId" type="danger" plain @click="handleDeleteFromModal">
            Delete
          </el-button>
          <div class="task-dialog-actions">
            <el-button @click="isModalOpen = false">Cancel</el-button>
            <el-button type="primary" :loading="isSaving" @click="handleSaveTask">Save</el-button>
          </div>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { Plus, Search, Edit, Delete, Close } from '@element-plus/icons-vue'
import { useTaskStore } from '@/stores/task'
import type { Task, TaskRequest, TaskPriority, TaskStatus } from '@/types/task'
import dayjs from '@/utils/date'
import { ElMessageBox, type FormInstance, type FormRules } from 'element-plus'

const taskStore = useTaskStore()

// View switching (List | Kanban) persisted in localStorage
const STORAGE_KEY = 'fintrack_task_display_mode'
const displayMode = ref<'list' | 'kanban'>(
  (localStorage.getItem(STORAGE_KEY) as 'list' | 'kanban') || 'list'
)

function setDisplayMode(mode: 'list' | 'kanban') {
  displayMode.value = mode
  localStorage.setItem(STORAGE_KEY, mode)
}

const viewTabs = [
  { id: 'today', label: 'Today' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'completed', label: 'Completed' },
  { id: 'all', label: 'All' }
] as const

const hasActiveFilters = computed(() => {
  const f = taskStore.filters
  return Boolean(f.keyword || f.priority || f.status || f.taskType)
})

function filterByStat(type: 'all' | 'in_progress' | 'overdue' | 'completed') {
  taskStore.filters.status = undefined
  if (type === 'all') {
    taskStore.activeView = 'all'
  } else if (type === 'in_progress') {
    taskStore.activeView = 'all'
    taskStore.filters.status = 'IN_PROGRESS'
  } else if (type === 'overdue') {
    taskStore.activeView = 'overdue'
  } else if (type === 'completed') {
    taskStore.activeView = 'completed'
  }
  taskStore.fetchTasks(1)
}

// Quick Add
const quickNoteTitle = ref('')
const quickDueChoice = ref<'today' | 'tomorrow' | 'none'>('today')
const quickNoteLoading = ref(false)

const quickDueChips = [
  { value: 'today', label: 'Today' },
  { value: 'tomorrow', label: 'Tomorrow' },
  { value: 'none', label: 'No Due Date' }
] as const

async function handleCreateQuickNote() {
  const title = quickNoteTitle.value.trim()
  if (!title) return
  quickNoteLoading.value = true
  try {
    let dueDate: string | null = null
    const now = dayjs()
    if (quickDueChoice.value === 'today') dueDate = now.endOf('day').toISOString()
    else if (quickDueChoice.value === 'tomorrow') dueDate = now.add(1, 'day').endOf('day').toISOString()

    await taskStore.createTask({
      title,
      taskType: 'QUICK_NOTE',
      priority: 'LOW',
      status: 'TODO',
      dueDate: dueDate || undefined
    })
    quickNoteTitle.value = ''
  } finally {
    quickNoteLoading.value = false
  }
}

// Subtasks
const expandedSubtasks = ref<string[]>([])
const quickSubtaskTitles = reactive<Record<string, string>>({})

function toggleExpandSubtasks(taskId: string) {
  const idx = expandedSubtasks.value.indexOf(taskId)
  if (idx === -1) expandedSubtasks.value.push(taskId)
  else expandedSubtasks.value.splice(idx, 1)
}

function openAddSubtask(task: Task) {
  if (!expandedSubtasks.value.includes(task.id)) {
    expandedSubtasks.value.push(task.id)
  }
}

async function handleQuickAddSubtask(parentTask: Task) {
  const title = (quickSubtaskTitles[parentTask.id] || '').trim()
  if (!title) return
  await taskStore.createTask({
    title,
    parentTaskId: parentTask.id,
    priority: 'MEDIUM',
    status: 'TODO'
  })
  quickSubtaskTitles[parentTask.id] = ''
}

async function handleDeleteSubtask(subtaskId: string) {
  await taskStore.deleteTask(subtaskId)
}

// Kanban
const kanbanColumns: { status: TaskStatus; label: string; dotClass: string }[] = [
  { status: 'TODO', label: 'To Do', dotClass: 'dot-slate' },
  { status: 'IN_PROGRESS', label: 'In Progress', dotClass: 'dot-blue' },
  { status: 'COMPLETED', label: 'Done', dotClass: 'dot-green' }
]

const dragOverStatus = ref<TaskStatus | null>(null)
const draggedTaskId = ref<string | null>(null)

function tasksByStatus(status: TaskStatus) {
  return taskStore.tasks.filter(t => t.status === status)
}

function onDragStart(e: DragEvent, task: Task) {
  draggedTaskId.value = task.id
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', task.id)
  }
}

async function onDropTask(e: DragEvent, targetStatus: TaskStatus) {
  dragOverStatus.value = null
  const taskId = draggedTaskId.value || e.dataTransfer?.getData('text/plain')
  draggedTaskId.value = null
  if (!taskId) return
  const task = taskStore.tasks.find(t => t.id === taskId)
  if (!task || task.status === targetStatus) return
  await taskStore.updateStatus(taskId, targetStatus)
}

// Filters & Search
let searchTimeout: any = null
function debouncedSearch() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => taskStore.fetchTasks(1), 300)
}

function changeView(view: any) {
  taskStore.activeView = view
  taskStore.fetchTasks(1)
}

function resetFilters() {
  taskStore.filters.keyword = ''
  taskStore.filters.priority = undefined
  taskStore.filters.status = undefined
  taskStore.filters.taskType = undefined
  taskStore.fetchTasks(1)
}

function getPriorityLabel(priority: TaskPriority) {
  if (priority === 'HIGH') return 'High priority'
  if (priority === 'MEDIUM') return 'Medium priority'
  return 'Low priority'
}

function formatDueShort(iso: string) {
  const d = dayjs(iso)
  if (d.isSame(dayjs(), 'day')) return 'Today'
  if (d.isSame(dayjs().add(1, 'day'), 'day')) return 'Tomorrow'
  return d.format('DD/MM')
}

async function toggleTaskStatus(task: Task) {
  const next: TaskStatus = task.status === 'COMPLETED' ? 'TODO' : 'COMPLETED'
  await taskStore.updateStatus(task.id, next)
}

// Create / Edit Modal
const isModalOpen = ref(false)
const isEditMode = ref(false)
const currentTaskId = ref<string | null>(null)
const isSaving = ref(false)
const formRef = ref<FormInstance>()

const formData = reactive<TaskRequest>({
  title: '',
  description: '',
  priority: 'MEDIUM',
  status: 'TODO',
  taskType: 'TASK',
  dueDate: undefined
})

const formRules: FormRules = {
  title: [{ required: true, message: 'Please enter a task title', trigger: 'blur' }]
}

function openCreateModal(defaultStatus: TaskStatus = 'TODO') {
  isEditMode.value = false
  currentTaskId.value = null
  Object.assign(formData, {
    title: '',
    description: '',
    priority: 'MEDIUM',
    status: defaultStatus,
    taskType: 'TASK',
    dueDate: undefined
  })
  isModalOpen.value = true
}

function openEditModal(task: Task) {
  isEditMode.value = true
  currentTaskId.value = task.id
  Object.assign(formData, {
    title: task.title,
    description: task.description || '',
    priority: task.priority,
    status: task.status,
    taskType: task.taskType || 'TASK',
    dueDate: task.dueDate ? new Date(task.dueDate).toISOString() : undefined
  })
  isModalOpen.value = true
}

async function handleDelete(taskId: string) {
  try {
    await ElMessageBox.confirm('Are you sure you want to delete this task?', 'Confirm Delete', {
      type: 'warning',
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel'
    })
    await taskStore.deleteTask(taskId)
  } catch {
    // cancelled
  }
}

async function handleDeleteFromModal() {
  if (!currentTaskId.value) return
  await handleDelete(currentTaskId.value)
  isModalOpen.value = false
}

async function handleSaveTask() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    isSaving.value = true
    try {
      const payload: TaskRequest = {
        ...formData,
        dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null
      }
      if (isEditMode.value && currentTaskId.value) {
        await taskStore.updateTask(currentTaskId.value, payload)
      } else {
        await taskStore.createTask(payload)
      }
      isModalOpen.value = false
    } finally {
      isSaving.value = false
    }
  })
}

onMounted(() => {
  taskStore.fetchTasks(1)
  taskStore.fetchStatistics()
})
</script>

<style scoped lang="scss">
.task-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 1200px;
  margin: 0 auto;
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}
.view-switcher {
  display: inline-flex;
  background: var(--color-surface-secondary);
  padding: 3px;
  border-radius: 10px;
  .switch-btn {
    border: none;
    background: transparent;
    padding: 5px 12px;
    border-radius: 8px;
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--color-text-secondary);
    cursor: pointer;
    transition: all 0var(--dur-fast) ease;
    &.active {
      background: var(--color-surface);
      color: var(--color-text-primary);
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
    }
  }
}

.inline-stats {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 14px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
}
.stat-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: none;
  background: transparent;
  padding: 4px 8px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0var(--dur-fast) ease;
  &:hover { background: var(--color-surface-secondary); }
  .stat-label { font-size: 0.8rem; color: var(--color-text-secondary); }
  .stat-value { font-size: 0.95rem; font-weight: 700; color: var(--color-text-primary); }
}
.stat-sep { width: 1px; height: 16px; background: var(--color-border); }
.stat-dot, .col-dot { width: 7px; height: 7px; border-radius: 9999px; display: inline-block; }
.dot-blue { background: var(--color-primary); }
.dot-red { background: var(--color-danger); }
.dot-green { background: var(--color-success); }
.dot-slate { background: var(--color-text-muted); }

.quick-add-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 6px 10px;
  flex-wrap: wrap;
  .quick-input { flex: 1; min-width: 200px; }
  :deep(.el-input__wrapper) { box-shadow: none !important; }
}
.quick-due-group {
  display: inline-flex;
  background: var(--color-surface-secondary);
  padding: 2px;
  border-radius: 8px;
  .due-chip {
    border: none;
    background: transparent;
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 0.78rem;
    font-weight: 500;
    color: var(--color-text-secondary);
    cursor: pointer;
    &.active { background: var(--color-surface); color: var(--color-primary); font-weight: 600; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05); }
  }
}

.filter-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.view-tabs {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
  .view-tab {
    border: none;
    background: transparent;
    padding: 6px 12px;
    border-radius: 8px;
    font-size: 0.84rem;
    font-weight: 600;
    color: var(--color-text-secondary);
    cursor: pointer;
    &:hover { background: var(--color-surface-secondary); color: var(--color-text-primary); }
    &.active { background: var(--color-primary-soft); color: var(--color-primary); }
  }
}
.filter-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.list-container {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 14px;
  overflow: hidden;
}
.empty-state {
  padding: 40px 16px;
  text-align: center;
  color: var(--color-text-secondary);
  font-size: 0.9rem;
}
.task-row-wrap + .task-row-wrap {
  border-top: 1px solid var(--color-border);
}
.task-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  transition: background 0var(--dur-fast) ease;
  &:hover {
    background: var(--color-surface-secondary);
    .row-actions { opacity: 1; }
  }
  &.is-completed .task-title {
    text-decoration: line-through;
    color: var(--color-text-secondary);
  }
}
.task-main {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}
.task-title {
  font-size: 0.92rem;
  font-weight: 500;
  color: var(--color-text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.priority-dot {
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  flex-shrink: 0;
  &.prio-high { background: var(--color-danger); }
  &.prio-medium { background: var(--color-warning); }
  &.prio-low { background: var(--el-border-color); }
}
.type-pill {
  font-size: 0.7rem;
  font-weight: 600;
  padding: 1px 7px;
  border-radius: 9999px;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  flex-shrink: 0;
}
.subtask-count {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
  background: var(--color-surface-secondary);
  padding: 1px 7px;
  border-radius: 9999px;
  flex-shrink: 0;
}
.task-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}
.due-text {
  font-size: 0.78rem;
  color: var(--color-text-secondary);
  &.is-overdue { color: var(--color-danger); font-weight: 600; }
}
.row-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  opacity: 0;
  transition: opacity 0var(--dur-fast) ease;
}
.icon-btn {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: var(--color-text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  &:hover { background: var(--color-border); color: var(--color-text-primary); }
  &.danger:hover { background: color-mix(in srgb, var(--color-danger) 15%, transparent); color: var(--color-danger); }
}

.subtasks-panel {
  padding: 8px 16px 12px 44px;
  background: var(--color-surface-secondary);
  border-top: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.subtask-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.84rem;
}
.subtask-add {
  display: flex;
  gap: 8px;
  margin-top: 4px;
  max-width: 360px;
}
.pagination-bar {
  padding: 12px 16px;
  display: flex;
  justify-content: center;
  border-top: 1px solid var(--color-border);
}

/* Kanban */
.kanban-board {
  display: grid;
  grid-template-columns: repeat(3, minmax(260px, 1fr));
  gap: 16px;
  overflow-x: auto;
  padding-bottom: 8px;
}
.kanban-col {
  background: var(--color-surface-secondary);
  border: 1px solid var(--color-border);
  border-radius: 14px;
  padding: 12px;
  min-height: 380px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: background 0var(--dur-fast) ease, border-color 0var(--dur-fast) ease;
  &.col-in_progress {
    background: var(--color-surface-secondary);
    border-color: var(--color-border);
    .col-count { background: var(--color-primary-soft); color: var(--color-text-secondary); }
  }
  &.col-completed {
    background: var(--color-surface-secondary);
    border-color: var(--color-border);
    .col-count { background: var(--color-primary-soft); color: var(--color-text-secondary); }
  }
  &.is-drag-over {
    background: var(--color-primary-soft);
    border-color: var(--color-primary);
  }
}
.kanban-col-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2px 4px;
  .col-title-group {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .col-title { font-size: 0.88rem; font-weight: 700; color: var(--color-text-primary); }
  .col-count {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--color-text-secondary);
    background: var(--color-border);
    padding: 2px 8px;
    border-radius: 9999px;
  }
}
.kanban-cards {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}
.kanban-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-left: 3px solid var(--color-border);
  border-radius: 10px;
  padding: 12px;
  cursor: grab;
  transition: transform 0var(--dur-fast) ease, box-shadow 0var(--dur-fast) ease;
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
  }
  &:active { cursor: grabbing; }
  &.card-prio-high { border-left-color: var(--color-danger); }
  &.card-prio-medium { border-left-color: var(--color-warning); }
  &.card-prio-low { border-left-color: var(--color-primary); }
  &.is-overdue-card { border-left-color: var(--color-danger); }
}
.prio-pill {
  font-size: 0.68rem;
  font-weight: 700;
  padding: 1px 7px;
  border-radius: 9999px;
  text-transform: uppercase;
  &.prio-high { background: color-mix(in srgb, var(--color-danger) 15%, transparent); color: var(--color-danger); }
  &.prio-medium { background: color-mix(in srgb, var(--color-warning) 15%, transparent); color: var(--color-warning); }
  &.prio-low { background: var(--color-primary-soft); color: var(--color-primary); }
}
.kanban-card-title {
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--color-text-primary);
  margin-bottom: 8px;
  line-height: 1.35;
}
.kanban-card-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}
.kanban-empty {
  text-align: center;
  padding: 24px 8px;
  font-size: 0.8rem;
  color: var(--color-text-secondary);
  border: 1px dashed var(--el-border-color);
  border-radius: 10px;
}

.modal-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.task-dialog-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: 12px;
}

.task-dialog-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

@media (max-width: 768px) {
  .row-actions { opacity: 1; }
  .modal-grid-2 { grid-template-columns: 1fr; }
}
</style>
