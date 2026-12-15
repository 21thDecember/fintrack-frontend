<template>
  <div class="report-view">
    <div class="report-header">
      <el-tabs v-model="activeTab" class="report-type-tabs" @tab-change="loadReports">
        <el-tab-pane label="Overview" name="overview" />
        <el-tab-pane label="Weekly Report" name="weekly" />
        <el-tab-pane label="Monthly Report" name="monthly" />
      </el-tabs>

      <!-- Date Period Navigation Controls -->
      <div class="date-controls">
        <!-- Overview Time Range Filter -->
        <div v-if="activeTab === 'overview'" class="time-filter">
          <el-radio-group v-model="selectedTimeRange" size="default" @change="fetchOverviewData">
            <el-radio-button label="today">Today</el-radio-button>
            <el-radio-button label="thisWeek">This Week</el-radio-button>
            <el-radio-button label="thisMonth">This Month</el-radio-button>
            <el-radio-button label="lastMonth">Last Month</el-radio-button>
          </el-radio-group>
        </div>

        <!-- Weekly Navigator -->
        <div v-else-if="activeTab === 'weekly'" class="period-navigator">
          <div class="nav-arrow-group">
            <el-button
              circle
              size="small"
              :icon="ArrowLeft"
              @click="changeWeek(-1)"
              title="Previous week"
            />
            <el-button
              circle
              size="small"
              :icon="ArrowRight"
              :disabled="isCurrentWeek"
              @click="changeWeek(1)"
              title="Next week"
            />
          </div>

          <el-date-picker
            v-model="selectedWeekDate"
            type="week"
            format="[Week] ww/YYYY"
            value-format="YYYY-MM-DD"
            placeholder="Select week"
            :disabled-date="disabledFutureWeeks"
            :clearable="false"
            class="report-picker"
            @change="handleWeekChange"
          />

          <el-tag size="large" type="primary" effect="plain" class="period-tag">
            <el-icon><Calendar /></el-icon>
            <span>{{ currentWeekRangeLabel }}</span>
          </el-tag>

          <el-button
            v-if="!isCurrentWeek"
            size="small"
            type="primary"
            plain
            round
            @click="goToCurrentWeek"
          >
            This Week
          </el-button>
        </div>

        <!-- Monthly Navigator -->
        <div v-else class="period-navigator">
          <div class="nav-arrow-group">
            <el-button
              circle
              size="small"
              :icon="ArrowLeft"
              @click="changeMonth(-1)"
              title="Previous month"
            />
            <el-button
              circle
              size="small"
              :icon="ArrowRight"
              :disabled="isCurrentMonth"
              @click="changeMonth(1)"
              title="Next month"
            />
          </div>

          <el-date-picker
            v-model="selectedMonthDate"
            type="month"
            format="[Month] MM/YYYY"
            value-format="YYYY-MM"
            placeholder="Select month"
            :disabled-date="disabledFutureMonths"
            :clearable="false"
            class="report-picker"
            @change="handleMonthChange"
          />

          <el-tag size="large" type="primary" effect="plain" class="period-tag">
            <el-icon><Calendar /></el-icon>
            <span>{{ currentMonthRangeLabel }}</span>
          </el-tag>

          <el-button
            v-if="!isCurrentMonth"
            size="small"
            type="primary"
            plain
            round
            @click="goToCurrentMonth"
          >
            This Month
          </el-button>
        </div>
      </div>
    </div>

    <div v-loading="loading">
      <!-- 0. FINANCE OVERVIEW -->
      <div v-if="activeTab === 'overview'" class="report-content overview-section">
        <!-- Alert for Unclassified Transactions -->
        <el-alert
          v-if="overviewData?.summary?.unclassifiedCount && overviewData.summary.unclassifiedCount > 0"
          class="unclassified-alert"
          type="warning"
          show-icon
          :closable="false"
        >
          <template #title>
            <div class="alert-content">
              <span>You have <strong>{{ overviewData.summary.unclassifiedCount }}</strong> new unclassified bank transactions.</span>
              <router-link to="/transactions?status=UNCLASSIFIED">
                <el-button type="warning" size="small" plain round>Classify now →</el-button>
              </router-link>
            </div>
          </template>
        </el-alert>

        <!-- Consolidated Financial Overview -->
        <div class="finance-overview-grid">
          <!-- Card 1: Assets & Net Worth -->
          <div class="finance-card assets-card">
            <div class="finance-card-head">
              <div class="head-left">
                <div class="icon-bubble purple">
                  <el-icon :size="20"><Coin /></el-icon>
                </div>
                <div class="head-info">
                  <h3 class="finance-title">Assets & Debts</h3>
                  <span class="finance-sub">Current overall balance</span>
                </div>
              </div>
              <router-link to="/accounts" class="quick-link">
                Manage accounts →
              </router-link>
            </div>

            <div class="hero-spotlight">
              <span class="hero-label">Net Worth</span>
              <div class="hero-value-wrap">
                <span class="hero-value purple">{{ formatCurrency(overviewData?.summary?.netWorth || 0) }}</span>
              </div>
              <span class="hero-formula">Available Balance + Receivable - Payable</span>
            </div>

            <div class="sub-metrics-row assets-breakdown">
              <div class="metric-pill">
                <div class="pill-head">
                  <span class="dot-indicator green"></span>
                  <span class="pill-label">Available Balance</span>
                </div>
                <span class="pill-value green">{{ formatCurrency(overviewData?.summary?.totalBalance || 0) }}</span>
                <span class="pill-caption">Across all accounts</span>
              </div>

              <div class="metric-pill">
                <div class="pill-head">
                  <span class="dot-indicator blue"></span>
                  <span class="pill-label">Total Receivable</span>
                </div>
                <span class="pill-value blue">+{{ formatCurrency(overviewData?.summary?.totalReceivable || 0) }}</span>
                <span class="pill-caption">Owed to you</span>
              </div>

              <div class="metric-pill">
                <div class="pill-head">
                  <span class="dot-indicator red"></span>
                  <span class="pill-label">Total Payable</span>
                </div>
                <span class="pill-value red">{{ formatCurrency(overviewData?.summary?.totalPayable || 0) }}</span>
                <span class="pill-caption">Unpaid debts</span>
              </div>
            </div>
          </div>

          <!-- Card 2: Cash Flow & Surplus -->
          <div class="finance-card cashflow-card">
            <div class="finance-card-head">
              <div class="head-left">
                <div class="icon-bubble emerald">
                  <el-icon :size="20"><TrendCharts /></el-icon>
                </div>
                <div class="head-info">
                  <div class="title-with-badge">
                    <h3 class="finance-title">Cash Flow & Surplus</h3>
                    <span class="time-range-badge">{{ timeRangeLabel }}</span>
                  </div>
                  <span class="finance-sub">Income and expenses for selected period</span>
                </div>
              </div>
              <router-link to="/transactions" class="quick-link">
                Transactions →
              </router-link>
            </div>

            <div class="hero-spotlight">
              <span class="hero-label">Period Surplus / Net</span>
              <div class="hero-value-wrap">
                <span
                  class="hero-value"
                  :class="(overviewData?.summary?.balanceDiff || 0) > 0 ? 'green' : (overviewData?.summary?.balanceDiff || 0) < 0 ? 'red' : ''"
                >
                  {{ (overviewData?.summary?.balanceDiff || 0) > 0 ? '+' : '' }}{{ formatCurrency(overviewData?.summary?.balanceDiff || 0) }}
                </span>
              </div>
              <span class="hero-formula">Income minus expenses in period</span>
            </div>

            <div class="sub-metrics-row cashflow-breakdown">
              <div class="metric-pill">
                <div class="pill-head">
                  <el-icon :size="14" class="arrow-icon green"><Bottom /></el-icon>
                  <span class="pill-label">Total Income</span>
                </div>
                <span class="pill-value green">+{{ formatCurrency(overviewData?.summary?.totalIncome || 0) }}</span>
                <span class="pill-caption">Cash inflow</span>
              </div>

              <div class="metric-pill">
                <div class="pill-head">
                  <el-icon :size="14" class="arrow-icon red"><Top /></el-icon>
                  <span class="pill-label">Total Expenses</span>
                </div>
                <span class="pill-value red">-{{ formatCurrency(overviewData?.summary?.totalExpense || 0) }}</span>
                <span class="pill-caption">Cash outflow</span>
              </div>
            </div>

            <div class="spending-ratio-box">
              <div class="ratio-header">
                <span>Expense-to-Income Ratio</span>
                <strong :style="{ color: spendingRatioColor }">{{ spendingRatio }}%</strong>
              </div>
              <el-progress
                :percentage="spendingRatio"
                :show-text="false"
                :stroke-width="6"
                :color="spendingRatioColor"
              />
            </div>
          </div>
        </div>

        <!-- Charts (Income vs Expense & Category Pie) -->
        <div class="charts-grid">
          <el-card class="chart-card">
            <template #header>
              <div class="card-header-row">
                <div class="header-title">
                  <el-icon class="title-icon"><Histogram /></el-icon>
                  <span>Daily Income & Expenses</span>
                </div>
                <el-tag size="small" type="info">Current period</el-tag>
              </div>
            </template>
            <IncomeExpenseChart :data="overviewData?.incomeExpenseChart || []" />
          </el-card>

          <el-card class="chart-card">
            <template #header>
              <div class="card-header-row">
                <div class="header-title">
                  <el-icon class="title-icon"><PieChart /></el-icon>
                  <span>Expenses by Category</span>
                </div>
                <el-button text type="primary" size="small" @click="activeTab = 'monthly'; loadReports()">
                  Monthly Details
                </el-button>
              </div>
            </template>
            <CategoryPieChart :data="overviewData?.categoryExpenseChart || []" />
          </el-card>
        </div>

        <!-- Recent Transactions & Upcoming Debts -->
        <div class="tables-grid">
          <el-card class="recent-transactions-card">
            <template #header>
              <div class="card-header-row">
                <div class="header-title">
                  <el-icon class="title-icon"><Tickets /></el-icon>
                  <span>Recent Transactions</span>
                </div>
                <router-link to="/transactions">
                  <el-button text type="primary" size="small">View all →</el-button>
                </router-link>
              </div>
            </template>

            <div v-if="!isMobile" class="table-responsive">
              <el-table
                :data="overviewData?.recentTransactions || []"
                style="width: 100%"
                empty-text="No transactions yet"
              >
                <el-table-column label="Date" width="110">
                  <template #default="{ row }">
                    <span class="text-xs text-muted">{{ formatDate(row.transactionDate) }}</span>
                  </template>
                </el-table-column>

                <el-table-column label="Description" min-width="200">
                  <template #default="{ row }">
                    <div class="desc-col">
                      <span class="font-medium">{{ row.description }}</span>
                      <el-tag
                        v-if="row.classificationStatus === 'UNCLASSIFIED'"
                        size="small"
                        type="warning"
                        effect="light"
                      >
                        Unclassified
                      </el-tag>
                    </div>
                  </template>
                </el-table-column>

                <el-table-column label="Category" width="140">
                  <template #default="{ row }">
                    <el-tag
                      v-if="row.category?.name"
                      size="small"
                      :style="{
                        backgroundColor: row.category?.color ? `${row.category.color}15` : undefined,
                        borderColor: row.category?.color || undefined,
                        color: row.category?.color || undefined
                      }"
                    >
                      {{ row.category.name }}
                    </el-tag>
                    <span v-else class="text-muted text-xs">—</span>
                  </template>
                </el-table-column>

                <el-table-column label="Account" width="130">
                  <template #default="{ row }">
                    <span class="text-xs text-muted">{{ row.account?.name || 'Account' }}</span>
                  </template>
                </el-table-column>

                <el-table-column label="Note" min-width="150" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span v-if="row.note" class="text-xs text-muted">{{ row.note }}</span>
                    <span v-else class="text-muted text-xs">—</span>
                  </template>
                </el-table-column>

                <el-table-column label="Amount" width="135" align="right">
                  <template #default="{ row }">
                    <AmountDisplay :amount="row.amount" :direction="row.direction" size="sm" />
                  </template>
                </el-table-column>
              </el-table>
            </div>

            <div v-else class="mobile-tx-list">
              <TransactionCard
                v-for="tx in overviewData?.recentTransactions || []"
                :key="tx.id"
                :transaction="tx"
                @click="navigateToTransaction(tx.id)"
              />
            </div>
          </el-card>

          <el-card class="upcoming-debts-card">
            <template #header>
              <div class="card-header-row">
                <div class="header-title">
                  <el-icon class="title-icon"><Calendar /></el-icon>
                  <span>Debts & Contacts</span>
                </div>
                <router-link to="/debts">
                  <el-button text type="primary" size="small">View debts →</el-button>
                </router-link>
              </div>
              <div style="margin-top: 10px;">
                <el-radio-group v-model="activeDebtTab" size="small">
                  <el-radio-button label="UPCOMING">Due Soon</el-radio-button>
                  <el-radio-button label="BY_PERSON">By Person ({{ debtStore.personSummaries.length }})</el-radio-button>
                </el-radio-group>
              </div>
            </template>

            <div v-if="activeDebtTab === 'UPCOMING'">
              <div v-if="!overviewData?.upcomingDebts || overviewData.upcomingDebts.length === 0" class="empty-debts">
                <el-empty description="No upcoming debts due" :image-size="70" />
              </div>

              <div v-else class="debts-list">
                <div v-for="debt in overviewData.upcomingDebts" :key="debt.id" class="debt-item-card">
                  <div class="debt-left">
                    <div class="debt-person-row">
                      <strong class="person-name">{{ debt.personName }}</strong>
                      <el-tag :type="debt.type === 'RECEIVABLE' ? 'success' : 'danger'" size="small">
                        {{ debt.type === 'RECEIVABLE' ? 'Receivable' : 'Payable' }}
                      </el-tag>
                    </div>
                    <p class="debt-desc">{{ debt.description }}</p>
                    <span v-if="debt.dueDate" class="debt-due">Due: {{ formatDate(debt.dueDate) }}</span>
                  </div>

                  <div class="debt-right">
                    <strong :class="debt.type === 'RECEIVABLE' ? 'text-income' : 'text-expense'">
                      {{ formatCurrency(debt.remainingAmount) }}
                    </strong>
                    <el-button size="small" type="primary" plain round @click="openPaymentDialog(debt)">
                      Pay
                    </el-button>
                  </div>
                </div>
              </div>
            </div>

            <div v-else class="by-person-list">
              <div v-if="!debtStore.personSummaries || debtStore.personSummaries.length === 0" class="empty-debts">
                <el-empty description="No debt data by person" :image-size="70" />
              </div>
              <div v-else class="debts-list">
                <div
                  v-for="ps in debtStore.personSummaries"
                  :key="ps.personId"
                  class="debt-item-card"
                  style="cursor: pointer;"
                  @click="router.push(`/debts?personId=${ps.personId}`)"
                >
                  <div class="debt-left">
                    <div class="debt-person-row">
                      <strong class="person-name">{{ ps.personName }}</strong>
                      <el-tag size="small" type="info">{{ ps.openDebtsCount ?? ps.activeDebtsCount ?? 0 }} items</el-tag>
                    </div>
                    <div style="font-size: 12px; display: flex; gap: 12px; margin-top: 4px;">
                      <span :style="{ color: (ps.totalReceivable ?? ps.receivableAmount ?? 0) > 0 ? 'var(--color-success)' : 'var(--app-text-muted)' }">
                        Owed to you: {{ (ps.totalReceivable ?? ps.receivableAmount ?? 0) > 0 ? '+' : '' }}{{ formatCurrency(ps.totalReceivable ?? ps.receivableAmount ?? 0) }}
                      </span>
                      <span :style="{ color: (ps.totalPayable ?? ps.payableAmount ?? 0) > 0 ? 'var(--color-danger)' : 'var(--app-text-muted)' }">
                        You owe: {{ (ps.totalPayable ?? ps.payableAmount ?? 0) > 0 ? '-' : '' }}{{ formatCurrency(ps.totalPayable ?? ps.payableAmount ?? 0) }}
                      </span>
                    </div>
                  </div>

                  <div class="debt-right" style="text-align: right;">
                    <div style="font-size: 11px; color: var(--app-text-muted);">Net:</div>
                    <strong :class="(ps.netAmount ?? 0) > 0 ? 'text-income' : (ps.netAmount ?? 0) < 0 ? 'text-expense' : ''">
                      {{ (ps.netAmount ?? 0) > 0 ? '+' : '' }}{{ formatCurrency(ps.netAmount ?? 0) }}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </el-card>
        </div>
      </div>

      <!-- 1. WEEKLY REPORT -->
      <div v-else-if="activeTab === 'weekly' && weeklyData" class="report-content weekly-section">
        <!-- 4 Summary Cards -->
        <div class="cards-grid">
          <StatCard
            title="Weekly Income"
            :value="weeklyData.totalIncome"
            subtitle="Salary & bonuses"
            :icon="Bottom"
            icon-bg="rgba(16, 185, 129, 0.12)"
            icon-color="var(--color-success)"
          />

          <StatCard
            title="Net Personal Expense"
            :value="weeklyData.personalExpense"
            subtitle="Excluding shared splits"
            :icon="Top"
            icon-bg="rgba(239, 68, 68, 0.12)"
            icon-color="var(--color-danger)"
          />

          <StatCard
            title="Total Cash In"
            :value="weeklyData.cashFlowIn"
            subtitle="Income + Debt collection"
            :icon="Download"
            icon-bg="rgba(59, 130, 246, 0.12)"
            icon-color="var(--color-primary)"
          />

          <StatCard
            title="Net Cash Flow"
            :value="weeklyData.netCashFlow"
            subtitle="Cash in - Cash out"
            :icon="TrendCharts"
            icon-bg="rgba(139, 92, 246, 0.12)"
            icon-color="#8B5CF6"
          />
        </div>

        <div class="two-columns-grid">
          <!-- Category Breakdown Table -->
          <el-card class="section-card" shadow="never">
            <template #header>
              <div class="card-title-row">
                <span class="font-bold">Expense Breakdown by Category</span>
                <el-tag size="small" type="info">{{ weeklyData.categories.length }} categories</el-tag>
              </div>
            </template>

            <el-table :data="weeklyData.categories" style="width: 100%" size="small">
              <el-table-column label="Category" min-width="160">
                <template #default="{ row }">
                  <div class="cat-name-cell">
                    <span class="color-dot" :style="{ backgroundColor: row.color }"></span>
                    <strong>{{ row.categoryName }}</strong>
                  </div>
                </template>
              </el-table-column>

              <el-table-column label="Transactions" width="100" align="center">
                <template #default="{ row }">
                  <span>{{ row.count }}</span>
                </template>
              </el-table-column>

              <el-table-column label="Share" width="160">
                <template #default="{ row }">
                  <div class="pct-cell">
                    <el-progress :percentage="row.percentage" :color="row.color" :stroke-width="6" />
                  </div>
                </template>
              </el-table-column>

              <el-table-column label="Amount" width="130" align="right">
                <template #default="{ row }">
                  <span class="font-semibold text-expense">{{ formatCurrency(row.amount) }}</span>
                </template>
              </el-table-column>
            </el-table>
          </el-card>

          <!-- Debt Activity Summary -->
          <el-card class="section-card" shadow="never">
            <template #header>
              <div class="card-title-row">
                <span class="font-bold">Weekly Debt Activity</span>
              </div>
            </template>

            <div class="debt-activity-box">
              <div class="activity-row">
                <div class="activity-info">
                  <span class="dot in"></span>
                  <span>Debt Collected (Paid to me):</span>
                </div>
                <strong class="text-income">{{ (weeklyData.debtActivity.receivablesCollected || 0) > 0 ? '+' : '' }}{{ formatCurrency(weeklyData.debtActivity.receivablesCollected) }}</strong>
              </div>

              <div class="activity-row">
                <div class="activity-info">
                  <span class="dot out"></span>
                  <span>Debt Repaid (Paid by me):</span>
                </div>
                <strong class="text-expense">{{ (weeklyData.debtActivity.payablesPaid || 0) > 0 ? '-' : '' }}{{ formatCurrency(weeklyData.debtActivity.payablesPaid) }}</strong>
              </div>

              <div class="activity-row">
                <div class="activity-info">
                  <span class="dot new-in"></span>
                  <span>New Receivables:</span>
                </div>
                <strong>{{ formatCurrency(weeklyData.debtActivity.newReceivables) }}</strong>
              </div>

              <div class="activity-row">
                <div class="activity-info">
                  <span class="dot new-out"></span>
                  <span>New Payables:</span>
                </div>
                <strong>{{ formatCurrency(weeklyData.debtActivity.newPayables) }}</strong>
              </div>
            </div>
          </el-card>
        </div>
      </div>

      <!-- 2. MONTHLY REPORT -->
      <div v-else-if="activeTab === 'monthly' && monthlyData" class="report-content monthly-section">
        <!-- Monthly Comparison Cards -->
        <div class="cards-grid">
          <StatCard
            :title="`Month ${monthlyData.month} Income`"
            :value="monthlyData.totalIncome"
            :subtitle="`vs. Month ${previousMonthName}`"
            :trend="monthlyData.comparison.incomeChangePercentage"
            :icon="Bottom"
            icon-bg="rgba(16, 185, 129, 0.12)"
            icon-color="var(--color-success)"
          />

          <StatCard
            :title="`Month ${monthlyData.month} Expense`"
            :value="monthlyData.totalExpense"
            :subtitle="`vs. Month ${previousMonthName}`"
            :trend="monthlyData.comparison.expenseChangePercentage"
            :icon="Top"
            icon-bg="rgba(239, 68, 68, 0.12)"
            icon-color="var(--color-danger)"
          />

          <StatCard
            title="Monthly Savings Rate"
            :value="`${monthlyData.savingsRate}%`"
            :is-currency="false"
            subtitle="Target: at least 20%"
            :trend="monthlyData.savingsRate - monthlyData.comparison.previousMonthSavingsRate"
            :icon="Coin"
            icon-bg="rgba(59, 130, 246, 0.12)"
            icon-color="var(--color-primary)"
          />

          <StatCard
            title="Net Worth Growth"
            :value="`${monthlyData.comparison.netWorthChangePercentage}%`"
            :is-currency="false"
            subtitle="Long-term wealth accumulation"
            :trend="monthlyData.comparison.netWorthChangePercentage"
            :icon="TrendCharts"
            icon-bg="rgba(139, 92, 246, 0.12)"
            icon-color="#8B5CF6"
          />
        </div>

        <div class="two-columns-grid">
          <!-- Top Expense Ranking -->
          <el-card class="section-card" shadow="never">
            <template #header>
              <span class="font-bold">Top Expense Categories</span>
            </template>

            <div v-if="!monthlyData.topExpenseCategories || monthlyData.topExpenseCategories.length === 0" class="empty-state">
              <el-empty description="No expenses this month" :image-size="80" />
            </div>
            <div v-else class="top-categories-list">
              <div
                v-for="(cat, idx) in monthlyData.topExpenseCategories"
                :key="cat.categoryId"
                class="top-cat-item"
              >
                <div class="cat-rank-badge">{{ idx + 1 }}</div>
                <div class="cat-main">
                  <div class="cat-name-line">
                    <span class="cat-title">{{ cat.categoryName }}</span>
                    <strong class="cat-amt">{{ formatCurrency(cat.amount) }}</strong>
                  </div>
                  <el-progress :percentage="cat.percentage" :color="cat.color" :stroke-width="8" />
                </div>
              </div>
            </div>
          </el-card>

          <!-- Reasonableness Breakdown -->
          <el-card class="section-card" shadow="never">
            <template #header>
              <span class="font-bold">Expense Reasonableness Breakdown</span>
            </template>

            <div v-if="!monthlyData.reasonablenessBreakdown || monthlyData.reasonablenessBreakdown.length === 0" class="empty-state">
              <el-empty description="No expense data this month" :image-size="80" />
            </div>
            <div v-else class="top-categories-list">
              <div
                v-for="item in monthlyData.reasonablenessBreakdown"
                :key="item.reasonableness"
                class="top-cat-item"
              >
                <div class="cat-main" style="width: 100%;">
                  <div class="cat-name-line">
                    <span class="cat-title" style="display: inline-flex; align-items: center; gap: 8px;">
                      <span
                        class="w-2.5 h-2.5 rounded-full inline-block"
                        :style="{
                          backgroundColor:
                            item.reasonableness === 'REASONABLE'
                              ? 'var(--color-success)'
                              : item.reasonableness === 'NORMAL'
                                ? 'var(--color-text-secondary)'
                                : item.reasonableness === 'UNREASONABLE'
                                  ? 'var(--color-danger)'
                                  : '#CBD5E1'
                        }"
                      ></span>
                      {{ item.label }}
                      <span class="text-xs text-gray-400 font-normal">({{ item.transactionCount }} txns)</span>
                    </span>
                    <strong class="cat-amt">{{ formatCurrency(item.totalAmount) }}</strong>
                  </div>
                  <el-progress
                    :percentage="item.percentage"
                    :color="
                      item.reasonableness === 'REASONABLE'
                        ? 'var(--color-success)'
                        : item.reasonableness === 'NORMAL'
                          ? 'var(--color-text-secondary)'
                          : item.reasonableness === 'UNREASONABLE'
                            ? 'var(--color-danger)'
                            : '#CBD5E1'
                    "
                    :stroke-width="8"
                  />
                </div>
              </div>
            </div>
          </el-card>

          <!-- Savings Gauge & Net Worth Trend -->
          <div class="gauge-and-trend-column">
            <!-- Gauge Card -->
            <el-card class="section-card" shadow="never">
              <template #header>
                <span class="font-bold">Savings Rate Gauge</span>
              </template>
              <SavingsGauge :rate="monthlyData.savingsRate" />
            </el-card>

            <!-- Net Worth Trend Summary Card -->
            <el-card class="section-card" shadow="never">
              <template #header>
                <span class="font-bold">6-Month Net Worth Trend</span>
              </template>

              <div class="trend-bars">
                <div v-for="t in monthlyData.netWorthTrend" :key="t.period" class="trend-item">
                  <span class="t-period">{{ t.period }}</span>
                  <div class="t-bar-box">
                    <div
                      class="t-bar"
                      :style="{ height: `${Math.round((t.netWorth / 250000000) * 100)}%` }"
                    ></div>
                  </div>
                  <span class="t-val">{{ formatCompactCurrency(t.netWorth) }}</span>
                </div>
              </div>
            </el-card>
          </div>
        </div>
      </div>
    </div>

    <!-- Payment Dialog -->
    <DebtPaymentDialog
      v-model="showPaymentDialog"
      :debt="selectedDebt"
      @success="handlePaymentSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  Calendar,
  Bottom,
  Top,
  Download,
  TrendCharts,
  Coin,
  ArrowLeft,
  ArrowRight,
  Histogram,
  PieChart,
  Tickets
} from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import isoWeek from 'dayjs/plugin/isoWeek'

