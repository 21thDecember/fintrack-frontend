<template>
  <div class="courses-page">
    <!-- Page Header & Sub Navigation -->
    <LearningSubNav
      title="Courses"
    >
      <template #action>
        <div class="action-group">
          <div class="view-switcher" role="tablist" aria-label="Display mode">
            <button
              type="button"
              class="switch-btn"
              :class="{ active: displayMode === 'grid' }"
              @click="setDisplayMode('grid')"
            >
              Grid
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
          <el-button type="primary" round size="default" :icon="Plus" @click="openCreateModal">
            Add Course
          </el-button>
        </div>
      </template>
    </LearningSubNav>

    <!-- Filter & Search Bar -->
    <div class="filter-card">
      <div class="status-tabs-wrap">
        <el-radio-group v-model="selectedStatus" size="default" @change="handleFilterChange">
          <el-radio-button :value="''">All</el-radio-button>
          <el-radio-button value="IN_PROGRESS">In Progress</el-radio-button>
          <el-radio-button value="PLANNED">Planned</el-radio-button>
          <el-radio-button value="COMPLETED">Completed</el-radio-button>
          <el-radio-button value="PAUSED">Paused</el-radio-button>
          <el-radio-button value="CANCELLED">Cancelled</el-radio-button>
        </el-radio-group>
      </div>

      <div class="search-inputs">
        <el-input
          v-model="searchKeyword"
          placeholder="Search by course title, provider..."
          clearable
          style="width: 260px"
          @input="handleFilterChange"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>

        <el-input
          v-model="searchCategory"
          placeholder="Category..."
          clearable
          style="width: 150px"
          @input="handleFilterChange"
        />
      </div>
    </div>

    <!-- Kanban View -->
    <div v-if="displayMode === 'kanban'" v-loading="loading" class="kanban-board">
      <div
        v-for="col in kanbanColumns"
        :key="col.status"
        class="kanban-col"
        :class="[`col-${col.status.toLowerCase()}`, { 'is-drag-over': dragOverStatus === col.status }]"
        @dragover.prevent="dragOverStatus = col.status"
        @dragleave="dragOverStatus = null"
        @drop="onDropCourse($event, col.status)"
      >
        <div class="kanban-col-header">
          <div class="col-title-group">
            <span class="col-dot" :class="col.dotClass" />
            <span class="col-title">{{ col.label }}</span>
            <span class="col-count">{{ coursesByStatus(col.status).length }}</span>
          </div>
          <button type="button" class="col-add-btn" title="Add Course" @click="openCreateModal()">
            <el-icon><Plus /></el-icon>
          </button>
        </div>

        <div class="kanban-cards">
          <div
            v-for="c in coursesByStatus(col.status)"
            :key="c.id"
            class="kanban-card"
            draggable="true"
            @dragstart="onDragStart($event, c)"
          >
            <div class="kanban-card-title">{{ c.title }}</div>
            <div v-if="c.provider || c.category" class="kanban-card-sub">
              <span v-if="c.provider">{{ c.provider }}</span>
              <span v-if="c.category" class="kanban-cat-pill">{{ c.category }}</span>
            </div>

            <div class="kanban-progress">
              <div class="kanban-progress-row">
                <span class="kanban-metric">{{ c.completedLessons || 0 }}/{{ c.totalLessons || 0 }} lessons</span>
                <span class="kanban-pct">{{ c.progressPercent || 0 }}%</span>
              </div>
              <el-progress
                :percentage="c.progressPercent || 0"
                :show-text="false"
                :stroke-width="6"
              />
            </div>

            <div class="kanban-card-footer">
              <span v-if="c.targetDate" class="kanban-due">Due: {{ c.targetDate }}</span>
              <span v-else class="kanban-due-empty" />
              <div class="kanban-card-actions">
                <el-button size="small" text type="primary" @click.stop="openProgressModal(c)">Lessons</el-button>
                <el-button size="small" text @click.stop="openEditModal(c)">Edit</el-button>
              </div>
            </div>
          </div>

          <div v-if="coursesByStatus(col.status).length === 0" class="kanban-empty">
            Drag here or click + to add
          </div>
        </div>
      </div>
    </div>

    <!-- Courses Grid -->
    <div v-else v-loading="loading" class="courses-grid stagger">
      <div v-if="!courses.length" class="empty-state">
        <el-empty description="No results">
          <el-button type="primary" round @click="openCreateModal">Add New Course</el-button>
        </el-empty>
      </div>

      <div
        v-for="c in courses"
        :key="c.id"
        class="course-card"
      >
        <div class="card-top">
          <div class="title-row">
            <h3 class="course-title">{{ c.title }}</h3>
            <el-tag :type="getStatusTagType(c.status)" size="small" effect="light" round>
              {{ getStatusLabel(c.status) }}
            </el-tag>
          </div>
          <span v-if="c.provider" class="course-provider">
            <el-icon><School /></el-icon> {{ c.provider }}
          </span>
          <p v-if="c.description" class="course-desc">{{ c.description }}</p>
        </div>

        <!-- Lessons Progress -->
        <div class="progress-section">
          <div v-if="c.totalLessons && c.totalLessons > 0" class="progress-details">
            <div class="prog-labels">
              <span>Lessons: <strong>{{ c.completedLessons }}/{{ c.totalLessons }}</strong></span>
              <span class="prog-percent">{{ c.progressPercent }}%</span>
            </div>
            <el-progress :percentage="c.progressPercent || 0" :show-text="false" :stroke-width="8" />
          </div>
          <div v-else class="no-lessons-info">
            <span class="text-muted">Total lessons not configured</span>
          </div>
        </div>

        <!-- Meta info -->
        <div class="meta-section">
          <div class="meta-item" v-if="c.category">
            <el-icon><Folder /></el-icon>
            <span>{{ c.category }}</span>
          </div>
          <div class="meta-item">
            <el-icon><Timer /></el-icon>
            <span>{{ formatDuration(c.totalDurationMinutes) }} studied</span>
          </div>
          <div class="meta-item" v-if="c.estimatedHours">
            <el-icon><Clock /></el-icon>
            <span>Est: {{ c.estimatedHours }}h</span>
          </div>
          <div class="meta-item" v-if="c.targetDate">
            <el-icon><Calendar /></el-icon>
            <span>Due: {{ c.targetDate }}</span>
          </div>
          <div class="meta-item goal-badge" v-if="c.goalTitle">
            <el-tag size="small" type="warning" effect="plain" round>
              🎯 {{ c.goalTitle }}
            </el-tag>
          </div>
        </div>

        <!-- Course Theory Notes Preview -->
        <div v-if="c.notes" class="course-notes-preview" @click="openNotesModal(c)" title="Click to view and edit theory notes">
          <div class="notes-preview-head">
            <el-icon><Notebook /></el-icon>
            <span>Theory Notes</span>
          </div>
          <p class="notes-preview-text">{{ c.notes }}</p>
        </div>

        <!-- Footer Actions -->
        <div class="card-actions">
          <div class="left-actions">
            <a v-if="c.url" :href="c.url" target="_blank" rel="noopener noreferrer" class="link-btn">
              <el-button size="small" round plain>
                <el-icon><Link /></el-icon> Open Course
              </el-button>
            </a>
            <el-button size="small" type="primary" plain round @click="openProgressModal(c)">
              Update Lessons
            </el-button>
            <el-button
              size="small"
              :type="c.notes ? 'warning' : 'default'"
              plain
              round
              @click="openNotesModal(c)"
            >
              <el-icon><Notebook /></el-icon>
              {{ c.notes ? 'Theory' : '+ Note' }}
            </el-button>
          </div>

          <div class="right-actions">
            <el-dropdown trigger="click" @command="(cmd: string) => handleCardAction(cmd, c)">
              <el-button size="small" circle>
                <el-icon><MoreFilled /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="notes">Theory Notes</el-dropdown-item>
                  <el-dropdown-item command="edit">Edit</el-dropdown-item>
                  <el-dropdown-item command="status_in_progress" v-if="c.status !== 'IN_PROGRESS'">Mark as: In Progress</el-dropdown-item>
                  <el-dropdown-item command="status_completed" v-if="c.status !== 'COMPLETED'">Mark as: Completed</el-dropdown-item>
                  <el-dropdown-item command="status_paused" v-if="c.status !== 'PAUSED'">Pause</el-dropdown-item>
                  <el-dropdown-item command="delete" divided style="color: var(--color-danger)">Delete Course</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </div>
    </div>

    <!-- Create / Edit Course Dialog -->
    <el-dialog
      v-model="showCourseDialog"
      :title="isEditMode ? 'Edit Course' : 'Add New Course'"
      width="560px"
      destroy-on-close
    >
      <el-form :model="courseForm" label-position="top">
        <el-form-item label="Course Title" required>
          <el-input v-model="courseForm.title" placeholder="e.g. Fullstack Java & Vue.js Mastery" />
        </el-form-item>

        <div class="form-row-2">
          <el-form-item label="Platform / Instructor">
            <el-input v-model="courseForm.provider" placeholder="e.g. Udemy, Coursera, YouTube..." />
          </el-form-item>
          <el-form-item label="Category">
            <el-input v-model="courseForm.category" placeholder="e.g. Backend, Frontend, DevOps..." />
          </el-form-item>
        </div>

        <el-form-item label="Course URL">
          <el-input v-model="courseForm.url" placeholder="https://..." />
        </el-form-item>

        <div class="form-row-2">
          <el-form-item label="Status">
            <el-select v-model="courseForm.status" style="width: 100%">
              <el-option label="Planned" value="PLANNED" />
              <el-option label="In Progress" value="IN_PROGRESS" />
              <el-option label="Completed" value="COMPLETED" />
              <el-option label="Paused" value="PAUSED" />
              <el-option label="Cancelled" value="CANCELLED" />
            </el-select>
          </el-form-item>
          <el-form-item label="Priority">
            <el-select v-model="courseForm.priority" style="width: 100%">
              <el-option label="Low" value="LOW" />
              <el-option label="Medium" value="MEDIUM" />
              <el-option label="High" value="HIGH" />
            </el-select>
          </el-form-item>
        </div>

        <div class="form-row-2">
          <el-form-item label="Completed Lessons">
            <el-input-number v-model="courseForm.completedLessons" :min="0" style="width: 100%" />
          </el-form-item>
          <el-form-item label="Total Lessons">
            <el-input-number v-model="courseForm.totalLessons" :min="0" style="width: 100%" />
          </el-form-item>
        </div>

        <div class="form-row-3">
          <el-form-item label="Estimated Hours">
            <el-input-number v-model="courseForm.estimatedHours" :min="0" :precision="1" style="width: 100%" />
          </el-form-item>
          <el-form-item label="Start Date">
            <el-date-picker v-model="courseForm.startDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
          </el-form-item>
          <el-form-item label="Target Date">
            <el-date-picker v-model="courseForm.targetDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
          </el-form-item>
        </div>

        <el-form-item label="Linked Goal">
          <el-select v-model="courseForm.goalId" placeholder="Select goal (optional)" clearable filterable style="width: 100%">
            <el-option v-for="g in goalOptions" :key="g.id" :label="g.title" :value="g.id" />
          </el-select>
        </el-form-item>

        <el-form-item label="Personal Notes">
          <el-input
            v-model="courseForm.notes"
            type="textarea"
            :autosize="{ minRows: 2, maxRows: 6 }"
            placeholder="Notes or related resources..."
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showCourseDialog = false">Cancel</el-button>
          <el-button type="primary" :loading="savingCourse" @click="saveCourse">
            {{ isEditMode ? 'Save Changes' : 'Create Course' }}
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- Quick Update Progress Dialog -->
    <el-dialog
      v-model="showProgressDialog"
      title="Update Lesson Progress"
      width="420px"
      destroy-on-close
    >
      <div v-if="selectedCourseForProgress" class="prog-dialog-content">
        <h4 class="dialog-course-title">{{ selectedCourseForProgress.title }}</h4>
        <div class="counter-inputs">
          <div class="form-item">
            <label>Completed Lessons:</label>
            <el-input-number
              v-model="progressCompletedLessons"
              :min="0"
              :max="progressTotalLessons || 9999"
              style="width: 100%"
            />
          </div>
          <div class="form-item">
            <label>Total Lessons:</label>
            <el-input-number
              v-model="progressTotalLessons"
              :min="0"
              style="width: 100%"
            />
          </div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showProgressDialog = false">Cancel</el-button>
          <el-button type="primary" :loading="savingProgress" @click="saveProgress">Save Progress</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- Course Theory & Detailed Notes Dialog -->
    <el-dialog
      v-model="showNotesDialog"
      :title="`Theory & Notes: ${selectedCourseForNotes?.title || ''}`"
      width="720px"
      destroy-on-close
      class="theory-notes-dialog"
    >
      <div v-if="selectedCourseForNotes" class="theory-notes-content">
        <div class="notes-info-bar">
          <div class="info-left">
            <span v-if="selectedCourseForNotes.provider" class="provider-pill">
              <el-icon><School /></el-icon> {{ selectedCourseForNotes.provider }}
            </span>
            <span class="lessons-pill">
              <el-icon><VideoPlay /></el-icon> Progress: {{ selectedCourseForNotes.completedLessons || 0 }}/{{ selectedCourseForNotes.totalLessons || '?' }} lessons ({{ selectedCourseForNotes.progressPercent || 0 }}%)
            </span>
          </div>
          <div class="template-actions">
            <el-button size="small" text type="primary" @click="insertCourseTemplate">
              Insert Template
            </el-button>
            <el-button size="small" text @click="copyNotesToClipboard">
              Copy
            </el-button>
          </div>
        </div>

        <div class="notes-form-item">
          <el-input
            v-model="courseNotesText"
            type="textarea"
            :autosize="{ minRows: 10, maxRows: 26 }"
            placeholder="Write down key concepts, takeaways, code snippets, shortcuts, or important details..."
            class="notes-textarea"
          />
        </div>
        <div class="notes-char-count">
          <span>{{ courseNotesText ? courseNotesText.length : 0 }} characters</span>
          <span>Auto-resizes as you type</span>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showNotesDialog = false">Close</el-button>
          <el-button type="primary" :loading="savingNotes" @click="saveCourseNotes">
            Save Theory Notes
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import LearningSubNav from '@/components/learning/LearningSubNav.vue'
import {
  VideoPlay,
  Timer,
  Plus,
  Search,
  School,
  Folder,
  Clock,
  Calendar,
  Link,
  MoreFilled,
  Notebook
} from '@element-plus/icons-vue'
import { learningApi } from '@/api/learningApi'
import { goalApi } from '@/api/goalApi'

