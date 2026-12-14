<template>
  <div class="english-page">
    <div class="page-top-bar">
      <div class="title-group">
        <h1 class="page-title">Listening Workspace</h1>
      </div>
      <EnglishSubNav />
    </div>

    <div class="two-col-grid">
      <el-card shadow="never">
        <template #header><span class="font-bold">Add Listening Practice & Transcript</span></template>
        <el-form :model="form" label-position="top">
          <el-form-item label="Title">
            <el-input v-model="form.title" placeholder="e.g. Spring Boot Interview - Transaction Management" />
          </el-form-item>
          <el-form-item label="Listening Mode">
            <el-select v-model="form.mode" style="width: 100%">
              <el-option label="Intensive (Detailed listening)" value="INTENSIVE" />
              <el-option label="Extensive (Broad listening)" value="EXTENSIVE" />
              <el-option label="Shadowing" value="SHADOWING" />
              <el-option label="Dictation" value="DICTATION" />
            </el-select>
          </el-form-item>
          <el-form-item label="Audio URL (optional)">
            <el-input v-model="form.audioUrl" placeholder="https://..." />
          </el-form-item>
          <el-form-item label="Transcript / Content">
            <el-input v-model="form.transcript" type="textarea" :rows="6" placeholder="Paste the listening transcript here..." />
          </el-form-item>
          <div class="btn-row">
            <el-button :loading="saving" @click="submitListening(false)">Save Only</el-button>
            <el-button type="primary" :loading="saving" @click="submitListening(true)">Save & AI Analyze</el-button>
          </div>
        </el-form>
      </el-card>

      <el-card shadow="never">
        <template #header><span class="font-bold">{{ selected?.title || 'Listening Analysis' }}</span></template>
        <div v-if="!selected" class="text-sm text-gray-400 py-10 text-center">
          Select a listening record or create a new one to view key phrases, shadowing tips, and comprehension questions.
        </div>
        <div v-else>
          <audio v-if="selected.audioUrl" :src="selected.audioUrl" controls class="w-full mb-4" />
          <div v-if="parsedAnalysis?.shadowingTips" class="p-3 rounded-lg bg-blue-50/70 text-sm mb-3">
            <strong class="text-blue-700 block mb-1">Listening / Shadowing Tips:</strong>
            {{ parsedAnalysis.shadowingTips }}
          </div>
          <div v-if="parsedAnalysis?.keyPhrases?.length" class="mb-3">
            <div class="text-xs font-bold text-emerald-600 uppercase mb-1">Key Phrases</div>
            <div v-for="(p, i) in parsedAnalysis.keyPhrases" :key="i" class="text-sm py-1 border-b border-gray-100">
              <strong>{{ p.phrase }}</strong>: {{ p.meaning }}
            </div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import EnglishSubNav from '@/components/english/EnglishSubNav.vue'
import { ref, reactive, computed, onMounted } from 'vue'
import { englishApi } from '@/api/englishApi'
import { ElMessage } from 'element-plus'

const saving = ref(false)
const records = ref<any[]>([])
const selected = ref<any | null>(null)
const form = reactive({ title: '', audioUrl: '', transcript: '', mode: 'INTENSIVE' })

const parsedAnalysis = computed(() => {
  if (!selected.value?.analysisJson) return null
  try { return JSON.parse(selected.value.analysisJson) } catch { return null }
})

async function loadRecords() {
  records.value = await englishApi.getListeningRecords()
  if (!selected.value && records.value.length > 0) selected.value = records.value[0]
}

async function submitListening(runAi: boolean) {
  if (!form.transcript.trim()) {
    ElMessage.warning('Please enter a transcript')
    return
  }
  saving.value = true
  try {
    selected.value = await englishApi.analyzeListening({ ...form, runAi })
    ElMessage.success('Listening record saved!')
    loadRecords()
  } finally {
    saving.value = false
  }
}

onMounted(loadRecords)
</script>

<style scoped lang="scss">
.english-page { display: flex; flex-direction: column; gap: 16px; }
.page-top-bar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;
  .page-title { font-size: 1.5rem; font-weight: 800; display: flex; align-items: center; gap: 8px;
    .lifeos-pill { font-size: 0.75rem; padding: 2px 8px; border-radius: 9999px; background: rgba(16, 185, 129, 0.12); color: var(--color-success); }
  }
}
.nav-pills { display: flex; gap: 8px; flex-wrap: wrap;
  .nav-pill { padding: 6px 14px; border-radius: 8px; font-size: 0.875rem; font-weight: 600; text-decoration: none;
    color: var(--app-text-muted); background: var(--app-card-bg); border: 1px solid var(--app-card-border);
    &.active { background: rgba(59, 130, 246, 0.12); color: var(--color-primary); border-color: rgba(59, 130, 246, 0.3); }
  }
}
.two-col-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; @media (max-width: 900px) { grid-template-columns: 1fr; } }
.btn-row { display: flex; gap: 10px; }
</style>
