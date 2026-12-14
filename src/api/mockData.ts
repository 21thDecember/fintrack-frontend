import type { Account } from '@/types/account'
import type { Category } from '@/types/category'
import type { Person } from '@/types/person'
import type { Transaction } from '@/types/transaction'
import type { Debt } from '@/types/debt'
import type { DashboardData } from '@/types/dashboard'
import type { WeeklyReportData, MonthlyReportData } from '@/types/report'

export const initialAccounts: Account[] = [
  {
    id: 'acc-1',
    name: 'Vietcombank Salary',
    accountType: 'BANK',
    bankCode: 'VCB',
    accountNumber: '1012345678',
    openingBalance: 15000000,
    currentBalance: 42500000,
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z'
  },
  {
    id: 'acc-2',
    name: 'MB Bank Spending',
    accountType: 'BANK',
    bankCode: 'MB',
    accountNumber: '9998887776',
    openingBalance: 5000000,
    currentBalance: 8650000,
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z'
  },
  {
    id: 'acc-3',
    name: 'Cash Wallet',
    accountType: 'CASH',
    openingBalance: 1000000,
    currentBalance: 1350000,
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z'
  },
  {
    id: 'acc-4',
    name: 'Techcombank Savings',
    accountType: 'BANK',
    bankCode: 'TCB',
    accountNumber: '1903334445',
    openingBalance: 100000000,
    currentBalance: 150000000,
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z'
  }
]

export const initialCategories: Category[] = [
  // Income
  { id: 'cat-inc-1', name: 'Fixed Salary', type: 'INCOME', icon: 'briefcase', color: '#10B981', isActive: true },
  { id: 'cat-inc-2', name: 'Bonuses & Freelance', type: 'INCOME', icon: 'gift', color: '#3B82F6', isActive: true },
  { id: 'cat-inc-3', name: 'Investments & Interest', type: 'INCOME', icon: 'dollar-sign', color: '#8B5CF6', isActive: true },
  
  // Expense
  { id: 'cat-exp-1', name: 'Food & Coffee', type: 'EXPENSE', icon: 'utensils', color: '#EF4444', isActive: true },
  { id: 'cat-exp-2', name: 'Transport & Fuel', type: 'EXPENSE', icon: 'car', color: '#F59E0B', isActive: true },
  { id: 'cat-exp-3', name: 'Shopping & Supplies', type: 'EXPENSE', icon: 'shopping-bag', color: '#EC4899', isActive: true },
  { id: 'cat-exp-4', name: 'Entertainment & Movies', type: 'EXPENSE', icon: 'film', color: '#6366F1', isActive: true },
  { id: 'cat-exp-5', name: 'Health & Medical', type: 'EXPENSE', icon: 'heart-pulse', color: '#14B8A6', isActive: true },
  { id: 'cat-exp-6', name: 'Education & Books', type: 'EXPENSE', icon: 'graduation-cap', color: '#06B6D4', isActive: true },
  { id: 'cat-exp-7', name: 'Housing & Rent', type: 'EXPENSE', icon: 'home', color: '#84CC16', isActive: true },
  { id: 'cat-exp-8', name: 'Utilities & Internet', type: 'EXPENSE', icon: 'receipt', color: '#F97316', isActive: true },
  { id: 'cat-exp-9', name: 'Other Expenses', type: 'EXPENSE', icon: 'more-horizontal', color: '#6B7280', isActive: true }
]

export const initialPersons: Person[] = [
  { id: 'per-1', name: 'Nguyen Van An', phone: '0901234567', note: 'Dev team colleague' },
  { id: 'per-2', name: 'Tran Thi Binh', phone: '0912345678', note: 'College friend' },
  { id: 'per-3', name: 'Le Hoang Nam', phone: '0987654321', note: 'Landlord' },
  { id: 'per-4', name: 'Pham Minh Quan', phone: '0933221100', note: 'Soccer group friend' },
  { id: 'per-5', name: 'Do Thu Trang', phone: '0944556677', note: 'Older sister' }
]