const STORAGE_KEY = 'lifeos_courses_display_mode'
const displayMode = ref<'grid' | 'kanban'>(
  (localStorage.getItem(STORAGE_KEY) as 'grid' | 'kanban') || 'grid'
)

function setDisplayMode(mode: 'grid' | 'kanban') {
  displayMode.value = mode
  localStorage.setItem(STORAGE_KEY, mode)
}

const kanbanColumns: { status: CourseStatus; label: string; dotClass: string }[] = [
  { status: 'PLANNED', label: 'Planned', dotClass: 'dot-slate' },
  { status: 'IN_PROGRESS', label: 'In Progress', dotClass: 'dot-blue' },
  { status: 'PAUSED', label: 'Paused', dotClass: 'dot-amber' },
  { status: 'COMPLETED', label: 'Completed', dotClass: 'dot-green' }
]

const dragOverStatus = ref<CourseStatus | null>(null)
const draggedCourseId = ref<string | null>(null)

function coursesByStatus(status: CourseStatus) {
  return courses.value.filter(c => c.status === status)
}

function onDragStart(e: DragEvent, course: Course) {
  draggedCourseId.value = course.id
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', course.id)
  }
}

async function onDropCourse(e: DragEvent, targetStatus: CourseStatus) {
  dragOverStatus.value = null
  const courseId = draggedCourseId.value || e.dataTransfer?.getData('text/plain')
  draggedCourseId.value = null
  if (!courseId) return
  const course = courses.value.find(c => c.id === courseId)
  if (!course || course.status === targetStatus) return
  try {
    await learningApi.updateCourseStatus(courseId, targetStatus)
    ElMessage.success('Course status updated')
    await loadCourses()
  } catch (err: any) {
    ElMessage.error(err.response?.data?.message || 'Failed to update status')
  }
}
import type { Course, CourseRequest, CourseStatus } from '@/types/learning'
import type { Goal } from '@/types/goal'

