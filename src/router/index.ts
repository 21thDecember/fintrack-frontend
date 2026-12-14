import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import MainLayout from '@/layouts/MainLayout.vue'
import { isTokenExpired, clearAuthSession } from '@/utils/auth'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: { title: 'Sign In', guestOnly: true }
  },
  {
    path: '/deploying',
    name: 'Deploying',
    component: () => import('@/views/system/DeployingView.vue'),
    meta: { title: 'System Deploying', allowAnonymous: true }
  },
  {
    path: '/maintenance',
    name: 'Maintenance',
    component: () => import('@/views/system/DeployingView.vue'),
    meta: { title: 'System Maintenance', allowAnonymous: true }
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
        meta: { title: 'LifeOS Overview' }
      },
      {
        path: 'tasks',
        name: 'Tasks',
        component: () => import('@/views/tasks/TaskListView.vue'),
        meta: { title: 'Tasks' }
      },
      {
        path: 'habits',
        name: 'Habits',
        component: () => import('@/views/habits/HabitListView.vue'),
        meta: { title: 'Habits' }
      },
      {
        path: 'goals',
        name: 'Goals',
        component: () => import('@/views/goals/GoalListView.vue'),
        meta: { title: 'Personal Goals' }
      },
      {
        path: 'goals/:id',
        name: 'GoalDetail',
        component: () => import('@/views/goals/GoalDetailView.vue'),
        meta: { title: 'Goal Details' }
      },
      {
        path: 'journals',
        name: 'Journals',
        component: () => import('@/views/journal/JournalOverviewView.vue'),
        meta: { title: 'Journal & Reviews' }
      },
      {
        path: 'journals/daily',
        name: 'DailyJournal',
        component: () => import('@/views/journal/DailyJournalView.vue'),
        meta: { title: 'Daily Journal & Mood' }
      },
      {
        path: 'journals/mood',
        name: 'MoodCalendar',
        component: () => import('@/views/journal/MoodCalendarView.vue'),
        meta: { title: 'Mood Calendar' }
      },
      {
        path: 'journals/reviews',
        name: 'WeeklyReview',
        component: () => import('@/views/journal/WeeklyReviewView.vue'),
        meta: { title: 'Weekly Review' }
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
            meta: { title: 'Learning & Skills' }
          },
          {
            path: 'courses',
            name: 'LearningCourses',
            component: () => import('@/views/learning/CoursesView.vue'),
            meta: { title: 'Courses' }
          },
          {
            path: 'books',
            name: 'LearningBooks',
            component: () => import('@/views/learning/BooksView.vue'),
            meta: { title: 'Books' }
          },
          {
            path: 'skills',
            name: 'LearningSkills',
            component: () => import('@/views/learning/SkillsView.vue'),
            meta: { title: 'Skills' }
          },
          {
            path: 'sessions',
            name: 'LearningSessions',
            component: () => import('@/views/learning/LearningSessionsView.vue'),
            meta: { title: 'Study Sessions' }
          },
          {
            path: 'notes',
            name: 'LearningNotes',
            component: () => import('@/views/learning/StudyNotesView.vue'),
            meta: { title: 'Study Notes' }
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
        meta: { title: 'English Sessions' }
      },
      {
        path: 'english/listening',
        name: 'EnglishListening',
        component: () => import('@/views/english/EnglishListeningView.vue'),
        meta: { title: 'English Listening' }
      },
      {
        path: 'english/speaking',
        name: 'EnglishSpeaking',
        component: () => import('@/views/english/EnglishSpeakingView.vue'),
        meta: { title: 'English Speaking' }
      },
      {
        path: 'english/analytics',
        name: 'EnglishAnalytics',
        component: () => import('@/views/english/EnglishAnalyticsView.vue'),
        meta: { title: 'English Weekly Review' }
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
        meta: { title: 'Vocabulary & Review' }
      },
      {
        path: 'english/resources',
        name: 'EnglishResources',
        component: () => import('@/views/english/EnglishResourcesView.vue'),
        meta: { title: 'English Resources' }
      },
      {
        path: 'transactions',
        name: 'Transactions',
        component: () => import('@/views/transactions/TransactionListView.vue'),
        meta: { title: 'Transactions' }
      },
      {
        path: 'transactions/create',
        name: 'TransactionCreate',
        component: () => import('@/views/transactions/TransactionFormView.vue'),
        meta: { title: 'New Transaction' }
      },
      {
        path: 'transactions/:id',
        name: 'TransactionEdit',
        component: () => import('@/views/transactions/TransactionFormView.vue'),
        meta: { title: 'Edit Transaction' }
      },
      {
        path: 'debts',
        name: 'Debts',
        component: () => import('@/views/debts/DebtListView.vue'),
        meta: { title: 'Debts' }
      },
      {
        path: 'debts/:id',
        name: 'DebtDetail',
        component: () => import('@/views/debts/DebtDetailView.vue'),
        meta: { title: 'Debt Details' }
      },
      {
        path: 'reports',
        name: 'Reports',
        component: () => import('@/views/reports/ReportView.vue'),
        meta: { title: 'Reports & Analytics' }
      },
      {
        path: 'accounts',
        name: 'Accounts',
        component: () => import('@/views/accounts/AccountListView.vue'),
        meta: { title: 'Accounts' }
      },
      {
        path: 'categories',
        name: 'Categories',
        component: () => import('@/views/categories/CategoryListView.vue'),
        meta: { title: 'Categories' }
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('@/views/settings/SettingsView.vue'),
        meta: { title: 'System Settings' }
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
  const title = (to.meta?.title as string) || 'Personal Finance'
  document.title = `${title} | FinTrack VN`

  const hasValidToken = !!token && !isTokenExpired(token)

  if (to.meta?.allowAnonymous) {
    next()
  } else if (to.meta?.requiresAuth) {
    if (!hasValidToken) {
      if (token) {
        // Token exists but is expired or invalid
        clearAuthSession('Your session has expired. Please sign in again.')
      }
      next('/login')
    } else {
      next()
    }
  } else if (to.meta?.guestOnly) {
    if (hasValidToken) {
      next('/dashboard')
    } else {
      // Clean up expired token on guestOnly (/login) route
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
