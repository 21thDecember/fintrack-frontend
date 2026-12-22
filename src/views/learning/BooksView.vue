<template>
  <div class="books-page">
    <!-- Page Header & Sub Navigation -->
    <LearningSubNav
      title="Personal Library"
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
            Add Book
          </el-button>
        </div>
      </template>
    </LearningSubNav>

    <!-- Filter & Search Bar -->
    <div class="filter-card">
      <div class="status-tabs-wrap">
        <el-radio-group v-model="selectedStatus" size="default" @change="handleFilterChange">
          <el-radio-button :value="''">All</el-radio-button>
          <el-radio-button value="READING">Reading</el-radio-button>
          <el-radio-button value="WANT_TO_READ">Want to Read</el-radio-button>
          <el-radio-button value="COMPLETED">Completed</el-radio-button>
          <el-radio-button value="PAUSED">Paused</el-radio-button>
          <el-radio-button value="DROPPED">Dropped</el-radio-button>
        </el-radio-group>
      </div>

      <div class="search-inputs">
        <el-input
          v-model="searchKeyword"
          placeholder="Search by title, author, ISBN..."
          clearable
          style="width: 280px"
          @input="handleFilterChange"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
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
        @drop="onDropBook($event, col.status)"
      >
        <div class="kanban-col-header">
          <div class="col-title-group">
            <span class="col-dot" :class="col.dotClass" />
            <span class="col-title">{{ col.label }}</span>
            <span class="col-count">{{ booksByStatus(col.status).length }}</span>
          </div>
          <button type="button" class="col-add-btn" title="Add Book" @click="openCreateModal()">
            <el-icon><Plus /></el-icon>
          </button>
        </div>

        <div class="kanban-cards">
          <div
            v-for="b in booksByStatus(col.status)"
            :key="b.id"
            class="kanban-card"
            draggable="true"
            @dragstart="onDragStart($event, b)"
          >
            <div class="kanban-card-title">{{ b.title }}</div>
            <div v-if="b.author || b.category" class="kanban-card-sub">
              <span v-if="b.author">{{ b.author }}</span>
              <span v-if="b.category" class="kanban-cat-pill">{{ b.category }}</span>
            </div>

            <div class="kanban-progress">
              <div class="kanban-progress-row">
                <span class="kanban-metric">{{ b.currentPage || 0 }}/{{ b.totalPages || '?' }} pages</span>
                <span class="kanban-pct">{{ b.progressPercent || 0 }}%</span>
              </div>
              <el-progress
                :percentage="b.progressPercent || 0"
                :show-text="false"
                :stroke-width="6"
              />
            </div>

            <div class="kanban-card-footer">
              <span v-if="b.targetDate" class="kanban-due">Due: {{ b.targetDate }}</span>
              <span v-else class="kanban-due-empty" />
              <div class="kanban-card-actions">
                <el-button size="small" text type="primary" @click.stop="openPageModal(b)">Pages</el-button>
                <el-button size="small" text @click.stop="openEditModal(b)">Edit</el-button>
              </div>
            </div>
          </div>

          <div v-if="booksByStatus(col.status).length === 0" class="kanban-empty">
            Drag here or click + to add
          </div>
        </div>
      </div>
    </div>

    <!-- Books Grid -->
    <div v-else v-loading="loading" class="books-grid stagger">
      <div v-if="!books.length" class="empty-state">
        <el-empty description="No books">
          <el-button type="primary" round @click="openCreateModal">Add Your First Book</el-button>
        </el-empty>
      </div>

      <div
        v-for="b in books"
        :key="b.id"
        class="book-card"
      >
        <div class="card-body-wrap">
          <!-- Book Spine / Mock Icon -->
          <div class="book-spine">
            <div class="spine-icon">
              <el-icon><Reading /></el-icon>
            </div>
            <span class="category-name">{{ b.category || 'Book' }}</span>
          </div>

          <!-- Book Info -->
          <div class="book-details">
            <div class="title-row">
              <h3 class="book-title">{{ b.title }}</h3>
              <el-tag :type="getStatusTagType(b.status)" size="small" effect="light" round>
                {{ getStatusLabel(b.status) }}
              </el-tag>
            </div>
            <span v-if="b.author" class="book-author">Author: {{ b.author }}</span>
            <p v-if="b.description" class="book-desc">{{ b.description }}</p>

            <!-- Progress bar -->
            <div class="reading-progress-wrap">
              <div v-if="b.totalPages && b.totalPages > 0" class="progress-details">
                <div class="prog-labels">
                  <span>Page <strong>{{ b.currentPage }}/{{ b.totalPages }}</strong></span>
                  <span class="prog-percent">{{ b.progressPercent }}%</span>
                </div>
                <el-progress :percentage="b.progressPercent || 0" :show-text="false" :stroke-width="8" color="var(--color-success)" />
              </div>
              <div v-else class="no-pages-info">
                <span class="text-muted">Total pages not configured</span>
              </div>
            </div>

            <!-- Meta tags -->
            <div class="book-meta">
              <div class="meta-item">
                <el-icon><Timer /></el-icon>
                <span>{{ formatDuration(b.totalDurationMinutes) }} read</span>
              </div>
              <div class="meta-item" v-if="b.isbn">
                <el-icon><Document /></el-icon>
                <span>ISBN: {{ b.isbn }}</span>
              </div>
              <div class="meta-item" v-if="b.targetDate">
                <el-icon><Calendar /></el-icon>
                <span>Due: {{ b.targetDate }}</span>
              </div>
              <div class="meta-item goal-badge" v-if="b.goalTitle">
                <el-tag size="small" type="warning" effect="plain" round>
                  🎯 {{ b.goalTitle }}
                </el-tag>
              </div>
            </div>
          </div>
        </div>

        <!-- Book Notes / Summary Preview -->
        <div v-if="b.notes" class="book-notes-preview" @click="openNotesModal(b)" title="Click to view and edit book notes">
          <div class="notes-preview-head">
            <el-icon><Notebook /></el-icon>
            <span>Book Summary & Notes</span>
          </div>
          <p class="notes-preview-text">{{ b.notes }}</p>
        </div>

        <!-- Footer Actions -->
        <div class="card-actions">
          <div class="left-actions">
            <el-button size="small" type="success" plain round @click="openPageModal(b)">
              Update Page
            </el-button>
            <el-button
              size="small"
              :type="b.notes ? 'warning' : 'default'"
              plain
              round
              @click="openNotesModal(b)"
            >
              <el-icon><Notebook /></el-icon>
              {{ b.notes ? 'Book Notes' : '+ Notes' }}
            </el-button>
            <a v-if="b.url" :href="b.url" target="_blank" rel="noopener noreferrer" class="link-btn">
              <el-button size="small" round plain>
                <el-icon><Link /></el-icon> Book Link
              </el-button>
            </a>
          </div>

          <div class="right-actions">
            <el-dropdown trigger="click" @command="(cmd: string) => handleCardAction(cmd, b)">
              <el-button size="small" circle>
                <el-icon><MoreFilled /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="notes">Book Summary & Notes</el-dropdown-item>
                  <el-dropdown-item command="edit">Edit</el-dropdown-item>
                  <el-dropdown-item command="status_reading" v-if="b.status !== 'READING'">Mark as: Reading</el-dropdown-item>
                  <el-dropdown-item command="status_completed" v-if="b.status !== 'COMPLETED'">Mark as: Completed</el-dropdown-item>
                  <el-dropdown-item command="status_paused" v-if="b.status !== 'PAUSED'">Pause Reading</el-dropdown-item>
                  <el-dropdown-item command="delete" divided style="color: var(--color-danger)">Delete Book</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </div>
    </div>

    <!-- Create / Edit Book Dialog -->
    <el-dialog
      v-model="showBookDialog"
      :title="isEditMode ? 'Edit Book Details' : 'Add New Book'"
      width="540px"
      destroy-on-close
    >
      <el-form :model="bookForm" label-position="top">
        <el-form-item label="Book Title" required>
          <el-input v-model="bookForm.title" placeholder="e.g. Clean Code, Designing Data-Intensive Applications..." />
        </el-form-item>

        <div class="form-row-2">
          <el-form-item label="Author">
            <el-input v-model="bookForm.author" placeholder="e.g. Robert C. Martin, Martin Kleppmann..." />
          </el-form-item>
          <el-form-item label="Category">
            <el-input v-model="bookForm.category" placeholder="e.g. Technology, Skills, Mindset..." />
          </el-form-item>
        </div>

        <div class="form-row-2">
          <el-form-item label="ISBN">
            <el-input v-model="bookForm.isbn" placeholder="e.g. 978-0132350884" />
          </el-form-item>
          <el-form-item label="Reference URL">
            <el-input v-model="bookForm.url" placeholder="https://..." />
          </el-form-item>
        </div>

        <div class="form-row-2">
          <el-form-item label="Reading Status">
            <el-select v-model="bookForm.status" style="width: 100%">
              <el-option label="Want to Read" value="WANT_TO_READ" />
              <el-option label="Reading" value="READING" />
              <el-option label="Completed" value="COMPLETED" />
              <el-option label="Paused" value="PAUSED" />
              <el-option label="Dropped" value="DROPPED" />
            </el-select>
          </el-form-item>
          <el-form-item label="Linked Goal">
            <el-select v-model="bookForm.goalId" placeholder="Select goal (optional)" clearable filterable style="width: 100%">
              <el-option v-for="g in goalOptions" :key="g.id" :label="g.title" :value="g.id" />
            </el-select>
          </el-form-item>
        </div>

        <div class="form-row-2">
          <el-form-item label="Current Page">
            <el-input-number v-model="bookForm.currentPage" :min="0" style="width: 100%" />
          </el-form-item>
          <el-form-item label="Total Pages">
            <el-input-number v-model="bookForm.totalPages" :min="1" style="width: 100%" />
          </el-form-item>
        </div>

        <div class="form-row-2">
          <el-form-item label="Start Date">
            <el-date-picker v-model="bookForm.startDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
          </el-form-item>
          <el-form-item label="Target Date">
            <el-date-picker v-model="bookForm.targetDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
          </el-form-item>
        </div>

        <el-form-item label="Notes & Short Quotes">
          <el-input
            v-model="bookForm.notes"
            type="textarea"
            :autosize="{ minRows: 2, maxRows: 6 }"
            placeholder="Record ideas and takeaways from the book..."
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showBookDialog = false">Cancel</el-button>
          <el-button type="primary" :loading="savingBook" @click="saveBook">
            {{ isEditMode ? 'Save Changes' : 'Add Book' }}
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- Quick Page Update Dialog -->
    <el-dialog
      v-model="showPageDialog"
      title="Update Reading Progress"
      width="420px"
      destroy-on-close
    >
      <div v-if="selectedBookForPage" class="page-dialog-content">
        <h4 class="dialog-book-title">{{ selectedBookForPage.title }}</h4>
        <div class="counter-inputs">
          <div class="form-item">
            <label>Current Page:</label>
            <el-input-number
              v-model="progressCurrentPage"
              :min="0"
              :max="progressTotalPages || 99999"
              style="width: 100%"
            />
          </div>
          <div class="form-item">
            <label>Total Pages:</label>
            <el-input-number
              v-model="progressTotalPages"
              :min="1"
              style="width: 100%"
            />
          </div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showPageDialog = false">Cancel</el-button>
          <el-button type="primary" :loading="savingPage" @click="savePage">Save Progress</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- Book Summary & Notes Dialog -->
    <el-dialog
      v-model="showNotesDialog"
      :title="`Book Summary & Notes: ${selectedBookForNotes?.title || ''}`"
      width="720px"
      destroy-on-close
      class="book-notes-dialog"
    >
      <div v-if="selectedBookForNotes" class="book-notes-content">
        <div class="notes-info-bar">
          <div class="info-left">
            <span v-if="selectedBookForNotes.author" class="author-pill">
              <el-icon><Document /></el-icon> {{ selectedBookForNotes.author }}
            </span>
            <span class="pages-pill">
              <el-icon><Reading /></el-icon> Progress: {{ selectedBookForNotes.currentPage || 0 }}/{{ selectedBookForNotes.totalPages || '?' }} pages ({{ selectedBookForNotes.progressPercent || 0 }}%)
            </span>
          </div>
          <div class="template-actions">
            <el-button size="small" text type="success" @click="insertBookTemplate">
              Insert Template
            </el-button>
            <el-button size="small" text @click="copyNotesToClipboard">
              Copy
            </el-button>
          </div>
        </div>

        <div class="notes-form-item">
          <el-input
            v-model="bookNotesText"
            type="textarea"
            :autosize="{ minRows: 10, maxRows: 26 }"
            placeholder="Write a summary of the book, key takeaways, favorite quotes, or action items..."
            class="notes-textarea"
          />
        </div>
        <div class="notes-char-count">
          <span>{{ bookNotesText ? bookNotesText.length : 0 }} characters</span>
          <span>Unlimited notes</span>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showNotesDialog = false">Close</el-button>
          <el-button type="primary" :loading="savingNotes" @click="saveBookNotes">
            Save Notes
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
  Reading,
  Timer,
  Plus,
  Search,
  Document,
  Calendar,
  Link,
  MoreFilled,
  Notebook
} from '@element-plus/icons-vue'
import { learningApi } from '@/api/learningApi'
import { goalApi } from '@/api/goalApi'
import type { Book, BookRequest, BookStatus } from '@/types/learning'
import type { Goal } from '@/types/goal'