const loading = ref(false)
const courses = ref<Course[]>([])
const goalOptions = ref<Goal[]>([])

const selectedStatus = ref<string>('')
const searchKeyword = ref<string>('')
const searchCategory = ref<string>('')

const showCourseDialog = ref(false)
const isEditMode = ref(false)
const editingCourseId = ref<string | null>(null)
const savingCourse = ref(false)

const showProgressDialog = ref(false)
const selectedCourseForProgress = ref<Course | null>(null)
const progressCompletedLessons = ref<number>(0)
const progressTotalLessons = ref<number | undefined>(undefined)
const savingProgress = ref(false)

const showNotesDialog = ref(false)
const selectedCourseForNotes = ref<Course | null>(null)
const courseNotesText = ref('')
const savingNotes = ref(false)

const courseForm = ref<CourseRequest>({
  title: '',
  description: '',
  provider: '',
  url: '',
  category: '',
  status: 'PLANNED',
  priority: 'MEDIUM',
  startDate: '',
  targetDate: '',
  estimatedHours: undefined,
  totalLessons: undefined,
  completedLessons: 0,
  goalId: undefined,
  notes: ''
})

const formatDuration = (minutes: number): string => {
  if (!minutes || minutes <= 0) return '0m'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

const getStatusTagType = (status: CourseStatus): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  switch (status) {
    case 'IN_PROGRESS': return 'primary'
    case 'COMPLETED': return 'success'
    case 'PLANNED': return 'info'
    case 'PAUSED': return 'warning'
    case 'CANCELLED': return 'danger'
    default: return 'info'
  }
}