export const initialDebts: Debt[] = [
  {
    id: 'debt-1',
    personId: 'per-1',
    personName: 'Nguyen Van An',
    type: 'RECEIVABLE',
    originType: 'TRANSACTION',
    principalAmount: 1200000,
    remainingAmount: 400000,
    paidAmount: 800000,
    dueDate: '2026-11-25',
    description: 'Weekend hotpot dinner split',
    status: 'PARTIAL',
    payments: [
      { id: 'pay-1', amount: 800000, paymentDate: '2026-11-15T10:00:00Z', note: 'Vietcombank transfer' }
    ]
  },
  {
    id: 'debt-2',
    personId: 'per-2',
    personName: 'Tran Thi Binh',
    type: 'RECEIVABLE',
    originType: 'MANUAL',
    principalAmount: 3000000,
    remainingAmount: 3000000,
    paidAmount: 0,
    dueDate: '2026-11-30',
    description: 'Loan for buying a used laptop',
    status: 'OPEN',
    payments: []
  },
  {
    id: 'debt-3',
    personId: 'per-3',
    personName: 'Le Hoang Nam',
    type: 'PAYABLE',
    originType: 'MANUAL',
    principalAmount: 4500000,
    remainingAmount: 0,
    paidAmount: 4500000,
    dueDate: '2026-11-05',
    description: 'November room rent',
    status: 'PAID',
    payments: [
      { id: 'pay-2', amount: 4500000, paymentDate: '2026-11-04T14:30:00Z', note: 'Paid in full via MB Bank' }
    ]
  },
  {
    id: 'debt-4',
    personId: 'per-5',
    personName: 'Do Thu Trang',
    type: 'PAYABLE',
    originType: 'MANUAL',
    principalAmount: 5000000,
    remainingAmount: 2000000,
    paidAmount: 3000000,
    dueDate: '2026-12-15',
    description: 'Loan for household shopping',
    status: 'PARTIAL',
    payments: [
      { id: 'pay-3', amount: 3000000, paymentDate: '2026-11-10T09:15:00Z', note: 'First partial repayment' }
    ]
  }
]

