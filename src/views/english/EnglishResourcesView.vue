<template>
  <div class="english-page">
    <div class="page-top-bar">
      <div class="title-group">
        <h1 class="page-title">Kho Tài liệu English <span class="lifeos-pill">LifeOS</span></h1>
      </div>
      <div class="nav-pills">
        <router-link to="/english" class="nav-pill">Tổng quan</router-link>
        <router-link to="/english/sessions" class="nav-pill">Phiên học</router-link>
        <router-link to="/english/vocabulary" class="nav-pill">Từ vựng & Ôn tập</router-link>
        <router-link to="/english/resources" class="nav-pill active">Tài liệu</router-link>
      </div>
    </div>

    <el-card shadow="never">
      <div class="toolbar-row">
        <el-input v-model="keyword" placeholder="Tìm tài liệu..." clearable style="width: 260px" @input="loadResources" />
        <el-button type="primary" @click="modalOpen = true">+ Thêm tài liệu</el-button>
      </div>

      <el-table :data="resources" v-loading="loading" style="width: 100%">
        <el-table-column label="Loại" width="110">
          <template #default="{ row }">
            <el-tag size="small" effect="plain">{{ row.resourceType }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="Tiêu đề" min-width="220">
          <template #default="{ row }">
            <a v-if="row.url" :href="row.url" target="_blank" class="text-blue-600 font-semibold hover:underline">{{ row.title }}</a>
            <strong v-else>{{ row.title }}</strong>
          </template>
        </el-table-column>
        <el-table-column prop="tags" label="Tags" width="160" />
        <el-table-column label="Thao tác" width="100" align="center">
          <template #default="{ row }">
            <el-button size="small" type="danger" text @click="removeResource(row.id)">Xóa</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="modalOpen" title="Thêm tài liệu học tiếng Anh" width="500px">
      <el-form :model="form" label-position="top">
        <el-form-item label="Loại tài liệu">
          <el-select v-model="form.resourceType" style="width: 100%">
            <el-option label="Bài viết / Article" value="ARTICLE" />
            <el-option label="Video" value="VIDEO" />
            <el-option label="Audio / Podcast" value="AUDIO" />
            <el-option label="Sách / Book" value="BOOK" />
            <el-option label="Đoạn văn bản / Text" value="TEXT" />
          </el-select>
        </el-form-item>
        <el-form-item label="Tiêu đề">
          <el-input v-model="form.title" placeholder="VD: Designing Data-Intensive Applications Ch.1" />
        </el-form-item>
        <el-form-item label="Đường dẫn (URL)">
          <el-input v-model="form.url" placeholder="https://..." />
        </el-form-item>
        <el-form-item label="Nội dung văn bản (nếu có)">
          <el-input v-model="form.contentText" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="Tags">
          <el-input v-model="form.tags" placeholder="java, system-design, listening" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="modalOpen = false">Hủy</el-button>
        <el-button type="primary" @click="saveResource">Lưu tài liệu</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { englishApi } from '@/api/englishApi'
import type { EnglishResource } from '@/types/english'
import { ElMessage } from 'element-plus'

const loading = ref(false)
const resources = ref<EnglishResource[]>([])
const keyword = ref('')
const modalOpen = ref(false)

const form = reactive({
  title: '',
  resourceType: 'ARTICLE' as const,
  url: '',
  contentText: '',
  tags: ''
})

async function loadResources() {
  loading.value = true
  try {
    const res = await englishApi.getResources({ keyword: keyword.value || undefined })
    resources.value = res.content || []
  } finally {
    loading.value = false
  }
}

async function saveResource() {
  if (!form.title.trim()) return
  await englishApi.createResource(form)
  ElMessage.success('Đã thêm tài liệu!')
  modalOpen.value = false
  Object.assign(form, { title: '', url: '', contentText: '', tags: '' })
  loadResources()
}

async function removeResource(id: string) {
  await englishApi.deleteResource(id)
  ElMessage.success('Đã xóa tài liệu')
  loadResources()
}

onMounted(loadResources)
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
