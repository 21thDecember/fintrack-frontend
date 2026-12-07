<template>
  <div class="english-page">
    <div class="page-top-bar">
      <div class="title-group">
        <h1 class="page-title">Listening Workspace <span class="lifeos-pill">LifeOS</span></h1>
      </div>
      <div class="nav-pills">
        <router-link to="/english" class="nav-pill">Tổng quan</router-link>
        <router-link to="/english/listening" class="nav-pill active">Listening</router-link>
        <router-link to="/english/speaking" class="nav-pill">Speaking</router-link>
        <router-link to="/english/reading" class="nav-pill">Reading</router-link>
        <router-link to="/english/writing" class="nav-pill">Writing</router-link>
        <router-link to="/english/vocabulary" class="nav-pill">Từ vựng</router-link>
        <router-link to="/english/analytics" class="nav-pill">Weekly Review</router-link>
      </div>
    </div>

    <div class="two-col-grid">
      <el-card shadow="never">
        <template #header><span class="font-bold">Thêm bài nghe & Transcript</span></template>
        <el-form :model="form" label-position="top">
          <el-form-item label="Tiêu đề bài nghe">
            <el-input v-model="form.title" placeholder="VD: Spring Boot Interview - Transaction Management" />
          </el-form-item>
          <el-form-item label="Chế độ luyện nghe">
            <el-select v-model="form.mode" style="width: 100%">
              <el-option label="Intensive (Nghe chi tiết)" value="INTENSIVE" />
              <el-option label="Extensive (Nghe mở rộng)" value="EXTENSIVE" />
              <el-option label="Shadowing (Nhại theo)" value="SHADOWING" />
              <el-option label="Dictation (Chép chính tả)" value="DICTATION" />
            </el-select>
          </el-form-item>
          <el-form-item label="Audio URL (tùy chọn)">
            <el-input v-model="form.audioUrl" placeholder="https://..." />
          </el-form-item>
          <el-form-item label="Transcript / Nội dung nghe">
            <el-input v-model="form.transcript" type="textarea" :rows="6" placeholder="Dán transcript bài nghe vào đây..." />
          </el-form-item>
          <div class="btn-row">
            <el-button :loading="saving" @click="submitListening(false)">Chỉ lưu</el-button>
            <el-button type="primary" :loading="saving" @click="submitListening(true)">Lưu & AI Phân tích</el-button>
          </div>
        </el-form>
      </el-card>

      <el-card shadow="never">
        <template #header><span class="font-bold">{{ selected?.title || 'Phân tích bài nghe' }}</span></template>
        <div v-if="!selected" class="text-sm text-gray-400 py-10 text-center">
          Chọn bài nghe hoặc tạo mới để xem cụm từ quan trọng, mẹo shadowing & câu hỏi kiểm tra.
        </div>
        <div v-else>
          <audio v-if="selected.audioUrl" :src="selected.audioUrl" controls class="w-full mb-4" />
          <div v-if="parsedAnalysis?.shadowingTips" class="p-3 rounded-lg bg-blue-50/70 text-sm mb-3">
            <strong class="text-blue-700 block mb-1">Mẹo luyện nghe / Shadowing:</strong>
            {{ parsedAnalysis.shadowingTips }}
          </div>
          <div v-if="parsedAnalysis?.keyPhrases?.length" class="mb-3">
            <div class="text-xs font-bold text-emerald-600 uppercase mb-1">Cụm từ cần nhớ</div>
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
    ElMessage.warning('Vui lòng nhập transcript')
    return
  }
  saving.value = true
  try {
    selected.value = await englishApi.analyzeListening({ ...form, runAi })
    ElMessage.success('Đã lưu bài nghe!')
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
    .lifeos-pill { font-size: 0.75rem; padding: 2px 8px; border-radius: 9999px; background: rgba(16, 185, 129, 0.12); color: #10B981; }
  }
}
.nav-pills { display: flex; gap: 8px; flex-wrap: wrap;
  .nav-pill { padding: 6px 14px; border-radius: 8px; font-size: 0.875rem; font-weight: 600; text-decoration: none;
    color: var(--app-text-muted); background: var(--app-card-bg); border: 1px solid var(--app-card-border);
    &.active { background: rgba(59, 130, 246, 0.12); color: #3B82F6; border-color: rgba(59, 130, 246, 0.3); }
  }
}
.two-col-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; @media (max-width: 900px) { grid-template-columns: 1fr; } }
.btn-row { display: flex; gap: 10px; }
</style>
