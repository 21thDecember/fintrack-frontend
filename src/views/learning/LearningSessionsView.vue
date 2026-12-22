<template>
  <div class="sessions-page">
    <!-- Page Header & Sub Navigation -->
    <LearningSubNav
      title="Study History"
    >
      <template #action>
        <el-button round size="default" :icon="Timer" @click="showPomodoro = true">{{ pomodoro.isIdle ? 'Focus' : pomodoro.display }}</el-button>
        <el-button type="success" round size="default" :icon="Plus" @click="openCreateModal">
          Log Session
        </el-button>
      </template>
    </LearningSubNav>

    <!-- Filter & Search Card -->
    <div class="filter-card">
      <div class="filter-row">
        <div class="filter-item date-filter">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="to"
            start-placeholder="From date"
            end-placeholder="To date"
            value-format="YYYY-MM-DD"
            style="width: 260px"
            @change="handleFilterChange"
          />
        </div>

        <div class="filter-item">
          <el-select
            v-model="selectedCourseId"
            placeholder="Filter by course"
            clearable
            filterable
            style="width: 200px"
            @change="handleFilterChange"
          >
            <el-option v-for="c in courseOptions" :key="c.id" :label="c.title" :value="c.id" />
          </el-select>
        </div>

        <div class="filter-item">
          <el-select
            v-model="selectedBookId"
            placeholder="Filter by book"
            clearable
            filterable
            style="width: 200px"
            @change="handleFilterChange"
          >
            <el-option v-for="b in bookOptions" :key="b.id" :label="b.title" :value="b.id" />
          </el-select>
        </div>

        <div class="filter-item">
          <el-select
            v-model="selectedSkillId"
            placeholder="Filter by skill"
            clearable
            filterable
            style="width: 180px"
            @change="handleFilterChange"
          >
            <el-option v-for="s in skillOptions" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </div>

        <div class="filter-item search-item">
          <el-input
            v-model="searchKeyword"
            placeholder="Search by title, notes..."
            clearable
            style="width: 220px"
            @input="handleFilterChange"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>
      </div>
    </div>

    <!-- Sessions List -->
    <div v-loading="loading" class="sessions-container">
      <div v-if="!sessions.length" class="empty-state">
        <el-empty description="No results">
          <el-button type="success" round @click="openCreateModal">Log Your First Session</el-button>
        </el-empty>
      </div>

      <div v-else class="sessions-list">
        <div
          v-for="s in sessions"
          :key="s.id"
          class="session-card"
        >
          <div class="session-main">
            <div class="session-badge-col">
              <div class="dur-circle">
                <span class="dur-val">{{ s.durationMinutes }}</span>
                <span class="dur-txt">min</span>
              </div>
            </div>

            <div class="session-info">
              <div class="title-bar">
                <h3 class="session-title">{{ s.title }}</h3>
                <span class="session-date-tag">
                  <el-icon><Calendar /></el-icon> {{ s.learningDate }}
                </span>
              </div>

              <p v-if="s.description" class="session-desc">{{ s.description }}</p>

              <div class="linked-tags">
                <el-tag v-if="s.courseTitle" size="small" type="primary" effect="light" round>
                  <el-icon><VideoPlay /></el-icon> {{ s.courseTitle }}
                </el-tag>
                <el-tag v-if="s.bookTitle" size="small" type="success" effect="light" round>
                  <el-icon><Reading /></el-icon> {{ s.bookTitle }}
                </el-tag>
                <el-tag v-if="s.skillName" size="small" type="warning" effect="light" round>
                  <el-icon><Aim /></el-icon> {{ s.skillName }}
                </el-tag>
              </div>

              <div v-if="s.notes" class="session-notes-box" @click="openQuickNotesModal(s)" title="Click to view or edit detailed notes">
                <el-icon><Notebook /></el-icon>
                <span class="notes-text-span">{{ s.notes }}</span>
              </div>
            </div>
          </div>

          <div class="session-actions">
            <el-button
              size="small"
              circle
              :type="s.notes ? 'warning' : 'default'"
              plain
              @click="openQuickNotesModal(s)"
              title="Detailed Notes"
            >
              <el-icon><Notebook /></el-icon>
            </el-button>
            <el-button size="small" circle @click="openEditModal(s)" title="Edit">
              <el-icon><Edit /></el-icon>
            </el-button>
            <el-button size="small" circle type="danger" plain @click="deleteSession(s)" title="Delete Session">
              <el-icon><Delete /></el-icon>
            </el-button>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="totalElements > pageSize" class="pagination-wrap">
        <el-pagination
          v-model:current-page="currentPage"
          :page-size="pageSize"
          :total="totalElements"
          layout="prev, pager, next"
          background
          @current-change="loadSessions"
        />
      </div>
    </div>

    <!-- Create / Edit Session Dialog -->
    <el-dialog
      v-model="showSessionDialog"
      :title="isEditMode ? 'Edit Study Session' : 'Log New Study Session'"
      width="540px"
      destroy-on-close
    >
      <el-form :model="sessionForm" label-position="top">
        <el-form-item label="Session Title" required>
          <el-input v-model="sessionForm.title" placeholder="e.g. English listening, Spring JPA exercises..." />
        </el-form-item>

        <div class="form-row-2">
          <el-form-item label="Duration (minutes)" required>
            <el-input-number v-model="sessionForm.durationMinutes" :min="1" :max="1440" :step="5" style="width: 100%" />
          </el-form-item>
          <el-form-item label="Study Date" required>
            <el-date-picker v-model="sessionForm.learningDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
          </el-form-item>
        </div>

        <div class="form-row-2">
          <el-form-item label="Linked Course">
            <el-select v-model="sessionForm.courseId" placeholder="Select course" clearable filterable style="width: 100%">
              <el-option v-for="c in courseOptions" :key="c.id" :label="c.title" :value="c.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="Linked Book">
            <el-select v-model="sessionForm.bookId" placeholder="Select book" clearable filterable style="width: 100%">
              <el-option v-for="b in bookOptions" :key="b.id" :label="b.title" :value="b.id" />
            </el-select>
          </el-form-item>
        </div>

        <el-form-item label="Linked Skill">
          <el-select v-model="sessionForm.skillId" placeholder="Select skill" clearable filterable style="width: 100%">
            <el-option v-for="s in skillOptions" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>

        <el-form-item label="Description">
          <el-input v-model="sessionForm.description" placeholder="Brief summary of what you studied..." />
        </el-form-item>

        <el-form-item label="Detailed Notes">
          <el-input
            v-model="sessionForm.notes"
            type="textarea"
            :autosize="{ minRows: 4, maxRows: 14 }"
            placeholder="Key lessons, questions, or ideas from this session..."
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showSessionDialog = false">Cancel</el-button>
          <el-button type="primary" :loading="savingSession" @click="saveSession">
            {{ isEditMode ? 'Save Changes' : 'Save Session' }}
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- Quick Session Notes Dialog -->
    <el-dialog
      v-model="showNotesDialog"
      :title="`Session Notes: ${selectedSessionForNotes?.title || ''}`"
      width="680px"
      destroy-on-close
      class="session-notes-dialog"
    >
      <div v-if="selectedSessionForNotes" class="session-notes-content">
        <div class="notes-meta-bar">
          <span>📅 {{ selectedSessionForNotes.learningDate }}</span>
          <span>⏱️ {{ selectedSessionForNotes.durationMinutes }} min</span>
          <span v-if="selectedSessionForNotes.courseTitle">🎓 {{ selectedSessionForNotes.courseTitle }}</span>
          <span v-if="selectedSessionForNotes.bookTitle">📖 {{ selectedSessionForNotes.bookTitle }}</span>
          <span v-if="selectedSessionForNotes.skillName">🎯 {{ selectedSessionForNotes.skillName }}</span>
        </div>
        <el-input
          v-model="sessionNotesText"
          type="textarea"
          :autosize="{ minRows: 8, maxRows: 22 }"
          placeholder="Record detailed knowledge, takeaways, code snippets, or questions from this session..."
          class="notes-textarea"
        />
        <div class="notes-char-count">
          <span>{{ sessionNotesText ? sessionNotesText.length : 0 }} characters</span>
          <span>Supports long-form notes</span>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showNotesDialog = false">Close</el-button>
          <el-button type="primary" :loading="savingNotes" @click="saveSessionNotes">
            Save Notes
          </el-button>
        </span>
      </template>
    </el-dialog>

    <PomodoroTimer v-model="showPomodoro" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { usePomodoroStore } from '@/stores/pomodoro'
