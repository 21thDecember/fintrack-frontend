<template>
  <div class="accounts-view">
    <!-- Top Summary Card: Total Balance across all accounts -->
    <el-card class="total-balance-card" shadow="never">
      <div class="balance-card-inner">
        <div class="info">
          <span class="card-subtitle">Total Liquid Assets</span>
          <h1 class="total-balance-text">{{ formatCurrency(accountStore.totalBalance) }}</h1>
          <p class="account-count-desc">Managing {{ accountStore.activeAccounts.length }} active accounts</p>
        </div>
        <div class="actions">
          <el-button type="primary" :icon="Plus" class="add-account-btn" @click="openCreateDialog">
            Add Account
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- Accounts Cards Grid -->
    <div class="accounts-grid" v-loading="accountStore.loading">
      <el-card
        v-for="account in accountStore.accounts"
        :key="account.id"
        class="account-card"
        :class="{ 'is-inactive': !account.isActive }"
        shadow="hover"
      >
        <div class="account-card-header">
          <div class="acc-badge-icon" :class="account.accountType.toLowerCase()">
            <el-icon :size="24">
              <OfficeBuilding v-if="account.accountType === 'BANK'" />
              <Wallet v-else-if="account.accountType === 'CASH'" />
              <CreditCard v-else />
            </el-icon>
          </div>
          <div class="acc-meta">
            <h3 class="acc-name">{{ account.name }}</h3>
            <span v-if="account.bankCode" class="bank-tag">{{ account.bankCode }} • {{ account.accountNumber }}</span>
            <span v-else class="acc-type-label">{{ getAccountTypeLabel(account.accountType) }}</span>
          </div>

          <div class="acc-switch">
            <el-switch
              v-model="account.isActive"
              @change="(val: boolean | string | number) => handleToggleStatus(account.id, Boolean(val))"
            />
          </div>
        </div>

        <div class="account-card-body">
          <span class="balance-label">Current Balance</span>
          <strong class="balance-value" :class="account.currentBalance >= 0 ? 'text-income' : 'text-expense'">
            {{ formatCurrency(account.currentBalance) }}
          </strong>
        </div>

        <div class="account-card-footer">
          <span class="opening-balance">Opening balance: {{ formatCurrency(account.openingBalance) }}</span>
          <el-button link type="primary" size="small" @click="openEditDialog(account)">
            Edit
          </el-button>
        </div>
      </el-card>
    </div>

    <!-- Create / Edit Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="editingId ? 'Edit Account' : 'Add New Account'"
      width="480px"
      append-to-body
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" novalidate>
        <el-form-item label="Account / Wallet Name" prop="name">
          <el-input v-model="form.name" placeholder="e.g., Vietcombank Salary, Cash Wallet..." />
        </el-form-item>

        <el-form-item label="Account Type" prop="accountType">
          <el-select v-model="form.accountType" style="width: 100%">
            <el-option label="Bank Account" value="BANK" />
            <el-option label="Cash" value="CASH" />
            <el-option label="Other / Credit Card" value="OTHER" />
          </el-select>
        </el-form-item>

        <div v-if="form.accountType === 'BANK'" class="bank-fields">
          <el-form-item label="Bank Code (VietinBank, VCB, MB, TCB...)">
            <el-input v-model="form.bankCode" placeholder="e.g., VCB, MB, TCB..." />
          </el-form-item>
          <el-form-item label="Account Number">
            <el-input v-model="form.accountNumber" placeholder="Bank account number" />
          </el-form-item>
        </div>

        <el-form-item label="Opening Balance (VND)" prop="openingBalance">
          <el-input-number
            v-model="form.openingBalance"
            :min="0"
            :max="100000000000"
            :step="1"
            :disabled="!!editingId"
            controls-position="right"
            style="width: 100%"
          />
          <span v-if="editingId" class="text-xs text-muted mt-1">
            Opening balance can only be set when creating an account.
          </span>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">Cancel</el-button>
        <el-button type="primary" :loading="accountStore.loading" @click="handleSubmit">
          Save Account
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, OfficeBuilding, Wallet, CreditCard } from '@element-plus/icons-vue'
import { useAccountStore } from '@/stores/account'
import type { Account, AccountType, CreateAccountDto } from '@/types/account'
import { formatCurrency } from '@/utils/currency'
import { ACCOUNT_TYPE_CONFIG } from '@/utils/constants'

