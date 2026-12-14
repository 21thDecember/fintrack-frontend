<template>
  <div class="income-expense-chart">
    <div class="chart-header">
      <div class="chart-legend">
        <span class="legend-item">
          <span class="dot income"></span>
          Income
        </span>
        <span class="legend-item">
          <span class="dot expense"></span>
          Expense
        </span>
      </div>
    </div>

    <!-- Empty state when no transactions -->
    <div v-if="!hasData" class="empty-chart">
      <el-empty description="No income or expense data for this period" :image-size="70" />
    </div>

    <!-- Bars container when data exists -->
    <div v-else class="bars-container" ref="containerRef">
      <el-tooltip
        v-for="(item, idx) in data"
        :key="idx"
        placement="top"
        effect="dark"
        :show-after="50"
      >
        <template #content>
          <div class="chart-tooltip-content">
            <div class="tooltip-title">{{ item.label }}</div>
            <div class="tooltip-row text-income">
              <span>Income:</span>
              <strong>{{ formatCurrency(item.income) }}</strong>
            </div>
            <div class="tooltip-row text-expense">
              <span>Expense:</span>
              <strong>{{ formatCurrency(item.expense) }}</strong>
            </div>
          </div>
        </template>

        <div class="bar-group" :class="{ 'compact-mode': data.length > 14 }">
          <!-- Bars -->
          <div class="bars-track">
            <!-- Income Bar -->
            <div
              class="bar income-bar"
              :style="{ height: `${calcHeight(item.income)}%` }"
              :class="{ 'is-zero': !item.income || item.income <= 0 }"
            ></div>
            <!-- Expense Bar -->
            <div
              class="bar expense-bar"
              :style="{ height: `${calcHeight(item.expense)}%` }"
              :class="{ 'is-zero': !item.expense || item.expense <= 0 }"
            ></div>
          </div>

          <!-- Label -->
          <div class="bar-label">
            <span v-if="shouldShowLabel(idx, data.length)">{{ item.label }}</span>
            <span v-else class="tick-dot">·</span>
          </div>
        </div>
      </el-tooltip>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { IncomeExpenseDataPoint } from '@/types/dashboard'
import { formatCurrency } from '@/utils/currency'

interface Props {
  data: IncomeExpenseDataPoint[]
}

const props = defineProps<Props>()
const containerRef = ref<HTMLElement | null>(null)

const hasData = computed(() => {
  return props.data && props.data.length > 0 && props.data.some(d => (d.income || 0) > 0 || (d.expense || 0) > 0)
})

const maxVal = computed(() => {
  let m = 0
  props.data.forEach(d => {
    if (d.income > m) m = d.income
    if (d.expense > m) m = d.expense
  })
  return m === 0 ? 1000000 : m * 1.15
})

function calcHeight(val: number) {
  if (!val || val <= 0) return 0
  return Math.max(4, Math.min(100, (val / maxVal.value) * 100))
}

function shouldShowLabel(idx: number, total: number) {
  if (total <= 12) return true
  if (total <= 20) return idx % 2 === 0 || idx === total - 1
  return idx % 5 === 0 || idx === total - 1 || idx === 0
}
</script>

<style scoped lang="scss">
.income-expense-chart {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 260px;
  position: relative;

  .empty-chart {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px 0;
  }

  .chart-header {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 12px;
  }

  .chart-legend {
    display: flex;
    gap: 16px;
    font-size: 0.8125rem;
    color: var(--app-text-muted);

    .legend-item {
      display: flex;
      align-items: center;
      gap: 6px;

      .dot {
        width: 10px;
        height: 10px;
        border-radius: 3px;

        &.income {
          background-color: var(--color-success);
        }

        &.expense {
          background-color: var(--color-danger);
        }
      }
    }
  }

  .bars-container {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    flex: 1;
    gap: 8px;
    padding-bottom: 24px;
    position: relative;
    border-bottom: 1px dashed var(--app-card-border);
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: thin;
  }

  .bar-group {
    flex: 1;
    min-width: 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
    height: 100%;
    position: relative;
    cursor: pointer;

    &.compact-mode {
      min-width: 0;
    }

    &:hover {
      .bar:not(.is-zero) {
        filter: brightness(1.15);
      }
      .tick-dot {
        color: var(--app-text);
      }
    }
  }

  .bars-track {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 3px;
    width: 100%;
    height: calc(100% - 20px);
  }

  .bar {
    width: 42%;
    max-width: 14px;
    border-radius: 4px 4px 0 0;
    transition: height 0.4s ease, filter 0.2s;

    &.is-zero {
      opacity: 0;
      pointer-events: none;
    }

    &.income-bar {
      background: linear-gradient(180deg, #34D399 0%, var(--color-success) 100%);
    }

    &.expense-bar {
      background: linear-gradient(180deg, #F87171 0%, var(--color-danger) 100%);
    }
  }

  .bar-label {
    position: absolute;
    bottom: -22px;
    font-size: 0.6875rem;
    color: var(--app-text-muted);
    font-weight: 500;
    white-space: nowrap;

    .tick-dot {
      font-size: 1rem;
      line-height: 1;
      display: inline-block;
      opacity: 0.5;
    }
  }

}
</style>

<style lang="scss">
.chart-tooltip-content {
  font-size: 0.8125rem;
  line-height: 1.5;
  padding: 4px 6px;

  .tooltip-title {
    font-weight: 700;
    margin-bottom: 4px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.15);
    padding-bottom: 2px;
    color: #FFFFFF;
  }

  .tooltip-row {
    display: flex;
    justify-content: space-between;
    gap: 14px;
    margin-top: 2px;

    &.text-income {
      color: #34D399;
    }

    &.text-expense {
      color: #F87171;
    }
  }
}
</style>