import { ElMessage, ElMessageBox } from 'element-plus'
import LearningSubNav from '@/components/learning/LearningSubNav.vue'
import PomodoroTimer from '@/components/learning/PomodoroTimer.vue'
import {
  VideoPlay,
  Reading,
  Aim,
  Plus,
  Search,
  Calendar,
  Edit,
  Delete,
  Notebook,
  Timer
} from '@element-plus/icons-vue'
import { learningApi } from '@/api/learningApi'
import type {
  LearningSession,
  LearningSessionRequest,
  Course,
  Book,
  Skill
} from '@/types/learning'

const loading = ref(false)
const sessions = ref<LearningSession[]>([])
const totalElements = ref<number>(0)
const currentPage = ref<number>(1)
const pageSize = ref<number>(15)

const courseOptions = ref<Course[]>([])
const bookOptions = ref<Book[]>([])
const skillOptions = ref<Skill[]>([])

const dateRange = ref<[string, string] | null>(null)
const selectedCourseId = ref<string | null>(null)
const selectedBookId = ref<string | null>(null)
const selectedSkillId = ref<string | null>(null)
const searchKeyword = ref<string>('')

const showSessionDialog = ref(false)
const isEditMode = ref(false)
const editingSessionId = ref<string | null>(null)
const savingSession = ref(false)

