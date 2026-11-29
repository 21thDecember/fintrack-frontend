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
          <h1 class="page-title">Tổng kết & Đánh giá Tuần</h1>
          <el-tag
            :type="currentReview?.status === 'COMPLETED' ? 'success' : 'info'"
            round
            effect="dark"
            class="status-tag"
          >
            {{ currentReview?.status === 'COMPLETED' ? 'Đã hoàn thành' : 'Bản nháp (Draft)' }}
          </el-tag>
        </div>
        <p class="page-desc">Dừng lại để nhìn nhận những gì đã làm tốt, rút ra bài học và định hình tuần tiếp theo.</p>
      </div>

      <div class="top-controls">
        <el-button circle size="small" @click="changeWeek(-1)">
          <el-icon><ArrowLeft /></el-icon>
        </el-button>
        <span class="week-label">{{ weekRangeFormatted }}</span>
        <el-button circle size="small" @click="changeWeek(1)">
          <el-icon><ArrowRight /></el-icon>
        </el-button>
        <el-button size="small" plain @click="goToCurrentWeek">Tuần này</el-button>
        <el-button size="small" @click="historyDrawerVisible = true">
          <el-icon><Clock /></el-icon>
          Lịch sử
        </el-button>
      </div>
    </div>

    <!-- Weekly Summary KPI Metrics -->
    <div v-loading="loadingSummary" class="stats-row">
      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-title">Nhật ký trong tuần</span>
          <div class="stat-icon-wrapper journal-icon">
            <el-icon><EditPen /></el-icon>
          </div>
        </div>
        <div class="stat-value-group">
          <span class="stat-value">{{ weeklySummary?.journalDaysCount ?? 0 }} / 7 <small>ngày</small></span>
          <span class="stat-subtext">Đã ghi lại hoạt động</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-title">Tâm trạng & Năng lượng</span>
          <div class="stat-icon-wrapper mood-icon">
            <span class="emoji-icon">😊</span>
          </div>
        </div>
        <div class="stat-value-group">
          <span class="stat-value">
            {{ weeklySummary?.averageMood ? weeklySummary.averageMood + ' / 5' : '--' }}
          </span>
          <span class="stat-subtext">
            Năng lượng: {{ weeklySummary?.averageEnergy ? weeklySummary.averageEnergy + ' / 5' : '--' }}
          </span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-title">Công việc hoàn thành</span>
          <div class="stat-icon-wrapper task-icon">
            <el-icon><CircleCheck /></el-icon>
          </div>
        </div>
        <div class="stat-value-group">
          <span class="stat-value">{{ weeklySummary?.completedTasksCount ?? 0 }} <small>tasks</small></span>
          <span class="stat-subtext">Tổng hạn tuần: {{ weeklySummary?.totalTasksCount ?? 0 }} tasks</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-title">Điểm danh thói quen</span>
          <div class="stat-icon-wrapper habit-icon">
            <el-icon><Timer /></el-icon>
          </div>
        </div>
        <div class="stat-value-group">
          <span class="stat-value">{{ weeklySummary?.habitCheckinsCount ?? 0 }} <small>lượt</small></span>
          <span class="stat-subtext">Duy trì sự nhất quán</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span class="stat-title">Tài chính trong tuần</span>
          <div class="stat-icon-wrapper finance-icon">
            <span class="emoji-icon">💰</span>
          </div>
        </div>
        <div class="stat-value-group">
          <span class="stat-value expense-text">
            -{{ formatCurrency(weeklySummary?.totalExpense ?? 0) }}
          </span>
          <span class="stat-subtext income-text">
            Thu: +{{ formatCurrency(weeklySummary?.totalIncome ?? 0) }}
          </span>
        </div>
      </div>
    </div>

    <!-- Structured Weekly Review Workspace -->
    <div v-loading="loadingReview" class="review-workspace-card">
      <!-- Toolbar Header -->
      <div class="workspace-head">
        <div class="head-left">
          <div class="title-group">
            <span class="section-icon">📋</span>
            <span class="section-heading">Phiếu đánh giá tuần (Weekly Review)</span>
          </div>
          <span v-if="currentReview?.completedAt" class="completed-time-badge">
            <el-icon><Check /></el-icon>
            Hoàn thành lúc {{ formatCompletedTime(currentReview.completedAt) }}
          </span>
        </div>

        <div class="head-actions">
          <!-- View Mode Toggle -->
          <el-radio-group v-model="viewMode" size="small" class="view-mode-toggle">
            <el-radio-button label="edit">
              <el-icon><EditPen /></el-icon>
              Soạn thảo
            </el-radio-button>
            <el-radio-button label="preview">
              <el-icon><Document /></el-icon>
              Xem trước
            </el-radio-button>
          </el-radio-group>

          <!-- Action buttons -->
          <el-tooltip content="Nạp lại khung mẫu chuẩn theo câu hỏi phản tư" placement="top">
            <el-button size="small" plain @click="handleResetTemplate">
              <el-icon><RefreshRight /></el-icon>
              Nạp mẫu chuẩn
            </el-button>
          </el-tooltip>

          <el-tooltip content="Tự động điền số liệu tài chính, thói quen, tâm trạng tuần vào mẫu" placement="top">
            <el-button size="small" type="primary" plain @click="autoPopulateStats">
              <el-icon><MagicStick /></el-icon>
              Tự động điền số liệu
            </el-button>
          </el-tooltip>

          <el-tooltip content="Sao chép toàn bộ nội dung Markdown để xuất ra Notion, Obsidian..." placement="top">
            <el-button size="small" plain @click="copyMarkdown">
              <el-icon><CopyDocument /></el-icon>
              Sao chép Markdown
            </el-button>
          </el-tooltip>
        </div>
      </div>

      <!-- Markdown Quick Toolbar (in edit mode) -->
      <div v-if="viewMode === 'edit'" class="markdown-quick-toolbar">
        <div class="toolbar-tools">
          <span class="toolbar-hint">Định dạng nhanh:</span>
          <button type="button" class="tool-btn" title="Tiêu đề 1" @click="insertFormat('# ', '')">H1</button>
          <button type="button" class="tool-btn" title="Tiêu đề 2" @click="insertFormat('## ', '')">H2</button>
          <button type="button" class="tool-btn" title="Tiêu đề 3" @click="insertFormat('### ', '')">H3</button>
          <span class="tool-divider"></span>
          <button type="button" class="tool-btn bold-btn" title="In đậm" @click="insertFormat('**', '**')">B</button>
          <button type="button" class="tool-btn" title="Danh sách gạch đầu dòng" @click="insertFormat('- ', '')">• List</button>
          <button type="button" class="tool-btn" title="Danh sách số" @click="insertFormat('1. ', '')">1. List</button>
          <button type="button" class="tool-btn" title="Đường kẻ ngang" @click="insertFormat('\n---\n', '')">— Phân cách</button>
        </div>
        <div class="text-counts">
          <span>{{ wordCount }} từ</span>
          <span>•</span>
          <span>{{ charCount }} ký tự</span>
        </div>
      </div>

      <!-- Editor / Preview Body -->
      <div class="workspace-body">
        <!-- Editor Mode -->
        <div v-if="viewMode === 'edit'" class="editor-container">
          <textarea
            ref="editorTextareaRef"
            v-model="reviewForm.content"
            class="markdown-textarea"
            placeholder="Viết đánh giá tuần của bạn ở đây theo định dạng Markdown..."
            rows="24"
            spellcheck="false"
          ></textarea>
          <div class="editor-footer-hint">
            <span>💡 Mẹo: Bạn có thể nhập thêm các mục tự do hoặc dùng <strong>"Tự động điền số liệu"</strong> để lấy dữ liệu từ hệ thống.</span>
          </div>
        </div>

        <!-- Preview Mode -->
        <div v-else class="preview-container">
          <div class="markdown-preview" v-html="renderedMarkdownHtml"></div>
        </div>
      </div>

      <!-- Action Footer -->
      <div class="form-actions-footer">
        <div class="footer-left">
          <el-popconfirm
            v-if="currentReview?.id"
            title="Bạn có chắc muốn xóa bản review tuần này không?"
            confirm-button-text="Xóa"
            cancel-button-text="Hủy"
            confirm-button-type="danger"
            @confirm="deleteReview"
          >
            <template #reference>
              <el-button type="danger" plain round :loading="saving">
                Xóa review
              </el-button>
            </template>
          </el-popconfirm>
        </div>

        <div class="footer-right">
          <el-button round :loading="saving" @click="saveReview('DRAFT')">
            Lưu nháp
          </el-button>
          <el-button
            type="success"
            round
            :icon="Check"
            :loading="saving"
            @click="saveReview('COMPLETED')"
          >
            Hoàn thành Review
          </el-button>
        </div>
      </div>
    </div>

    <!-- History Drawer -->
    <el-drawer
      v-model="historyDrawerVisible"
      title="Lịch sử các tuần đã review"
      direction="rtl"
      size="380px"
    >
      <div v-loading="loadingHistory" class="history-list">
        <div v-if="historyList.length === 0" class="empty-history">
          <el-empty description="Chưa có bản review nào trong lịch sử" />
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
              {{ item.status === 'COMPLETED' ? 'Đã xong' : 'Nháp' }}
            </el-tag>
          </div>
          <p v-if="item.summary" class="hist-summary">{{ truncateText(item.summary, 100) }}</p>
          <p v-else class="hist-summary empty-sum">Chưa có tóm tắt</p>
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
  Document,
  RefreshRight,
  MagicStick,
  CopyDocument
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { reviewApi } from '@/api/reviewApi'
import type { WeeklyReview, WeeklyReviewRequest, WeeklySummary } from '@/types/review'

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

