<template>
  <div class="transaction-list-view">
    <!-- 1. Clean Header -->
    <header class="tx-header">
      <h1 class="tx-title">Transactions</h1>
      <router-link to="/transactions/create">
        <el-button type="primary" :icon="Plus">Add Transaction</el-button>
      </router-link>
    </header>

    <!-- 2. Compact Inline Summary -->
    <div class="tx-inline-summary">
      <div class="tx-stat">
        <span class="tx-stat-label">Income</span>
        <strong class="tx-stat-val text-income">+{{ formatCurrency(transactionStore.totalIn) }}</strong>
      </div>
      <span class="tx-sep" />
      <div class="tx-stat">
        <span class="tx-stat-label">Expense</span>
        <strong class="tx-stat-val text-expense">-{{ formatCurrency(transactionStore.totalOut) }}</strong>
      </div>
      <span class="tx-sep" />
      <div class="tx-stat">
        <span class="tx-stat-label">Net</span>
        <strong
          class="tx-stat-val"
          :class="transactionStore.balanceDiff >= 0 ? 'text-income' : 'text-expense'"
        >
          {{ formatCurrency(transactionStore.balanceDiff) }}
        </strong>
      </div>
    </div>

    <!-- 3. Streamlined Filter Bar -->
    <div class="tx-filter-bar">
      <div class="filter-row primary-row">
        <div class="filter-item search-item">
          <el-input
            v-model="searchQuery"
            placeholder="Search transactions..."
            :prefix-icon="Search"
            clearable
            @input="handleSearch"
          />
        </div>

        <div class="filter-item date-item">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="-"
            start-placeholder="Start date"
            end-placeholder="End date"
            format="DD/MM/YYYY"
            value-format="YYYY-MM-DD"
            :shortcuts="dateShortcuts"
            @change="handleDateRangeChange"
          />
        </div>

        <div class="filter-item category-item">
          <el-select
            v-model="selectedCategory"
            placeholder="Category"
            clearable
            filterable
            @change="handleFilterChange"
          >
            <el-option
              v-for="cat in categoryStore.categories"
              :key="cat.id"
              :label="cat.name"
              :value="cat.id"
            >
              <div class="cat-option-row">
                <span
                  class="cat-color-dot"
                  :style="{ backgroundColor: cat.color || '#94A3B8' }"
                ></span>
                <span>{{ cat.name }}</span>
              </div>
            </el-option>
          </el-select>
        </div>

        <div class="filter-item rating-item">
          <el-select
            v-model="selectedReasonableness"
            placeholder="Rating"
            clearable
            @change="handleFilterChange"
          >
            <el-option label="Reasonable" value="REASONABLE">
              <span class="r-menu-item reasonable"><span class="r-dot"></span>Reasonable</span>
            </el-option>
            <el-option label="Normal" value="NORMAL">
              <span class="r-menu-item normal"><span class="r-dot"></span>Normal</span>
            </el-option>
            <el-option label="Unreasonable" value="UNREASONABLE">
              <span class="r-menu-item unreasonable"><span class="r-dot"></span>Unreasonable</span>
            </el-option>
          </el-select>
        </div>

        <div class="filter-actions">
          <el-button
            :type="showAdvancedFilters || activeFilterCount > 0 ? 'primary' : 'default'"
            plain
            @click="showAdvancedFilters = !showAdvancedFilters"
          >
            Filters
            <span v-if="activeFilterCount > 0" class="ml-1">({{ activeFilterCount }})</span>
          </el-button>
          <el-button
            v-if="hasActiveFilters"
            text
            type="info"
            :icon="RefreshRight"
            @click="handleResetFilters"
          >
            Reset
          </el-button>
        </div>
      </div>

      <!-- Collapsible Secondary Filters -->
      <div v-if="showAdvancedFilters" class="filter-row facet-row">
        <el-select
          v-model="selectedAccount"
          placeholder="Account"
          clearable
          size="small"
          @change="handleFilterChange"
        >
          <el-option
            v-for="acc in accountStore.accounts"
            :key="acc.id"
            :label="acc.name"
            :value="acc.id"
          />
        </el-select>

        <el-select
          v-model="selectedSource"
          placeholder="Source"
          clearable
          size="small"
          @change="handleFilterChange"
        >
          <el-option label="Bank" value="BANK" />
          <el-option label="Manual" value="MANUAL" />
          <el-option label="System" value="SYSTEM" />
        </el-select>

        <el-select
          v-model="selectedStatus"
          placeholder="Status"
          clearable
          size="small"
          @change="handleFilterChange"
        >
          <el-option label="Unclassified" value="UNCLASSIFIED" />
          <el-option label="Classified" value="CLASSIFIED" />
        </el-select>
      </div>
    </div>

    <!-- Transaction List / Table -->
    <el-card class="content-card" shadow="never">
      <!-- Desktop Table -->
      <div v-if="!isMobile" class="table-container">
        <el-table
          v-loading="transactionStore.loading"
          :data="transactionStore.transactions"
          style="width: 100%"
          empty-text="No matching transactions found"
        >
          <el-table-column label="Date & Time" width="140">
            <template #default="{ row }">
              <div class="date-cell">
                <span class="date-main">{{ formatDate(row.transactionDate) }}</span>
                <span class="time-sub">{{ formatTime(row.transactionDate) }}</span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="Description" min-width="160">
            <template #default="{ row }">
              <div class="desc-cell">
                <el-tooltip
                  :content="row.originalDescription"
                  :disabled="!row.originalDescription || row.description === row.originalDescription"
                  placement="top-start"
                >
                  <span class="desc-title font-semibold">{{ row.description || row.originalDescription }}</span>
                </el-tooltip>
                <div class="tag-row">
                  <el-tag size="small" :type="row.source === 'BANK' ? 'primary' : 'info'" effect="plain">
                    {{ row.source === 'BANK' ? 'Bank' : 'Manual' }}
                  </el-tag>
                  <el-tag
                    v-if="row.type && row.type !== 'EXPENSE' && row.type !== 'INCOME'"
                    size="small"
                    type="info"
                    effect="plain"
                  >
                    {{ getTransactionTypeLabel(row.type) }}
                  </el-tag>
                  <el-tag v-if="row.personName" size="small" type="success" effect="light">
                    👤 {{ row.personName }}
                  </el-tag>
                  <el-tag v-if="row.allocations && row.allocations.length > 0" size="small" type="warning" effect="light">
                    ⚡ Split ({{ row.allocations.length }} people)
                  </el-tag>
                  <el-tag
                    v-if="row.classificationStatus === 'UNCLASSIFIED'"
                    size="small"
                    type="warning"
                    effect="light"
                  >
                    Unclassified
                  </el-tag>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="Category" width="150">
            <template #default="{ row }">
              <el-select
                v-model="row.categoryId"
                placeholder="Select category"
                size="small"
                filterable
                @change="(val: string) => handleQuickClassify(row.id, val)"
                class="category-select"
              >
                <template #prefix>
                  <span
                    v-if="getCategoryColor(row.categoryId)"
                    class="cat-prefix-dot"
                    :style="{ backgroundColor: getCategoryColor(row.categoryId) }"
                  ></span>
                </template>
                <el-option
                  v-for="cat in categoryStore.categories"
                  :key="cat.id"
                  :label="cat.name"
                  :value="cat.id"
                >
                  <div class="cat-option-row">
                    <span
                      class="cat-color-dot"
                      :style="{ backgroundColor: cat.color || '#94A3B8' }"
                    ></span>
                    <span>{{ cat.name }}</span>
                  </div>
                </el-option>
              </el-select>
            </template>
          </el-table-column>

          <el-table-column label="Rating" width="120" align="center">
            <template #default="{ row }">
              <el-dropdown
                trigger="click"
                @command="(val: any) => transactionStore.quickUpdateReasonableness(row.id, val === 'CLEAR' ? null : val)"
              >
                <span
                  class="reasonableness-pill"
                  :class="(row.reasonableness || 'NONE').toLowerCase()"
                >
                  <span class="r-dot"></span>
                  <span class="r-text">
                    {{
                      row.reasonableness === 'REASONABLE'
                        ? 'Reasonable'
                        : row.reasonableness === 'NORMAL'
                          ? 'Normal'
                          : row.reasonableness === 'UNREASONABLE'
                            ? 'Unreasonable'
                            : 'Rate'
                    }}
                  </span>
                </span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="REASONABLE">
                      <span class="r-menu-item reasonable"><span class="r-dot"></span>Reasonable</span>
                    </el-dropdown-item>
                    <el-dropdown-item command="NORMAL">
                      <span class="r-menu-item normal"><span class="r-dot"></span>Normal</span>
                    </el-dropdown-item>
                    <el-dropdown-item command="UNREASONABLE">
                      <span class="r-menu-item unreasonable"><span class="r-dot"></span>Unreasonable</span>
                    </el-dropdown-item>
                    <el-dropdown-item v-if="row.reasonableness" divided command="CLEAR">
                      <span class="text-xs text-gray-400">Clear rating</span>
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
          </el-table-column>

          <el-table-column label="Account" width="130">
            <template #default="{ row }">
              <span class="text-sm">{{ row.account?.name || row.accountName || 'Account' }}</span>
            </template>
          </el-table-column>

          <el-table-column label="Note" min-width="140">
            <template #default="{ row }">
              <el-input
                v-model="row.note"
                placeholder="Add note..."
                size="small"
                clearable
                @focus="handleFocusNote(row)"
                @blur="handleSaveNote(row)"
                @keyup.enter="(e: any) => e.target.blur()"
                class="note-quick-input"
              >
                <template #prefix>
                  <el-icon class="text-muted"><EditPen /></el-icon>
                </template>
              </el-input>
            </template>
          </el-table-column>

          <el-table-column label="Amount" width="160" align="right">
            <template #default="{ row }">
              <AmountDisplay
                :amount="row.amount"
                :direction="row.direction"
                size="md"
              />
            </template>
          </el-table-column>

          <el-table-column label="Actions" width="96" align="center">
            <template #default="{ row }">
              <div class="tx-row-actions">
                <el-button
                  circle
                  size="small"
                  text
                  title="Edit transaction"
                  @click="router.push(`/transactions/${row.id}`)"
                >
                  <el-icon><Edit /></el-icon>
                </el-button>
                <el-popconfirm
                  title="Are you sure you want to delete this transaction?"
                  confirm-button-text="Delete"
                  cancel-button-text="Cancel"
                  confirm-button-type="danger"
                  @confirm="handleDelete(row.id)"
                >
                  <template #reference>
                    <el-button circle size="small" text type="danger" title="Delete transaction">
                      <el-icon><Delete /></el-icon>
                    </el-button>
                  </template>
                </el-popconfirm>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- Mobile Card List -->
      <div v-else class="mobile-cards-list">
        <div v-if="transactionStore.transactions.length === 0" class="empty-state">
          <el-empty description="No transactions" />
        </div>
        <TransactionCard
          v-for="tx in transactionStore.transactions"
          :key="tx.id"
          :transaction="tx"
          @click="router.push(`/transactions/${tx.id}`)"
        />
      </div>

      <!-- Pagination -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="transactionStore.currentPage"
          v-model:page-size="transactionStore.pageSize"
          :total="transactionStore.totalElements"
          :page-sizes="[15, 30, 50]"
          layout="total, prev, pager, next"
          background
          @current-change="(page: number) => transactionStore.fetchTransactions(page)"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Search, Plus, RefreshRight, EditPen, Edit, Delete } from '@element-plus/icons-vue'