const loading = ref(false)
const books = ref<Book[]>([])
const goalOptions = ref<Goal[]>([])

const selectedStatus = ref<string>('')
const searchKeyword = ref<string>('')

const STORAGE_KEY = 'lifeos_books_display_mode'
const displayMode = ref<'grid' | 'kanban'>(
  (localStorage.getItem(STORAGE_KEY) as 'grid' | 'kanban') || 'grid'
)

function setDisplayMode(mode: 'grid' | 'kanban') {
  displayMode.value = mode
  localStorage.setItem(STORAGE_KEY, mode)
}

const kanbanColumns: { status: BookStatus; label: string; dotClass: string }[] = [
  { status: 'WANT_TO_READ', label: 'Want to Read', dotClass: 'dot-slate' },
  { status: 'READING', label: 'Reading', dotClass: 'dot-blue' },
  { status: 'PAUSED', label: 'Paused', dotClass: 'dot-amber' },
  { status: 'COMPLETED', label: 'Completed', dotClass: 'dot-green' }
]

const dragOverStatus = ref<BookStatus | null>(null)
const draggedBookId = ref<string | null>(null)

function booksByStatus(status: BookStatus) {
  return books.value.filter(b => b.status === status)
}

function onDragStart(e: DragEvent, book: Book) {
  draggedBookId.value = book.id
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', book.id)
  }
}

