<template>
  <div class="transaction-card" @click="$emit('click', transaction)">
    <div class="card-left">
      <div
        class="category-icon-box"
        :style="{
          backgroundColor: (transaction.category?.color || transaction.categoryColor) ? `${transaction.category?.color || transaction.categoryColor}20` : 'var(--el-fill-color-light)',
          color: transaction.category?.color || transaction.categoryColor || 'var(--el-text-color-secondary)'
        }"
      >
        <span class="icon-text">{{ getCategoryInitials(transaction.category?.name || transaction.categoryName) }}</span>
      </div>

      <div class="details">
        <div class="title-row">
          <span class="description">{{ transaction.description || transaction.originalDescription || 'Transaction' }}</span>
          <el-tag
            v-if="transaction.classificationStatus === 'UNCLASSIFIED'"
            size="small"
            type="warning"
            effect="plain"
          >
            Unclassified
          </el-tag>
        </div>

        <div class="sub-info">
          <span class="date">{{ formatDateTime(transaction.transactionDate) }}</span>
          <span class="bullet">•</span>
          <span class="account-name">{{ transaction.account?.name || transaction.accountName || 'Account' }}</span>
          <span v-if="transaction.category?.name || transaction.categoryName" class="bullet">•</span>
          <span v-if="transaction.category?.name || transaction.categoryName" class="cat-name">{{ transaction.category?.name || transaction.categoryName }}</span>
          <span v-if="transaction.personName" class="bullet">•</span>
          <span v-if="transaction.personName" class="person-tag">👤 {{ transaction.personName }}</span>
          <span v-if="transaction.allocations && transaction.allocations.length > 0" class="bullet">•</span>
          <span v-if="transaction.allocations && transaction.allocations.length > 0" class="split-tag">⚡ Split {{ transaction.allocations.length }}</span>
        </div>
      </div>
    </div>

    <div class="card-right">
      <AmountDisplay
        :amount="transaction.amount"
        :direction="transaction.direction"
        size="md"
      />
      <span class="type-tag" :class="`type-${transaction.type.toLowerCase()}`">
        {{ getTransactionTypeLabel(transaction.type) }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Transaction } from '@/types/transaction'
import { formatDateTime } from '@/utils/date'
import { getTransactionTypeLabel } from '@/utils/constants'
import AmountDisplay from '@/components/common/AmountDisplay.vue'

interface Props {
  transaction: Transaction
}

defineProps<Props>()
defineEmits<{
  (e: 'click', tx: Transaction): void
}>()

function getCategoryInitials(name?: string) {
  if (!name) return '💰'
  return name.slice(0, 2).toUpperCase()
}
</script>

<style scoped lang="scss">
.transaction-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background-color: var(--app-card-bg);
  border: 1px solid var(--app-card-border);
  border-radius: 10px;
  cursor: pointer;
  min-width: 0;
  max-width: 100%;
  width: 100%;
  transition: transform var(--dur-base) var(--ease-out), box-shadow var(--dur-base) var(--ease-out), border-color var(--dur-fast) var(--ease-out);

  &:hover {
    transform: translateY(-2px);
    box-shadow: none;
    border-color: rgba(16, 185, 129, 0.35);

    .category-icon-box {
      transform: scale(1.06);
    }
  }

  &:active {
    transform: scale(0.97);
  }

  .card-left {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1;
  }

  .category-icon-box {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 0.8125rem;
    flex-shrink: 0;
    transition: transform var(--dur-base) var(--ease-out);
  }

  .details {
    display: flex;
    flex-direction: column;
    min-width: 0;
    gap: 2px;
  }

  .title-row {
    display: flex;
    align-items: center;
    gap: 6px;

    .description {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--app-text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .sub-info {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 0.75rem;
    color: var(--app-text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    .bullet {
      opacity: 0.6;
    }

    .person-tag {
      color: var(--color-primary-hover);
      font-weight: 500;
    }

    .split-tag {
      color: var(--el-color-warning);
      font-weight: 500;
    }
  }

  .card-right {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 2px;
    flex-shrink: 0;
    margin-left: 10px;

    .type-tag {
      font-size: 0.6875rem;
      color: var(--app-text-muted);
    }
  }
}
</style>
