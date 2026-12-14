import type { TransactionType, TransactionDirection, TransactionSource, ClassificationStatus } from '@/types/transaction'
import type { DebtType, DebtStatus } from '@/types/debt'
import type { AccountType } from '@/types/account'

export const TRANSACTION_TYPE_CONFIG: Record<
  TransactionType,
  { label: string; direction: TransactionDirection; color: string; badgeType: 'success' | 'danger' | 'warning' | 'info' | 'primary' }
> = {
  INCOME: { label: 'Income', direction: 'IN', color: '#10B981', badgeType: 'success' },
  EXPENSE: { label: 'Expense', direction: 'OUT', color: '#EF4444', badgeType: 'danger' },
  TRANSFER: { label: 'Transfer', direction: 'NONE', color: '#3B82F6', badgeType: 'primary' },
  BORROW_RECEIVED: { label: 'Borrowed (Cash In)', direction: 'IN', color: '#8B5CF6', badgeType: 'info' },
  LOAN_GIVEN: { label: 'Lent Out (Cash Out)', direction: 'OUT', color: '#F59E0B', badgeType: 'warning' },
  DEBT_REPAYMENT: { label: 'Debt Repayment', direction: 'OUT', color: '#EC4899', badgeType: 'warning' },
  DEBT_COLLECTION: { label: 'Debt Collection', direction: 'IN', color: '#06B6D4', badgeType: 'success' },
  ADJUSTMENT: { label: 'Balance Adjustment', direction: 'NONE', color: '#6B7280', badgeType: 'info' }
}

export function getTransactionTypeLabel(type: TransactionType | string): string {
  return TRANSACTION_TYPE_CONFIG[type as TransactionType]?.label || type
}

export function getTransactionDirection(type: TransactionType): TransactionDirection {
  return TRANSACTION_TYPE_CONFIG[type]?.direction || 'NONE'
}

export const DEBT_TYPE_CONFIG: Record<DebtType, { label: string; tagType: 'success' | 'danger'; color: string }> = {
  RECEIVABLE: { label: 'Receivable (Owed to me)', tagType: 'success', color: '#10B981' },
  PAYABLE: { label: 'Payable (I owe)', tagType: 'danger', color: '#EF4444' }
}

export function getDebtTypeLabel(type: DebtType | string): string {
  return DEBT_TYPE_CONFIG[type as DebtType]?.label || type
}

export const DEBT_STATUS_CONFIG: Record<
  DebtStatus,
  { label: string; badgeType: 'primary' | 'warning' | 'success' | 'info'; color: string }
> = {
  OPEN: { label: 'Unpaid', badgeType: 'primary', color: '#3B82F6' },
  PARTIAL: { label: 'Partially Paid', badgeType: 'warning', color: '#F59E0B' },
  PAID: { label: 'Paid', badgeType: 'success', color: '#10B981' },
  CANCELLED: { label: 'Cancelled', badgeType: 'info', color: '#9CA3AF' }
}

export function getDebtStatusLabel(status: DebtStatus | string): string {
  return DEBT_STATUS_CONFIG[status as DebtStatus]?.label || status
}

export function getDebtStatusColor(status: DebtStatus | string): string {
  return DEBT_STATUS_CONFIG[status as DebtStatus]?.color || '#9CA3AF'
}

export const ACCOUNT_TYPE_CONFIG: Record<AccountType, { label: string; icon: string }> = {
  BANK: { label: 'Bank Account', icon: 'OfficeBuilding' },
  CASH: { label: 'Cash', icon: 'Wallet' },
  OTHER: { label: 'Other', icon: 'CreditCard' }
}

export const SOURCE_CONFIG: Record<TransactionSource, { label: string; tagType: 'info' | 'primary' | 'warning' }> = {
  BANK: { label: 'Bank', tagType: 'primary' },
  MANUAL: { label: 'Manual', tagType: 'info' },
  SYSTEM: { label: 'System', tagType: 'warning' }
}

export const CLASSIFICATION_CONFIG: Record<ClassificationStatus, { label: string; tagType: 'warning' | 'success' }> = {
  UNCLASSIFIED: { label: 'Unclassified', tagType: 'warning' },
  CLASSIFIED: { label: 'Classified', tagType: 'success' }
}

export const PRESET_COLORS = [
  '#10B981', '#3B82F6', '#8B5CF6', '#EF4444',
  '#F59E0B', '#EC4899', '#6366F1', '#14B8A6',
  '#06B6D4', '#84CC16', '#F97316', '#6B7280'
]

export const PRESET_ICONS = [
  { name: 'briefcase', label: 'Salary / Career' },
  { name: 'gift', label: 'Bonus / Gifts' },
  { name: 'dollar-sign', label: 'Investments' },
  { name: 'utensils', label: 'Food & Dining' },
  { name: 'car', label: 'Transport' },
  { name: 'shopping-bag', label: 'Shopping' },
  { name: 'film', label: 'Entertainment' },
  { name: 'heart-pulse', label: 'Health' },
  { name: 'graduation-cap', label: 'Education' },
  { name: 'home', label: 'Housing' },
  { name: 'receipt', label: 'Bills' },
  { name: 'more-horizontal', label: 'Other' }
]
