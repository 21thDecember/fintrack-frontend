<template>
  <div class="english-page">
    <div class="page-top-bar">
      <div class="title-group">
        <h1 class="page-title">English Resources</h1>
      </div>
      <EnglishSubNav />
    </div>

    <el-card shadow="never">
      <div class="toolbar-row">
        <el-input v-model="keyword" placeholder="Search resources..." clearable style="width: 260px" @input="loadResources" />
        <el-button type="primary" @click="modalOpen = true">+ Add Resource</el-button>
      </div>

      <el-table :data="resources" v-loading="loading" style="width: 100%">
        <el-table-column label="Type" width="110">
          <template #default="{ row }">
            <el-tag size="small" effect="plain">{{ row.resourceType }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="Title" min-width="220">
          <template #default="{ row }">
            <a v-if="row.url" :href="row.url" target="_blank" class="text-blue-600 font-semibold hover:underline">{{ row.title }}</a>
            <strong v-else>{{ row.title }}</strong>
          </template>
        </el-table-column>
        <el-table-column prop="tags" label="Tags" width="160" />
        <el-table-column label="Actions" width="100" align="center">
          <template #default="{ row }">
            <el-button size="small" type="danger" text @click="removeResource(row.id)">Delete</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="modalOpen" title="Add English Resource" width="500px">
      <el-form :model="form" label-position="top">
        <el-form-item label="Resource Type">
          <el-select v-model="form.resourceType" style="width: 100%">
            <el-option label="Article" value="ARTICLE" />
            <el-option label="Video" value="VIDEO" />
            <el-option label="Audio / Podcast" value="AUDIO" />
            <el-option label="Book" value="BOOK" />
            <el-option label="Text" value="TEXT" />
          </el-select>
        </el-form-item>
        <el-form-item label="Title">
          <el-input v-model="form.title" placeholder="e.g. Designing Data-Intensive Applications Ch.1" />
        </el-form-item>
        <el-form-item label="URL">
          <el-input v-model="form.url" placeholder="https://..." />
        </el-form-item>
        <el-form-item label="Text Content (optional)">
          <el-input v-model="form.contentText" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="Tags">
          <el-input v-model="form.tags" placeholder="java, system-design, listening" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="modalOpen = false">Cancel</el-button>
        <el-button type="primary" @click="saveResource">Save Resource</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import EnglishSubNav from '@/components/english/EnglishSubNav.vue'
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
  ElMessage.success('Resource added!')
  modalOpen.value = false
  Object.assign(form, { title: '', url: '', contentText: '', tags: '' })
  loadResources()
}

async function removeResource(id: string) {
  await englishApi.deleteResource(id)
  ElMessage.success('Resource deleted')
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