export const initialTransactions: Transaction[] = [
  {
    id: 'tx-1',
    accountId: 'acc-1',
    categoryId: 'cat-inc-1',
    type: 'INCOME',
    amount: 35000000,
    direction: 'IN',
    source: 'BANK',
    externalTransactionId: 'VCB-20261105-001',
    originalDescription: 'CTY ABC CHUYEN LUONG THANG 10/2026',
    description: 'October salary from company',
    transactionDate: '2026-11-05T08:30:00Z',
    classificationStatus: 'CLASSIFIED',
    status: 'POSTED'
  },
  {
    id: 'tx-2',
    accountId: 'acc-2',
    categoryId: 'cat-exp-1',
    type: 'EXPENSE',
    amount: 1850000,
    direction: 'OUT',
    source: 'BANK',
    externalTransactionId: 'MB-20261114-042',
    originalDescription: 'POS HAIDILAO HOTPOT SAIGON',
    description: 'Haidilao hotpot dinner with friends',
    note: 'An and Binh agreed to split evenly',
    transactionDate: '2026-11-14T20:15:00Z',
    classificationStatus: 'CLASSIFIED',
    status: 'POSTED',
    allocations: [
      { personId: 'per-1', personName: 'Nguyen Van An', allocatedAmount: 600000, note: "An's share" },
      { personId: 'per-2', personName: 'Tran Thi Binh', allocatedAmount: 600000, note: "Binh's share" }
    ]
  },
  {
    id: 'tx-3',
    accountId: 'acc-1',
    categoryId: 'cat-exp-8',
    type: 'EXPENSE',
    amount: 1450000,
    direction: 'OUT',
    source: 'BANK',
    externalTransactionId: 'VCB-20261112-888',
    originalDescription: 'THANH TOAN TIEN DIEN EVN HCMC T10',
    description: 'EVN electricity bill payment',
    transactionDate: '2026-11-12T11:00:00Z',
    classificationStatus: 'CLASSIFIED',
    status: 'POSTED'
  },
  {
    id: 'tx-4',
    accountId: 'acc-2',
    categoryId: 'cat-exp-2',
    type: 'EXPENSE',
    amount: 95000,
    direction: 'OUT',
    source: 'BANK',
    externalTransactionId: 'MB-20261117-101',
    originalDescription: 'GRAB*TRIP-VN-984920',
    description: 'GrabBike ride to meet client',
    transactionDate: '2026-11-17T09:20:00Z',
    classificationStatus: 'CLASSIFIED',
    status: 'POSTED'
  },
  {
    id: 'tx-5',
    accountId: 'acc-3',
    categoryId: 'cat-exp-1',
    type: 'EXPENSE',
    amount: 45000,
    direction: 'OUT',
    source: 'MANUAL',
    description: 'Morning street coffee',
    transactionDate: '2026-11-18T07:45:00Z',
    classificationStatus: 'CLASSIFIED',
    status: 'POSTED'
  },
  {
    id: 'tx-6',
    accountId: 'acc-2',
    type: 'EXPENSE',
    amount: 320000,
    direction: 'OUT',
    source: 'BANK',
    externalTransactionId: 'MB-20261118-202',
    originalDescription: 'TIKI CORP VIET NAM GD 883921',
    description: 'TIKI CORP transfer payment',
    transactionDate: '2026-11-18T08:10:00Z',
    classificationStatus: 'UNCLASSIFIED',
    status: 'POSTED'
  },
  {
    id: 'tx-7',
    accountId: 'acc-1',
    toAccountId: 'acc-4',
    type: 'TRANSFER',
    amount: 10000000,
    direction: 'NONE',
    source: 'MANUAL',
    description: 'Monthly recurring savings transfer (Nov)',
    transactionDate: '2026-11-06T10:00:00Z',
    classificationStatus: 'CLASSIFIED',
    status: 'POSTED'
  },
  {
    id: 'tx-8',
    accountId: 'acc-1',
    categoryId: 'cat-inc-2',
    type: 'INCOME',
    amount: 5500000,
    direction: 'IN',
    source: 'BANK',
    externalTransactionId: 'VCB-20261116-333',
    originalDescription: 'CHUYEN TIEN THIET KE WEBSITE DONG THUONG',
    description: 'Freelance web design project payment',
    transactionDate: '2026-11-16T15:00:00Z',
    classificationStatus: 'CLASSIFIED',
    status: 'POSTED'
  }
]

export function getMockDashboardData(): DashboardData {
  const totalBalance = initialAccounts.reduce((sum, a) => sum + (a.isActive ? a.currentBalance : 0), 0)
  const totalReceivable = initialDebts.filter(d => d.type === 'RECEIVABLE' && d.status !== 'PAID' && d.status !== 'CANCELLED')
    .reduce((sum, d) => sum + d.remainingAmount, 0)
  const totalPayable = initialDebts.filter(d => d.type === 'PAYABLE' && d.status !== 'PAID' && d.status !== 'CANCELLED')
    .reduce((sum, d) => sum + d.remainingAmount, 0)
  const netWorth = totalBalance + totalReceivable - totalPayable
  
  const totalIncome = 40500000
  const totalExpense = 13710000
  const balanceDiff = totalIncome - totalExpense
  const unclassifiedCount = initialTransactions.filter(t => t.classificationStatus === 'UNCLASSIFIED').length

  return {
    summary: {
      totalBalance,
      totalReceivable,
      totalPayable,
      netWorth,
      totalIncome,
      totalExpense,
      balanceDiff,
      unclassifiedCount
    },
    incomeExpenseChart: [
      { label: 'Mon', income: 0, expense: 450000 },
      { label: 'Tue', income: 35000000, expense: 1200000 },
      { label: 'Wed', income: 0, expense: 850000 },
      { label: 'Thu', income: 0, expense: 1450000 },
      { label: 'Fri', income: 0, expense: 980000 },
      { label: 'Sat', income: 5500000, expense: 2350000 },
      { label: 'Sun', income: 0, expense: 1100000 }
    ],
    categoryExpenseChart: [
      { name: 'Food & Coffee', amount: 4850000, color: '#EF4444' },
      { name: 'Housing & Rent', amount: 4500000, color: '#84CC16' },
      { name: 'Utilities', amount: 1450000, color: '#F97316' },
      { name: 'Shopping & Supplies', amount: 1280000, color: '#EC4899' },
      { name: 'Transport & Fuel', amount: 980000, color: '#F59E0B' },
      { name: 'Entertainment & Other', amount: 650000, color: '#6366F1' }
    ],
    recentTransactions: initialTransactions.slice(0, 8),
    upcomingDebts: initialDebts.filter(d => d.status !== 'PAID' && d.status !== 'CANCELLED').slice(0, 4)
  }
}

