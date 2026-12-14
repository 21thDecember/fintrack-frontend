<template>
  <div class="english-page">
    <div class="page-top-bar">
      <div class="title-group">
        <h1 class="page-title">English Sessions</h1>
      </div>
      <EnglishSubNav />
    </div>

    <el-card shadow="never">
      <div class="toolbar-row">
        <el-select v-model="filterSkill" placeholder="Filter by skill" clearable style="width: 200px" @change="loadSessions">
          <el-option label="🎧 Listening" value="LISTENING" />
          <el-option label="🗣️ Speaking" value="SPEAKING" />
          <el-option label="📖 Reading" value="READING" />
          <el-option label="✍️ Writing" value="WRITING" />
          <el-option label="🗂️ Vocabulary" value="VOCABULARY" />
          <el-option label="🧩 Grammar" value="GRAMMAR" />
        </el-select>
        <el-button type="primary" @click="modalOpen = true">+ Log Session</el-button>
      </div>

      <el-table :data="sessions" v-loading="loading" style="width: 100%">
        <el-table-column label="Skill" width="130">
          <template #default="{ row }">
            <el-tag size="small" effect="light">{{ row.skill }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="Session Content" min-width="220" />
        <el-table-column prop="mode" label="Mode" width="140" />
        <el-table-column label="Duration" width="110" align="right">
          <template #default="{ row }">
            {{ Math.round((row.durationSeconds || 0) / 60) }} min
          </template>
        </el-table-column>
        <el-table-column label="Status" width="130" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 'COMPLETED' ? 'success' : 'warning'" size="small">
              {{ row.status === 'COMPLETED' ? 'Completed' : 'In Progress' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Actions" width="130" align="center">
          <template #default="{ row }">
            <el-button v-if="row.status !== 'COMPLETED'" size="small" type="success" plain @click="markComplete(row as any)">
              Complete
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="modalOpen" title="New Study Session" width="480px">
      <el-form :model="form" label-position="top">
        <el-form-item label="Skill">
          <el-select v-model="form.skill" style="width: 100%">
            <el-option label="🎧 Listening" value="LISTENING" />
            <el-option label="🗣️ Speaking" value="SPEAKING" />
            <el-option label="📖 Reading" value="READING" />
            <el-option label="✍️ Writing" value="WRITING" />
            <el-option label="🗂️ Vocabulary" value="VOCABULARY" />
            <el-option label="🧩 Grammar" value="GRAMMAR" />
          </el-select>
        </el-form-item>
        <el-form-item label="Practice Mode">
          <el-select v-model="form.mode" style="width: 100%">
            <el-option label="Extensive" value="EXTENSIVE" />
            <el-option label="Intensive" value="INTENSIVE" />
            <el-option label="Shadowing" value="SHADOWING" />
            <el-option label="Dictation" value="DICTATION" />
            <el-option label="Interview Practice" value="INTERVIEW_PRACTICE" />
            <el-option label="Free Talk" value="FREE_TALK" />
            <el-option label="Journal / Writing" value="JOURNAL" />
            <el-option label="Review" value="REVIEW" />
          </el-select>
        </el-form-item>
        <el-form-item label="Session Title">
          <el-input v-model="form.title" placeholder="e.g. Listen to Java Backend podcast 30m" />
        </el-form-item>
        <el-form-item label="Duration (minutes)">
          <el-input-number v-model="durationMinutes" :min="5" :step="5" style="width: 100%" />
        </el-form-item>
        <el-form-item label="Outcome Notes">
          <el-input v-model="form.outcomeNotes" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="modalOpen = false">Cancel</el-button>
        <el-button type="primary" @click="saveSession">Save & Complete</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import EnglishSubNav from '@/components/english/EnglishSubNav.vue'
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
  ElMessage.success('Session logged!')
  modalOpen.value = false
  form.title = ''
  form.outcomeNotes = ''
  loadSessions()
}

async function markComplete(row: EnglishSession) {
  await englishApi.completeSession(row.id, { durationSeconds: row.durationSeconds || 1800 })
  ElMessage.success('Session completed!')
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
.toolbar-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}
</style>