const getStatusLabel = (status: CourseStatus): string => {
  switch (status) {
    case 'IN_PROGRESS': return 'In Progress'
    case 'COMPLETED': return 'Completed'
    case 'PLANNED': return 'Planned'
    case 'PAUSED': return 'Paused'
    case 'CANCELLED': return 'Cancelled'
    default: return status
  }
}

const loadCourses = async () => {
  loading.value = true
  try {
    const res = await learningApi.getCourses({
      status: (selectedStatus.value as CourseStatus) || undefined,
      keyword: searchKeyword.value?.trim() || undefined,
      category: searchCategory.value?.trim() || undefined,
      size: 100
    })
    courses.value = res.content || []
  } catch (err) {
    console.error('Failed to load courses', err)
    ElMessage.error('Unable to load courses')
  } finally {
    loading.value = false
  }
}

const loadGoals = async () => {
  try {
    const res = await goalApi.getGoals()
    goalOptions.value = res || []
  } catch (err) {
    console.error('Failed to load goals', err)
  }
}

let debounceTimer: any = null
const handleFilterChange = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    loadCourses()
  }, 250)
}

const openCreateModal = () => {
  isEditMode.value = false
  editingCourseId.value = null
  courseForm.value = {
    title: '',
    description: '',
    provider: '',
    url: '',
    category: '',
    status: 'PLANNED',
    priority: 'MEDIUM',
    startDate: '',
    targetDate: '',
    estimatedHours: undefined,
    totalLessons: undefined,
    completedLessons: 0,
    goalId: undefined,
    notes: ''
  }
  showCourseDialog.value = true
}