async function onDropBook(e: DragEvent, targetStatus: BookStatus) {
  dragOverStatus.value = null
  const bookId = draggedBookId.value || e.dataTransfer?.getData('text/plain')
  draggedBookId.value = null
  if (!bookId) return
  const book = books.value.find(b => b.id === bookId)
  if (!book || book.status === targetStatus) return
  try {
    await learningApi.updateBookStatus(bookId, targetStatus)
    ElMessage.success('Book status updated')
    await loadBooks()
  } catch (err: any) {
    ElMessage.error(err.response?.data?.message || 'Failed to update status')
  }
}

const showBookDialog = ref(false)
const isEditMode = ref(false)
const editingBookId = ref<string | null>(null)
const savingBook = ref(false)

const showPageDialog = ref(false)
const selectedBookForPage = ref<Book | null>(null)
const progressCurrentPage = ref<number>(0)
const progressTotalPages = ref<number | undefined>(undefined)
const savingPage = ref(false)

const showNotesDialog = ref(false)
const selectedBookForNotes = ref<Book | null>(null)
const bookNotesText = ref('')
const savingNotes = ref(false)

const bookForm = ref<BookRequest>({
  title: '',
  author: '',
  description: '',
  isbn: '',
  category: '',
  url: '',
  status: 'WANT_TO_READ',
  totalPages: undefined,
  currentPage: 0,
  startDate: '',
  targetDate: '',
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

const getStatusTagType = (status: BookStatus): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  switch (status) {
    case 'READING': return 'primary'
    case 'COMPLETED': return 'success'
    case 'WANT_TO_READ': return 'info'
    case 'PAUSED': return 'warning'
    case 'DROPPED': return 'danger'
    default: return 'info'
  }
}

const getStatusLabel = (status: BookStatus): string => {
  switch (status) {
    case 'READING': return 'Reading'
    case 'COMPLETED': return 'Completed'
    case 'WANT_TO_READ': return 'Want to Read'
    case 'PAUSED': return 'Paused'
    case 'DROPPED': return 'Dropped'
    default: return status
  }
}

const loadBooks = async () => {
  loading.value = true
  try {
    const res = await learningApi.getBooks({
      status: (selectedStatus.value as BookStatus) || undefined,
      keyword: searchKeyword.value?.trim() || undefined,
      size: 100
    })
    books.value = res.content || []
  } catch (err) {
    console.error('Failed to load books', err)
    ElMessage.error('Unable to load books')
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
    loadBooks()
  }, 250)
}