dayjs.extend(isoWeek)

import { reportApi } from '@/api/reportApi'
import { dashboardApi } from '@/api/dashboardApi'
import { useDebtStore } from '@/stores/debt'
import { useResponsive } from '@/composables/useResponsive'
import type { WeeklyReportData, MonthlyReportData } from '@/types/report'
import type { DashboardData } from '@/types/dashboard'
import type { Debt } from '@/types/debt'
import { formatCurrency, formatCompactCurrency } from '@/utils/currency'
import { formatDate } from '@/utils/date'
import StatCard from '@/components/common/StatCard.vue'
import SavingsGauge from '@/components/charts/SavingsGauge.vue'
import AmountDisplay from '@/components/common/AmountDisplay.vue'
import IncomeExpenseChart from '@/components/charts/IncomeExpenseChart.vue'
import CategoryPieChart from '@/components/charts/CategoryPieChart.vue'
import TransactionCard from '@/components/transactions/TransactionCard.vue'
import DebtPaymentDialog from '@/components/debts/DebtPaymentDialog.vue'

const router = useRouter()
const debtStore = useDebtStore()
const { isMobile } = useResponsive()

const activeTab = ref<'overview' | 'weekly' | 'monthly'>('overview')
const loading = ref(false)

const selectedTimeRange = ref('thisMonth')
const overviewData = ref<DashboardData | null>(null)
const activeDebtTab = ref<'UPCOMING' | 'BY_PERSON'>('UPCOMING')
const showPaymentDialog = ref(false)
const selectedDebt = ref<Debt | null>(null)