const showNotesDialog = ref(false)
const selectedSessionForNotes = ref<LearningSession | null>(null)
const sessionNotesText = ref('')
const savingNotes = ref(false)

const getTodayString = () => new Date().toISOString().split('T')[0]

const sessionForm = ref<LearningSessionRequest>({
  title: '',
  description: '',
  learningDate: getTodayString(),
  durationMinutes: 30,
  courseId: undefined,
  bookId: undefined,
  skillId: undefined,
  notes: ''
})

const loadSessions = async () => {
  loading.value = true
  try {
    const from = dateRange.value?.[0] || undefined
    const to = dateRange.value?.[1] || undefined

    const res = await learningApi.getSessions({
      from,
      to,
      courseId: selectedCourseId.value || undefined,
      bookId: selectedBookId.value || undefined,
      skillId: selectedSkillId.value || undefined,
      keyword: searchKeyword.value?.trim() || undefined,
      page: currentPage.value - 1,
      size: pageSize.value
    })

    sessions.value = res.content || []
    totalElements.value = res.totalElements || 0
  } catch (err) {
    console.error('Failed to load sessions', err)
    ElMessage.error('Unable to load study history')
  } finally {
    loading.value = false
  }
}

const loadOptions = async () => {
  try {
    const [cRes, bRes, sRes] = await Promise.all([
      learningApi.getCourses({ size: 100 }),
      learningApi.getBooks({ size: 100 }),
      learningApi.getSkills({ size: 100 })
    ])
    courseOptions.value = cRes.content || []
    bookOptions.value = bRes.content || []
    skillOptions.value = sRes.content || []
  } catch (err) {
    console.error('Failed to load options', err)
  }
}

let debounceTimer: any = null
const handleFilterChange = () => {
  currentPage.value = 1
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    loadSessions()
  }, 250)
}