const openEditModal = (c: Course) => {
  isEditMode.value = true
  editingCourseId.value = c.id
  courseForm.value = {
    title: c.title,
    description: c.description || '',
    provider: c.provider || '',
    url: c.url || '',
    category: c.category || '',
    status: c.status,
    priority: c.priority,
    startDate: c.startDate || '',
    targetDate: c.targetDate || '',
    estimatedHours: c.estimatedHours || undefined,
    totalLessons: c.totalLessons || undefined,
    completedLessons: c.completedLessons || 0,
    goalId: c.goalId || undefined,
    notes: c.notes || ''
  }
  showCourseDialog.value = true
}

const saveCourse = async () => {
  if (!courseForm.value.title.trim()) {
    ElMessage.warning('Please enter the course title')
    return
  }
  if (
    courseForm.value.totalLessons != null &&
    courseForm.value.completedLessons != null &&
    courseForm.value.completedLessons > courseForm.value.totalLessons
  ) {
    ElMessage.warning('Completed lessons cannot exceed total lessons')
    return
  }

  savingCourse.value = true
  try {
    if (isEditMode.value && editingCourseId.value) {
      await learningApi.updateCourse(editingCourseId.value, courseForm.value)
      ElMessage.success('Course updated!')
    } else {
      await learningApi.createCourse(courseForm.value)
      ElMessage.success('Course created!')
    }
    showCourseDialog.value = false
    await loadCourses()
  } catch (err: any) {
    console.error('Failed to save course', err)
    ElMessage.error(err.response?.data?.message || 'Failed to save course')
  } finally {
    savingCourse.value = false
  }
}

