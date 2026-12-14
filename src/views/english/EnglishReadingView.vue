<template>
  <div class="english-page">
    <div class="page-top-bar">
      <div class="title-group">
        <h1 class="page-title">Reading Workspace</h1>
      </div>
      <EnglishSubNav />
    </div>

    <div class="reading-grid">
      <!-- Left: Input & History -->
      <el-card shadow="never">
        <template #header>
          <span class="font-bold">Add New Reading Passage</span>
        </template>
        <el-form :model="form" label-position="top">
          <el-form-item label="Title">
            <el-input v-model="form.title" placeholder="e.g. Microservices vs Monolith..." />
          </el-form-item>
          <el-form-item label="Reading Purpose">
            <el-select v-model="form.readingPurpose" style="width: 100%">
              <el-option label="General" value="GENERAL" />
              <el-option label="Technical" value="TECHNICAL" />
              <el-option label="Intensive" value="INTENSIVE" />
              <el-option label="Extensive" value="EXTENSIVE" />
            </el-select>
          </el-form-item>
          <el-form-item label="English Text">
            <el-input v-model="form.sourceText" type="textarea" :rows="7" placeholder="Paste the English passage here..." />
          </el-form-item>
          <div class="btn-row">
            <el-button :loading="saving" @click="submitReading(false)">Save Only</el-button>
            <el-button type="primary" :loading="saving" @click="submitReading(true)">Save & AI Analyze + Quiz</el-button>
          </div>
        </el-form>
      </el-card>

      <!-- Right: AI Summary & Quiz -->
      <el-card shadow="never">
        <template #header>
          <span class="font-bold">{{ selectedRecord ? selectedRecord.title : 'Analysis & Quiz' }}</span>
        </template>
        <div v-if="!selectedRecord" class="text-sm text-gray-400 py-10 text-center">
          Select a reading below or paste a new passage for AI summary and comprehension quiz.
        </div>
        <div v-else class="analysis-box">
          <div v-if="selectedRecord.summary" class="summary-box">
            <div class="text-xs font-bold text-blue-600 uppercase mb-1">AI Summary</div>
            <p class="text-sm leading-relaxed">{{ selectedRecord.summary }}</p>
          </div>

          <div v-if="parsedQuestions.length > 0" class="quiz-box mt-4">
            <div class="text-xs font-bold text-emerald-600 uppercase mb-2">Comprehension Questions</div>
            <div v-for="(q, idx) in parsedQuestions" :key="idx" class="q-item">
              <div class="font-semibold text-sm mb-2">{{ idx + 1 }}. {{ q.question }}</div>
              <el-radio-group v-model="userAnswers[idx]" class="q-options">
                <el-radio v-for="(opt, oIdx) in q.options" :key="oIdx" :label="oIdx">{{ opt }}</el-radio>
              </el-radio-group>
              <div v-if="quizChecked" class="text-xs mt-1" :class="userAnswers[idx] === q.correctIndex ? 'text-emerald-600' : 'text-red-500'">
                {{ userAnswers[idx] === q.correctIndex ? '✅ Correct!' : `❌ Correct answer: ${q.options[q.correctIndex]}` }} — {{ q.explanation }}
              </div>
            </div>
            <el-button type="success" class="mt-3" @click="quizChecked = true">Check Answers</el-button>
          </div>
        </div>
      </el-card>
    </div>

    <!-- Saved Reading List -->
    <el-card shadow="never">
      <template #header><span class="font-bold">Saved Readings</span></template>
      <el-table :data="records" style="width: 100%" @row-click="selectRecord">
        <el-table-column prop="title" label="Title" min-width="220" />
        <el-table-column prop="readingPurpose" label="Purpose" width="130" />
        <el-table-column label="AI Status" width="140">
          <template #default="{ row }">
            <el-tag :type="row.summary ? 'success' : 'info'" size="small">
              {{ row.summary ? 'Analyzed' : 'Not Analyzed' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import EnglishSubNav from '@/components/english/EnglishSubNav.vue'
import { ref, reactive, computed, onMounted } from 'vue'
import { englishApi } from '@/api/englishApi'
import { ElMessage } from 'element-plus'

const saving = ref(false)
const records = ref<any[]>([])
const selectedRecord = ref<any | null>(null)
const userAnswers = reactive<Record<number, number>>({})
const quizChecked = ref(false)

const form = reactive({
  title: '',
  readingPurpose: 'TECHNICAL',
  sourceText: ''
})

const parsedQuestions = computed(() => {
  if (!selectedRecord.value?.quizJson) return []
  try {
    return JSON.parse(selectedRecord.value.quizJson)
  } catch {
    return []
  }
})

async function loadRecords() {
  records.value = await englishApi.getReadingRecords()
  if (!selectedRecord.value && records.value.length > 0) {
    selectedRecord.value = records.value[0]
  }
}

function selectRecord(row: any) {
  selectedRecord.value = row
  quizChecked.value = false
}

async function submitReading(runAi: boolean) {
  if (!form.sourceText.trim()) {
    ElMessage.warning('Please enter the reading passage')
    return
  }
  saving.value = true
  try {
    const res = await englishApi.analyzeReading({ ...form, runAi })
    selectedRecord.value = res
    quizChecked.value = false
    ElMessage.success(runAi ? 'Reading saved & analyzed!' : 'Reading saved!')
    form.title = ''
    form.sourceText = ''
    loadRecords()
  } catch (err: any) {
    ElMessage.error(err.response?.data?.message || 'An error occurred')
  } finally {
    saving.value = false
  }
}

onMounted(loadRecords)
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
.reading-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 16px;
  @media (max-width: 900px) { grid-template-columns: 1fr; }
}
.btn-row { display: flex; gap: 10px; flex-wrap: wrap; }
.summary-box { padding: 12px; border-radius: 8px; background: rgba(59, 130, 246, 0.06); }
.q-item { margin-bottom: 14px; padding-bottom: 12px; border-bottom: 1px dashed var(--app-card-border); }
.q-options { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; }
</style>
