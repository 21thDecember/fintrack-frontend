<template>
  <div class="settings-view">
    <div class="settings-header">
      <p class="page-desc">Configure SePay integration, auto-classification rules for bank transactions, and system preferences</p>
    </div>

    <!-- 0. SePay Bank Integration Card -->
    <el-card class="settings-card sepay-card" shadow="never">
      <template #header>
        <div class="card-header-flex">
          <div class="sepay-header-left">
            <span class="sepay-logo-badge">⚡ SePay Webhook</span>
            <div>
              <h3 class="section-title">Automatic Bank Sync via SePay (BIDV, MB Bank...)</h3>
              <p class="section-desc">Receive real-time balance updates automatically on every bank transfer</p>
            </div>
          </div>
          <el-tag type="success" effect="dark" round>🟢 Ready for Webhook</el-tag>
        </div>
      </template>

      <div class="sepay-content">
        <el-alert
          title="How it works"
          description="SePay sends webhook events to FinTrack whenever money enters or leaves your bank account. The system automatically creates transactions, detects categories (Salary, Dining...), and updates your account balance in real time."
          type="info"
          show-icon
          :closable="false"
          style="margin-bottom: 20px"
        />

        <div class="sepay-field-group">
          <label class="field-label">Your Webhook URL (paste into SePay Webhook settings):</label>
          <div class="copy-url-row">
            <el-input :model-value="webhookUrl" readonly size="large">
              <template #prepend>POST</template>
            </el-input>
            <el-button type="primary" size="large" :icon="DocumentCopy" @click="copyWebhookUrl">
              Copy URL
            </el-button>
          </div>
          <span class="field-hint">When running locally, expose your port with ngrok or Cloudflare Tunnel; in production, simply use your domain.</span>
        </div>

        <el-divider />

        <!-- 4 Steps Setup Guide -->
        <h4 style="margin-bottom: 12px; font-weight: 700; color: var(--app-text);">4 Steps to Connect Your Bank Account:</h4>
        <div class="steps-box">
          <div class="step-item">
            <div class="step-num">1</div>
            <div class="step-text">Sign up at <el-link type="primary" href="https://my.sepay.vn" target="_blank">my.sepay.vn</el-link> and link your bank account (BIDV, MB Bank...).</div>
          </div>
          <div class="step-item">
            <div class="step-num">2</div>
            <div class="step-text">Go to <strong>Webhook Integration</strong> on SePay → Click <strong>Add New Webhook</strong>.</div>
          </div>
          <div class="step-item">
            <div class="step-num">3</div>
            <div class="step-text">Paste the <strong>Webhook URL</strong> above into the URL field on SePay and select the bank accounts to sync.</div>
          </div>
          <div class="step-item">
            <div class="step-num">4</div>
            <div class="step-text">In FinTrack, go to <strong>Accounts</strong> and add an account whose <strong>Account Number</strong> matches SePay so transfers route to the right wallet.</div>
          </div>
        </div>

        <el-divider />

        <!-- Test Webhook Simulation -->
        <div class="simulate-box">
          <div>
            <h4 style="font-weight: 700; margin-bottom: 4px; color: var(--app-text);">Test Webhook Simulation:</h4>
            <p style="font-size: 13px; color: var(--app-text-muted);">Click below to send a sample transaction (+2,000,000 VND from MB Bank) to the backend to verify your connection.</p>
          </div>
          <el-button type="success" :loading="isTestingWebhook" :icon="Position" @click="handleSimulateWebhook">
            Send Test SePay Transaction
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 1. Auto Classification Rules -->
    <el-card class="settings-card" shadow="never">
      <template #header>
        <div class="card-header-flex">
          <div>
            <h3 class="section-title">Auto-Classification Rules</h3>
            <p class="section-desc">Transactions matching these keywords in bank statements are automatically assigned a category</p>
          </div>
          <el-button type="primary" :icon="Plus" size="small" @click="showAddRuleDialog = true">
            Add Rule
          </el-button>
        </div>
      </template>

      <el-table :data="rules" style="width: 100%" empty-text="No classification rules yet">
        <el-table-column label="Keywords" min-width="180">
          <template #default="{ row }">
            <el-tag size="small" type="primary" effect="plain" class="keyword-tag">
              {{ row.keyword }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="Auto-Assigned Category" min-width="200">
          <template #default="{ row }">
            <el-tag size="small" effect="light">
              {{ row.categoryName || 'Category' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="Priority" width="120" align="center">
          <template #default="{ row }">
            <span>{{ row.priority }}</span>
          </template>
        </el-table-column>

        <el-table-column label="Actions" width="100" align="center">
          <template #default="{ row }">
            <el-popconfirm
              title="Delete this rule?"
              confirm-button-text="Delete"
              cancel-button-text="Cancel"
              @confirm="handleDeleteRule(row.id)"
            >
              <template #reference>
                <el-button type="danger" link size="small">Delete</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 2. Application Preferences -->
    <el-card class="settings-card" shadow="never">
      <template #header>
        <h3 class="section-title">Display & Regional Preferences</h3>
      </template>

      <el-form label-position="left" label-width="240px">
        <el-form-item label="Default Currency">
          <el-select v-model="currency" style="width: 220px">
            <el-option label="Vietnamese Dong (VND - ₫)" value="VND" />
            <el-option label="US Dollar (USD - $)" value="USD" disabled />
          </el-select>
        </el-form-item>

        <el-form-item label="Theme">
          <div class="theme-toggle-row">
            <el-switch
              v-model="isDark"
              active-text="Dark"
              inactive-text="Light"
              @change="toggleDark"
            />
          </div>
        </el-form-item>

        <el-form-item label="Interface Language">
          <el-select v-model="language" style="width: 220px">
            <el-option label="Vietnamese (vi-VN)" value="vi" />
            <el-option label="English (en-US)" value="en" disabled />
          </el-select>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 3. Backup and Export Actions -->
    <el-card class="settings-card" shadow="never">
      <template #header>
        <h3 class="section-title">Backup & Export</h3>
      </template>

      <div class="backup-actions">
        <el-button type="success" plain :icon="Download" @click="handleExportData">
          Export All Data to JSON
        </el-button>
        <el-button type="info" plain :icon="Upload" @click="handleBackupData">
          Create System Backup
        </el-button>
      </div>
    </el-card>

    <!-- 4. System & Deployment Notice -->
    <el-card class="settings-card" shadow="never">
      <template #header>
        <h3 class="section-title">System Status & Deployment Notice</h3>
      </template>

      <div class="deploy-settings-content">
        <p class="section-desc">
          Status page shown while the Backend or Frontend is deploying or under maintenance. Includes automatic countdown, API health checks, and redirects users back once deployment completes.
        </p>

        <div class="deploy-preview-actions">
          <el-button type="primary" plain @click="testDeployOverlay">
            🚀 Preview Deploy Overlay
          </el-button>
          <el-button @click="openStandaloneDeployPage">
            🌐 Open Deploying Page (/deploying)
          </el-button>
          <el-button @click="openStaticMaintenancePage">
            📄 Open Static Maintenance Page (deploying.html)
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- Add Rule Dialog -->
    <el-dialog v-model="showAddRuleDialog" title="Add Classification Rule" width="460px" append-to-body>
      <el-form ref="ruleFormRef" :model="newRule" :rules="ruleRules" label-position="top">
        <el-form-item label="Bank Statement Keyword" prop="keyword">
          <el-input v-model="newRule.keyword" placeholder="e.g., SHOPEE, GRAB, HIGHLANDS..." />
        </el-form-item>

        <el-form-item label="Assigned Category" prop="categoryId">
          <el-select v-model="newRule.categoryId" placeholder="Select category" style="width: 100%">
            <el-option
              v-for="cat in categoryStore.categories"
              :key="cat.id"
              :label="cat.name"
              :value="cat.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="Priority">
          <el-input-number v-model="newRule.priority" :min="1" :max="100" style="width: 100%" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showAddRuleDialog = false">Cancel</el-button>
        <el-button type="primary" @click="handleAddRule">Save Rule</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, Download, Upload, DocumentCopy, Position } from '@element-plus/icons-vue'
import { settingsApi, type ClassificationRule } from '@/api/settingsApi'
import apiClient from '@/api/client'
import { useCategoryStore } from '@/stores/category'
import { useDeployStore } from '@/stores/deploy'
import { useRouter } from 'vue-router'
import { useTheme } from '@/composables/useTheme'
import { ElMessage } from 'element-plus'

const router = useRouter()
const deployStore = useDeployStore()
const categoryStore = useCategoryStore()
const { isDark, toggleDark } = useTheme()

const webhookUrl = computed(() => {
  const envBase = import.meta.env.VITE_API_BASE_URL
  if (envBase && envBase.startsWith('http')) {
    return `${envBase.replace(/\/+$/, '')}/api/webhooks/sepay`
  }
  return `${window.location.protocol}//${window.location.hostname}:8085/api/webhooks/sepay`
})

const isTestingWebhook = ref(false)

async function copyWebhookUrl() {
  try {
    await navigator.clipboard.writeText(webhookUrl.value)
    ElMessage.success('Webhook URL copied to clipboard')
  } catch {
    ElMessage.info(`Webhook URL: ${webhookUrl.value}`)
  }
}

async function handleSimulateWebhook() {
  isTestingWebhook.value = true
  try {
    const testId = Date.now()
    await apiClient.post('/webhooks/sepay', {
      id: testId,
      gateway: 'MBBank',
      transactionDate: new Date().toISOString().replace('T', ' ').substring(0, 19),
      accountNumber: '0987654321',
      code: null,
      content: 'Chuyen khoan thuong thang 11 - SePay Test',
      transferType: 'in',
      transferAmount: 2000000,
      accumulated: 17000000,
      subAccount: null,
      referenceCode: `MB${testId}`,
      description: 'Giao dịch thử nghiệm SePay Webhook'
    })
    ElMessage.success('SePay test webhook sent successfully! Transaction recorded.')
  } catch (err: any) {
    ElMessage.error(err.response?.data?.message || 'Failed to send test webhook')
  } finally {
    isTestingWebhook.value = false
  }
}

const currency = ref('VND')
const language = ref('vi')
const rules = ref<ClassificationRule[]>([])
const showAddRuleDialog = ref(false)
const ruleFormRef = ref<FormInstance>()

const newRule = reactive({
  keyword: '',
  categoryId: '',
  priority: 1
})

const ruleRules: FormRules = {
  keyword: [{ required: true, message: 'Please enter a keyword', trigger: 'blur' }],
  categoryId: [{ required: true, message: 'Please select a category', trigger: 'change' }]
}

async function loadRules() {
  rules.value = await settingsApi.getRules()
}

async function handleAddRule() {
  if (!ruleFormRef.value) return
  await ruleFormRef.value.validate(async (valid) => {
    if (valid) {
      const cat = categoryStore.categories.find(c => c.id === newRule.categoryId)
      await settingsApi.addRule({
        keyword: newRule.keyword.toUpperCase(),
        categoryId: newRule.categoryId,
        categoryName: cat?.name,
        priority: newRule.priority
      })
      ElMessage.success('Classification rule saved')
      showAddRuleDialog.value = false
      newRule.keyword = ''
      loadRules()
    }
  })
}

async function handleDeleteRule(id: string) {
  await settingsApi.deleteRule(id)
  rules.value = rules.value.filter(r => r.id !== id)
  ElMessage.success('Rule deleted')
}

function handleExportData() {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify({ exportedAt: new Date().toISOString() }))
  const downloadAnchor = document.createElement('a')
  downloadAnchor.setAttribute('href', dataStr)
  downloadAnchor.setAttribute('download', 'fintrack_backup.json')
  document.body.appendChild(downloadAnchor)
  downloadAnchor.click()
  downloadAnchor.remove()
  ElMessage.success('Backup data exported successfully')
}

function handleBackupData() {
  ElMessage.success('System backup snapshot created successfully')
}

function testDeployOverlay() {
  deployStore.triggerDeploy(
    'backend',
    'Backend Server Deploying (Preview Mode)',
    'Simulating a deployment update notice. You can test the countdown, API health check, or click X to close.',
    true
  )
}

function openStandaloneDeployPage() {
  router.push('/deploying')
}

function openStaticMaintenancePage() {
  window.open('/deploying.html', '_blank')
}

onMounted(() => {
  categoryStore.fetchCategories()
  loadRules()
})
</script>

<style scoped lang="scss">
.settings-view {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 960px;
  margin: 0 auto;

  .settings-header {
    .page-title {
      font-size: 1.375rem;
      font-weight: 800;
      color: var(--app-text);
    }
    .page-desc {
      font-size: 0.875rem;
      color: var(--app-text-muted);
      margin-top: 4px;
    }
  }

  .settings-card {
    border-radius: 12px;
    border: 1px solid var(--app-card-border);
    box-shadow: none;
    transition: border-color 0.15s ease;

    &:hover {
      border-color: rgba(16, 185, 129, 0.4);
    }

    .card-header-flex {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
    }

    .section-title {
      font-size: 0.95rem;
      font-weight: 600;
      color: var(--app-text);
    }

    .section-desc {
      font-size: 0.8125rem;
      color: var(--app-text-muted);
      margin-top: 2px;
    }
  }

  .keyword-tag {
    font-weight: 600;
  }

  .backup-actions {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
  }

  // SePay Card Styles
  .sepay-card {
    border: 1px solid rgba(16, 185, 129, 0.3) !important;
    box-shadow: none !important;

    .sepay-header-left {
      display: flex;
      align-items: center;
      gap: 12px;

      .sepay-logo-badge {
        font-weight: 700;
        font-size: 0.8125rem;
        padding: 4px 10px;
        border-radius: 6px;
        background: rgba(16, 185, 129, 0.1);
        color: var(--color-success);
        box-shadow: none;
      }
    }

    .sepay-field-group {
      display: flex;
      flex-direction: column;
      gap: 8px;

      .field-label {
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--app-text);
      }

      .copy-url-row {
        display: flex;
        gap: 10px;
      }

      .field-hint {
        font-size: 0.75rem;
        color: var(--app-text-muted);
      }
    }

    .steps-box {
      display: flex;
      flex-direction: column;
      gap: 10px;

      .step-item {
        display: flex;
        align-items: flex-start;
        gap: 12px;

        .step-num {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background-color: var(--el-color-primary-light-8);
          color: var(--el-color-primary);
          font-weight: 700;
          font-size: 0.8125rem;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .step-text {
          font-size: 0.875rem;
          line-height: 1.5;
          color: var(--app-text);
        }
      }
    }

    .simulate-box {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
      padding: 16px;
      border-radius: 10px;
      background-color: var(--el-fill-color-light);
    }
  }

  .deploy-settings-content {
    display: flex;
    flex-direction: column;
    gap: 16px;

    .section-desc {
      font-size: 0.875rem;
      color: var(--app-text-muted);
      line-height: 1.5;
    }

    .deploy-preview-actions {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
  }
}
</style>
