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

    <!-- Weekly Summary KPI Metrics Strip -->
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

    <!-- Main Structured Weekly Review Form -->
    <div v-loading="loadingReview" class="review-sections-container">
      <!-- Toolbar Header -->
      <div class="form-header-bar">
        <div class="header-left">
          <span class="header-badge">Tuần {{ currentWeekNumber }}</span>
          <h2 class="form-heading">Phiếu phản tư tuần (Weekly Review)</h2>
          <span v-if="currentReview?.completedAt" class="completed-time-str">
            <el-icon><Check /></el-icon>
            Hoàn thành lúc {{ formatCompletedTime(currentReview.completedAt) }}
          </span>
        </div>

        <div class="header-actions">
          <el-tooltip content="Tự động điền số liệu tài chính, thói quen, tâm trạng đã ghi nhận trong tuần" placement="top">
            <el-button size="small" type="primary" plain @click="autoPopulateStats">
              <el-icon><MagicStick /></el-icon>
              Tự động điền số liệu
            </el-button>
          </el-tooltip>

          <el-tooltip content="Xuất và sao chép toàn bộ nội dung thành file Markdown chuẩn" placement="top">
            <el-button size="small" plain @click="copyMarkdown">
              <el-icon><CopyDocument /></el-icon>
              Sao chép Markdown
            </el-button>
          </el-tooltip>

          <el-tooltip content="Xóa trắng các ô nhập để viết lại từ đầu" placement="top">
            <el-button size="small" plain @click="handleClearForm">
              <el-icon><RefreshRight /></el-icon>
              Làm mới ô nhập
            </el-button>
          </el-tooltip>
        </div>
      </div>

      <!-- Section 1: Weekly Summary -->
      <div class="section-card">
        <div class="section-card-head">
          <div class="sec-title-group">
            <span class="sec-icon">🌟</span>
            <span class="sec-title">1. Weekly Summary (Tổng kết tuần)</span>
          </div>
          <span class="sec-hint">Nhìn lại tổng thể bức tranh toàn cảnh 7 ngày qua</span>
        </div>

        <div class="section-card-body">
          <div class="field-item">
            <label class="field-label">Tuần này của tôi diễn ra như thế nào?</label>
            <el-input
              v-model="formData.summaryOverview"
              type="textarea"
              :rows="3"
              placeholder="Tóm tắt ngắn gọn nhịp sống, cảm nhận chung và diễn biến chính của tuần vừa qua..."
            />
          </div>

          <div class="fields-grid-2">
            <div class="field-item">
              <label class="field-label">3 từ mô tả tuần này:</label>
              <el-input
                v-model="formData.threeWords"
                placeholder="VD: Bận rộn, Năng suất, Bình yên..."
              />
            </div>
            <div class="field-item">
              <label class="field-label">Sự kiện đáng nhớ nhất:</label>
              <el-input
                v-model="formData.memorableEvent"
                placeholder="Khoảnh khắc, cuộc gặp gỡ hoặc sự kiện nổi bật nhất trong tuần..."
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
            <span class="sec-title">2. Wins (Điểm sáng & Thành tựu)</span>
          </div>
          <span class="sec-hint">Ghi nhận những nỗ lực và kết quả tích cực đã đạt được</span>
        </div>

        <div class="section-card-body">
          <div class="field-item">
            <label class="field-label">Những điều tôi đã hoàn thành:</label>
            <el-input
              v-model="formData.completedThings"
              type="textarea"
              :rows="2"
              placeholder="Những dự án, công việc lớn nhỏ hoặc mục tiêu bạn đã giải quyết dứt điểm..."
            />
          </div>

          <div class="fields-grid-2">
            <div class="field-item">
              <label class="field-label">Điều khiến tôi tự hào:</label>
              <el-input
                v-model="formData.proudOf"
                placeholder="Một quyết định đúng đắn, nỗ lực vượt qua khó khăn hoặc sự kiên trì..."
              />
            </div>
            <div class="field-item">
              <label class="field-label">Thói quen tôi đã duy trì:</label>
              <el-input
                v-model="formData.habitsMaintained"
                placeholder="Thói quen tốt bạn đã giữ vững và thực hiện đều đặn trong tuần..."
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Section 3: Lessons Learned -->
      <div class="section-card">
        <div class="section-card-head">
          <div class="sec-title-group">
            <span class="sec-icon">💡</span>
            <span class="sec-title">3. Lessons Learned (Bài học kinh nghiệm)</span>
          </div>
          <span class="sec-hint">Thành thật nhìn nhận thiếu sót để rút kinh nghiệm sâu sắc</span>
        </div>

        <div class="section-card-body">
          <div class="fields-grid-2">
            <div class="field-item">
              <label class="field-label">Những điều tôi chưa làm tốt:</label>
              <el-input
                v-model="formData.notDoneWell"
                type="textarea"
                :rows="2"
                placeholder="Kế hoạch bị chậm trễ, sai sót hoặc điều bạn cảm thấy chưa hài lòng..."
              />
            </div>
            <div class="field-item">
              <label class="field-label">Tôi đã trì hoãn điều gì?</label>
              <el-input
                v-model="formData.procrastinatedOn"
                type="textarea"
                :rows="2"
                placeholder="Công việc nào bạn chần chừ, ngại bắt đầu hoặc bị hoãn lại nhiều lần..."
              />
            </div>
          </div>

          <div class="fields-grid-2">
            <div class="field-item">
              <label class="field-label">Nguyên nhân:</label>
              <el-input
                v-model="formData.rootCause"
                placeholder="Do thiếu kế hoạch, phân tâm bởi mạng xã hội, mệt mỏi hay áp lực..."
              />
            </div>
            <div class="field-item">
              <label class="field-label">Bài học rút ra:</label>
              <el-input
                v-model="formData.lessonLearned"
                placeholder="Kinh nghiệm quý báu để cải thiện và không lặp lại ở tuần tiếp theo..."
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Section 4: Health & Wellbeing -->
      <div class="section-card">
        <div class="section-card-head">
          <div class="sec-title-group">
            <span class="sec-icon">🌿</span>
            <span class="sec-title">4. Health & Wellbeing (Sức khỏe & Thể chất)</span>
          </div>
          <span class="sec-hint">Theo dõi năng lượng, giấc ngủ và chế độ sinh hoạt</span>
        </div>

        <div class="section-card-body">
          <div class="fields-grid-3">
            <div class="field-item">
              <label class="field-label">Sleep (Giấc ngủ):</label>
              <el-input
                v-model="formData.sleep"
                placeholder="VD: Trung bình 7h/đêm, dậy đúng giờ..."
              />
            </div>
            <div class="field-item">
              <label class="field-label">Exercise (Tập luyện):</label>
              <el-input
                v-model="formData.exercise"
                placeholder="VD: 3 buổi gym, chạy bộ 10km..."
              />
            </div>
            <div class="field-item">
              <label class="field-label">Nutrition (Dinh dưỡng):</label>
              <el-input
                v-model="formData.nutrition"
                placeholder="VD: Uống đủ 2L nước, ăn đúng bữa..."
              />
            </div>
          </div>

          <div class="fields-grid-2">
            <div class="field-item">
              <label class="field-label">Mental state (Tâm trạng / Năng lượng):</label>
              <el-input
                v-model="formData.mentalState"
                placeholder="VD: Tâm trạng thoải mái, năng lượng 4/5..."
              />
            </div>
            <div class="field-item">
              <label class="field-label">Screen time (Thời gian nhìn màn hình):</label>
              <el-input
                v-model="formData.screenTime"
                placeholder="VD: 5h/ngày, đã giảm lướt mạng xã hội..."
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Section 5: Financial Review -->
      <div class="section-card">
        <div class="section-card-head">
          <div class="sec-title-group">
            <span class="sec-icon">💰</span>
            <span class="sec-title">6. Financial Review (Đánh giá tài chính)</span>
          </div>
          <span class="sec-hint">Kiểm soát dòng tiền, các khoản chi lớn và rút ra bài học tài chính</span>
        </div>

        <div class="section-card-body">
          <div class="fields-grid-2">
            <div class="field-item">
              <label class="field-label">Total income (Tổng thu nhập):</label>
              <el-input
                v-model="formData.totalIncome"
                placeholder="VD: 15.000.000 ₫ (bấm 'Tự động điền' để lấy số liệu thực)"
              />
            </div>
            <div class="field-item">
              <label class="field-label">Total expenses (Tổng chi tiêu):</label>
              <el-input
                v-model="formData.totalExpenses"
                placeholder="VD: 3.500.000 ₫ (bấm 'Tự động điền' để lấy số liệu thực)"
              />
            </div>
          </div>

          <div class="fields-grid-2">
            <div class="field-item">
              <label class="field-label">Biggest expense (Khoản chi lớn nhất):</label>
              <el-input
                v-model="formData.biggestExpense"
                placeholder="Khoản chi tiêu chiếm nhiều ngân sách nhất trong tuần..."
              />
            </div>
            <div class="field-item">
              <label class="field-label">Unnecessary expenses (Khoản chi lãng phí):</label>
              <el-input
                v-model="formData.unnecessaryExpenses"
                placeholder="Những khoản chi bốc đồng hoặc không thực sự cần thiết..."
              />
            </div>
          </div>

          <div class="field-item">
            <label class="field-label">Financial lesson (Bài học tài chính):</label>
            <el-input
              v-model="formData.financialLesson"
              placeholder="Bài học về quản lý ngân sách, mua sắm hoặc kỷ luật tài chính..."
            />
          </div>
        </div>
      </div>

      <!-- Section 6: Self-Improvement -->
      <div class="section-card">
        <div class="section-card-head">
          <div class="sec-title-group">
            <span class="sec-icon">🚀</span>
            <span class="sec-title">7. Self-Improvement (Hoàn thiện bản thân)</span>
          </div>
          <span class="sec-hint">Mô hình Keep - Stop - Start để liên tục nâng cấp bản thân</span>
        </div>

        <div class="section-card-body">
          <div class="fields-grid-3">
            <div class="field-item">
              <label class="field-label text-keep">Keep (Tiếp tục duy trì):</label>
              <el-input
                v-model="formData.keep"
                type="textarea"
                :rows="3"
                placeholder="Những hành vi, thói quen đang làm tốt và mang lại giá trị cao..."
              />
            </div>
            <div class="field-item">
              <label class="field-label text-stop">Stop (Dừng lại / Cần bỏ):</label>
              <el-input
                v-model="formData.stop"
                type="textarea"
                :rows="3"
                placeholder="Thói quen xấu, điều lãng phí thời gian hoặc làm hao mòn năng lượng..."
              />
            </div>
            <div class="field-item">
              <label class="field-label text-start">Start (Bắt đầu làm):</label>
              <el-input
                v-model="formData.start"
                type="textarea"
                :rows="3"
                placeholder="Hành động mới hoặc thử nghiệm mới bạn sẽ bắt đầu ngay tuần tới..."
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
            <span class="sec-title">8. Next Week - My 3 priorities (3 Ưu tiên hàng đầu tuần tới)</span>
          </div>
          <span class="sec-hint">Tập trung vào 3 mục tiêu mang lại tác động lớn nhất cho tuần tới</span>
        </div>

        <div class="section-card-body">
          <div class="priority-list">
            <div class="priority-item">
              <span class="priority-badge p1">1</span>
              <el-input
                v-model="formData.priority1"
                placeholder="Ưu tiên quan trọng số 1: Mục tiêu bắt buộc phải hoàn thành..."
              />
            </div>
            <div class="priority-item">
              <span class="priority-badge p2">2</span>
              <el-input
                v-model="formData.priority2"
                placeholder="Ưu tiên quan trọng số 2: Mục tiêu chiến lược tiếp theo..."
              />
            </div>
            <div class="priority-item">
              <span class="priority-badge p3">3</span>
              <el-input
                v-model="formData.priority3"
                placeholder="Ưu tiên quan trọng số 3: Mục tiêu hoàn tất tuần..."
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Section 8: Reflection -->
      <div class="section-card">
        <div class="section-card-head">
          <div class="sec-title-group">
            <span class="sec-icon">🧘</span>
            <span class="sec-title">9. Reflection (Phản tư & Định hướng)</span>
          </div>
          <span class="sec-hint">Kết nối sâu sắc với giá trị cốt lõi và con người bạn muốn trở thành</span>
        </div>

        <div class="section-card-body">
          <div class="field-item">
            <label class="field-label">Tôi đang trở thành người như thế nào?</label>
            <el-input
              v-model="formData.becomingWho"
              type="textarea"
              :rows="2"
              placeholder="Cảm nhận về sự tiến bộ, tính cách và phẩm chất bạn đang xây dựng từng ngày..."
            />
          </div>

          <div class="field-item">
            <label class="field-label">Tôi có đang sống đúng với những giá trị của mình?</label>
            <el-input
              v-model="formData.livingTrueValues"
              type="textarea"
              :rows="2"
              placeholder="Những quyết định và hành vi trong tuần qua có phản ánh đúng nguyên tắc sống của bạn..."
            />
          </div>

          <div class="field-item">
            <label class="field-label">Điều gì tôi cần nhắc nhở bản thân trong tuần tới?</label>
            <el-input
              v-model="formData.reminderForNextWeek"
              placeholder="Một thông điệp, câu châm ngôn hoặc lời nhắc nhở quan trọng nhất gửi đến chính bạn..."
            />
          </div>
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

  // 4. Health & Wellbeing
  sleep: '',
  exercise: '',
  nutrition: '',
  mentalState: '',
  screenTime: '',

  // 6. Financial Review
  totalIncome: '',
  totalExpenses: '',
  biggestExpense: '',
  unnecessaryExpenses: '',
  financialLesson: '',

  // 7. Self-Improvement
  keep: '',
  stop: '',
  start: '',

  // 8. Next Week Priorities
  priority1: '',
  priority2: '',
  priority3: '',

  // 9. Reflection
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
  formData.sleep = ''
  formData.exercise = ''
  formData.nutrition = ''
  formData.mentalState = ''
  formData.screenTime = ''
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
      'Bạn có chắc muốn xóa trắng nội dung các ô nhập trong tuần này?',
      'Xác nhận làm mới',
      {
        confirmButtonText: 'Đồng ý',
        cancelButtonText: 'Hủy',
        type: 'warning'
      }
    )
    resetFormFields()
    ElMessage.success('Đã làm mới các ô nhập!')
  } catch {
    // cancelled
  }
}