const weeklyData = ref<WeeklyReportData | null>(null)
const monthlyData = ref<MonthlyReportData | null>(null)

// Current selected week and month
const selectedWeekDate = ref<string>(dayjs().format('YYYY-MM-DD'))
const selectedMonthDate = ref<string>(dayjs().format('YYYY-MM'))

const isCurrentWeek = computed(() => {
  return dayjs(selectedWeekDate.value).isSame(dayjs(), 'isoWeek')
})

const isCurrentMonth = computed(() => {
  return dayjs(selectedMonthDate.value).isSame(dayjs(), 'month')
})

const currentWeekRangeLabel = computed(() => {
  if (weeklyData.value?.startDate && weeklyData.value?.endDate) {
    const s = dayjs(weeklyData.value.startDate)
    const e = dayjs(weeklyData.value.endDate)
    return `${s.format('DD/MM/YYYY')} - ${e.format('DD/MM/YYYY')}`
  }
  const d = dayjs(selectedWeekDate.value)
  return `${d.startOf('isoWeek').format('DD/MM/YYYY')} - ${d.endOf('isoWeek').format('DD/MM/YYYY')}`
})

const currentMonthRangeLabel = computed(() => {
  const d = dayjs(selectedMonthDate.value)
  return `${d.startOf('month').format('DD/MM/YYYY')} - ${d.endOf('month').format('DD/MM/YYYY')}`
})