const viewMode = ref<'edit' | 'preview'>('edit')
const editorTextareaRef = ref<HTMLTextAreaElement | null>(null)

const reviewForm = reactive<WeeklyReviewRequest>({
  weekStartDate: selectedMondayStr.value,
  summary: '',
  content: '',
  status: 'DRAFT'
})

// Counts
const wordCount = computed(() => {
  const text = reviewForm.content || ''
  const words = text.trim().split(/\s+/)
  return words.length === 1 && words[0] === '' ? 0 : words.length
})

const charCount = computed(() => {
  return (reviewForm.content || '').length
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

function generateDefaultTemplate(mondayStr: string): string {
  const m = new Date(mondayStr)
  const s = new Date(mondayStr)
  s.setDate(s.getDate() + 6)
  const weekNum = getWeekNumber(m)
  const dStart = `${String(m.getDate()).padStart(2, '0')}/${String(m.getMonth() + 1).padStart(2, '0')}/${m.getFullYear()}`
  const dEnd = `${String(s.getDate()).padStart(2, '0')}/${String(s.getMonth() + 1).padStart(2, '0')}/${s.getFullYear()}`

  return `# Weekly Review

**Week:** Tuần ${weekNum}
**Date:** ${dStart} - ${dEnd}

## 1. Weekly Summary
- Tuần này của tôi diễn ra như thế nào?
- 3 từ mô tả tuần này:
- Sự kiện đáng nhớ nhất:

## 2. Wins
- Những điều tôi đã hoàn thành:
- Điều khiến tôi tự hào:
- Thói quen tôi đã duy trì:

## 3. Lessons Learned
- Những điều tôi chưa làm tốt:
- Tôi đã trì hoãn điều gì?
- Nguyên nhân:
- Bài học rút ra:

## 4. Health & Wellbeing
- Sleep:
- Exercise:
- Nutrition:
- Mental state:
- Screen time:

## 6. Financial Review
- Total income:
- Total expenses:
- Biggest expense:
- Unnecessary expenses:
- Financial lesson:

## 7. Self-Improvement
- Keep:
- Stop:
- Start:

## 8. Next Week
### My 3 priorities
1.
2.
3.

## 9. Reflection
- Tôi đang trở thành người như thế nào?
- Tôi có đang sống đúng với những giá trị của mình?
- Điều gì tôi cần nhắc nhở bản thân trong tuần tới?`
}

function getCurrentMondayIso(): string {
  const d = new Date()
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1) // adjust when day is sunday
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
    return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')} ngày ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`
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
  reviewForm.weekStartDate = selectedMondayStr.value
  loadWeekData()
}

function goToCurrentWeek() {
  selectedMondayStr.value = getCurrentMondayIso()
  reviewForm.weekStartDate = selectedMondayStr.value
  loadWeekData()
}

function selectHistoryWeek(mondayStr: string) {
  selectedMondayStr.value = mondayStr
  reviewForm.weekStartDate = mondayStr
  historyDrawerVisible.value = false
  loadWeekData()
}

async function loadWeekData() {
  loadingReview.value = true
  loadingSummary.value = true

  try {
    const [revRes, sumRes] = await Promise.all([
      reviewApi.getReviewByWeek(selectedMondayStr.value),
      reviewApi.getWeeklySummary(selectedMondayStr.value)
    ])

    currentReview.value = revRes
    weeklySummary.value = sumRes

    if (revRes && revRes.content && revRes.content.trim().length > 0) {
      reviewForm.content = revRes.content
      reviewForm.summary = revRes.summary || ''
      reviewForm.status = revRes.status || 'DRAFT'
    } else if (revRes && revRes.summary && revRes.summary.trim().length > 0) {
      // Migrate previous summary format if existing
      reviewForm.content = `${generateDefaultTemplate(selectedMondayStr.value)}\n\n### Ghi chú cũ:\n${revRes.summary}`
      reviewForm.summary = revRes.summary
      reviewForm.status = revRes.status || 'DRAFT'
    } else {
      // Default template for the week
      reviewForm.content = generateDefaultTemplate(selectedMondayStr.value)
      reviewForm.summary = ''
      reviewForm.status = 'DRAFT'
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

// Reset / Load default template
async function handleResetTemplate() {
  if (reviewForm.content && reviewForm.content.trim().length > 0) {
    try {
      await ElMessageBox.confirm(
        'Bạn có chắc muốn nạp lại khung mẫu chuẩn? Nội dung hiện tại sẽ được thay thế bằng mẫu mặc định.',
        'Xác nhận nạp mẫu',
        {
          confirmButtonText: 'Đồng ý nạp lại',
          cancelButtonText: 'Hủy',
          type: 'warning'
        }
      )
    } catch {
      return
    }
  }

  reviewForm.content = generateDefaultTemplate(selectedMondayStr.value)
  ElMessage.success('Đã nạp khung mẫu đánh giá tuần thành công!')
}

// Smart Auto-populate Stats
function autoPopulateStats() {
  if (!reviewForm.content || !reviewForm.content.includes('# Weekly Review')) {
    reviewForm.content = generateDefaultTemplate(selectedMondayStr.value)
  }

  let text = reviewForm.content
  const s = weeklySummary.value

  const incomeFormatted = formatCurrency(s?.totalIncome ?? 0)
  const expenseFormatted = formatCurrency(s?.totalExpense ?? 0)

  // Replace Total income:
  text = text.replace(
    /(- Total income:).*$/m,
    `$1 ${incomeFormatted}`
  )

  // Replace Total expenses:
  text = text.replace(
    /(- Total expenses:).*$/m,
    `$1 ${expenseFormatted}`
  )

  // Mental state
  if (s?.averageMood || s?.averageEnergy) {
    const mentalParts: string[] = []
    if (s.averageMood) mentalParts.push(`Tâm trạng ${s.averageMood}/5`)
    if (s.averageEnergy) mentalParts.push(`Năng lượng ${s.averageEnergy}/5`)
    text = text.replace(
      /(- Mental state:).*$/m,
      `$1 ${mentalParts.join(', ')}`
    )
  }

  // Thói quen
  if (s?.habitCheckinsCount && s.habitCheckinsCount > 0) {
    if (text.includes('- Thói quen tôi đã duy trì:')) {
      text = text.replace(
        /(- Thói quen tôi đã duy trì:)\s*$/m,
        `$1 Duy trì ${s.habitCheckinsCount} lượt check-in thói quen`
      )
    }
  }

  // Tasks
  if (s?.completedTasksCount !== undefined && s.completedTasksCount > 0) {
    if (text.includes('- Những điều tôi đã hoàn thành:')) {
      const taskRatio = s.totalTasksCount ? `${s.completedTasksCount}/${s.totalTasksCount}` : `${s.completedTasksCount}`
      text = text.replace(
        /(- Những điều tôi đã hoàn thành:)\s*$/m,
        `$1 Hoàn thành ${taskRatio} công việc mục tiêu`
      )
    }
  }

  reviewForm.content = text
  ElMessage.success('Đã tự động điền các số liệu ghi nhận trong tuần vào phiếu!')
}

// Copy Markdown
async function copyMarkdown() {
  if (!reviewForm.content) {
    ElMessage.warning('Chưa có nội dung để sao chép')
    return
  }
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(reviewForm.content)
    } else {
      const ta = document.createElement('textarea')
      ta.value = reviewForm.content
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    ElMessage.success('Đã sao chép nội dung Markdown vào clipboard!')
  } catch (err) {
    ElMessage.error('Không thể sao chép vào clipboard')
  }
}

// Insert formatting helper
function insertFormat(prefix: string, suffix = '') {
  const textarea = editorTextareaRef.value
  if (!textarea) return

  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const original = reviewForm.content || ''
  const selected = original.substring(start, end)

  const replacement = prefix + (selected || '') + suffix
  reviewForm.content = original.substring(0, start) + replacement + original.substring(end)

  setTimeout(() => {
    textarea.focus()
    const newCursor = start + prefix.length + (selected ? selected.length : 0)
    textarea.setSelectionRange(newCursor, newCursor)
  }, 0)
}

// Save Review
async function saveReview(targetStatus: 'DRAFT' | 'COMPLETED') {
  saving.value = true
  try {
    reviewForm.status = targetStatus

    // Extract a representative short summary for list display
    let summaryText = ''
    if (reviewForm.content) {
      const lines = reviewForm.content.split('\n')
      for (const line of lines) {
        const trimmed = line.trim()
        if (
          trimmed.length > 0 &&
          !trimmed.startsWith('#') &&
          !trimmed.startsWith('**Week') &&
          !trimmed.startsWith('**Date') &&
          !trimmed.startsWith('- Tuần')
        ) {
          summaryText = trimmed.startsWith('- ') ? trimmed.substring(2) : trimmed
          break
        }
      }
    }

    const res = await reviewApi.saveReview({
      weekStartDate: selectedMondayStr.value,
      summary: summaryText,
      content: reviewForm.content,
      status: targetStatus
    })

    currentReview.value = res
    ElMessage.success(targetStatus === 'COMPLETED' ? 'Đã hoàn thành đánh giá tuần!' : 'Đã lưu bản nháp thành công!')
    loadHistory()
  } catch (err: any) {
    ElMessage.error(err.response?.data?.message || 'Có lỗi khi lưu review')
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
    reviewForm.content = generateDefaultTemplate(selectedMondayStr.value)
    reviewForm.summary = ''
    reviewForm.status = 'DRAFT'
    ElMessage.success('Đã xóa review tuần thành công')
    loadHistory()
  } catch (err: any) {
    ElMessage.error(err.response?.data?.message || 'Có lỗi khi xóa review')
  } finally {
    saving.value = false
  }
}

// Markdown Renderer
const renderedMarkdownHtml = computed(() => {
  return renderMarkdown(reviewForm.content || '')
})

function renderMarkdown(md: string): string {
  if (!md || md.trim().length === 0) {
    return '<div class="empty-preview">Chưa có nội dung đánh giá tuần. Hãy bắt đầu viết hoặc bấm "Nạp mẫu chuẩn".</div>'
  }

  // Escape HTML entities to prevent XSS
  const escaped = md
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  const lines = escaped.split('\n')
  const htmlLines: string[] = []
  let inUl = false
  let inOl = false

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i]

    // Bullet point: - Item
    const ulMatch = rawLine.match(/^(\s*)-\s+(.*)$/)
    if (ulMatch) {
      if (inOl) {
        htmlLines.push('</ol>')
        inOl = false
      }
      if (!inUl) {
        htmlLines.push('<ul class="md-ul">')
        inUl = true
      }
      const itemContent = formatInline(ulMatch[2])
      htmlLines.push(`<li class="md-li">${itemContent}</li>`)
      continue
    }

    // Numbered item: 1. Item
    const olMatch = rawLine.match(/^(\s*)\d+\.\s*(.*)$/)
    if (olMatch) {
      if (inUl) {
        htmlLines.push('</ul>')
        inUl = false
      }
      if (!inOl) {
        htmlLines.push('<ol class="md-ol">')
        inOl = true
      }
      const itemContent = formatInline(olMatch[2])
      htmlLines.push(`<li class="md-li">${itemContent}</li>`)
      continue
    }

    // Close any open lists
    if (inUl) {
      htmlLines.push('</ul>')
      inUl = false
    }
    if (inOl) {
      htmlLines.push('</ol>')
      inOl = false
    }

    const trimmed = rawLine.trim()

    // H1: # Title
    if (trimmed.startsWith('# ')) {
      htmlLines.push(`<h1 class="md-h1">${formatInline(trimmed.substring(2))}</h1>`)
      continue
    }

    // H2: ## Title
    if (trimmed.startsWith('## ')) {
      htmlLines.push(`<h2 class="md-h2">${formatInline(trimmed.substring(3))}</h2>`)
      continue
    }

    // H3: ### Title
    if (trimmed.startsWith('### ')) {
      htmlLines.push(`<h3 class="md-h3">${formatInline(trimmed.substring(4))}</h3>`)
      continue
    }

    // Horizontal Rule: ---
    if (trimmed === '---' || trimmed === '***') {
      htmlLines.push('<hr class="md-hr" />')
      continue
    }

    // Empty lines
    if (trimmed === '') {
      htmlLines.push('<div class="md-spacer"></div>')
      continue
    }

    // Regular paragraph
    htmlLines.push(`<p class="md-p">${formatInline(rawLine)}</p>`)
  }

  if (inUl) htmlLines.push('</ul>')
  if (inOl) htmlLines.push('</ol>')

  return htmlLines.join('\n')
}

function formatInline(str: string): string {
  // Bold: **text**
  str = str.replace(/\*\*(.*?)\*\*/g, '<strong class="md-strong">$1</strong>')
  // Italic: *text*
  str = str.replace(/\*(.*?)\*/g, '<em class="md-em">$1</em>')
  // Inline code: `text`
  str = str.replace(/`(.*?)`/g, '<code class="md-code">$1</code>')
  return str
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
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s ease;
  will-change: transform;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.06);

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

      &.journal-icon { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
      &.mood-icon { background: rgba(245, 158, 11, 0.1); }
      &.task-icon { background: rgba(16, 185, 129, 0.1); color: #10b981; }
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
        color: #ef4444;
      }
    }
    .stat-subtext {
      font-size: 12px;
      color: var(--app-text-muted, #94a3b8);

      &.income-text {
        color: #10b981;
        font-weight: 600;
      }
    }
  }
}