const accountStore = useAccountStore()
const formRef = ref<FormInstance>()
const dialogVisible = ref(false)
const editingId = ref<string | null>(null)

const form = reactive<CreateAccountDto>({
  name: '',
  accountType: 'BANK',
  bankCode: '',
  accountNumber: '',
  openingBalance: 0
})

const rules: FormRules = {
  name: [{ required: true, message: 'Please enter an account name', trigger: 'blur' }],
  accountType: [{ required: true, message: 'Please select an account type', trigger: 'change' }],
  openingBalance: [{ required: true, message: 'Please enter an opening balance', trigger: 'blur' }]
}

function getAccountTypeLabel(type: AccountType) {
  return ACCOUNT_TYPE_CONFIG[type]?.label || type
}

function openCreateDialog() {
  editingId.value = null
  form.name = ''
  form.accountType = 'BANK'
  form.bankCode = ''
  form.accountNumber = ''
  form.openingBalance = 0
  dialogVisible.value = true
}

function openEditDialog(acc: Account) {
  editingId.value = acc.id
  form.name = acc.name
  form.accountType = acc.accountType
  form.bankCode = acc.bankCode || ''
  form.accountNumber = acc.accountNumber || ''
  form.openingBalance = acc.openingBalance
  dialogVisible.value = true
}

async function handleToggleStatus(id: string, active: boolean) {
  try {
    await accountStore.toggleActive(id, active)
  } catch (err) {
    const acc = accountStore.accounts.find(a => a.id === id)
    if (acc) acc.isActive = !active
  }
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      if (editingId.value) {
        await accountStore.updateAccount(editingId.value, form)
      } else {
        await accountStore.createAccount(form)
      }
      dialogVisible.value = false
    }
  })
}

onMounted(() => {
  accountStore.fetchAccounts()
})
</script>

<style scoped lang="scss">
.accounts-view {
  display: flex;
  flex-direction: column;
  gap: 20px;

  .total-balance-card {
    border-radius: 12px;
    background: var(--app-card-bg);
    border: 1px solid var(--app-card-border);
    box-shadow: none;

    .balance-card-inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
    }

    .card-subtitle {
      font-size: 0.78rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--app-text-muted);
    }

    .total-balance-text {
      font-size: 2rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--app-text);
      margin: 4px 0;
    }

    .account-count-desc {
      font-size: 0.8125rem;
      color: var(--app-text-muted);
    }

    .add-account-btn {
      font-weight: 600;
    }
  }

  .accounts-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 14px;
  }

  .account-card {
    border-radius: 12px;
    border: 1px solid var(--app-card-border);
    box-shadow: none;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;

    &:hover {
      border-color: rgba(16, 185, 129, 0.4);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
    }

    &.is-inactive {
      opacity: 0.6;
      filter: grayscale(0.6);
    }

    .account-card-header {
      display: flex;
      align-items: center;
      gap: 12px;

      .acc-badge-icon {
        width: 44px;
        height: 44px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);

        &.bank { background: rgba(59, 130, 246, 0.12); color: var(--color-primary); }
        &.cash { background: rgba(16, 185, 129, 0.12); color: var(--color-success); }
        &.other { background: rgba(139, 92, 246, 0.12); color: #8B5CF6; }
      }

      .acc-meta {
        flex: 1;
        min-width: 0;

        .acc-name {
          font-size: 1rem;
          font-weight: 700;
          color: var(--app-text);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .bank-tag, .acc-type-label {
          font-size: 0.75rem;
          color: var(--app-text-muted);
        }
      }
    }

    .account-card-body {
      margin: 16px 0 12px;
      display: flex;
      flex-direction: column;

      .balance-label {
        font-size: 0.75rem;
        color: var(--app-text-muted);
      }

      .balance-value {
        font-size: 1.5rem;
        font-weight: 800;
        margin-top: 2px;
      }
    }

    .account-card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 10px;
      border-top: 1px solid var(--app-card-border);
      font-size: 0.75rem;

      .opening-balance {
        color: var(--app-text-muted);
      }
    }
  }
}
</style>