const previousMonthName = computed(() => {
  const d = dayjs(selectedMonthDate.value).subtract(1, 'month')
  return d.format('MM')
})

function disabledFutureWeeks(time: Date) {
  return dayjs(time).isAfter(dayjs().endOf('isoWeek'), 'day')
}

function disabledFutureMonths(time: Date) {
  return dayjs(time).isAfter(dayjs().endOf('month'), 'day')
}

const timeRangeLabel = computed(() => {
  switch (selectedTimeRange.value) {
    case 'today': return 'Today'
    case 'thisWeek': return 'This Week'
    case 'thisMonth': return 'This Month'
    case 'lastMonth': return 'Last Month'
    default: return 'This Period'
  }
})

const spendingRatio = computed(() => {
  const inc = overviewData.value?.summary?.totalIncome || 0
  const exp = overviewData.value?.summary?.totalExpense || 0
  if (inc <= 0) return exp > 0 ? 100 : 0
  return Math.min(Math.round((exp / inc) * 1000) / 10, 100)
})

const spendingRatioColor = computed(() => {
  const ratio = spendingRatio.value
  if (ratio <= 70) return 'var(--color-success)'
  if (ratio <= 90) return 'var(--color-warning)'
  return 'var(--color-danger)'
})

async function fetchOverviewData() {
  loading.value = true
  try {
    const data = await dashboardApi.getDashboardData(selectedTimeRange.value)
    if (data?.recentTransactions) {
      data.recentTransactions.forEach((t: any) => {
        if (!t.categoryId && t.category?.id) {
          t.categoryId = t.category.id
        }
        if (t.note && t.note.startsWith('Cổng:') && t.note.includes('Tích lũy:')) {
          t.note = ''
        }
      })
    }
    overviewData.value = data
  } catch (err) {
    console.error('Failed to load finance overview', err)
  } finally {
    loading.value = false
  }
}

