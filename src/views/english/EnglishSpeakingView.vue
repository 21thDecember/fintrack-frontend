<template>
  <div class="english-page">
    <div class="page-top-bar">
      <div class="title-group">
        <h1 class="page-title">Speaking Workspace <span class="lifeos-pill">LifeOS</span></h1>
      </div>
      <div class="nav-pills">
        <router-link to="/english" class="nav-pill">Tổng quan</router-link>
        <router-link to="/english/listening" class="nav-pill">Listening</router-link>
        <router-link to="/english/speaking" class="nav-pill active">Speaking</router-link>
        <router-link to="/english/reading" class="nav-pill">Reading</router-link>
        <router-link to="/english/writing" class="nav-pill">Writing</router-link>
        <router-link to="/english/vocabulary" class="nav-pill">Từ vựng</router-link>
        <router-link to="/english/analytics" class="nav-pill">Weekly Review</router-link>
      </div>
    </div>

    <div class="two-col-grid">
      <el-card shadow="never">
        <template #header><span class="font-bold">Luyện nói & Ghi âm Transcript</span></template>
        <el-form :model="form" label-position="top">
          <el-form-item label="Chủ đề / Câu hỏi">
            <el-input v-model="form.topic" placeholder="VD: Tell me about a challenging bug you fixed in Java" />
          </el-form-item>
          <el-form-item label="Chế độ">
            <el-select v-model="form.mode" style="width: 100%">
              <el-option label="Interview Practice (Phỏng vấn IT)" value="INTERVIEW_PRACTICE" />
              <el-option label="Free Talk" value="FREE_TALK" />
              <el-option label="Roleplay" value="ROLEPLAY" />
              <el-option label="Retelling (Kể lại)" value="RETELLING" />
            </el-select>
          </el-form-item>
          <el-form-item label="Nội dung bạn nói (Gõ hoặc bấm Nói bằng Micro)">
            <div class="mb-2">
              <el-button size="small" :type="isRecording ? 'danger' : 'success'" plain @click="toggleSpeechToText">
                {{ isRecording ? '⏹ Dừng ghi âm' : '🎙️ Bấm để nói (Speech-to-Text)' }}
              </el-button>
            </div>
            <el-input v-model="form.transcript" type="textarea" :rows="6" placeholder="Nội dung bài nói của bạn..." />
          </el-form-item>
          <div class="btn-row">
            <el-button :loading="saving" @click="submitSpeaking(false)">Chỉ lưu</el-button>
            <el-button type="primary" :loading="saving" @click="submitSpeaking(true)">Lưu & AI Nhận xét</el-button>
          </div>
        </el-form>
      </el-card>

      <el-card shadow="never">
        <template #header><span class="font-bold">{{ selected ? `${selected.topic} (Lần ${selected.attemptNumber})` : 'Phản hồi bài nói' }}</span></template>
        <div v-if="!selected" class="text-sm text-gray-400 py-10 text-center">
          Thực hành nói và gửi transcript để AI gợi ý cách diễn đạt tự nhiên hơn.
        </div>
        <div v-else>
          <div v-if="parsedFeedback?.communicationEffectiveness" class="p-3 rounded-lg bg-blue-50/70 text-sm mb-3">
            <strong class="text-blue-700 block mb-1">Hiệu quả giao tiếp:</strong>
            {{ parsedFeedback.communicationEffectiveness }}
          </div>
          <div v-if="parsedFeedback?.correctedTranscript" class="mb-3">
            <div class="text-xs font-bold text-emerald-600 uppercase mb-1">Diễn đạt tự nhiên hơn</div>
            <div class="p-3 rounded-lg bg-emerald-50/60 text-sm">{{ parsedFeedback.correctedTranscript }}</div>
          </div>
          <div class="text-xs text-gray-400 mt-2">
            * Lưu ý: Đánh giá dựa trên transcript, không đánh giá phát âm/ngữ điệu âm thanh.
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
const isRecording = ref(false)
const records = ref<any[]>([])
const selected = ref<any | null>(null)
const form = reactive({ topic: '', mode: 'INTERVIEW_PRACTICE', transcript: '' })
let recognition: any = null

const parsedFeedback = computed(() => {
  if (!selected.value?.feedbackJson) return null
  try { return JSON.parse(selected.value.feedbackJson) } catch { return null }
})

function toggleSpeechToText() {
  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
  if (!SpeechRecognition) {
    ElMessage.warning('Trình duyệt không hỗ trợ Speech-to-Text. Bạn có thể gõ trực tiếp vào ô bên dưới.')
    return
  }
  if (isRecording.value && recognition) {
    recognition.stop()
    isRecording.value = false
    return
  }
  recognition = new SpeechRecognition()
  recognition.lang = 'en-US'
  recognition.continuous = true
  recognition.interimResults = false
  recognition.onresult = (event: any) => {
    for (let i = event.resultIndex; i < event.results.length; i++) {
      if (event.results[i].isFinal) {
        form.transcript += (form.transcript ? ' ' : '') + event.results[i][0].transcript
      }
    }
  }
  recognition.onerror = () => { isRecording.value = false }
  recognition.start()
  isRecording.value = true
}

async function loadRecords() {
  records.value = await englishApi.getSpeakingRecords()
  if (!selected.value && records.value.length > 0) selected.value = records.value[0]
}

async function submitSpeaking(runAi: boolean) {
  if (!form.transcript.trim()) {
    ElMessage.warning('Vui lòng nhập nội dung bài nói')
    return
  }
  saving.value = true
  try {
    selected.value = await englishApi.feedbackSpeaking({ ...form, runAi })
    ElMessage.success('Đã lưu bài nói!')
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
