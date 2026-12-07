import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import MainLayout from '@/layouts/MainLayout.vue'
import { isTokenExpired, clearAuthSession } from '@/utils/auth'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: { title: 'Đăng nhập', guestOnly: true }
  },
  {
    path: '/deploying',
    name: 'Deploying',
    component: () => import('@/views/system/DeployingView.vue'),
    meta: { title: 'Hệ thống đang triển khai', allowAnonymous: true }
  },
  {
    path: '/maintenance',
    name: 'Maintenance',
    component: () => import('@/views/system/DeployingView.vue'),
    meta: { title: 'Bảo trì hệ thống', allowAnonymous: true }
  },
  {
    path: '/',
    component: MainLayout,
    redirect: '/dashboard',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/DashboardView.vue'),
        meta: { title: 'Tổng quan LifeOS' }
      },
      {
        path: 'tasks',
        name: 'Tasks',
        component: () => import('@/views/tasks/TaskListView.vue'),
        meta: { title: 'Quản lý Công việc' }
      },
      {
        path: 'habits',
        name: 'Habits',
        component: () => import('@/views/habits/HabitListView.vue'),
        meta: { title: 'Theo dõi Thói quen' }
      },
      {
        path: 'goals',
        name: 'Goals',
        component: () => import('@/views/goals/GoalListView.vue'),
        meta: { title: 'Mục tiêu cá nhân' }
      },
      {
        path: 'goals/:id',
        name: 'GoalDetail',
        component: () => import('@/views/goals/GoalDetailView.vue'),
        meta: { title: 'Chi tiết Mục tiêu' }
      },
      {
        path: 'journals',
        name: 'Journals',
        component: () => import('@/views/journal/JournalOverviewView.vue'),
        meta: { title: 'Nhật ký & Đánh giá' }
      },
      {
        path: 'journals/daily',
        name: 'DailyJournal',
        component: () => import('@/views/journal/DailyJournalView.vue'),
        meta: { title: 'Nhật ký ngày & Tâm trạng' }
      },
      {
        path: 'journals/mood',
        name: 'MoodCalendar',
        component: () => import('@/views/journal/MoodCalendarView.vue'),
        meta: { title: 'Lịch theo dõi Tâm trạng' }
      },
      {
        path: 'journals/reviews',
        name: 'WeeklyReview',
        component: () => import('@/views/journal/WeeklyReviewView.vue'),
        meta: { title: 'Tổng kết & Đánh giá Tuần' }
      },
      {
        path: 'learning',
        name: 'Learning',
        redirect: '/learning/overview',
        children: [
          {
            path: 'overview',
            name: 'LearningOverview',
            component: () => import('@/views/learning/LearningOverviewView.vue'),
            meta: { title: 'Học tập & Kỹ năng' }
          },
          {
            path: 'courses',
            name: 'LearningCourses',
            component: () => import('@/views/learning/CoursesView.vue'),
            meta: { title: 'Khóa học' }
          },
          {
            path: 'books',
            name: 'LearningBooks',
            component: () => import('@/views/learning/BooksView.vue'),
            meta: { title: 'Tủ sách' }
          },
          {
            path: 'skills',
            name: 'LearningSkills',
            component: () => import('@/views/learning/SkillsView.vue'),
            meta: { title: 'Kỹ năng' }
          },
          {
            path: 'sessions',
            name: 'LearningSessions',
            component: () => import('@/views/learning/LearningSessionsView.vue'),
            meta: { title: 'Lịch sử học' }
          },
          {
            path: 'notes',
            name: 'LearningNotes',
            component: () => import('@/views/learning/StudyNotesView.vue'),
            meta: { title: 'Sổ tay ghi chú' }
          }
        ]
      },
      {
        path: 'english',
        name: 'EnglishOverview',
        component: () => import('@/views/english/EnglishOverviewView.vue'),
        meta: { title: 'English OS' }
      },
      {
        path: 'english/sessions',
        name: 'EnglishSessions',
        component: () => import('@/views/english/EnglishSessionsView.vue'),
        meta: { title: 'Phiên học English' }
      },
      {
        path: 'english/listening',
        name: 'EnglishListening',
        component: () => import('@/views/english/EnglishListeningView.vue'),
        meta: { title: 'Luyện nghe English' }
      },
      {
        path: 'english/speaking',
        name: 'EnglishSpeaking',
        component: () => import('@/views/english/EnglishSpeakingView.vue'),
        meta: { title: 'Luyện nói English' }
      },
      {
        path: 'english/analytics',
        name: 'EnglishAnalytics',
        component: () => import('@/views/english/EnglishAnalyticsView.vue'),
        meta: { title: 'Tổng kết tuần English' }
      },
      {
        path: 'english/reading',
        name: 'EnglishReading',
        component: () => import('@/views/english/EnglishReadingView.vue'),
        meta: { title: 'Reading Workspace' }
      },
      {
        path: 'english/writing',
        name: 'EnglishWriting',
        component: () => import('@/views/english/EnglishWritingView.vue'),
        meta: { title: 'Writing & Error Bank' }
      },
      {
        path: 'english/vocabulary',
        name: 'EnglishVocabulary',
        component: () => import('@/views/english/EnglishVocabularyView.vue'),
        meta: { title: 'Từ vựng & Ôn tập' }
      },
      {
        path: 'english/resources',
        name: 'EnglishResources',
        component: () => import('@/views/english/EnglishResourcesView.vue'),
        meta: { title: 'Kho Tài liệu English' }
      },
      {
        path: 'transactions',
        name: 'Transactions',
        component: () => import('@/views/transactions/TransactionListView.vue'),
        meta: { title: 'Sổ giao dịch' }
      },
      {
        path: 'transactions/create',
        name: 'TransactionCreate',
        component: () => import('@/views/transactions/TransactionFormView.vue'),
        meta: { title: 'Ghi nhận giao dịch' }
      },
      {
        path: 'transactions/:id',
        name: 'TransactionEdit',
        component: () => import('@/views/transactions/TransactionFormView.vue'),
        meta: { title: 'Chỉnh sửa giao dịch' }
      },
      {
        path: 'debts',
        name: 'Debts',
        component: () => import('@/views/debts/DebtListView.vue'),
        meta: { title: 'Quản lý Công nợ' }
      },
      {
        path: 'debts/:id',
        name: 'DebtDetail',
        component: () => import('@/views/debts/DebtDetailView.vue'),
        meta: { title: 'Chi tiết khoản nợ' }
      },
      {
        path: 'reports',
        name: 'Reports',
        component: () => import('@/views/reports/ReportView.vue'),
        meta: { title: 'Báo cáo & Phân tích' }
      },
      {
        path: 'accounts',
        name: 'Accounts',
        component: () => import('@/views/accounts/AccountListView.vue'),
        meta: { title: 'Quản lý Tài khoản' }
      },
      {
        path: 'categories',
        name: 'Categories',
        component: () => import('@/views/categories/CategoryListView.vue'),
        meta: { title: 'Danh mục Thu & Chi' }
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('@/views/settings/SettingsView.vue'),
        meta: { title: 'Cài đặt hệ thống' }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

// Navigation Guards: Auth check & Page title
router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('token')
  const title = (to.meta?.title as string) || 'Quản Lý Tài Chính Cá Nhân'
  document.title = `${title} | FinTrack VN`

  const hasValidToken = !!token && !isTokenExpired(token)

  if (to.meta?.allowAnonymous) {
    next()
  } else if (to.meta?.requiresAuth) {
    if (!hasValidToken) {
      if (token) {
        // Token tồn tại nhưng đã hết hạn hoặc không hợp lệ
        clearAuthSession('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.')
      }
      next('/login')
    } else {
      next()
    }
  } else if (to.meta?.guestOnly) {
    if (hasValidToken) {
      next('/dashboard')
    } else {
      // Nếu có token cũ nhưng đã hết hạn trên trang guestOnly (/login), dọn dẹp sạch
      if (token) {
        clearAuthSession()
      }
      next()
    }
  } else {
    next()
  }
})

// Detect Frontend Deployment Chunk Load Failures (Vite dynamic import error)
router.onError((error) => {
  const isChunkError =
    error.message.includes('Failed to fetch dynamically imported module') ||
    error.message.includes('Loading chunk') ||
    error.message.includes('dynamically imported module')

  if (isChunkError) {
    console.warn('[Deploy Detector] Frontend bundle outdated. Reloading application...')
    // Show deploying notification before reload
    sessionStorage.setItem('deploy_notice', 'frontend')
    window.location.reload()
  }
})

export default router