function navigateToTransaction(id: string) {
  router.push(`/transactions/${id}`)
}

function openPaymentDialog(debt: Debt) {
  selectedDebt.value = debt
  showPaymentDialog.value = true
}

function handlePaymentSuccess() {
  fetchOverviewData()
  debtStore.fetchPersonSummaries()
}

async function loadReports() {
  if (activeTab.value === 'overview') {
    await fetchOverviewData()
    return
  }
  loading.value = true
  try {
    if (activeTab.value === 'weekly') {
      weeklyData.value = await reportApi.getWeeklyReport(selectedWeekDate.value)
    } else {
      const d = dayjs(selectedMonthDate.value)
      monthlyData.value = await reportApi.getMonthlyReport(d.month() + 1, d.year())
    }
  } catch (err) {
    console.error('Failed to load reports', err)
  } finally {
    loading.value = false
  }
}

function changeWeek(delta: number) {
  selectedWeekDate.value = dayjs(selectedWeekDate.value).add(delta, 'week').format('YYYY-MM-DD')
  loadReports()
}

function handleWeekChange() {
  loadReports()
}

function goToCurrentWeek() {
  selectedWeekDate.value = dayjs().format('YYYY-MM-DD')
  loadReports()
}

function changeMonth(delta: number) {
  selectedMonthDate.value = dayjs(selectedMonthDate.value).add(delta, 'month').format('YYYY-MM')
  loadReports()
}