const openProgressModal = (c: Course) => {
  selectedCourseForProgress.value = c
  progressCompletedLessons.value = c.completedLessons || 0
  progressTotalLessons.value = c.totalLessons || undefined
  showProgressDialog.value = true
}

const saveProgress = async () => {
  if (!selectedCourseForProgress.value) return
  if (
    progressTotalLessons.value != null &&
    progressCompletedLessons.value > progressTotalLessons.value
  ) {
    ElMessage.warning('Completed lessons cannot exceed total lessons')
    return
  }

  savingProgress.value = true
  try {
    await learningApi.updateCourseProgress(
      selectedCourseForProgress.value.id,
      progressCompletedLessons.value,
      progressTotalLessons.value
    )
    ElMessage.success('Lesson progress updated!')
    showProgressDialog.value = false
    await loadCourses()
  } catch (err: any) {
    console.error('Failed to update progress', err)
    ElMessage.error(err.response?.data?.message || 'Failed to update progress')
  } finally {
    savingProgress.value = false
  }
}

const openNotesModal = (c: Course) => {
  selectedCourseForNotes.value = c
  courseNotesText.value = c.notes || ''
  showNotesDialog.value = true
}

const insertCourseTemplate = () => {
  const template = `💡 KEY TAKEAWAYS:
- 

📖 THEORY & CORE CONCEPTS:
- 

⚙️ EXAMPLES / FORMULAS / CODE SNIPPETS:
- 

⚠️ NOTES / QUESTIONS TO REVIEW:
- `
  if (!courseNotesText.value.trim()) {
    courseNotesText.value = template
  } else {
    courseNotesText.value = courseNotesText.value + '\n\n' + template
  }
}

const copyNotesToClipboard = async () => {
  if (!courseNotesText.value) {
    ElMessage.info('No notes to copy')
    return
  }
  try {
    await navigator.clipboard.writeText(courseNotesText.value)
    ElMessage.success('Notes copied to clipboard!')
  } catch {
    ElMessage.error('Failed to copy notes')
  }
}

const saveCourseNotes = async () => {
  if (!selectedCourseForNotes.value) return
  savingNotes.value = true
  try {
    const updated = await learningApi.updateCourseNotes(
      selectedCourseForNotes.value.id,
      courseNotesText.value
    )
    selectedCourseForNotes.value.notes = updated.notes
    const found = courses.value.find(c => c.id === updated.id)
    if (found) found.notes = updated.notes
    ElMessage.success('Theory notes saved!')
    showNotesDialog.value = false
  } catch (err: any) {
    console.error('Failed to save course notes', err)
    ElMessage.error(err.response?.data?.message || 'Failed to save notes')
  } finally {
    savingNotes.value = false
  }
}

const handleCardAction = async (command: string, c: Course) => {
  if (command === 'notes') {
    openNotesModal(c)
  } else if (command === 'edit') {
    openEditModal(c)
  } else if (command.startsWith('status_')) {
    const newStatus = command.replace('status_', '').toUpperCase() as CourseStatus
    try {
      await learningApi.updateCourseStatus(c.id, newStatus)
      ElMessage.success('Course status updated')
      await loadCourses()
    } catch (err: any) {
      ElMessage.error(err.response?.data?.message || 'Failed to update status')
    }
  } else if (command === 'delete') {
    try {
      await ElMessageBox.confirm(
        `Are you sure you want to delete "${c.title}"? Recorded study session history will be preserved.`,
        'Confirm Delete',
        {
          confirmButtonText: 'Delete',
          cancelButtonText: 'Cancel',
          type: 'warning'
        }
      )
      await learningApi.deleteCourse(c.id)
      ElMessage.success('Course deleted')
      await loadCourses()
    } catch {
      // User cancelled
    }
  }
}

onMounted(() => {
  loadCourses()
  loadGoals()
})
</script>

<style scoped lang="scss">
.courses-page {
  padding: 24px;
  max-width: 1360px;
  margin: 0 auto;
}

.filter-card {
  background: var(--app-card-bg, var(--el-color-white));
  border: 1px solid var(--app-card-border, var(--color-border));
  border-radius: 14px;
  padding: 12px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);

  .status-tabs-wrap {
    overflow-x: auto;
    max-width: 100%;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
    &::-webkit-scrollbar {
      display: none;
    }

    :deep(.el-radio-group) {
      flex-wrap: nowrap;
    }
  }

  .search-inputs {
    display: flex;
    gap: 10px;
    align-items: center;
  }
}