import { useTransactionStore } from '@/stores/transaction'
import { useAccountStore } from '@/stores/account'
import { useCategoryStore } from '@/stores/category'
import { useResponsive } from '@/composables/useResponsive'
import { formatCurrency } from '@/utils/currency'
import { formatDate, formatTime } from '@/utils/date'
import { getTransactionTypeLabel } from '@/utils/constants'
import type { ClassificationStatus, TransactionSource } from '@/types/transaction'
import AmountDisplay from '@/components/common/AmountDisplay.vue'
import TransactionCard from '@/components/transactions/TransactionCard.vue'

const router = useRouter()
const route = useRoute()
const { isMobile } = useResponsive()

const transactionStore = useTransactionStore()
const accountStore = useAccountStore()
const categoryStore = useCategoryStore()

const searchQuery = ref('')
const dateRange = ref<[string, string] | null>(null)
const selectedAccount = ref<string | undefined>()
const selectedCategory = ref<string | undefined>()
const selectedSource = ref<TransactionSource | undefined>()
const selectedStatus = ref<ClassificationStatus | undefined>(
  (route.query.status as ClassificationStatus) || undefined
)
const selectedReasonableness = ref<any>(undefined)

const activeFilterCount = computed(() => {
  let count = 0
  if (searchQuery.value && searchQuery.value.trim()) count++
  if (dateRange.value && dateRange.value.length === 2 && dateRange.value[0]) count++
  if (selectedAccount.value) count++
  if (selectedCategory.value) count++
  if (selectedSource.value) count++
  if (selectedStatus.value) count++
  if (selectedReasonableness.value) count++
  return count
})