const openCreateModal = () => {
  isEditMode.value = false
  editingBookId.value = null
  bookForm.value = {
    title: '',
    author: '',
    description: '',
    isbn: '',
    category: '',
    url: '',
    status: 'WANT_TO_READ',
    totalPages: undefined,
    currentPage: 0,
    startDate: '',
    targetDate: '',
    goalId: undefined,
    notes: ''
  }
  showBookDialog.value = true
}

const openEditModal = (b: Book) => {
  isEditMode.value = true
  editingBookId.value = b.id
  bookForm.value = {
    title: b.title,
    author: b.author || '',
    description: b.description || '',
    isbn: b.isbn || '',
    category: b.category || '',
    url: b.url || '',
    status: b.status,
    totalPages: b.totalPages || undefined,
    currentPage: b.currentPage || 0,
    startDate: b.startDate || '',
    targetDate: b.targetDate || '',
    goalId: b.goalId || undefined,
    notes: b.notes || ''
  }
  showBookDialog.value = true
}

const saveBook = async () => {
  if (!bookForm.value.title.trim()) {
    ElMessage.warning('Please enter the book title')
    return
  }
  if (
    bookForm.value.totalPages != null &&
    bookForm.value.currentPage != null &&
    bookForm.value.currentPage > bookForm.value.totalPages
  ) {
    ElMessage.warning('Current page cannot exceed total pages')
    return
  }

  savingBook.value = true
  try {
    if (isEditMode.value && editingBookId.value) {
      await learningApi.updateBook(editingBookId.value, bookForm.value)
      ElMessage.success('Book updated!')
    } else {
      await learningApi.addBook(bookForm.value)
      ElMessage.success('Book added!')
    }
    showBookDialog.value = false
    await loadBooks()
  } catch (err: any) {
    console.error('Failed to save book', err)
    ElMessage.error(err.response?.data?.message || 'Failed to save book')
  } finally {
    savingBook.value = false
  }
}