const openCreateModal = () => {
  isEditMode.value = false
  editingSessionId.value = null
  sessionForm.value = {
    title: '',
    description: '',
    learningDate: getTodayString(),
    durationMinutes: 30,
    courseId: undefined,
    bookId: undefined,
    skillId: undefined,
    notes: ''
  }
  showSessionDialog.value = true
}

const openEditModal = (s: LearningSession) => {
  isEditMode.value = true
  editingSessionId.value = s.id
  sessionForm.value = {
    title: s.title,
    description: s.description || '',
    learningDate: s.learningDate,
    durationMinutes: s.durationMinutes,
    courseId: s.courseId || undefined,
    bookId: s.bookId || undefined,
    skillId: s.skillId || undefined,
    notes: s.notes || ''
  }
  showSessionDialog.value = true
}

const saveSession = async () => {
  if (!sessionForm.value.title.trim()) {
    ElMessage.warning('Please enter a session title')
    return
  }
  if (!sessionForm.value.durationMinutes || sessionForm.value.durationMinutes <= 0) {
    ElMessage.warning('Duration must be greater than 0')
    return
  }

  savingSession.value = true
  try {
    if (isEditMode.value && editingSessionId.value) {
      await learningApi.updateSession(editingSessionId.value, sessionForm.value)
      ElMessage.success('Study session updated!')
    } else {
      await learningApi.createSession(sessionForm.value)
      ElMessage.success('Study session saved!')
    }
    showSessionDialog.value = false
    await loadSessions()
  } catch (err: any) {
    console.error('Failed to save session', err)
    ElMessage.error(err.response?.data?.message || 'Failed to save study session')
  } finally {
    savingSession.value = false
  }
}

const deleteSession = async (s: LearningSession) => {
  try {
    await ElMessageBox.confirm(
      `Are you sure you want to delete the session "${s.title}" (${s.durationMinutes} min)?`,
      'Confirm Delete',
      {
        confirmButtonText: 'Delete',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }
    )
    await learningApi.deleteSession(s.id)
    ElMessage.success('Study session deleted')
    await loadSessions()
  } catch {
    // User cancelled
  }
}

const openQuickNotesModal = (s: LearningSession) => {
  selectedSessionForNotes.value = s
  sessionNotesText.value = s.notes || ''
  showNotesDialog.value = true
}

const saveSessionNotes = async () => {
  if (!selectedSessionForNotes.value) return
  savingNotes.value = true
  try {
    const updated = await learningApi.updateSessionNotes(
      selectedSessionForNotes.value.id,
      sessionNotesText.value
    )
    selectedSessionForNotes.value.notes = updated.notes
    const found = sessions.value.find(s => s.id === updated.id)
    if (found) found.notes = updated.notes
    ElMessage.success('Session notes saved!')
    showNotesDialog.value = false
  } catch (err: any) {
    console.error('Failed to save session notes', err)
    ElMessage.error(err.response?.data?.message || 'Failed to save notes')
  } finally {
    savingNotes.value = false
  }
}

const showPomodoro = ref(false)
const pomodoro = usePomodoroStore()
// A finished focus block (here or while on another page) opens the log form prefilled.
watch(() => pomodoro.pendingLogMinutes, (minutes) => {
  if (!minutes) return
  pomodoro.takePendingLog()
  openCreateModal()
  sessionForm.value.durationMinutes = minutes
}, { immediate: true })

onMounted(() => {
  loadSessions()
  loadOptions()
})
</script>

<style scoped lang="scss">
.sessions-page {
  padding: 24px;
  max-width: 1360px;
  margin: 0 auto;
}

.filter-card {
  background: var(--app-card-bg, var(--el-color-white));
  border: 1px solid var(--app-card-border, var(--color-border));
  border-radius: 14px;
  padding: 14px 18px;
  margin-bottom: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);

  .filter-row {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
  }
}