const hasActiveFilters = computed(() => activeFilterCount.value > 0)
const showAdvancedFilters = ref(false)

const dateShortcuts = [
  {
    text: 'Today',
    value: () => {
      const end = new Date()
      const start = new Date()
      return [start, end]
    },
  },
  {
    text: 'Last 7 days',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 7)
      return [start, end]
    },
  },
  {
    text: 'Last 30 days',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
      return [start, end]
    },
  },
  {
    text: 'This month',
    value: () => {
      const now = new Date()
      const start = new Date(now.getFullYear(), now.getMonth(), 1)
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      return [start, end]
    },
  },
  {
    text: 'Last month',
    value: () => {
      const now = new Date()
      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const end = new Date(now.getFullYear(), now.getMonth(), 0)
      return [start, end]
    },
  },
]

function handleFilterChange() {
  transactionStore.setFilters({
    search: searchQuery.value || undefined,
    startDate: dateRange.value?.[0],
    endDate: dateRange.value?.[1],
    accountId: selectedAccount.value,
    categoryId: selectedCategory.value,
    source: selectedSource.value,
    classificationStatus: selectedStatus.value,
    reasonableness: selectedReasonableness.value
  })
}

let debounceTimer: any = null
function handleSearch() {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    handleFilterChange()
  }, 350)
}