/* Review Workspace Card */
.review-workspace-card {
  background: var(--app-card-bg, #ffffff);
  border: 1px solid var(--app-card-border, #e2e8f0);
  border-radius: 16px;
  padding: 22px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.02);
  display: flex;
  flex-direction: column;
  gap: 16px;

  .workspace-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 14px;
    border-bottom: 1px solid var(--app-card-border, #e2e8f0);
    flex-wrap: wrap;
    gap: 12px;

    .head-left {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;

      .title-group {
        display: flex;
        align-items: center;
        gap: 8px;

        .section-icon { font-size: 22px; }
        .section-heading {
          font-size: 17px;
          font-weight: 700;
          color: var(--app-text, #1e293b);
        }
      }

      .completed-time-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 12px;
        color: #10b981;
        font-weight: 600;
        background: rgba(16, 185, 129, 0.1);
        padding: 3px 10px;
        border-radius: 20px;
      }
    }

    .head-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
  }

  /* Quick Formatting Toolbar */
  .markdown-quick-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 12px;
    background: var(--app-bg, #f8fafc);
    border: 1px solid var(--app-card-border, #e2e8f0);
    border-radius: 10px;
    flex-wrap: wrap;
    gap: 8px;

    .toolbar-tools {
      display: flex;
      align-items: center;
      gap: 6px;

      .toolbar-hint {
        font-size: 12px;
        color: var(--app-text-muted, #64748b);
        margin-right: 4px;
      }

      .tool-btn {
        background: var(--app-card-bg, #ffffff);
        border: 1px solid var(--app-card-border, #cbd5e1);
        border-radius: 6px;
        padding: 4px 8px;
        font-size: 12px;
        font-weight: 600;
        color: var(--app-text, #334155);
        cursor: pointer;
        transition: all 0.15s ease;

        &:hover {
          background: #3b82f6;
          color: #ffffff;
          border-color: #3b82f6;
        }

        &.bold-btn {
          font-weight: 800;
        }
      }

      .tool-divider {
        width: 1px;
        height: 16px;
        background: var(--app-card-border, #cbd5e1);
        margin: 0 4px;
      }
    }

    .text-counts {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: var(--app-text-muted, #94a3b8);
    }
  }

  /* Workspace Body */
  .workspace-body {
    width: 100%;
    min-height: 480px;

    .editor-container {
      display: flex;
      flex-direction: column;
      gap: 8px;

      .markdown-textarea {
        width: 100%;
        min-height: 520px;
        padding: 16px 18px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
        font-size: 14px;
        line-height: 1.65;
        color: var(--app-text, #1e293b);
        background: var(--app-bg, #fbfcfe);
        border: 1px solid var(--app-card-border, #cbd5e1);
        border-radius: 12px;
        box-sizing: border-box;
        resize: vertical;
        outline: none;
        transition: border-color 0.2s, box-shadow 0.2s;

        &:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12);
        }
      }

      .editor-footer-hint {
        font-size: 12px;
        color: var(--app-text-muted, #64748b);
        display: flex;
        align-items: center;
        gap: 6px;
      }
    }

    .preview-container {
      background: var(--app-bg, #fbfcfe);
      border: 1px solid var(--app-card-border, #e2e8f0);
      border-radius: 12px;
      padding: 24px 28px;
      min-height: 520px;
      box-sizing: border-box;
      overflow-y: auto;

      .empty-preview {
        color: var(--app-text-muted, #94a3b8);
        font-style: italic;
        text-align: center;
        padding: 60px 20px;
      }
    }
  }

  /* Action Footer */
  .form-actions-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 14px;
    border-top: 1px solid var(--app-card-border, #e2e8f0);
    flex-wrap: wrap;
    gap: 10px;

    .footer-right {
      display: flex;
      gap: 10px;
    }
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
    border-color: #3b82f6;
    transform: translateX(2px);
  }

  &.active {
    border-color: #3b82f6;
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

/* Mobile Responsiveness */
@media (max-width: 900px) {
  .stats-row {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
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

  .review-workspace-card {
    padding: 14px;

    .workspace-head {
      flex-direction: column;
      align-items: stretch;
      .head-actions {
        justify-content: flex-start;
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
}
</style>

<!-- Non-scoped styles for rendered markdown inside .markdown-preview -->
<style lang="scss">
.markdown-preview {
  font-family: inherit;
  color: var(--app-text, #1e293b);
  line-height: 1.68;

  .md-h1 {
    font-size: 24px;
    font-weight: 800;
    margin: 0 0 16px 0;
    color: var(--app-text, #0f172a);
    border-bottom: 2px solid var(--app-card-border, #e2e8f0);
    padding-bottom: 10px;
  }

  .md-h2 {
    font-size: 18px;
    font-weight: 700;
    margin: 24px 0 10px 0;
    color: #2563eb;
    display: flex;
    align-items: center;
    gap: 8px;

    &::before {
      content: '';
      display: inline-block;
      width: 4px;
      height: 18px;
      background: #3b82f6;
      border-radius: 2px;
    }
  }

  .md-h3 {
    font-size: 15px;
    font-weight: 700;
    margin: 16px 0 8px 0;
    color: var(--app-text, #334155);
  }

  .md-p {
    margin: 4px 0;
    font-size: 14px;
  }

  .md-ul, .md-ol {
    margin: 6px 0 14px 20px;
    padding-left: 8px;

    .md-li {
      margin: 4px 0;
      font-size: 14px;
      line-height: 1.6;
    }
  }

  .md-ul {
    list-style-type: disc;
  }

  .md-ol {
    list-style-type: decimal;
  }

  .md-strong {
    font-weight: 700;
    color: var(--app-text, #0f172a);
  }

  .md-em {
    font-style: italic;
    color: var(--app-text-muted, #64748b);
  }

  .md-code {
    background: rgba(59, 130, 246, 0.08);
    color: #2563eb;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 13px;
    font-family: monospace;
  }

  .md-hr {
    border: none;
    border-top: 1px dashed var(--app-card-border, #cbd5e1);
    margin: 20px 0;
  }

  .md-spacer {
    height: 10px;
  }
}
</style>