// Auto-populate stats from system
function autoPopulateStats() {
  const s = weeklySummary.value
  if (!s) {
    ElMessage.info('Không có dữ liệu tổng hợp cho tuần này.')
    return
  }

  // Financial fields
  if (s.totalIncome !== undefined) {
    formData.totalIncome = formatCurrency(s.totalIncome)
  }
  if (s.totalExpense !== undefined) {
    formData.totalExpenses = formatCurrency(s.totalExpense)
  }

  // Mental state
  if (s.averageMood || s.averageEnergy) {
    const parts: string[] = []
    if (s.averageMood) parts.push(`Tâm trạng ${s.averageMood}/5`)
    if (s.averageEnergy) parts.push(`Năng lượng ${s.averageEnergy}/5`)
    formData.mentalState = parts.join(', ')
  }

  // Tasks completed
  if (s.completedTasksCount !== undefined && s.completedTasksCount > 0) {
    const taskRatio = s.totalTasksCount ? `${s.completedTasksCount}/${s.totalTasksCount}` : `${s.completedTasksCount}`
    if (!formData.completedThings) {
      formData.completedThings = `Hoàn thành ${taskRatio} công việc mục tiêu trong tuần`
    }
  }

  // Habits maintained
  if (s.habitCheckinsCount !== undefined && s.habitCheckinsCount > 0) {
    if (!formData.habitsMaintained) {
      formData.habitsMaintained = `Duy trì ${s.habitCheckinsCount} lượt check-in thói quen`
    }
  }

  ElMessage.success('Đã tự động điền các số liệu ghi nhận trong tuần vào ô tương ứng!')
}