function handleDateRangeChange() {
  handleFilterChange()
}

function handleResetFilters() {
  searchQuery.value = ''
  dateRange.value = null
  selectedAccount.value = undefined
  selectedCategory.value = undefined
  selectedSource.value = undefined
  selectedStatus.value = undefined
  selectedReasonableness.value = undefined
  if (route.query.status) {
    router.replace({ query: {} })
  }
  transactionStore.resetFilters()
}

async function handleQuickClassify(id: string, categoryId: string) {
  try {
    await transactionStore.quickClassify(id, categoryId)
  } catch (err) {
    const tx = transactionStore.transactions.find(t => t.id === id)
    if (tx) {
      tx.categoryId = undefined
    }
  }
}

function getCategoryColor(categoryId?: string) {
  if (!categoryId) return ''
  const cat = categoryStore.categories.find(c => c.id === categoryId)
  return cat?.color || ''
}

const originalNotes = new Map<string, string>()

function handleFocusNote(row: any) {
  if (row.note && row.note.startsWith('Cổng:') && row.note.includes('Tích lũy:')) {
    row.note = ''
  }
  originalNotes.set(row.id, row.note || '')
}

async function handleSaveNote(row: any) {
  const oldVal = originalNotes.get(row.id) ?? ''
  const newVal = (row.note || '').trim()
  if (oldVal.trim() === newVal) return

  try {
    await transactionStore.quickUpdateNote(row.id, newVal)
    originalNotes.set(row.id, newVal)
  } catch (err) {
    row.note = oldVal
  }
}

async function handleDelete(id: string) {
  await transactionStore.deleteTransaction(id)
}

onMounted(() => {
  accountStore.fetchAccounts()
  categoryStore.fetchCategories()
  if (route.query.status) {
    selectedStatus.value = route.query.status as ClassificationStatus
    handleFilterChange()
  } else {
    transactionStore.fetchTransactions(1)
  }
})
</script>

<style scoped lang="scss">
.transaction-list-view {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
  max-width: 100%;
  width: 100%;



  .summary-bar {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;

    @media (max-width: 640px) {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;

      .summary-pill {
        padding: 8px 10px !important;
        font-size: 0.75rem !important;
        justify-content: space-between;

        &.diff {
          grid-column: span 2;
        }
      }
    }

    .summary-pill {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 8px;
      background: var(--app-card-bg);
      border: 1px solid var(--app-card-border);
      font-size: 0.8125rem;
      transition: border-color var(--dur-fast) var(--ease-out);

      &:hover {
        border-color: rgba(16, 185, 129, 0.35);
      }

      .label {
        color: var(--app-text-muted);
      }
    }

    .action-add-btn {
      margin-left: auto;
    }
  }

  .content-card {
    border-radius: 12px;
    border: 1px solid var(--app-card-border);
    box-shadow: none;
    min-width: 0;
    max-width: 100%;
    @media (max-width: 640px) {
      border: none;
      background: transparent;
      :deep(.el-card__body) { padding: 0; }
    }
    overflow: hidden;

    .date-cell {
      display: flex;
      flex-direction: column;

      .date-main {
        font-weight: 600;
        color: var(--app-text);
      }

      .time-sub {
        font-size: 0.75rem;
        color: var(--app-text-muted);
      }
    }

    .desc-cell {
      display: flex;
      flex-direction: column;
      gap: 3px;

      .desc-title {
        color: var(--app-text);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        word-break: break-word;
      }

      .tag-row {
        display: flex;
        gap: 6px;
      }
    }

    .category-select {
      width: 100%;

      .cat-option-row {
        display: flex;
        align-items: center;
        gap: 8px;

        .cat-color-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
        }
      }

      .cat-prefix-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        margin-right: 4px;
        display: inline-block;
        flex-shrink: 0;
      }
    }

    .note-quick-input {
      width: 100%;

      :deep(.el-input__wrapper) {
        background-color: transparent;
        box-shadow: none;
        border: 1px dashed transparent;
        transition: all var(--dur-fast) var(--ease-out);
        padding-left: 6px;
        padding-right: 6px;

        &:hover {
          background-color: var(--el-fill-color-light);
          border-color: var(--el-border-color);
        }

        &.is-focus {
          background-color: var(--app-card-bg);
          box-shadow: 0 0 0 1px var(--el-color-primary) inset;
          border-color: transparent;
        }
      }

      :deep(.el-input__inner) {
        font-size: 0.825rem;
        color: var(--app-text);

        &::placeholder {
          font-style: italic;
          color: var(--app-text-muted);
          opacity: 0.65;
        }
      }
    }

    .mobile-cards-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .pagination-container {
      display: flex;
      justify-content: flex-end;
      margin-top: 20px;
    }
  }
}

