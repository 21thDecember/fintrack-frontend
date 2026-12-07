<template>
  <div class="english-page">
    <div class="page-top-bar">
      <div class="title-group">
        <h1 class="page-title">Phiên học English <span class="lifeos-pill">LifeOS</span></h1>
      </div>
      <div class="nav-pills">
        <router-link to="/english" class="nav-pill">Tổng quan</router-link>
        <router-link to="/english/sessions" class="nav-pill active">Phiên học</router-link>
        <router-link to="/english/vocabulary" class="nav-pill">Từ vựng & Ôn tập</router-link>
        <router-link to="/english/resources" class="nav-pill">Tài liệu</router-link>
      </div>
    </div>

    <el-card shadow="never">
      <div class="toolbar-row">
        <el-select v-model="filterSkill" placeholder="Lọc theo kỹ năng" clearable style="width: 200px" @change="loadSessions">
          <el-option label="🎧 Listening" value="LISTENING" />
          <el-option label="🗣️ Speaking" value="SPEAKING" />
          <el-option label="📖 Reading" value="READING" />
          <el-option label="✍️ Writing" value="WRITING" />
          <el-option label="🗂️ Vocabulary" value="VOCABULARY" />
          <el-option label="🧩 Grammar" value="GRAMMAR" />
        </el-select>
        <el-button type="primary" @click="modalOpen = true">+ Ghi nhận phiên học</el-button>
      </div>

      <el-table :data="sessions" v-loading="loading" style="width: 100%">
        <el-table-column label="Kỹ năng" width="130">
          <template #default="{ row }">
            <el-tag size="small" effect="light">{{ row.skill }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="Nội dung phiên học" min-width="220" />
        <el-table-column prop="mode" label="Chế độ" width="140" />
        <el-table-column label="Thời lượng" width="110" align="right">
          <template #default="{ row }">
            {{ Math.round((row.durationSeconds || 0) / 60) }} phút
          </template>
        </el-table-column>
        <el-table-column label="Trạng thái" width="130" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 'COMPLETED' ? 'success' : 'warning'" size="small">
              {{ row.status === 'COMPLETED' ? 'Hoàn thành' : 'Đang học' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Thao tác" width="130" align="center">
          <template #default="{ row }">
            <el-button v-if="row.status !== 'COMPLETED'" size="small" type="success" plain @click="markComplete(row as any)">
              Hoàn thành
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="modalOpen" title="Tạo phiên học mới" width="480px">
      <el-form :model="form" label-position="top">
        <el-form-item label="Kỹ năng">
          <el-select v-model="form.skill" style="width: 100%">
            <el-option label="🎧 Listening" value="LISTENING" />
            <el-option label="🗣️ Speaking" value="SPEAKING" />
            <el-option label="📖 Reading" value="READING" />
            <el-option label="✍️ Writing" value="WRITING" />
            <el-option label="🗂️ Vocabulary" value="VOCABULARY" />
            <el-option label="🧩 Grammar" value="GRAMMAR" />
          </el-select>
        </el-form-item>
        <el-form-item label="Chế độ luyện tập">
          <el-select v-model="form.mode" style="width: 100%">
            <el-option label="Extensive (Nghe/Đọc mở rộng)" value="EXTENSIVE" />
            <el-option label="Intensive (Nghe/Đọc sâu)" value="INTENSIVE" />
            <el-option label="Shadowing (Nhại theo)" value="SHADOWING" />
            <el-option label="Dictation (Chép chính tả)" value="DICTATION" />
            <el-option label="Interview Practice (Phỏng vấn)" value="INTERVIEW_PRACTICE" />
            <el-option label="Free Talk" value="FREE_TALK" />
            <el-option label="Journal / Writing" value="JOURNAL" />
            <el-option label="Review" value="REVIEW" />
          </el-select>
        </el-form-item>
        <el-form-item label="Tiêu đề phiên học">
          <el-input v-model="form.title" placeholder="VD: Nghe podcast Java Backend 30 phút" />
        </el-form-item>
        <el-form-item label="Thời lượng (phút)">
          <el-input-number v-model="durationMinutes" :min="5" :step="5" style="width: 100%" />
        </el-form-item>
        <el-form-item label="Ghi chú kết quả">
          <el-input v-model="form.outcomeNotes" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="modalOpen = false">Hủy</el-button>
        <el-button type="primary" @click="saveSession">Lưu & Hoàn thành</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { englishApi } from '@/api/englishApi'
import type { EnglishSession, EnglishSkill, EnglishSessionMode } from '@/types/english'
import { ElMessage } from 'element-plus'

const route = useRoute()
const loading = ref(false)
const sessions = ref<EnglishSession[]>([])
const filterSkill = ref<string | undefined>()
const modalOpen = ref(false)
const durationMinutes = ref(Number(route.query.minutes) || 30)

const form = reactive({
  skill: 'LISTENING' as EnglishSkill,
  mode: 'EXTENSIVE' as EnglishSessionMode,
  title: '',
  outcomeNotes: ''
})

async function loadSessions() {
  loading.value = true
  try {
    const res = await englishApi.getSessions({ skill: filterSkill.value })
    sessions.value = res.content || []
  } finally {
    loading.value = false
  }
}

async function saveSession() {
  if (!form.title.trim()) return
  await englishApi.createSession({
    ...form,
    durationSeconds: durationMinutes.value * 60,
    status: 'COMPLETED'
  })
  ElMessage.success('Đã ghi nhận phiên học!')
  modalOpen.value = false
  form.title = ''
  form.outcomeNotes = ''
  loadSessions()
}

async function markComplete(row: EnglishSession) {
  await englishApi.completeSession(row.id, { durationSeconds: row.durationSeconds || 1800 })
  ElMessage.success('Đã hoàn thành phiên học!')
  loadSessions()
}

onMounted(() => {
  if (route.query.minutes) {
    modalOpen.value = true
  }
  loadSessions()
})
</script>

<style scoped lang="scss">
.english-page { display: flex; flex-direction: column; gap: 16px; }
.page-top-bar {
  display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;
  .page-title {
    font-size: 1.5rem; font-weight: 800; display: flex; align-items: center; gap: 8px;
    .lifeos-pill { font-size: 0.75rem; padding: 2px 8px; border-radius: 9999px; background: rgba(16, 185, 129, 0.12); color: #10B981; }
  }
}
.nav-pills {
  display: flex; gap: 8px; flex-wrap: wrap;
  .nav-pill {
    padding: 6px 14px; border-radius: 8px; font-size: 0.875rem; font-weight: 600; text-decoration: none;
    color: var(--app-text-muted); background: var(--app-card-bg); border: 1px solid var(--app-card-border);
    &.active { background: rgba(59, 130, 246, 0.12); color: #3B82F6; border-color: rgba(59, 130, 246, 0.3); }
  }
}
.toolbar-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}
</style>