// Generate Markdown from form fields
function generateMarkdownFromForm(): string {
  const weekNum = currentWeekNumber.value
  const dateStr = weekRangeFormatted.value

  return `# Weekly Review

**Week:** Tuần ${weekNum}
**Date:** ${dateStr}

## 1. Weekly Summary
- Tuần này của tôi diễn ra như thế nào? ${formData.summaryOverview || ''}
- 3 từ mô tả tuần này: ${formData.threeWords || ''}
- Sự kiện đáng nhớ nhất: ${formData.memorableEvent || ''}

## 2. Wins
- Những điều tôi đã hoàn thành: ${formData.completedThings || ''}
- Điều khiến tôi tự hào: ${formData.proudOf || ''}
- Thói quen tôi đã duy trì: ${formData.habitsMaintained || ''}

## 3. Lessons Learned
- Những điều tôi chưa làm tốt: ${formData.notDoneWell || ''}
- Tôi đã trì hoãn điều gì? ${formData.procrastinatedOn || ''}
- Nguyên nhân: ${formData.rootCause || ''}
- Bài học rút ra: ${formData.lessonLearned || ''}

## 4. Health & Wellbeing
- Sleep: ${formData.sleep || ''}
- Exercise: ${formData.exercise || ''}
- Nutrition: ${formData.nutrition || ''}
- Mental state: ${formData.mentalState || ''}
- Screen time: ${formData.screenTime || ''}

## 6. Financial Review
- Total income: ${formData.totalIncome || ''}
- Total expenses: ${formData.totalExpenses || ''}
- Biggest expense: ${formData.biggestExpense || ''}
- Unnecessary expenses: ${formData.unnecessaryExpenses || ''}
- Financial lesson: ${formData.financialLesson || ''}

## 7. Self-Improvement
- Keep: ${formData.keep || ''}
- Stop: ${formData.stop || ''}
- Start: ${formData.start || ''}

## 8. Next Week
### My 3 priorities
1. ${formData.priority1 || ''}
2. ${formData.priority2 || ''}
3. ${formData.priority3 || ''}

## 9. Reflection
- Tôi đang trở thành người như thế nào? ${formData.becomingWho || ''}
- Tôi có đang sống đúng với những giá trị của mình? ${formData.livingTrueValues || ''}
- Điều gì tôi cần nhắc nhở bản thân trong tuần tới? ${formData.reminderForNextWeek || ''}`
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
    ElMessage.success('Đã sao chép nội dung Markdown hoàn chỉnh vào clipboard!')
  } catch {
    ElMessage.error('Không thể sao chép vào clipboard')
  }
}

// Save Review
async function saveReview(targetStatus: 'DRAFT' | 'COMPLETED') {
  saving.value = true
  try {
    const contentJson = JSON.stringify(formData)
    const summaryText = formData.summaryOverview || formData.threeWords || 'Tổng kết tuần'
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
    resetFormFields()
    ElMessage.success('Đã xóa review tuần thành công')
    loadHistory()
  } catch (err: any) {
    ElMessage.error(err.response?.data?.message || 'Có lỗi khi xóa review')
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
      background: #3b82f6;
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
      color: #10b981;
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

    &.text-keep { color: #10b981; }
    &.text-stop { color: #ef4444; }
    &.text-start { color: #3b82f6; }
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

      &.p1 { background: rgba(239, 68, 68, 0.12); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.2); }
      &.p2 { background: rgba(245, 158, 11, 0.12); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.2); }
      &.p3 { background: rgba(59, 130, 246, 0.12); color: #3b82f6; border: 1px solid rgba(59, 130, 246, 0.2); }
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

/* Responsive */
@media (max-width: 992px) {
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
