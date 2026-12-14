<template>
  <div class="debt-list-view">
    <!-- Summary Cards Row -->
    <div class="summary-cards-grid">
      <StatCard
        title="Total Receivable (Owed to me)"
        :value="debtStore.totalReceivable"
        subtitle="To be collected"
        :icon="Money"
        icon-bg="rgba(16, 185, 129, 0.12)"
        icon-color="var(--color-success)"
      />

      <StatCard
        title="Total Payable (I owe)"
        :value="debtStore.totalPayable"
        subtitle="To be paid"
        :icon="CreditCard"
        icon-bg="rgba(239, 68, 68, 0.12)"
        icon-color="var(--color-danger)"
      />

      <StatCard
        title="Open Debts"
        :value="`${debtStore.openCount} debts`"
        :is-currency="false"
        subtitle="Pending settlement"
        :icon="Document"
        icon-bg="rgba(59, 130, 246, 0.12)"
        icon-color="var(--color-primary)"
      />
    </div>

    <!-- Person Debt Summary Card -->
    <el-card class="person-summary-card" shadow="never">
      <div class="person-summary-header">
        <div class="title-group">
          <div class="icon-wrap">
            <el-icon><User /></el-icon>
          </div>
          <div>
            <h3 class="title">Debt Summary by Contact</h3>
            <p class="subtitle">Click a contact to filter their debts</p>
          </div>
        </div>
        <el-tag v-if="personFilter" closable type="primary" @close="personFilter = undefined">
          Filtering: {{ getPersonName(personFilter) }}
        </el-tag>
      </div>

      <div v-if="!debtStore.personSummaries || debtStore.personSummaries.length === 0" class="empty-summary">
        No debt summary data by contact yet.
      </div>
      <div v-else class="person-summary-grid">
        <div
          v-for="ps in debtStore.personSummaries"
          :key="ps.personId"
          class="person-badge"
          :class="{ 'is-active': personFilter === ps.personId }"
          @click="selectPersonFilter(ps.personId)"
        >
          <div class="badge-header">
            <span class="person-name" :title="ps.personName">{{ ps.personName }}</span>
            <span class="debt-count">{{ ps.openDebtsCount ?? ps.activeDebtsCount ?? 0 }} debts</span>
          </div>
          <div class="badge-body">
            <div class="row receivable">
              <span>Owed to me:</span>
              <span class="font-bold" :class="(ps.totalReceivable ?? ps.receivableAmount ?? 0) > 0 ? 'text-income' : ''">
                {{ (ps.totalReceivable ?? ps.receivableAmount ?? 0) > 0 ? '+' : '' }}{{ formatCurrency(ps.totalReceivable ?? ps.receivableAmount ?? 0) }}
              </span>
            </div>
            <div class="row payable">
              <span>I owe:</span>
              <span class="font-bold" :class="(ps.totalPayable ?? ps.payableAmount ?? 0) > 0 ? 'text-expense' : ''">
                {{ (ps.totalPayable ?? ps.payableAmount ?? 0) > 0 ? '-' : '' }}{{ formatCurrency(ps.totalPayable ?? ps.payableAmount ?? 0) }}
              </span>
            </div>
            <div class="row net" :class="(ps.netAmount ?? 0) > 0 ? 'text-income' : (ps.netAmount ?? 0) < 0 ? 'text-expense' : ''">
              <span>Net:</span>
              <span>{{ (ps.netAmount ?? 0) > 0 ? '+' : '' }}{{ formatCurrency(ps.netAmount ?? 0) }}</span>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <!-- Main Tabs & Action Card -->
    <el-card class="debts-main-card" shadow="never">
      <div class="debts-header-row">
        <!-- Tabs -->
        <el-tabs v-model="activeTab" class="debt-tabs" @tab-change="handleTabChange">
          <el-tab-pane label="Receivable" name="RECEIVABLE" />
          <el-tab-pane label="Payable" name="PAYABLE" />
        </el-tabs>

        <!-- Right Action Button -->
        <div class="action-buttons">
          <el-button plain :icon="User" @click="showPersonManagement = true">
            Contacts ({{ personStore.persons.length }})
          </el-button>
          <el-button type="primary" :icon="Plus" @click="showCreateDialog = true">
            New Debt
          </el-button>
        </div>
      </div>

      <!-- Filter Controls -->
      <div class="filters-row">
        <el-select
          v-model="statusFilter"
          placeholder="Filter by status"
          clearable
          class="filter-select-status"
        >
          <el-option label="Open" value="OPEN" />
          <el-option label="Partial" value="PARTIAL" />
          <el-option label="Paid" value="PAID" />
          <el-option label="Cancelled" value="CANCELLED" />
        </el-select>

        <el-select
          v-model="personFilter"
          placeholder="Filter by contact"
          clearable
          filterable
          class="filter-select-person"
        >
          <el-option
            v-for="p in personStore.persons"
            :key="p.id"
            :label="p.name"
            :value="p.id"
          />
        </el-select>

        <el-input
          v-model="searchKeyword"
          placeholder="Search description..."
          :prefix-icon="Search"
          clearable
          class="filter-search-input"
        />
      </div>

      <!-- Debt Table (Desktop) -->
      <div v-if="!isMobile" class="table-container">
        <el-table
          v-loading="debtStore.loading"
          :data="filteredDebts"
          style="width: 100%"
          empty-text="No debts found"
        >
          <el-table-column label="Contact" min-width="160">
            <template #default="{ row }">
              <div class="person-cell">
                <router-link :to="`/debts/${row.id}`" class="person-link">
                  <strong>{{ row.personName }}</strong>
                </router-link>
                <span class="desc-text">{{ row.description }}</span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="Principal" width="150" align="right">
            <template #default="{ row }">
              <span class="font-medium">{{ formatCurrency(row.principalAmount) }}</span>
            </template>
          </el-table-column>

          <el-table-column label="Progress" width="200">
            <template #default="{ row }">
              <div class="progress-cell">
                <div class="progress-labels">
                  <span>Paid: {{ formatCurrency(row.paidAmount) }}</span>
                  <span class="pct">{{ calcProgress(row) }}%</span>
                </div>
                <el-progress
                  :percentage="calcProgress(row)"
                  :status="row.status === 'PAID' ? 'success' : undefined"
                  :stroke-width="8"
                  :show-text="false"
                />
              </div>
            </template>
          </el-table-column>

          <el-table-column label="Remaining" width="160" align="right">
            <template #default="{ row }">
              <strong :class="row.type === 'RECEIVABLE' ? 'text-income' : 'text-expense'">
                {{ formatCurrency(row.remainingAmount) }}
              </strong>
            </template>
          </el-table-column>

          <el-table-column label="Due Date" width="140">
            <template #default="{ row }">
              <span v-if="row.dueDate" :class="{ 'text-danger': isOverdue(row.dueDate) && row.status !== 'PAID' }">
                {{ formatDate(row.dueDate) }}
              </span>
              <span v-else class="text-muted text-xs">None</span>
            </template>
          </el-table-column>

          <el-table-column label="Status" width="130" align="center">
            <template #default="{ row }">
              <el-tag :type="getStatusBadgeType(row.status)" effect="light">
                {{ getDebtStatusLabel(row.status) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="Actions" width="160" align="center">
            <template #default="{ row }">
              <el-button
                v-if="row.status !== 'PAID' && row.status !== 'CANCELLED'"
                type="primary"
                size="small"
                plain
                @click="openPaymentDialog(row)"
              >
                Pay
              </el-button>
              <router-link :to="`/debts/${row.id}`">
                <el-button type="info" link size="small">Details</el-button>
              </router-link>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- Mobile Cards List -->
      <div v-else class="mobile-debts-list">
        <div v-if="filteredDebts.length === 0" class="empty-state">
          <el-empty description="No debts found" />
        </div>
        <div
          v-for="row in filteredDebts"
          :key="row.id"
          class="debt-mobile-card"
          @click="router.push(`/debts/${row.id}`)"
        >
          <div class="card-top">
            <strong>{{ row.personName }}</strong>
            <el-tag :type="getStatusBadgeType(row.status)" size="small">
              {{ getDebtStatusLabel(row.status) }}
            </el-tag>
          </div>
          <p class="card-desc">{{ row.description }}</p>
          <div class="card-progress">
            <el-progress
              :percentage="calcProgress(row)"
              :status="row.status === 'PAID' ? 'success' : undefined"
              :stroke-width="6"
            />
          </div>
          <div class="card-bottom">
            <span class="remaining-label">Remaining:</span>
            <strong :class="row.type === 'RECEIVABLE' ? 'text-income' : 'text-expense'">
              {{ formatCurrency(row.remainingAmount) }}
            </strong>
          </div>
        </div>
      </div>
    </el-card>

    <!-- Create Debt Dialog -->
    <el-dialog
      v-model="showCreateDialog"
      title="Create New Debt"
      width="500px"
      append-to-body
    >
      <el-form ref="createFormRef" :model="newDebtForm" :rules="createRules" label-position="top" novalidate>
        <el-form-item label="Debt Type" prop="type">
          <el-radio-group v-model="newDebtForm.type">
            <el-radio-button label="RECEIVABLE">Receivable (Owed to me)</el-radio-button>
            <el-radio-button label="PAYABLE">Payable (I owe)</el-radio-button>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="Contacts" prop="personIds">
          <div style="display: flex; gap: 8px; width: 100%;">
            <el-select
              v-model="newDebtForm.personIds"
              multiple
              collapse-tags
              collapse-tags-tooltip
              placeholder="Select one or more contacts..."
              filterable
              style="flex: 1;"
            >
              <el-option
                v-for="p in personStore.persons"
                :key="p.id"
                :label="p.name"
                :value="p.id"
              >
                <span>{{ p.name }}</span>
                <span v-if="p.phone" style="float: right; color: #8492a6; font-size: 12px">{{ p.phone }}</span>
              </el-option>
              <template #empty>
                <div style="padding: 16px; text-align: center;">
                  <p style="color: var(--app-text-muted); font-size: 13px; margin-bottom: 8px;">No contacts yet</p>
                  <el-button type="primary" size="small" :icon="Plus" @click="showCreatePersonDialog = true">
                    Add Contact
                  </el-button>
                </div>
              </template>
            </el-select>
            <el-button type="primary" plain :icon="Plus" @click="showCreatePersonDialog = true">
              Add New
            </el-button>
          </div>
          <div v-if="newDebtForm.personIds && newDebtForm.personIds.length > 1" class="mt-2 text-xs p-2.5 bg-blue-50/70 border border-blue-100 rounded-lg text-blue-900 w-full">
            <span>
              Selected <strong>{{ newDebtForm.personIds.length }} contacts</strong>. A separate debt of 
              <strong>{{ formatCurrency(newDebtForm.principalAmount) }}</strong> will be created for each 
              (Total: <strong>{{ formatCurrency(newDebtForm.principalAmount * newDebtForm.personIds.length) }}</strong>).
            </span>
          </div>
        </el-form-item>

        <el-form-item label="Principal Amount" prop="principalAmount">
          <el-input-number
            v-model="newDebtForm.principalAmount"
            :min="1000"
            :max="100000000000"
            :step="1"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="Due Date (optional)">
          <el-date-picker
            v-model="newDebtForm.dueDate"
            type="date"
            placeholder="Select due date"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="Description" prop="description">
          <el-input
            v-model="newDebtForm.description"
            type="textarea"
            :rows="2"
            placeholder="e.g., Laptop loan, Shared dinner..."
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showCreateDialog = false">Cancel</el-button>
        <el-button type="primary" :loading="debtStore.loading" @click="handleCreateDebt">
          Create Debt
        </el-button>
      </template>
    </el-dialog>

    <!-- Quick Create Person Dialog -->
    <el-dialog
      v-model="showCreatePersonDialog"
      title="Add New Contact"
      width="440px"
      append-to-body
    >
      <el-form ref="personFormRef" :model="personForm" :rules="personRules" label-position="top">
        <el-form-item label="Full Name" prop="name">
          <el-input v-model="personForm.name" placeholder="e.g., John Doe, Alex..." />
        </el-form-item>
        <el-form-item label="Phone Number" prop="phone">
          <el-input v-model="personForm.phone" placeholder="e.g., +84 912 345 678 (optional)" />
        </el-form-item>
        <el-form-item label="Note" prop="note">
          <el-input v-model="personForm.note" placeholder="e.g., College friend, colleague..." />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showCreatePersonDialog = false">Cancel</el-button>
        <el-button type="primary" :loading="personStore.loading" @click="handleCreatePerson">
          Save Contact
        </el-button>
      </template>
    </el-dialog>

    <!-- Person Management Dialog -->
    <el-dialog
      v-model="showPersonManagement"
      title="Contacts"
      width="620px"
      append-to-body
    >
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
        <span style="color: var(--app-text-muted); font-size: 14px;">Manage contacts for debts & shared expenses</span>
        <el-button type="primary" size="small" :icon="Plus" @click="showCreatePersonDialog = true">
          Add Contact
        </el-button>
      </div>

      <el-table :data="personStore.persons" style="width: 100%" max-height="350" empty-text="No contacts yet">
        <el-table-column label="Full Name" prop="name" min-width="150">
          <template #default="{ row }">
            <strong>{{ row.name }}</strong>
          </template>
        </el-table-column>
        <el-table-column label="Phone" prop="phone" width="140">
          <template #default="{ row }">
            {{ row.phone || '—' }}
          </template>
        </el-table-column>
        <el-table-column label="Note" prop="note" min-width="160">
          <template #default="{ row }">
            <span style="color: var(--app-text-muted);">{{ row.note || '—' }}</span>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="showPersonManagement = false">Close</el-button>
      </template>
    </el-dialog>

    <!-- Payment Dialog -->
    <DebtPaymentDialog
      v-model="showPaymentDialog"
      :debt="paymentDebt"
      @success="handlePaymentSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import { Money, CreditCard, Document, Plus, Search, User } from '@element-plus/icons-vue'
import { useDebtStore } from '@/stores/debt'
import { usePersonStore } from '@/stores/person'
import { useResponsive } from '@/composables/useResponsive'
import type { Debt, DebtStatus } from '@/types/debt'
import { formatCurrency } from '@/utils/currency'
import { formatDate } from '@/utils/date'
import { getDebtStatusLabel } from '@/utils/constants'
import StatCard from '@/components/common/StatCard.vue'
import DebtPaymentDialog from '@/components/debts/DebtPaymentDialog.vue'

const route = useRoute()
const router = useRouter()
const { isMobile } = useResponsive()
const debtStore = useDebtStore()
const personStore = usePersonStore()

const activeTab = ref<'RECEIVABLE' | 'PAYABLE'>('RECEIVABLE')
const statusFilter = ref<DebtStatus | undefined>()
const personFilter = ref<string | undefined>()
const searchKeyword = ref('')

const showCreateDialog = ref(false)
const showPaymentDialog = ref(false)
const paymentDebt = ref<Debt | null>(null)
const createFormRef = ref<FormInstance>()

interface CreateDebtFormState {
  type: 'RECEIVABLE' | 'PAYABLE'
  personId?: string
  personIds: string[]
  principalAmount: number
  dueDate?: string
  description: string
}

const newDebtForm = reactive<CreateDebtFormState>({
  type: 'RECEIVABLE',
  personId: '',
  personIds: [],
  principalAmount: 1000000,
  dueDate: undefined,
  description: ''
})

const createRules: FormRules = {
  personIds: [
    {
      validator: (_rule, val, callback) => {
        if ((!val || val.length === 0) && !newDebtForm.personId) {
          callback(new Error('Please select at least one contact'))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ],
  principalAmount: [{ required: true, message: 'Please enter principal amount', trigger: 'blur' }],
  description: [{ required: true, message: 'Please enter a description', trigger: 'blur' }]
}

const filteredDebts = computed(() => {
  return debtStore.debts.filter(d => {
    if (d.type !== activeTab.value) return false
    if (statusFilter.value && d.status !== statusFilter.value) return false
    if (personFilter.value && d.personId !== personFilter.value) return false
    if (searchKeyword.value) {
      const q = searchKeyword.value.toLowerCase()
      const matchName = d.personName?.toLowerCase().includes(q)
      const matchDesc = d.description?.toLowerCase().includes(q)
      if (!matchName && !matchDesc) return false
    }
    return true
  })
})

function calcProgress(debt: any) {
  if (!debt || !debt.principalAmount || debt.principalAmount <= 0) return 0
  const pct = Math.round(((debt.paidAmount || 0) / debt.principalAmount) * 100)
  return Math.min(100, Math.max(0, pct))
}

function isOverdue(dueDate: string) {
  return new Date(dueDate).getTime() < new Date().setHours(0, 0, 0, 0)
}

function getStatusBadgeType(status: DebtStatus) {
  switch (status) {
    case 'OPEN': return 'primary'
    case 'PARTIAL': return 'warning'
    case 'PAID': return 'success'
    case 'CANCELLED': return 'info'
    default: return 'info'
  }
}

function handleTabChange() {
  newDebtForm.type = activeTab.value
}

function openPaymentDialog(debt: any) {
  paymentDebt.value = debt
  showPaymentDialog.value = true
}

function handlePaymentSuccess() {
  debtStore.fetchDebts()
  debtStore.fetchPersonSummaries()
}

function selectPersonFilter(pId: string) {
  if (personFilter.value === pId) {
    personFilter.value = undefined
  } else {
    personFilter.value = pId
  }
}

function getPersonName(pId?: string) {
  if (!pId) return ''
  const p = personStore.persons.find(x => x.id === pId)
  if (p) return p.name
  const ps = debtStore.personSummaries.find(x => x.personId === pId)
  return ps ? ps.personName : pId
}

async function handleCreateDebt() {
  if (!createFormRef.value) return
  await createFormRef.value.validate(async (valid) => {
    if (valid) {
      const targetPersonIds = [...(newDebtForm.personIds || [])]
      if (targetPersonIds.length === 0 && newDebtForm.personId) {
        targetPersonIds.push(newDebtForm.personId)
      }

      if (targetPersonIds.length === 0) {
        ElMessage.error('Please select at least one contact')
        return
      }

      try {
        for (const pId of targetPersonIds) {
          await debtStore.createDebt({
            type: newDebtForm.type,
            personId: pId,
            principalAmount: newDebtForm.principalAmount,
            dueDate: newDebtForm.dueDate,
            description: newDebtForm.description
          })
        }
        ElMessage.success(`Created ${targetPersonIds.length} debt(s) successfully`)
        showCreateDialog.value = false
        newDebtForm.personIds = []
        newDebtForm.personId = ''
        newDebtForm.description = ''
        newDebtForm.dueDate = undefined
        debtStore.fetchPersonSummaries()
      } catch (err) {
        console.error('Failed to create debt', err)
      }
    }
  })
}

const showCreatePersonDialog = ref(false)
const showPersonManagement = ref(false)
const personFormRef = ref<FormInstance>()
const personForm = reactive({
  name: '',
  phone: '',
  note: ''
})
const personRules: FormRules = {
  name: [{ required: true, message: 'Please enter full name', trigger: 'blur' }]
}

async function handleCreatePerson() {
  if (!personFormRef.value) return
  await personFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        const created = await personStore.createPerson({
          name: personForm.name.trim(),
          phone: personForm.phone ? personForm.phone.trim() : undefined,
          note: personForm.note ? personForm.note.trim() : undefined
        })
        if (!newDebtForm.personIds.includes(created.id)) {
          newDebtForm.personIds.push(created.id)
        }
        showCreatePersonDialog.value = false
        personForm.name = ''
        personForm.phone = ''
        personForm.note = ''
      } catch (err) {
        console.error('Failed to create person', err)
      }
    }
  })
}

onMounted(() => {
  if (route.query.personId) {
    personFilter.value = route.query.personId as string
  }
  debtStore.fetchDebts()
  personStore.fetchPersons()
  debtStore.fetchPersonSummaries()
})
</script>

<style scoped lang="scss">
.debt-list-view {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
  max-width: 100%;
  width: 100%;

  .summary-cards-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14px;
    width: 100%;
    min-width: 0;

    @media (max-width: 768px) {
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;

      :deep(.stat-card) {
        &:last-child:nth-child(odd) {
          grid-column: span 2;
        }
      }
    }
  }

  .person-summary-card {
    border-radius: 12px;
    border: 1px solid var(--app-card-border);

    .person-summary-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 14px;

      .title-group {
        display: flex;
        align-items: center;
        gap: 10px;

        .icon-wrap {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: rgba(16, 185, 129, 0.12);
          color: var(--color-success);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
        }

        .title {
          font-size: 0.95rem;
          font-weight: 600;
          margin: 0;
          color: var(--app-text);
        }

        .subtitle {
          font-size: 0.75rem;
          color: var(--app-text-muted);
          margin: 2px 0 0 0;
        }
      }
    }

    .empty-summary {
      text-align: center;
      padding: 16px;
      font-size: 0.8125rem;
      color: var(--app-text-muted);
    }

    .person-summary-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 12px;

      .person-badge {
        padding: 12px;
        border-radius: 8px;
        border: 1px solid var(--app-card-border);
        background: var(--app-bg);
        cursor: pointer;
        transition: border-color 0.15s ease, box-shadow 0.15s ease;

        &:hover {
          border-color: var(--color-success);
          background: var(--app-card-bg);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
        }

        &.is-active {
          border-color: var(--color-success);
          background: rgba(16, 185, 129, 0.06);
          box-shadow: 0 0 0 1px var(--color-success);
        }

        .badge-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;

          .person-name {
            font-weight: 600;
            font-size: 0.875rem;
            color: var(--app-text);
            max-width: 140px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .debt-count {
            font-size: 0.6875rem;
            font-weight: 600;
            padding: 2px 6px;
            border-radius: 10px;
            background: rgba(59, 130, 246, 0.1);
            color: var(--color-primary);
          }
        }

        .badge-body {
          display: flex;
          flex-direction: column;
          gap: 3px;
          font-size: 0.75rem;

          .row {
            display: flex;
            justify-content: space-between;

            &.receivable {
              color: var(--color-success);
            }
            &.payable {
              color: var(--color-danger);
            }
            &.net {
              margin-top: 4px;
              padding-top: 4px;
              border-top: 1px dashed var(--app-card-border);
              font-weight: 700;
            }
          }
        }
      }
    }
  }

  .debts-main-card {
    border-radius: 12px;
    border: 1px solid var(--app-card-border);
    box-shadow: none;

    .debts-header-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      border-bottom: 1px solid var(--app-card-border);
      margin-bottom: 16px;

      @media (max-width: 640px) {
        flex-direction: column;
        align-items: stretch;
        gap: 12px;

        .header-actions {
          width: 100%;
          .el-button {
            width: 100%;
          }
        }
      }

      .debt-tabs {
        border-bottom: none;
      }
    }

    .filters-row {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 16px;

      @media (max-width: 640px) {
        flex-direction: column;
        align-items: stretch;

        .filter-select-status,
        .filter-select-person,
        .filter-search-input {
          width: 100% !important;
          min-width: 0 !important;
        }
      }

      .filter-select-status {
        width: 190px;
      }
      .filter-select-person {
        width: 220px;
      }
      .filter-search-input {
        flex: 1;
        min-width: 200px;
      }
    }

    .person-cell {
      display: flex;
      flex-direction: column;
      gap: 2px;

      .person-link {
        color: var(--color-success);
        &:hover {
          text-decoration: underline;
        }
      }

      .desc-text {
        font-size: 0.75rem;
        color: var(--app-text-muted);
      }
    }

    .progress-cell {
      display: flex;
      flex-direction: column;
      gap: 4px;

      .progress-labels {
        display: flex;
        justify-content: space-between;
        font-size: 0.75rem;
        color: var(--app-text-muted);

        .pct {
          font-weight: 600;
        }
      }
    }

    .mobile-debts-list {
      display: flex;
      flex-direction: column;
      gap: 10px;

      .debt-mobile-card {
        padding: 14px;
        background: var(--app-bg);
        border: 1px solid var(--app-card-border);
        border-radius: 10px;
        cursor: pointer;
        transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.22s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s ease;

        &:hover {
          transform: translateY(-2px);
          box-shadow: none;
          border-color: rgba(16, 185, 129, 0.35);
        }

        &:active {
          transform: scale(0.98);
        }

        .card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .card-desc {
          font-size: 0.8125rem;
          color: var(--app-text-muted);
          margin: 6px 0;
        }

        .card-progress {
          margin: 8px 0;
        }

        .card-bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.875rem;
        }
      }
    }
  }
}
</style>
