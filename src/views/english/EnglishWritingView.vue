<template>
  <div class="english-page">
    <div class="page-top-bar">
      <div class="title-group">
        <h1 class="page-title">Writing & Error Bank <span class="lifeos-pill">LifeOS</span></h1>
      </div>
      <EnglishSubNav />
    </div>

    <el-tabs v-model="activeTab">
      <el-tab-pane label="Viết & Chấm bài AI" name="editor">
        <div class="writing-grid">
          <el-card shadow="never">
            <template #header><span class="font-bold">Bản nháp của bạn</span></template>
            <el-form :model="form" label-position="top">
              <el-form-item label="Loại bài viết">
                <el-select v-model="form.writingType" style="width: 100%">
                  <el-option label="Journal / Nhật ký" value="JOURNAL" />
                  <el-option label="Email công việc" value="EMAIL" />
                  <el-option label="Workplace Chat (Slack/Teams)" value="WORKPLACE_CHAT" />
                  <el-option label="Giải thích kỹ thuật (Technical)" value="TECHNICAL_EXPLANATION" />
                  <el-option label="Trả lời phỏng vấn (Interview)" value="INTERVIEW_ANSWER" />
                  <el-option label="Bug Report / Meeting Notes" value="BUG_REPORT" />
                </el-select>
              </el-form-item>
              <el-form-item label="Ngữ cảnh / Đề bài (tùy chọn)">
                <el-input v-model="form.prompt" placeholder="VD: Explain why we use Redis for JWT blacklist..." />
              </el-form-item>
              <el-form-item label="Nội dung bài viết (Original Draft)">
                <el-input v-model="form.originalDraft" type="textarea" :rows="8" placeholder="Viết đoạn tiếng Anh của bạn vào đây..." />
              </el-form-item>
              <div class="btn-row">
                <el-button :loading="saving" @click="submitWriting(false)">Lưu bản nháp</el-button>
                <el-button type="primary" :loading="saving" @click="submitWriting(true)">Lưu & AI Chấm bài</el-button>
              </div>
            </el-form>
          </el-card>

          <el-card shadow="never">
            <template #header><span class="font-bold">Phản hồi & Bản sửa</span></template>
            <div v-if="!selectedRecord" class="text-sm text-gray-400 py-10 text-center">
              Viết bài và bấm "AI Chấm bài" để nhận bản sửa lỗi, gợi ý từ vựng và lưu lỗi vào Error Bank.
            </div>
            <div v-else class="feedback-box">
              <div v-if="parsedFeedback?.overallFeedback" class="mb-4 p-3 rounded-lg bg-blue-50/70 text-sm">
                <strong class="text-blue-700 block mb-1">Nhận xét chung:</strong>
                {{ parsedFeedback.overallFeedback }}
              </div>
              <div v-if="selectedRecord.correctedDraft" class="mb-4">
                <div class="text-xs font-bold text-emerald-600 uppercase mb-1">Bản đã sửa lỗi (Corrected Draft)</div>
                <div class="p-3 rounded-lg bg-emerald-50/60 text-sm whitespace-pre-line">{{ selectedRecord.correctedDraft }}</div>
              </div>
              <div v-if="parsedFeedback?.issues?.length" class="mb-4">
                <div class="text-xs font-bold text-amber-600 uppercase mb-2">Chi tiết lỗi ({{ parsedFeedback.issues.length }})</div>
                <div v-for="(issue, idx) in parsedFeedback.issues" :key="idx" class="issue-item">
                  <div class="flex items-center gap-2 mb-1 flex-wrap">
                    <el-tag size="small" :type="categoryTagType(issue.category)">{{ categoryLabel(issue.category) }}</el-tag>
                    <div class="text-xs">
                      <span class="line-through text-red-500">{{ issue.original }}</span>
                      → <strong class="text-emerald-600">{{ issue.suggestion }}</strong>
                    </div>
                  </div>
                  <div class="text-xs text-gray-500 mt-1">{{ issue.explanation }}</div>
                  <div v-if="issue.practiceExamples?.length" class="mt-2 p-2 rounded bg-slate-50 text-xs text-slate-700">
                    <div class="font-semibold text-slate-600 mb-1">💡 Ví dụ áp dụng cấu trúc đúng:</div>
                    <ul class="list-disc pl-4 space-y-0.5">
                      <li v-for="(ex, eIdx) in issue.practiceExamples" :key="eIdx">{{ ex }}</li>
                    </ul>
                  </div>
                  <el-button size="small" text type="primary" class="mt-1" @click="saveToErrorBank(issue)">
                    + Lưu vào Error Bank
                  </el-button>
                </div>
              </div>
            </div>
          </el-card>
        </div>
      </el-tab-pane>

      <el-tab-pane :label="`Error Bank (${errors.length})`" name="errors">
        <el-card shadow="never">
          <el-table :data="errors" style="width: 100%">
            <el-table-column prop="category" label="Loại" width="120" />
            <el-table-column label="Lỗi → Sửa" min-width="250">
              <template #default="{ row }">
                <span class="line-through text-red-500">{{ row.originalText }}</span> →
                <strong class="text-emerald-600">{{ row.correctedText }}</strong>
              </template>
            </el-table-column>
            <el-table-column prop="explanation" label="Giải thích" min-width="220" />
            <el-table-column label="Trạng thái" width="140" align="center">
              <template #default="{ row }">
                <el-tag :type="row.status === 'RESOLVED' ? 'success' : 'warning'" size="small">
                  {{ row.status === 'RESOLVED' ? 'Đã khắc phục' : 'Cần luyện tập' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="Thao tác" width="130" align="center">
              <template #default="{ row }">
                <el-button v-if="row.status !== 'RESOLVED'" size="small" type="success" plain @click="resolveError(row.id)">
                  Đã sửa được
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import EnglishSubNav from '@/components/english/EnglishSubNav.vue'
import { ref, reactive, computed, onMounted } from 'vue'
import { englishApi } from '@/api/englishApi'
import { ElMessage } from 'element-plus'

const activeTab = ref('editor')
const saving = ref(false)
const selectedRecord = ref<any | null>(null)
const errors = ref<any[]>([])

function categoryLabel(cat?: string) {
  const map: Record<string, string> = {
    GRAMMAR: 'Grammar (Ngữ pháp)',
    VOCABULARY: 'Vocabulary (Từ vựng)',
    SPELLING: 'Spelling (Chính tả)',
    COLLOCATION: 'Collocation (Kết hợp từ)',
    COHERENCE: 'Coherence (Mạch lạc)',
    NATURALNESS: 'Naturalness (Tự nhiên)',
  }
  return map[(cat || '').toUpperCase()] || cat || 'Grammar'
}

function categoryTagType(cat?: string): 'primary' | 'success' | 'warning' | 'danger' | 'info' {
  const c = (cat || '').toUpperCase()
  if (c === 'GRAMMAR' || c === 'SPELLING') return 'danger'
  if (c === 'VOCABULARY' || c === 'COLLOCATION') return 'warning'
  if (c === 'COHERENCE' || c === 'NATURALNESS') return 'info'
  return 'primary'
}

const form = reactive({
  writingType: 'TECHNICAL_EXPLANATION',
  prompt: '',
  originalDraft: ''
})

const parsedFeedback = computed(() => {
  if (!selectedRecord.value?.feedbackJson) return null
  try {
    return JSON.parse(selectedRecord.value.feedbackJson)
  } catch {
    return null
  }
})

async function loadData() {
  const [writings, errList] = await Promise.all([
    englishApi.getWritingRecords(),
    englishApi.getGrammarErrors()
  ])
  if (!selectedRecord.value && writings.length > 0) {
    selectedRecord.value = writings[0]
  }
  errors.value = errList
}

async function submitWriting(runAi: boolean) {
  if (!form.originalDraft.trim()) {
    ElMessage.warning('Vui lòng nhập nội dung bài viết')
    return
  }
  saving.value = true
  try {
    const res = await englishApi.reviewWriting({ ...form, runAi })
    selectedRecord.value = res
    ElMessage.success(runAi ? 'Đã chấm bài xong!' : 'Đã lưu bản nháp!')
    loadData()
  } catch (err: any) {
    ElMessage.error(err.response?.data?.message || 'Có lỗi xảy ra')
  } finally {
    saving.value = false
  }
}

async function saveToErrorBank(issue: any) {
  await englishApi.addGrammarError({
    writingRecordId: selectedRecord.value?.id,
    category: issue.category || 'GRAMMAR',
    originalText: issue.original,
    correctedText: issue.suggestion,
    explanation: issue.explanation,
    practiceTopic: issue.practiceTopic
  })
  ElMessage.success('Đã lưu vào Error Bank!')
  loadData()
}

async function resolveError(id: string) {
  await englishApi.updateErrorStatus(id, 'RESOLVED')
  ElMessage.success('Đã đánh dấu khắc phục!')
  loadData()
}

onMounted(loadData)
</script>

<style scoped lang="scss">
.english-page { display: flex; flex-direction: column; gap: 16px; }
.page-top-bar {
  display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;
  .page-title {
    font-size: 1.5rem; font-weight: 800; display: flex; align-items: center; gap: 8px;
    .lifeos-pill { font-size: 0.75rem; padding: 2px 8px; border-radius: 9999px; background: rgba(16, 185, 129, 0.12); color: var(--color-success); }
  }
}
.nav-pills {
  display: flex; gap: 8px; flex-wrap: wrap;
  .nav-pill {
    padding: 6px 14px; border-radius: 8px; font-size: 0.875rem; font-weight: 600; text-decoration: none;
    color: var(--app-text-muted); background: var(--app-card-bg); border: 1px solid var(--app-card-border);
    &.active { background: rgba(59, 130, 246, 0.12); color: var(--color-primary); border-color: rgba(59, 130, 246, 0.3); }
  }
}
.writing-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 16px;
  @media (max-width: 900px) { grid-template-columns: 1fr; }
}
.btn-row { display: flex; gap: 10px; flex-wrap: wrap; }
.issue-item { padding: 8px 10px; border-radius: 8px; border: 1px solid var(--app-card-border); margin-bottom: 8px; }
</style>