function handleMonthChange() {
  loadReports()
}

function goToCurrentMonth() {
  selectedMonthDate.value = dayjs().format('YYYY-MM')
  loadReports()
}

onMounted(() => {
  loadReports()
  debtStore.fetchPersonSummaries()
})
</script>

<style scoped lang="scss">
.report-view {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
  max-width: 100%;
  width: 100%;

  .report-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;

    @media (max-width: 640px) {
      flex-direction: column;
      align-items: stretch;

      .period-navigator {
        width: 100%;
        justify-content: space-between;

        .period-tag {
          width: 100%;
          justify-content: center;
        }
      }
    }

    .report-type-tabs {
      border-bottom: none;
    }

    .date-controls {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .period-navigator {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;

      .nav-arrow-group {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .report-picker {
        width: 155px;

        :deep(.el-input__wrapper) {
          border-radius: 8px;
        }
      }

      .period-tag {
        display: flex;
        align-items: center;
        gap: 6px;
        font-weight: 600;
        border-radius: 8px;
        padding: 0 12px;
        height: 32px;
      }
    }
  }

  .report-content {
    display: flex;
    flex-direction: column;
    gap: 20px;
    min-width: 0;
    max-width: 100%;
  }

  .cards-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 14px;
    width: 100%;
    min-width: 0;

    @media (max-width: 1024px) {
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
    }

    @media (max-width: 640px) {
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
    }
  }

  .two-columns-grid {
    display: grid;
    grid-template-columns: 1.2fr 1fr;
    gap: 16px;

    @media (max-width: 1024px) {
      grid-template-columns: 1fr;
    }
  }

  .section-card {
    border-radius: 12px;
    border: 1px solid var(--app-card-border);
    box-shadow: none;

    .card-title-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }

  .cat-name-cell {
    display: flex;
    align-items: center;
    gap: 8px;

    .color-dot {
      width: 10px;
      height: 10px;
      border-radius: 3px;
    }
  }

  .debt-activity-box {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 8px 0;

    .activity-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 12px;
      border-radius: 8px;
      background: var(--app-bg);
      transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.18s ease;

      &:hover {
        transform: translateX(3px);
        background: rgba(0, 0, 0, 0.03);
      }

      .activity-info {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 0.875rem;

        .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;

          &.in { background-color: var(--color-success); }
          &.out { background-color: var(--color-danger); }
          &.new-in { background-color: var(--color-primary); }
          &.new-out { background-color: var(--color-warning); }
        }
      }
    }
  }

  .top-categories-list {
    display: flex;
    flex-direction: column;
    gap: 14px;

    .top-cat-item {
      display: flex;
      align-items: center;
      gap: 12px;
      transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);

      &:hover {
        transform: translateX(3px);
      }

      .cat-rank-badge {
        width: 26px;
        height: 26px;
        border-radius: 6px;
        background: rgba(16, 185, 129, 0.15);
        color: var(--color-success);
        font-weight: 700;
        font-size: 0.8125rem;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .cat-main {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 4px;

        .cat-name-line {
          display: flex;
          justify-content: space-between;
          font-size: 0.875rem;
        }
      }
    }
  }

  .gauge-and-trend-column {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .trend-bars {
    display: flex;
    justify-content: space-around;
    align-items: flex-end;
    height: 140px;
    padding-top: 10px;

    .trend-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      height: 100%;
      cursor: pointer;

      &:hover .t-bar {
        filter: brightness(1.12);
      }

      .t-period {
        font-size: 0.75rem;
        color: var(--app-text-muted);
      }

      .t-bar-box {
        flex: 1;
        width: 24px;
        display: flex;
        align-items: flex-end;
        background: var(--app-bg);
        border-radius: 6px 6px 0 0;
      }

      .t-bar {
        width: 100%;
        background: linear-gradient(180deg, #34D399 0%, var(--color-success) 100%);
        border-radius: 6px 6px 0 0;
        transition: height 0.6s cubic-bezier(0.16, 1, 0.3, 1), filter 0.2s ease;
      }

      .t-val {
        font-size: 0.6875rem;
        font-weight: 600;
      }
    }
  }

  .overview-section {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .unclassified-alert {
    border-radius: 8px;
    border: 1px solid rgba(245, 158, 11, 0.25);

    .alert-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      flex-wrap: wrap;
      gap: 10px;
    }
  }

  .finance-overview-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    width: 100%;

    @media (max-width: 900px) {
      grid-template-columns: 1fr;
    }

    .finance-card {
      background: var(--app-card-bg);
      border: 1px solid var(--app-card-border);
      border-radius: 12px;
      padding: 18px 20px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 14px;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;

      &:hover {
        border-color: rgba(16, 185, 129, 0.35);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.03);
      }

      .finance-card-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;

        .head-left {
          display: flex;
          align-items: center;
          gap: 10px;

          .icon-bubble {
            width: 32px;
            height: 32px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;

            &.purple {
              background: rgba(99, 102, 241, 0.08);
              color: var(--color-info);
            }

            &.emerald {
              background: rgba(16, 185, 129, 0.08);
              color: var(--color-success);
            }
          }

          .head-info {
            display: flex;
            flex-direction: column;

            .title-with-badge {
              display: flex;
              align-items: center;
              gap: 8px;
            }

            .finance-title {
              font-size: 0.9375rem;
              font-weight: 600;
              color: var(--app-text);
              margin: 0;
            }

            .time-range-badge {
              padding: 1px 7px;
              border-radius: 6px;
              font-size: 0.6875rem;
              font-weight: 600;
              background: rgba(16, 185, 129, 0.08);
              color: var(--color-success);
            }

            .finance-sub {
              font-size: 0.75rem;
              color: var(--app-text-muted);
              margin-top: 1px;
            }
          }
        }

        .quick-link {
          font-size: 0.78125rem;
          font-weight: 500;
          color: var(--app-text-muted);
          text-decoration: none;
          white-space: nowrap;

          &:hover {
            color: var(--el-color-primary);
          }
        }
      }

      .hero-spotlight {
        padding: 2px 0 6px 0;
        display: flex;
        flex-direction: column;
        gap: 2px;

        .hero-label {
          font-size: 0.72rem;
          font-weight: 600;
          color: var(--app-text-muted);
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }

        .hero-value-wrap {
          display: flex;
          align-items: baseline;
          gap: 6px;

          .hero-value {
            font-size: 1.875rem;
            font-weight: 700;
            letter-spacing: -0.02em;
            color: var(--app-text);

            &.purple { color: var(--color-info); }
            &.green { color: var(--color-success); }
            &.red { color: var(--color-danger); }
          }
        }

        .hero-formula {
          font-size: 0.72rem;
          color: var(--app-text-muted);
        }
      }

      .sub-metrics-row {
        display: grid;
        gap: 12px;
        padding-top: 14px;
        border-top: 1px solid var(--app-card-border);

        &.assets-breakdown {
          grid-template-columns: repeat(3, 1fr);

          @media (max-width: 540px) {
            grid-template-columns: 1fr;
          }
        }

        &.cashflow-breakdown {
          grid-template-columns: repeat(2, 1fr);

          @media (max-width: 540px) {
            grid-template-columns: 1fr;
          }
        }

        .metric-pill {
          display: flex;
          flex-direction: column;
          gap: 2px;

          .pill-head {
            display: flex;
            align-items: center;
            gap: 6px;

            .dot-indicator {
              width: 6px;
              height: 6px;
              border-radius: 50%;

              &.green { background: var(--color-success); }
              &.blue { background: var(--color-primary); }
              &.red { background: var(--color-danger); }
            }

            .arrow-icon {
              &.green { color: var(--color-success); }
              &.red { color: var(--color-danger); }
            }

            .pill-label {
              font-size: 0.72rem;
              font-weight: 500;
              color: var(--app-text-muted);
            }
          }

          .pill-value {
            font-size: 1.0625rem;
            font-weight: 700;
            margin-top: 2px;

            &.green { color: var(--color-success); }
            &.blue { color: var(--color-primary); }
            &.red { color: var(--color-danger); }
          }

          .pill-caption {
            font-size: 0.6875rem;
            color: var(--app-text-muted);
          }
        }
      }

      .spending-ratio-box {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding-top: 8px;
        border-top: 1px solid var(--app-card-border);

        .ratio-header {
          display: flex;
          justify-content: space-between;
          font-size: 0.72rem;
          color: var(--app-text-muted);

          strong {
            font-weight: 600;
          }
        }
      }
    }
  }

  .charts-grid {
    display: grid;
    grid-template-columns: 1.5fr 1fr;
    gap: 16px;

    @media (max-width: 1024px) {
      grid-template-columns: 1fr;
    }

    .chart-card {
      border-radius: 12px;
      border: 1px solid var(--app-card-border);
      box-shadow: none;
    }
  }

  .tables-grid {
    display: grid;
    grid-template-columns: 1.5fr 1fr;
    gap: 16px;

    @media (max-width: 1024px) {
      grid-template-columns: 1fr;
    }

    .recent-transactions-card,
    .upcoming-debts-card {
      border-radius: 12px;
      border: 1px solid var(--app-card-border);
      box-shadow: none;
    }
  }

  .card-header-row {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
      font-size: 0.9375rem;

      .title-icon {
        color: var(--el-color-primary);
      }
    }
  }

  .desc-col {
    display: flex;
    align-items: center;
    gap: 6px;
    max-width: 100%;
    overflow: hidden;

    .font-medium {
      font-weight: 500;
      color: var(--app-text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      flex: 1;
      min-width: 0;
    }
  }

  .mobile-tx-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .debts-list {
    display: flex;
    flex-direction: column;
    gap: 8px;

    .debt-item-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 12px;
      border-radius: 8px;
      background: rgba(0, 0, 0, 0.015);
      border: 1px solid var(--app-card-border);
      transition: border-color 0.15s ease;

      &:hover {
        border-color: rgba(16, 185, 129, 0.35);
      }

      .debt-left {
        display: flex;
        flex-direction: column;
        gap: 2px;

        .debt-person-row {
          display: flex;
          align-items: center;
          gap: 6px;

          .person-name {
            font-size: 0.84rem;
            font-weight: 600;
          }
        }

        .debt-desc {
          font-size: 0.72rem;
          color: var(--app-text-muted);
        }

        .debt-due {
          font-size: 0.6875rem;
          color: var(--color-warning);
        }
      }

      .debt-right {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 6px;

        .text-income { color: var(--color-success); }
        .text-expense { color: var(--color-danger); }
      }
    }
  }
}
</style>