.sessions-container {
  .empty-state {
    padding: 60px 0;
  }

  .sessions-list {
    display: flex;
    flex-direction: column;
    gap: 12px;

    .session-card {
      background: var(--app-card-bg, var(--el-color-white));
      border: 1px solid var(--app-card-border, var(--color-border));
      border-radius: 14px;
      padding: 16px 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
      transition: transform var(--dur-base) var(--ease-out),
                  box-shadow var(--dur-base) var(--ease-out),
                  border-color var(--dur-fast) var(--ease-out);

      &:hover {
        box-shadow: none;
        transform: translateY(-2px);
        border-color: rgba(37, 99, 235, 0.3);

        .dur-circle {
          transform: scale(1.06);
        }
      }

      .session-main {
        display: flex;
        align-items: center;
        gap: 16px;
        flex: 1;

        .session-badge-col {
          .dur-circle {
            width: 54px;
            height: 54px;
            border-radius: 12px;
            background: var(--el-color-primary-light-8);
            color: var(--color-primary);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            transition: transform var(--dur-fast) var(--ease-out);

            .dur-val {
              font-size: 17px;
              font-weight: 700;
              line-height: 1;
            }
            .dur-txt {
              font-size: 10px;
              font-weight: 500;
            }
          }
        }

        .session-info {
          flex: 1;

          .title-bar {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 4px;

            .session-title {
              margin: 0;
              font-size: 15px;
              font-weight: 600;
              color: var(--app-text, #1e293b);
            }

            .session-date-tag {
              font-size: 12px;
              color: var(--app-text-muted, var(--color-text-muted));
              display: flex;
              align-items: center;
              gap: 4px;
            }
          }

          .session-desc {
            font-size: 13px;
            color: var(--app-text, var(--color-text-secondary));
            margin: 0 0 6px 0;
          }

          .linked-tags {
            display: flex;
            gap: 6px;
            flex-wrap: wrap;
            margin-bottom: 6px;
          }

          .session-notes-box {
            display: flex;
            align-items: flex-start;
            gap: 8px;
            font-size: 12.5px;
            color: var(--app-text, var(--color-text-secondary));
            background: var(--app-bg-secondary, var(--color-surface-secondary));
            border: 1px dashed var(--app-card-border, var(--color-border));
            padding: 8px 12px;
            border-radius: 8px;
            cursor: pointer;
            transition: transform var(--dur-fast) var(--ease-out),
                        background-color var(--dur-fast) var(--ease-out),
                        border-color var(--dur-fast) var(--ease-out),
                        box-shadow var(--dur-fast) var(--ease-out);
            max-width: 100%;
            margin-top: 4px;

            &:hover {
              border-color: var(--color-warning);
              background: rgba(245, 158, 11, 0.05);
              transform: translateY(-1px);
              box-shadow: 0 2px 8px rgba(245, 158, 11, 0.08);
            }

            .notes-text-span {
              white-space: pre-wrap;
              line-height: 1.5;
              word-break: break-word;
            }
          }
        }
      }

      .session-actions {
        display: flex;
        gap: 8px;
      }
    }
  }

  .pagination-wrap {
    margin-top: 24px;
    display: flex;
    justify-content: center;
  }
}

.session-notes-dialog {
  .notes-meta-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    font-size: 12px;
    color: var(--app-text-muted, #64748b);
    padding: 8px 12px;
    background: var(--app-bg-secondary, var(--color-surface-secondary));
    border-radius: 8px;
    margin-bottom: 14px;
  }

  .notes-textarea textarea {
    font-family: inherit;
    font-size: 13.5px;
    line-height: 1.6;
    padding: 12px;
    border-radius: 8px;
  }

  .notes-char-count {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: var(--app-text-muted, var(--color-text-muted));
    margin-top: 6px;
    padding: 0 4px;
  }
}

.form-row-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

@media (max-width: 768px) {
  .sessions-page {
    padding: 14px;
  }
  .form-row-2 {
    grid-template-columns: 1fr;
  }
  .filter-row {
    flex-direction: column;
    align-items: stretch;
    .filter-item, .el-select, .el-input, .date-filter {
      width: 100% !important;
    }
  }
  .session-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    .session-actions {
      align-self: flex-end;
    }
  }
}
</style>