.courses-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 20px;

  .empty-state {
    grid-column: 1 / -1;
    padding: 60px 0;
  }

  .course-card {
    background: var(--app-card-bg, var(--el-color-white));
    border: 1px solid var(--app-card-border, var(--color-border));
    border-radius: 14px;
    padding: 20px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    transition: transform var(--dur-base) var(--ease-out),
                box-shadow var(--dur-base) var(--ease-out),
                border-color var(--dur-fast) var(--ease-out);

    &:hover {
      box-shadow: none;
      transform: translateY(-3px);
      border-color: rgba(59, 130, 246, 0.3);
    }

    .card-top {
      margin-bottom: 16px;

      .title-row {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 10px;
        margin-bottom: 6px;

        .course-title {
          margin: 0;
          font-size: 16px;
          font-weight: 700;
          color: var(--app-text, #1e293b);
          line-height: 1.3;
        }
      }

      .course-provider {
        font-size: 12px;
        color: var(--app-text-muted, #64748b);
        display: flex;
        align-items: center;
        gap: 4px;
        margin-bottom: 8px;
      }

      .course-desc {
        font-size: 13px;
        color: var(--app-text, var(--color-text-secondary));
        margin: 0;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
    }

    .progress-section {
      background: var(--app-bg-secondary, var(--color-surface-secondary));
      padding: 12px;
      border-radius: 8px;
      margin-bottom: 14px;

      .prog-labels {
        display: flex;
        justify-content: space-between;
        font-size: 12px;
        color: var(--app-text, var(--color-text-secondary));
        margin-bottom: 6px;

        .prog-percent {
          font-weight: 700;
          color: var(--color-primary);
        }
      }

      .no-lessons-info {
        font-size: 12px;
        color: var(--app-text-muted, var(--color-text-muted));
        text-align: center;
      }
    }

    .meta-section {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      font-size: 12px;
      color: var(--app-text-muted, #64748b);
      margin-bottom: 16px;

      .meta-item {
        display: flex;
        align-items: center;
        gap: 4px;
      }
    }

    .card-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 14px;
      border-top: 1px solid var(--app-card-border, var(--color-surface-secondary));

      .left-actions {
        display: flex;
        gap: 8px;
        .link-btn {
          text-decoration: none;
        }
      }
    }
  }
}

.course-notes-preview {
  background: var(--app-bg-secondary, var(--color-surface-secondary));
  border: 1px dashed var(--app-card-border, var(--color-border));
  border-radius: 8px;
  padding: 10px 12px;
  margin-bottom: 14px;
  cursor: pointer;
  transition: transform var(--dur-fast) var(--ease-out),
              background-color var(--dur-fast) var(--ease-out),
              border-color var(--dur-fast) var(--ease-out),
              box-shadow var(--dur-fast) var(--ease-out);

  &:hover {
    border-color: var(--color-primary);
    background: rgba(59, 130, 246, 0.05);
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(59, 130, 246, 0.08);
  }

  .notes-preview-head {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    font-weight: 600;
    color: var(--color-primary);
    margin-bottom: 4px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .notes-preview-text {
    font-size: 12px;
    color: var(--app-text, var(--color-text-secondary));
    margin: 0;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
    line-height: 1.5;
    white-space: pre-wrap;
  }
}

.theory-notes-dialog {
  .notes-info-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    padding: 8px 12px;
    background: var(--app-bg-secondary, var(--color-surface-secondary));
    border-radius: 8px;
    margin-bottom: 14px;

    .info-left {
      display: flex;
      gap: 12px;
      font-size: 12px;
      color: var(--app-text-muted, #64748b);
      .provider-pill, .lessons-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
    }
  }

  .notes-form-item {
    margin-bottom: 8px;
    .notes-textarea textarea {
      font-family: inherit;
      font-size: 13.5px;
      line-height: 1.6;
      padding: 12px;
      border-radius: 8px;
    }
  }

  .notes-char-count {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: var(--app-text-muted, var(--color-text-muted));
    padding: 0 4px;
  }
}

.form-row-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.form-row-3 {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 12px;
}

.prog-dialog-content {
  .dialog-course-title {
    margin: 0 0 16px 0;
    font-size: 15px;
    color: var(--app-text, #1e293b);
  }
  .counter-inputs {
    display: flex;
    flex-direction: column;
    gap: 14px;
    label {
      display: block;
      font-size: 13px;
      font-weight: 500;
      margin-bottom: 6px;
      color: var(--app-text, var(--color-text-secondary));
    }
  }
}

@media (max-width: 768px) {
  .courses-page {
    padding: 14px;
  }
  .courses-grid {
    grid-template-columns: 1fr;
  }
  .form-row-2, .form-row-3 {
    grid-template-columns: 1fr;
  }
  .filter-card {
    flex-direction: column;
    align-items: stretch;
    .search-inputs {
      flex-direction: column;
      input, .el-input {
        width: 100% !important;
      }
    }
  }
}

.action-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.view-switcher {
  display: inline-flex;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  padding: 3px;
  gap: 2px;
}

.switch-btn {
  border: none;
  background: transparent;
  padding: 5px 12px;
  border-radius: 7px;
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--color-text-secondary);
  cursor: pointer;
  transition: all var(--dur-fast) var(--ease-out);
  &.active {
    background: var(--color-primary-soft);
    color: var(--color-primary);
    font-weight: 600;
  }
  &:hover:not(.active) {
    color: var(--color-text-primary);
  }
}

.kanban-board {
  display: grid;
  grid-template-columns: repeat(4, minmax(230px, 1fr));
  gap: 14px;
  overflow-x: auto;
  padding-bottom: 8px;
}

.kanban-col {
  background: var(--app-bg-secondary, var(--el-fill-color-light));
  border: 1px solid var(--color-border);
  border-radius: 14px;
  padding: 12px;
  min-height: 380px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: background var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out);

  &.col-in_progress {
    background: var(--color-surface-secondary);
    border-color: var(--color-border);
    .col-count { background: var(--color-surface); color: var(--color-text-secondary); }
  }
  &.col-paused {
    background: var(--color-surface-secondary);
    border-color: var(--color-border);
    .col-count { background: var(--color-surface); color: var(--color-text-secondary); }
  }
  &.col-completed {
    background: var(--color-surface-secondary);
    border-color: var(--color-border);
    .col-count { background: var(--color-surface); color: var(--color-text-secondary); }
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
  .col-title-group { display: flex; align-items: center; gap: 8px; }
  .col-dot {
    width: 8px;
    height: 8px;
    border-radius: 9999px;
    display: inline-block;
    &.dot-slate { background: var(--color-text-muted); }
    &.dot-blue { background: var(--color-info); }
    &.dot-amber { background: var(--color-warning); }
    &.dot-green { background: var(--color-success); }
  }
  .col-title { font-size: 0.86rem; font-weight: 700; color: var(--color-text-primary); }
  .col-count {
    font-size: 0.74rem;
    font-weight: 600;
    color: var(--color-text-secondary);
    background: var(--color-border);
    padding: 2px 8px;
    border-radius: 9999px;
  }
}

.col-add-btn {
  width: 26px;
  height: 26px;
  border-radius: 7px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--color-text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  &:hover {
    background: var(--color-surface);
    border-color: var(--color-border);
    color: var(--color-text-primary);
  }
}

.kanban-cards {
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
}

.kanban-card {
  background: var(--app-card-bg, var(--el-bg-color));
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 12px 14px;
  cursor: grab;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: transform var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out);
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
  }
  &:active { cursor: grabbing; }
}

.kanban-card-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--color-text-primary);
  line-height: 1.35;
}

.kanban-card-sub {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 0.76rem;
  color: var(--color-text-secondary);
}

.kanban-cat-pill {
  background: var(--color-surface-secondary);
  padding: 1px 7px;
  border-radius: 9999px;
  font-size: 0.7rem;
  font-weight: 500;
}

.kanban-progress {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.kanban-progress-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.74rem;
  .kanban-metric { color: var(--color-text-secondary); }
  .kanban-pct { font-weight: 700; color: var(--color-text-primary); }
}

.kanban-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 6px;
  border-top: 1px solid var(--color-border);
}

.kanban-due { font-size: 0.72rem; color: var(--color-text-secondary); }
.kanban-due-empty { flex: 1; }
.kanban-card-actions { display: flex; align-items: center; gap: 2px; }

.kanban-empty {
  text-align: center;
  padding: 28px 12px;
  font-size: 0.8rem;
  color: var(--color-text-muted);
  border: 1px dashed var(--color-border);
  border-radius: 10px;
}
</style>