const openPageModal = (b: Book) => {
  selectedBookForPage.value = b
  progressCurrentPage.value = b.currentPage || 0
  progressTotalPages.value = b.totalPages || undefined
  showPageDialog.value = true
}

const savePage = async () => {
  if (!selectedBookForPage.value) return
  if (
    progressTotalPages.value != null &&
    progressCurrentPage.value > progressTotalPages.value
  ) {
    ElMessage.warning('Current page cannot exceed total pages')
    return
  }

  savingPage.value = true
  try {
    await learningApi.updateReadingProgress(
      selectedBookForPage.value.id,
      progressCurrentPage.value,
      progressTotalPages.value
    )
    ElMessage.success('Reading progress updated!')
    showPageDialog.value = false
    await loadBooks()
  } catch (err: any) {
    console.error('Failed to update page', err)
    ElMessage.error(err.response?.data?.message || 'Failed to update page')
  } finally {
    savingPage.value = false
  }
}

const openNotesModal = (b: Book) => {
  selectedBookForNotes.value = b
  bookNotesText.value = b.notes || ''
  showNotesDialog.value = true
}

const insertBookTemplate = () => {
  const template = `🌟 BOOK OVERVIEW & REVIEW:
- 

💡 KEY TAKEAWAYS:
1. 
2. 
3. 

💬 FAVORITE QUOTES:
- "..."

🚀 ACTION ITEMS / PRACTICE:
- `
  if (!bookNotesText.value.trim()) {
    bookNotesText.value = template
  } else {
    bookNotesText.value = bookNotesText.value + '\n\n' + template
  }
}