export function getMockWeeklyReport(): WeeklyReportData {
  return {
    week: 46,
    year: 2026,
    startDate: '2026-11-12',
    endDate: '2026-11-18',
    totalIncome: 5500000,
    totalExpense: 3760000,
    personalExpense: 2560000,
    cashFlowIn: 6300000, // + 800k debt collection
    cashFlowOut: 3760000,
    netCashFlow: 2540000,
    categories: [
      { categoryId: 'cat-exp-1', categoryName: 'Food & Coffee', icon: 'utensils', color: '#EF4444', amount: 1895000, percentage: 50.4, count: 5 },
      { categoryId: 'cat-exp-8', categoryName: 'Utilities', icon: 'receipt', color: '#F97316', amount: 1450000, percentage: 38.6, count: 1 },
      { categoryId: 'cat-exp-2', categoryName: 'Transport & Fuel', icon: 'car', color: '#F59E0B', amount: 220000, percentage: 5.8, count: 3 },
      { categoryId: 'cat-exp-9', categoryName: 'Other', icon: 'more-horizontal', color: '#6B7280', amount: 195000, percentage: 5.2, count: 2 }
    ],
    debtActivity: {
      receivablesCollected: 800000,
      payablesPaid: 0,
      newReceivables: 1200000,
      newPayables: 0
    }
  }
}

export function getMockMonthlyReport(): MonthlyReportData {
  return {
    month: 11,
    year: 2026,
    totalIncome: 40500000,
    totalExpense: 13710000,
    previousMonthIncome: 36000000,
    previousMonthExpense: 15200000,
    comparison: {
      incomeChangePercentage: 12.5,
      expenseChangePercentage: -9.8,
      netWorthChangePercentage: 15.2,
      savingsRate: 66.1,
      previousMonthSavingsRate: 57.7
    },
    topExpenseCategories: [
      { categoryId: 'cat-exp-1', categoryName: 'Food & Coffee', icon: 'utensils', color: '#EF4444', amount: 4850000, percentage: 35.4, count: 18 },
      { categoryId: 'cat-exp-7', categoryName: 'Housing & Rent', icon: 'home', color: '#84CC16', amount: 4500000, percentage: 32.8, count: 1 },
      { categoryId: 'cat-exp-8', categoryName: 'Bills & Utilities', icon: 'receipt', color: '#F97316', amount: 1450000, percentage: 10.6, count: 2 },
      { categoryId: 'cat-exp-3', categoryName: 'Shopping & Supplies', icon: 'shopping-bag', color: '#EC4899', amount: 1280000, percentage: 9.3, count: 4 },
      { categoryId: 'cat-exp-2', categoryName: 'Transport & Fuel', icon: 'car', color: '#F59E0B', amount: 980000, percentage: 7.1, count: 12 },
      { categoryId: 'cat-exp-4', categoryName: 'Entertainment & Movies', icon: 'film', color: '#6366F1', amount: 650000, percentage: 4.8, count: 3 }
    ],
    savingsRate: 66.1,
    netWorthTrend: [
      { period: 'Jun', income: 33000000, expense: 14000000, netWorth: 165000000 },
      { period: 'Jul', income: 34000000, expense: 16500000, netWorth: 172500000 },
      { period: 'Aug', income: 38000000, expense: 15000000, netWorth: 185500000 },
      { period: 'Sep', income: 35000000, expense: 14200000, netWorth: 196300000 },
      { period: 'Oct', income: 36000000, expense: 15200000, netWorth: 207100000 },
      { period: 'Nov', income: 40500000, expense: 13710000, netWorth: 222500000 }
    ]
  }
}