.reasonableness-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--dur-fast) var(--ease-out);
  user-select: none;

  .r-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  &.none {
    background: transparent;
    color: var(--app-text-muted);
    border: 1px dashed var(--app-card-border);
    opacity: 0.75;

    .r-dot {
      background: var(--app-text-muted);
      opacity: 0.5;
    }

    &:hover {
      opacity: 1;
      border-color: var(--el-border-color-darker);
      background: rgba(0, 0, 0, 0.03);
    }
  }

  &.reasonable {
    background: rgba(16, 185, 129, 0.12);
    color: var(--color-primary-hover);

    .r-dot {
      background: var(--color-success);
    }

    &:hover {
      background: rgba(16, 185, 129, 0.2);
    }
  }

  &.normal {
    background: rgba(100, 116, 139, 0.12);
    color: var(--el-text-color-regular);

    .r-dot {
      background: var(--color-text-secondary);
    }

    &:hover {
      background: rgba(100, 116, 139, 0.2);
    }
  }

  &.unreasonable {
    background: rgba(239, 68, 68, 0.12);
    color: var(--el-color-danger);

    .r-dot {
      background: var(--color-danger);
    }

    &:hover {
      background: rgba(239, 68, 68, 0.2);
    }
  }
}

.r-menu-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8125rem;
  font-weight: 500;

  .r-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
  }

  &.reasonable {
    color: var(--color-primary-hover);
    .r-dot { background: var(--color-success); }
  }
  &.normal {
    color: var(--el-text-color-regular);
    .r-dot { background: var(--color-text-secondary); }
  }
  &.unreasonable {
    color: var(--color-danger);
    .r-dot { background: var(--color-danger); }
  }
}

.tx-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  .tx-title {
    font-size: 24px;
    font-weight: 600;
    color: var(--color-text-primary);
    margin: 0;
  }
}

.tx-inline-summary {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 10px 16px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  .tx-stat {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    .tx-stat-label { font-size: 13px; color: var(--color-text-secondary); }
    .tx-stat-val { font-size: 15px; font-weight: 600; font-variant-numeric: tabular-nums; }
  }
  .tx-sep { width: 1px; height: 16px; background: var(--color-border); }
  @media (max-width: 640px) {
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
    .tx-stat { justify-content: space-between; }
    .tx-sep { display: none; }
  }
}

.tx-filter-bar {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;

  .primary-row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;

    .search-item {
      flex: 1 1 240px;
      min-width: 180px;
    }

    .date-item {
      flex: 0 0 260px;
      width: 260px;

      :deep(.el-date-editor) {
        width: 100% !important;
      }
    }

    .category-item {
      flex: 0 0 170px;
      width: 170px;
    }

    .rating-item {
      flex: 0 0 145px;
      width: 145px;
    }

    .filter-actions {
      flex: 0 0 auto;
      display: flex;
      align-items: center;
      gap: 6px;
    }
  }

  .facet-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 8px;
    padding-top: 10px;
    border-top: 1px solid var(--color-border);
  }

  @media (max-width: 640px) {
    .primary-row {
      flex-direction: column;
      align-items: stretch;

      .search-item,
      .date-item,
      .category-item,
      .rating-item,
      .filter-actions {
        width: 100%;
        flex: 1 1 100%;
      }
    }
  }
}

.tx-row-actions {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}
</style>