const copyNotesToClipboard = async () => {
  if (!bookNotesText.value) {
    ElMessage.info('No notes to copy')
    return
  }
  try {
    await navigator.clipboard.writeText(bookNotesText.value)
    ElMessage.success('Notes copied to clipboard!')
  } catch {
    ElMessage.error('Failed to copy notes')
  }
}

const saveBookNotes = async () => {
  if (!selectedBookForNotes.value) return
  savingNotes.value = true
  try {
    const updated = await learningApi.updateBookNotes(
      selectedBookForNotes.value.id,
      bookNotesText.value
    )
    selectedBookForNotes.value.notes = updated.notes
    const found = books.value.find(b => b.id === updated.id)
    if (found) found.notes = updated.notes
    ElMessage.success('Book notes saved!')
    showNotesDialog.value = false
  } catch (err: any) {
    console.error('Failed to save book notes', err)
    ElMessage.error(err.response?.data?.message || 'Failed to save notes')
  } finally {
    savingNotes.value = false
  }
}

const handleCardAction = async (command: string, b: Book) => {
  if (command === 'notes') {
    openNotesModal(b)
  } else if (command === 'edit') {
    openEditModal(b)
  } else if (command.startsWith('status_')) {
    const newStatus = command.replace('status_', '').toUpperCase() as BookStatus
    try {
      await learningApi.updateBookStatus(b.id, newStatus)
      ElMessage.success('Reading status updated')
      await loadBooks()
    } catch (err: any) {
      ElMessage.error(err.response?.data?.message || 'Failed to update status')
    }
  } else if (command === 'delete') {
    try {
      await ElMessageBox.confirm(
        `Are you sure you want to delete "${b.title}"? Recorded study session history will be preserved.`,
        'Confirm Delete',
        {
          confirmButtonText: 'Delete',
          cancelButtonText: 'Cancel',
          type: 'warning'
        }
      )
      await learningApi.deleteBook(b.id)
      ElMessage.success('Book deleted')
      await loadBooks()
    } catch {
      // User cancelled
    }
  }
}

onMounted(() => {
  loadBooks()
  loadGoals()
})
</script>

