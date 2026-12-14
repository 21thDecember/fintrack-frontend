<template>
  <div class="english-page">
    <div class="page-top-bar">
      <div class="title-group">
        <h1 class="page-title">Writing & Error Bank</h1>
      </div>
      <EnglishSubNav />
    </div>

    <el-tabs v-model="activeTab">
      <el-tab-pane label="Quick Sentence Fix" name="sentence">
        <el-card shadow="never">
          <div class="sentence-input-row">
            <el-input
              v-model="sentenceInput"
              placeholder="Enter a sentence to fix, e.g. set the rule that using english for all new features"
              clearable
              style="flex: 1"
              @keyup.enter="handleFixSentence"
            />
            <el-select v-model="sentenceTone" style="width: 150px">
              <el-option label="Natural" value="Natural" />
              <el-option label="Professional" value="Professional" />
              <el-option label="Concise" value="Concise" />
            </el-select>
            <el-button type="primary" :loading="fixingSentence" :disabled="!sentenceInput.trim()" @click="handleFixSentence">
              Fix Sentence
            </el-button>
          </div>

          <div v-if="sentenceResult" class="sentence-result mt-6">
            <div class="result-section">
              <div class="result-label">Corrected Sentence</div>
              <div class="corrected-box">
                <span class="text-base font-semibold text-slate-900">{{ sentenceResult.corrected }}</span>
                <el-button size="small" plain @click="copyText(sentenceResult.corrected)">Copy</el-button>
              </div>
            </div>

            <div v-if="sentenceResult.explanation" class="result-section">
              <div class="result-label">Explanation</div>
              <p class="text-sm text-slate-600 m-0">{{ sentenceResult.explanation }}</p>
            </div>

            <div v-if="sentenceResult.grammarPoints?.length" class="result-section">
              <div class="result-label">Key Grammar Points</div>
              <ul class="list-disc pl-5 text-sm text-slate-600 space-y-1 m-0">
                <li v-for="(pt, idx) in sentenceResult.grammarPoints" :key="idx">{{ pt }}</li>
              </ul>
            </div>

            <div v-if="sentenceResult.alternatives?.length" class="result-section">
              <div class="result-label">Alternative Phrasings</div>
              <div class="alt-list">
                <div v-for="(alt, idx) in sentenceResult.alternatives" :key="idx" class="alt-item">
                  <div class="flex items-center gap-2 min-w-0">
                    <el-tag size="small" type="info">{{ alt.style }}</el-tag>
                    <span class="text-sm text-slate-800">{{ alt.sentence }}</span>
                  </div>
                  <el-button size="small" text type="primary" @click="copyText(alt.sentence)">Copy</el-button>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="VI → EN Writer" name="vi2en">
        <el-card shadow="never">
          <div class="sentence-input-row">
            <el-input
              v-model="viInput"
              placeholder="Enter a Vietnamese sentence or idea to express in natural English..."
              clearable
              style="flex: 1"
              @keyup.enter="handleTranslateViToEn"
            />
            <el-select v-model="viTone" style="width: 150px">
              <el-option label="Natural" value="Natural" />
              <el-option label="Professional" value="Professional" />
              <el-option label="Concise" value="Concise" />
            </el-select>
            <el-button type="primary" :loading="translatingVi" :disabled="!viInput.trim()" @click="handleTranslateViToEn">
              Write in English
            </el-button>
          </div>

          <div v-if="viResult" class="sentence-result mt-6">
            <div class="result-section">
              <div class="result-label">Suggested English</div>
              <div class="corrected-box">
                <span class="text-base font-semibold text-slate-900">{{ viResult.primary }}</span>
                <el-button size="small" plain @click="copyText(viResult.primary)">Copy</el-button>
              </div>
            </div>

            <div v-if="viResult.nuanceNote" class="result-section">
              <div class="result-label">Usage Note</div>
              <p class="text-sm text-slate-600 m-0">{{ viResult.nuanceNote }}</p>
            </div>

            <div v-if="viResult.alternatives?.length" class="result-section">
              <div class="result-label">Other Ways to Say It</div>
              <div class="alt-list">
                <div v-for="(alt, idx) in viResult.alternatives" :key="idx" class="alt-item">
                  <div class="flex items-center gap-2 min-w-0">
                    <el-tag size="small" type="info">{{ alt.style }}</el-tag>
                    <span class="text-sm text-slate-800">{{ alt.sentence }}</span>
                  </div>
                  <el-button size="small" text type="primary" @click="copyText(alt.sentence)">Copy</el-button>
                </div>
              </div>
            </div>

            <div v-if="viResult.keyPhrases?.length" class="result-section">
              <div class="result-label">Key Phrases (highlight any phrase to add to Vocabulary)</div>
              <div class="alt-list">
                <div v-for="(kp, idx) in viResult.keyPhrases" :key="idx" class="alt-item">
                  <div class="text-sm">
                    <strong class="text-slate-900">{{ kp.phrase }}</strong>
                    <span class="text-slate-500"> — {{ kp.meaning }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="Write & AI Review" name="editor">
        <div class="writing-grid">
          <el-card shadow="never">
            <template #header><span class="font-bold">Your Draft</span></template>
            <el-form :model="form" label-position="top">
              <el-form-item label="Writing Type">
                <el-select v-model="form.writingType" style="width: 100%">
                  <el-option label="Journal" value="JOURNAL" />
                  <el-option label="Work Email" value="EMAIL" />
                  <el-option label="Workplace Chat (Slack/Teams)" value="WORKPLACE_CHAT" />
                  <el-option label="Technical Explanation" value="TECHNICAL_EXPLANATION" />
                  <el-option label="Interview Answer" value="INTERVIEW_ANSWER" />
                  <el-option label="Bug Report / Meeting Notes" value="BUG_REPORT" />
                </el-select>
              </el-form-item>
              <el-form-item label="Context / Prompt (optional)">
                <el-input v-model="form.prompt" placeholder="e.g. Explain why we use Redis for JWT blacklist..." />
              </el-form-item>
              <el-form-item label="Original Draft">
                <el-input v-model="form.originalDraft" type="textarea" :rows="8" placeholder="Write your English draft here..." />
              </el-form-item>
              <div class="btn-row">
                <el-button :loading="saving" @click="submitWriting(false)">Save Draft</el-button>
                <el-button type="primary" :loading="saving" @click="submitWriting(true)">Save & AI Review</el-button>
              </div>
            </el-form>
          </el-card>

          <el-card shadow="never">
            <template #header><span class="font-bold">Feedback & Corrections</span></template>
            <div v-if="!selectedRecord" class="text-sm text-gray-400 py-10 text-center">
              Write your draft and click "Save & AI Review" to get corrections, vocabulary suggestions, and save errors to your Error Bank.
            </div>
            <div v-else class="feedback-box">
              <div v-if="parsedFeedback?.overallFeedback" class="mb-4 p-3 rounded-lg bg-blue-50/70 text-sm">
                <strong class="text-blue-700 block mb-1">Overall Feedback:</strong>
                {{ parsedFeedback.overallFeedback }}
              </div>
              <div v-if="selectedRecord.correctedDraft" class="mb-4">
                <div class="text-xs font-bold text-emerald-600 uppercase mb-1">Corrected Draft</div>
                <div class="p-3 rounded-lg bg-emerald-50/60 text-sm whitespace-pre-line">{{ selectedRecord.correctedDraft }}</div>
              </div>
              <div v-if="parsedFeedback?.issues?.length" class="mb-4">
                <div class="text-xs font-bold text-amber-600 uppercase mb-2">Issue Details ({{ parsedFeedback.issues.length }})</div>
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
                    <div class="font-semibold text-slate-600 mb-1">💡 Practice Examples:</div>
                    <ul class="list-disc pl-4 space-y-0.5">
                      <li v-for="(ex, eIdx) in issue.practiceExamples" :key="eIdx">{{ ex }}</li>
                    </ul>
                  </div>
                  <el-button size="small" text type="primary" class="mt-1" @click="saveToErrorBank(issue)">
                    + Save to Error Bank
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
            <el-table-column prop="category" label="Category" width="120" />
            <el-table-column label="Error → Correction" min-width="250">
              <template #default="{ row }">
                <span class="line-through text-red-500">{{ row.originalText }}</span> →
                <strong class="text-emerald-600">{{ row.correctedText }}</strong>
              </template>
            </el-table-column>
            <el-table-column prop="explanation" label="Explanation" min-width="220" />
            <el-table-column label="Status" width="140" align="center">
              <template #default="{ row }">
                <el-tag :type="row.status === 'RESOLVED' ? 'success' : 'warning'" size="small">
                  {{ row.status === 'RESOLVED' ? 'Resolved' : 'Needs Practice' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="Actions" width="130" align="center">
              <template #default="{ row }">
                <el-button v-if="row.status !== 'RESOLVED'" size="small" type="success" plain @click="resolveError(row.id)">
                  Mark Resolved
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

const activeTab = ref('sentence')
const saving = ref(false)
const selectedRecord = ref<any | null>(null)
const errors = ref<any[]>([])

const sentenceInput = ref('')
const sentenceTone = ref('Natural')
const fixingSentence = ref(false)
const sentenceResult = ref<{
  corrected: string
  explanation?: string
  grammarPoints?: string[]
  alternatives?: { style: string; sentence: string }[]
} | null>(null)

async function handleFixSentence() {
  const text = sentenceInput.value.trim()
  if (!text) return
  fixingSentence.value = true
  try {
    sentenceResult.value = await englishApi.fixSentence(text, sentenceTone.value)
  } catch (e: any) {
    ElMessage.error(e?.response?.data?.message || 'Unable to check sentence')
  } finally {
    fixingSentence.value = false
  }
}

async function copyText(text: string) {
  if (!text) return
  await navigator.clipboard.writeText(text)
  ElMessage.success('Copied to clipboard')
}

const viInput = ref('')
const viTone = ref('Natural')
const translatingVi = ref(false)
const viResult = ref<{
  primary: string
  nuanceNote?: string
  alternatives?: { style: string; sentence: string }[]
  keyPhrases?: { phrase: string; meaning: string }[]
} | null>(null)

async function handleTranslateViToEn() {
  const text = viInput.value.trim()
  if (!text) return
  translatingVi.value = true
  try {
    viResult.value = await englishApi.translateViToEn(text, viTone.value)
  } catch (e: any) {
    ElMessage.error(e?.response?.data?.message || 'Unable to translate sentence')
  } finally {
    translatingVi.value = false
  }
}

function categoryLabel(cat?: string) {
  const map: Record<string, string> = {
    GRAMMAR: 'Grammar',
    VOCABULARY: 'Vocabulary',
    SPELLING: 'Spelling',
    COLLOCATION: 'Collocation',
    COHERENCE: 'Coherence',
    NATURALNESS: 'Naturalness',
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
    ElMessage.warning('Please enter your writing draft')
    return
  }
  saving.value = true
  try {
    const res = await englishApi.reviewWriting({ ...form, runAi })
    selectedRecord.value = res
    ElMessage.success(runAi ? 'Review completed!' : 'Draft saved!')
    loadData()
  } catch (err: any) {
    ElMessage.error(err.response?.data?.message || 'An error occurred')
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
  ElMessage.success('Saved to Error Bank!')
  loadData()
}

async function resolveError(id: string) {
  await englishApi.updateErrorStatus(id, 'RESOLVED')
  ElMessage.success('Marked as resolved!')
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

<style scoped>
.sentence-input-row {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.sentence-result {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.result-label {
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--color-text-secondary);
  margin-bottom: 6px;
}
.corrected-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 10px;
  background: var(--color-primary-soft);
  border: 1px solid var(--color-border);
}
.alt-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.alt-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--color-border);
  background: var(--color-background);
}
</style>