<style scoped lang="scss">
.books-page {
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

.books-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 20px;

  .empty-state {
    grid-column: 1 / -1;
    padding: 60px 0;
  }

  .book-card {
    background: var(--app-card-bg, var(--el-color-white));
    border: 1px solid var(--app-card-border, var(--color-border));
    border-radius: 14px;
    padding: 18px;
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
      border-color: rgba(16, 185, 129, 0.35);

      .book-spine {
        transform: rotate(-1.5deg) translateY(-2px);
      }
    }

    .card-body-wrap {
      display: flex;
      gap: 16px;
      margin-bottom: 14px;

      .book-spine {
        width: 60px;
        background: linear-gradient(145deg, var(--color-success) 0%, var(--color-primary-hover) 100%);
        border-radius: 6px;
        padding: 10px 4px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        color: var(--el-color-white);
        flex-shrink: 0;
        box-shadow: 2px 2px 6px rgba(0, 0, 0, 0.1);
        transition: transform var(--dur-base) var(--ease-out);

        .spine-icon {
          font-size: 20px;
        }

        .category-name {
          font-size: 10px;
          writing-mode: vertical-rl;
          text-orientation: mixed;
          letter-spacing: 1px;
          opacity: 0.9;
          max-height: 80px;
          overflow: hidden;
        }
      }

      .book-details {
        flex: 1;

        .title-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 10px;
          margin-bottom: 4px;

          .book-title {
            margin: 0;
            font-size: 16px;
            font-weight: 700;
            color: var(--app-text, #1e293b);
            line-height: 1.3;
          }
        }

        .book-author {
          font-size: 12px;
          color: var(--app-text-muted, #64748b);
          display: block;
          margin-bottom: 6px;
        }

        .book-desc {
          font-size: 13px;
          color: var(--app-text, var(--color-text-secondary));
          margin: 0 0 10px 0;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .reading-progress-wrap {
          background: var(--app-bg-secondary, var(--color-surface-secondary));
          padding: 8px 10px;
          border-radius: 6px;
          margin-bottom: 10px;

          .prog-labels {
            display: flex;
            justify-content: space-between;
            font-size: 12px;
            color: var(--app-text, var(--color-text-secondary));
            margin-bottom: 4px;

            .prog-percent {
              font-weight: 700;
              color: var(--color-success);
            }
          }

          .no-pages-info {
            font-size: 11px;
            color: var(--app-text-muted, var(--color-text-muted));
            text-align: center;
          }
        }

        .book-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          font-size: 11px;
          color: var(--app-text-muted, #64748b);

          .meta-item {
            display: flex;
            align-items: center;
            gap: 4px;
          }
        }
      }
    }

    .card-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 12px;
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

.book-notes-preview {
  background: var(--app-bg-secondary, var(--color-surface-secondary));
  border: 1px dashed var(--app-card-border, var(--color-border));
  border-radius: 8px;
  padding: 10px 12px;
  margin-bottom: 12px;
  cursor: pointer;
  transition: transform var(--dur-fast) var(--ease-out),
              background-color var(--dur-fast) var(--ease-out),
              border-color var(--dur-fast) var(--ease-out),
              box-shadow var(--dur-fast) var(--ease-out);

  &:hover {
    border-color: var(--color-success);
    background: rgba(16, 185, 129, 0.05);
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(16, 185, 129, 0.08);
  }

  .notes-preview-head {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    font-weight: 600;
    color: var(--color-primary-hover);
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

.book-notes-dialog {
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
      .author-pill, .pages-pill {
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

.page-dialog-content {
  .dialog-book-title {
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
  .books-page {
    padding: 14px;
  }
  .books-grid {
    grid-template-columns: 1fr;
  }
  .form-row-2 {
    grid-template-columns: 1fr;
  }
  .filter-card {
    flex-direction: column;
    align-items: stretch;
    .search-inputs {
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

  &.col-reading {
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
